// ============================================================================
// lib/linkedin/generate.ts
// Write one native LinkedIn post from one VisaRoads page.
//
// The writer is the same model the autopilot uses (chatJson). The source page
// is the only source of fact, the approved samples set the shape, and the
// validator decides whether the result is clean. Two retries with the
// validator's findings; after that the draft is queued anyway, its issues
// shown in the admin, because a human approves every post before it goes.
// ============================================================================
import * as cheerio from 'cheerio';
import { postIssues } from './validate';
import type { SourceKind } from './select';

export type GenerateInput = { title: string; url: string; kind: SourceKind; text: string };
export type Generated = { body: string; comment: string; issues: string[]; attempts: number };
export type Writer = (prompt: string) => Promise<{ post?: string }>;

/** How much of the page the writer reads: the whole argument of a typical article. */
const SOURCE_CHARS = 12_000;
const MAX_ATTEMPTS = 3;

/**
 * HTML → the text a reader sees, with table cells and blocks kept apart.
 * cheerio's .text() runs cells together ("21232" + "1.5" → "212321.5"),
 * which would make the figure check fail on true numbers.
 */
export function pageText(html: string): string {
  const $ = cheerio.load(html);
  $('script, style, figure figcaption').remove();
  $('td, th').each((_, el) => {
    $(el).append(' | ');
  });
  $('p, li, tr, h1, h2, h3, h4, h5, h6, br, div, blockquote').each((_, el) => {
    $(el).append('\n');
  });
  return $.root()
    .text()
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim()
    .slice(0, SOURCE_CHARS);
}

/** The first comment: the link, said plainly. */
export function firstComment(kind: SourceKind, url: string): string {
  return kind === 'case-study'
    ? `Our plain-English summary of the decision, with the Court's own paragraphs: ${url}`
    : `Full article, with the official sources: ${url}`;
}

const KIND_ANGLE: Record<SourceKind, string> = {
  news: 'This is news. Say what happened, what is confirmed and what is not, and what it means for the reader.',
  'case-study':
    'This is a Federal Court decision. Give the facts, what the Court held, what it did NOT do, and the lesson. Never imply the applicant got a visa unless the page says so.',
  explainer: 'This explains a rule or a change. Make the one thing most people misread unmissable.',
  guide: 'This is a practical guide. Pick the two or three steps a reader is most likely to get wrong.',
  other: 'Pick the single most useful point for a person planning a move.',
};

// Shortened from the Express Entry sample Farjad approved on 9 Dec 2026.
const EXAMPLE = `Canada now gives Express Entry points for high-wage jobs. But you can't stack them with job-offer points. IRCC counts only the better one.

The change took effect on 3 November 2026.

Three things people miss:

→ Your own salary doesn't decide it. IRCC looks at the median wage of everyone in Canada with your NOC code.
→ Check the code, not the job title. Software developers (21232) sit at 1.5 times. Web developers (21234) sit at 1.3 times.
→ A job offer no longer needs an LMIA. The officer still has to believe the offer is genuine.

There has been no Canadian Experience Class round under the new points yet.
So nobody knows where that cut-off will land.

Which NOC code did you find on the list, and did it match what you expected?

#ExpressEntry #CanadaImmigration #CRS`;

export function buildPrompt(input: GenerateInput, previousIssues: string[] = [], previous?: string): string {
  const retry = previousIssues.length
    ? `\n\nYour last draft broke these rules. Fix every one and change nothing else that was fine:\n- ${previousIssues.join('\n- ')}\n\nLast draft:\n${previous}\n`
    : '';
  return `You write posts for the VisaRoads company page on LinkedIn. VisaRoads publishes plain-English guides to immigration routes. Readers are professionals, students, business owners and families planning a move.

Write ONE native LinkedIn post from the page below. ${KIND_ANGLE[input.kind]}

Format, all of it:
- The first line is the hook and must be at most 140 characters, so it shows before "see more". It states the point; it does not tease.
- 1,300 to 1,700 characters in total — a hard ceiling of 1,750. Count them. Short lines: one or two sentences per line, never more than 200 characters. Blank lines between groups. "→ " for list items.
- Exactly ONE question, near the end, that a reader can answer from their own situation. No other question marks anywhere.
- The last line is exactly three relevant hashtags in CamelCase, nothing else on it, and no other hashtags anywhere.
- No link, no URL, no domain name: the article and booking links are added under the post automatically.
- English only. No emoji except "→".

Copy rules, all of them:
- Every number, date, code and figure must appear in the page below, written the same way. Add nothing. If the page gives no figure, give none.
- Never promise an outcome. No "guaranteed", no "you will get". Say what is confirmed and what is not.
- Never say "immigration consulting" and never offer advice for the reader's own file.
- No sales: no "contact us", "book a call", "DM us".
- Do not open with the page's title.

Example of the shape (a different subject):
"""
${EXAMPLE}
"""

Page title: ${input.title}
Page text:
"""
${input.text.slice(0, SOURCE_CHARS)}
"""${retry}

Return JSON: {"post": "<the post text>"}`;
}

/** Lines longer than this are split at sentence ends. */
const REFLOW_AT = 200;

/**
 * One long paragraph → one sentence per line. The model keeps writing
 * paragraphs however it is asked; splitting at sentence ends is mechanical,
 * changes no words, and gives the short-line shape the page uses.
 */
export function reflow(line: string): string {
  if (line.length <= REFLOW_AT) return line;
  return line.split(/(?<=[a-z0-9)”"%][.!?])\s+(?=[A-Z“"(→])/).join('\n');
}

/** Normalise what the model returns: trim, unify newlines, drop wrapping quotes, short lines. */
export function tidy(post: string): string {
  return post
    .replace(/\r\n/g, '\n')
    .replace(/^["“]+|["”]+$/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .split('\n')
    .map(reflow)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function generatePost(input: GenerateInput, write: Writer): Promise<Generated> {
  let body = '';
  let issues: string[] = [];
  let attempts = 0;
  for (; attempts < MAX_ATTEMPTS; ) {
    attempts++;
    const out = await write(buildPrompt(input, issues, body || undefined));
    const next = tidy(out.post ?? '');
    if (!next) {
      issues = ['The writer returned nothing.'];
      continue;
    }
    body = next;
    issues = postIssues(body, `${input.title}\n${input.text}`);
    if (!issues.length) break;
  }
  return { body, comment: firstComment(input.kind, input.url), issues, attempts };
}
