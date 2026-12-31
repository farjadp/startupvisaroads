// ============================================================================
// scripts/i18n/translate.ts
// Machine translation of the wave-1 source files, facts locked
// (docs/i18n/multilingual-plan.md §4.2, §8). Claude API through the official
// SDK; the key is read by the SDK from the environment or an `ant auth login`
// profile and is never printed or written.
//
//   npx tsx scripts/i18n/translate.ts --locale ru --estimate            # offline, free
//   npx tsx scripts/i18n/translate.ts --locale ru --count               # exact input tokens (free API call)
//   npx tsx scripts/i18n/translate.ts --locale ru --group core          # translate + check + review, live
//   npx tsx scripts/i18n/translate.ts --locale ru --batch submit        # same requests as a batch (50% off)
//   npx tsx scripts/i18n/translate.ts --locale ru --batch collect       # fetch results, check, write
//   npx tsx scripts/i18n/translate.ts --locale ru --review [--batch …]  # review pass over written files
//   npx tsx scripts/i18n/translate.ts --locale ru --verify-only         # no API: fact-lock every written
//                                                                       # copy against its source (translations
//                                                                       # made outside the API, e.g. by agents)
//
// Each request: one cached system block (style + glossary), one file. The
// reply is the whole file with only prose translated. lib/i18n/translate/
// factlock.ts must pass before anything is written; a failing file gets one
// repair call with the exact problem list, then lands in .i18n-out/failed/.
// The review pass lists meaning, register and terminology errors as exact
// quote → fix pairs; only those are applied, and the fact lock runs again.
//
// Spend: every call is priced from its real usage into
// content/i18n/ledger/<locale>.json; a call whose worst case would cross the
// cap (default $25, Farjad 31 Dec 2026) is not sent.
// ============================================================================
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { checkCodeFile, checkJson, type Problem } from '@/lib/i18n/translate/factlock';
import { RU_WAVE1, outPath, type ManifestEntry } from './manifest-ru';

const ROOT = process.cwd();
const MODEL = 'claude-opus-5-5';
const PRICE = { input: 4, output: 20, cacheWrite: 5, cacheRead: 0.4 }; // $ per MTok
const BATCH_DISCOUNT = 0.5;
const MAX_OUT = 64_000;

// ---------- args ----------
const argv = process.argv.slice(2);
const flag = (n: string) => argv.includes(`--${n}`);
const opt = (n: string) => {
  const i = argv.indexOf(`--${n}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const LOCALE = opt('locale') ?? 'ru';
const GROUP = opt('group');
const ONLY = opt('only');
const CAP = Number(opt('cap') ?? 25);
const BATCH = opt('batch'); // submit | collect
const REVIEW = flag('review');

if (LOCALE !== 'ru') throw new Error('Only ru has a manifest so far.');

const entries: ManifestEntry[] = RU_WAVE1.filter(
  (e) => (!GROUP || e.group === GROUP) && (!ONLY || e.src.includes(ONLY)),
);

// ---------- ledger ----------
type Call = { at: string; kind: 'translate' | 'repair' | 'review' | 'count'; file: string; batch: boolean; usage: Usage; usd: number };
type Usage = { input_tokens: number; output_tokens: number; cache_creation_input_tokens?: number | null; cache_read_input_tokens?: number | null };
type Ledger = { locale: string; capUsd: number; spentUsd: number; calls: Call[]; batches: { id: string; kind: string; at: string; files: string[]; collected?: boolean }[] };

const LEDGER = path.join(ROOT, 'content/i18n/ledger', `${LOCALE}.json`);
function loadLedger(): Ledger {
  if (fs.existsSync(LEDGER)) return JSON.parse(fs.readFileSync(LEDGER, 'utf8'));
  return { locale: LOCALE, capUsd: CAP, spentUsd: 0, calls: [], batches: [] };
}
const ledger = loadLedger();
ledger.capUsd = CAP;
const saveLedger = () => {
  fs.mkdirSync(path.dirname(LEDGER), { recursive: true });
  fs.writeFileSync(LEDGER, `${JSON.stringify(ledger, null, 2)}\n`);
};

function priceOf(u: Usage, batch: boolean): number {
  const usd =
    (u.input_tokens * PRICE.input +
      (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite +
      (u.cache_read_input_tokens ?? 0) * PRICE.cacheRead +
      u.output_tokens * PRICE.output) /
    1e6;
  return batch ? usd * BATCH_DISCOUNT : usd;
}
function record(kind: Call['kind'], file: string, usage: Usage, batch: boolean) {
  const usd = priceOf(usage, batch);
  ledger.calls.push({ at: new Date().toISOString(), kind, file, batch, usage, usd: Number(usd.toFixed(4)) });
  ledger.spentUsd = Number((ledger.spentUsd + usd).toFixed(4));
  saveLedger();
  console.log(`  $${usd.toFixed(3)} (${kind} ${file}) — total $${ledger.spentUsd.toFixed(2)} of $${CAP}`);
}
/** Refuses a call whose worst case (all input uncached + max output) would cross the cap. */
function guard(inputChars: number, maxOut: number, batch: boolean) {
  const worst = priceOf({ input_tokens: Math.ceil(inputChars / 2.5), output_tokens: maxOut }, batch);
  if (ledger.spentUsd + worst > CAP) {
    throw new Error(`Cap: spent $${ledger.spentUsd.toFixed(2)}, this call could cost up to $${worst.toFixed(2)}, cap $${CAP}. Stopped.`);
  }
}

// ---------- prompts ----------
type Glossary = { style: string[]; keep: string[]; terms: { en: string; ru: string }[] };
const glossary: Glossary = JSON.parse(fs.readFileSync(path.join(ROOT, `content/i18n/glossary/${LOCALE}.json`), 'utf8'));

const SYSTEM = [
  'You translate source files of visaroads.com, a startup mentorship and business-advice site, from English into Russian.',
  'You receive one whole source file (TypeScript, TSX or JSON). You return the same file with only the human-readable English prose translated. Everything else stays byte-for-byte: imports, identifiers, object keys, JSX tags and attributes that are code (className, href, src, id, key, type, data-*), CSS classes, URLs, paths, slugs, e-mail addresses, phone numbers, comments, whitespace and line breaks inside code.',
  'Translate: JSX text, string literals that a reader sees (headings, paragraphs, labels, buttons, aria-label, alt, title, placeholder, meta titles and descriptions, FAQ questions and answers). If a string is not prose (an enum value, a key, a code, a class list), leave it.',
  'If a string mixes English and Persian (an object with en and fa fields), translate only the English field; never touch Persian text. If a file has an en/fa switch, translate the English branch only.',
  'Facts are locked. Every number, amount, percentage, date, year, duration, currency code, URL, form number, acronym (IRCC, USCIS, UGE, EB-1A, O-1A, NIW, PNP, CAD, EUR) and every programme, authority, law or company name must appear in the translation exactly as in the source. A deterministic checker rejects the file otherwise. Do not add, round, convert or drop any figure. Do not add facts, examples, sources, caveats or links that are not in the source.',
  'Keep these terms in their original Latin form: ' + glossary.keep.join(', ') + '.',
  'Preferred Russian terms (use consistently):\n' + glossary.terms.map((t) => `- ${t.en} → ${t.ru}`).join('\n'),
  'Style rules:\n' + glossary.style.map((s) => `- ${s}`).join('\n'),
  'Output format: reply with exactly one fenced code block containing the complete translated file and nothing else, no commentary before or after. Never abbreviate or elide any part of the file.',
].join('\n\n');

const REVIEW_SYSTEM = [
  'You review a Russian translation of a visaroads.com source file against its English source.',
  'List only real errors: wrong meaning, a dropped or added claim, wrong register (the reader must be addressed formally with «вы»), wrong or inconsistent terminology against the glossary, untranslated English prose, broken Russian grammar, or a changed legal scope (refunds, "English version governs", "we are not immigration lawyers", consultations in English). Do not list style preferences.',
  'For each error give `quote`: an exact substring of the Russian file (long enough to be unique, never spanning code), and `fix`: the replacement text. Keep every number, URL, acronym and Latin name exactly as in the quote. Return an empty list if the translation is correct.',
  'Glossary:\n' + glossary.terms.map((t) => `- ${t.en} → ${t.ru}`).join('\n'),
].join('\n\n');

const REVIEW_SCHEMA = {
  type: 'object',
  properties: {
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          quote: { type: 'string' },
          fix: { type: 'string' },
          kind: { type: 'string', enum: ['meaning', 'omission', 'register', 'terminology', 'untranslated', 'grammar', 'legal'] },
          note: { type: 'string' },
        },
        required: ['quote', 'fix', 'kind', 'note'],
        additionalProperties: false,
      },
    },
  },
  required: ['issues'],
  additionalProperties: false,
} as const;

const lang = (f: string) => (f.endsWith('.json') ? 'json' : f.endsWith('.tsx') ? 'tsx' : 'ts');
function userPrompt(e: ManifestEntry, src: string): string {
  const legal = e.legal
    ? '\nThis is a legal page. Keep every obligation, right and limit exactly. Translate the sentence saying the English version governs faithfully; do not soften it.'
    : '';
  return `File: ${e.src}${legal}\n\n\`\`\`${lang(e.src)}\n${src}\n\`\`\``;
}
const systemBlocks = (text: string) => [{ type: 'text' as const, text, cache_control: { type: 'ephemeral' as const } }];

/** Applies the manifest's import renames to the source, by code, before translation. */
function prepared(e: ManifestEntry): string {
  let src = fs.readFileSync(path.join(ROOT, e.src), 'utf8');
  for (const [from, to] of Object.entries(e.renames ?? {})) src = src.split(`'${from}'`).join(`'${to}'`);
  return src;
}
function extractBlock(text: string): string | null {
  const m = text.match(/```[a-z]*\n([\s\S]*)\n```\s*$/);
  return m ? `${m[1]}\n` : null;
}
function lockedTerms(): string[] {
  return glossary.keep;
}
function check(e: ManifestEntry, src: string, out: string): Problem[] {
  if (e.src.endsWith('.json')) {
    try {
      return checkJson(JSON.parse(src), JSON.parse(out), lockedTerms()).problems;
    } catch {
      return [{ where: e.src, message: 'translation is not valid JSON' }];
    }
  }
  return checkCodeFile(src, out, e.src, lockedTerms()).problems;
}

// ---------- API ----------
let client: Anthropic | null = null;
function api(): Anthropic {
  client ??= new Anthropic(); // credentials from env or `ant auth login`; never logged
  return client;
}

async function liveCall(system: string, user: string, maxTokens: number, effort: 'low' | 'medium' | 'high', schema?: object) {
  const params = {
    model: MODEL,
    max_tokens: maxTokens,
    system: systemBlocks(system),
    messages: [{ role: 'user' as const, content: user }],
    output_config: { effort, ...(schema ? { format: { type: 'json_schema', schema } } : {}) },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  };
  const stream = api().beta.messages.stream(params as never);
  const msg = await stream.finalMessage();
  if (msg.stop_reason === 'refusal') throw new Error('refused');
  if (msg.stop_reason === 'max_tokens') throw new Error('output cut at max_tokens');
  const text = msg.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
  return { text, usage: msg.usage as Usage };
}

function writeOut(e: ManifestEntry, out: string, failed: Problem[] | null) {
  const target = failed ? path.join(ROOT, '.i18n-out/failed', outPath(e.src, LOCALE)) : path.join(ROOT, outPath(e.src, LOCALE));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, out);
  if (failed) {
    fs.writeFileSync(`${target}.problems.json`, JSON.stringify(failed, null, 2));
    console.log(`  FAIL ${e.src}: ${failed.length} problem(s) → ${path.relative(ROOT, target)}`);
  } else console.log(`  OK   ${e.src} → ${path.relative(ROOT, target)}`);
}

async function repair(e: ManifestEntry, src: string, out: string, problems: Problem[]): Promise<string> {
  const user = `${userPrompt(e, src)}\n\nYour previous translation failed the fact check. Problems:\n${problems
    .slice(0, 60)
    .map((p) => `- ${p.where}: ${p.message}`)
    .join('\n')}\n\nPrevious translation:\n\`\`\`${lang(e.src)}\n${out}\`\`\`\n\nReturn the corrected complete file.`;
  guard(SYSTEM.length + user.length, MAX_OUT, false);
  const r = await liveCall(SYSTEM, user, MAX_OUT, 'medium');
  record('repair', e.src, r.usage, false);
  return extractBlock(r.text) ?? '';
}

async function finish(e: ManifestEntry, src: string, out: string | null) {
  if (!out) return writeOut(e, '', [{ where: e.src, message: 'no code block in reply' }]);
  let problems = check(e, src, out);
  if (problems.length) {
    out = await repair(e, src, out, problems);
    problems = check(e, src, out);
  }
  writeOut(e, out, problems.length ? problems : null);
}

// ---------- review ----------
type Issue = { quote: string; fix: string; kind: string; note: string };
function applyIssues(e: ManifestEntry, src: string, issues: Issue[]) {
  const file = path.join(ROOT, outPath(e.src, LOCALE));
  let ru = fs.readFileSync(file, 'utf8');
  const skipped: Issue[] = [];
  for (const i of issues) {
    const count = ru.split(i.quote).length - 1;
    if (count !== 1) {
      skipped.push(i);
      continue;
    }
    const next = ru.replace(i.quote, i.fix);
    if (check(e, src, next).length > check(e, src, ru).length) {
      skipped.push(i);
      continue;
    }
    ru = next;
  }
  fs.writeFileSync(file, ru);
  const log = path.join(ROOT, '.i18n-out/review', `${outPath(e.src, LOCALE)}.json`);
  fs.mkdirSync(path.dirname(log), { recursive: true });
  fs.writeFileSync(log, JSON.stringify({ applied: issues.length - skipped.length, skipped, issues }, null, 2));
  console.log(`  review ${e.src}: ${issues.length} issue(s), ${issues.length - skipped.length} applied, ${skipped.length} left for a human`);
}
function reviewPrompt(e: ManifestEntry, src: string, ru: string) {
  return `English source (${e.src}):\n\`\`\`${lang(e.src)}\n${src}\`\`\`\n\nRussian translation:\n\`\`\`${lang(e.src)}\n${ru}\`\`\``;
}

// ---------- modes ----------
function estimate() {
  let inChars = 0;
  let outTok = 0;
  const rows: string[] = [];
  for (const e of entries) {
    const src = prepared(e);
    const inTok = Math.ceil(src.length / 3.2);
    // The reply repeats the file; Russian prose costs ~1.6× the English tokens. Prose is ~45% of a file.
    const out = Math.ceil(inTok * (0.55 + 0.45 * 1.6) * 1.25); // +25% for adaptive thinking
    inChars += src.length;
    outTok += out;
    rows.push(`${String(src.length).padStart(7)} chars  ~${String(inTok).padStart(6)} in  ~${String(out).padStart(6)} out  ${e.group}  ${e.src}`);
  }
  const sys = Math.ceil(SYSTEM.length / 3.2);
  const inTok = Math.ceil(inChars / 3.2);
  const translate = priceOf({ input_tokens: inTok, cache_creation_input_tokens: sys, cache_read_input_tokens: sys * entries.length, output_tokens: outTok }, false);
  const review = priceOf({ input_tokens: inTok + Math.ceil(outTok / 1.25), output_tokens: Math.ceil(entries.length * 1500) }, false);
  const repairs = translate * 0.15;
  console.log(rows.join('\n'));
  console.log(`\n${entries.length} files, ${(inChars / 1024).toFixed(0)} KB source`);
  console.log(`translate  ~$${translate.toFixed(2)} live, ~$${(translate * BATCH_DISCOUNT).toFixed(2)} batch`);
  console.log(`review     ~$${review.toFixed(2)} live, ~$${(review * BATCH_DISCOUNT).toFixed(2)} batch`);
  console.log(`repairs    ~$${repairs.toFixed(2)} (15% allowance, always live)`);
  console.log(`total      ~$${(translate + review + repairs).toFixed(2)} live, ~$${((translate + review) * BATCH_DISCOUNT + repairs).toFixed(2)} batch; cap $${CAP}, spent $${ledger.spentUsd.toFixed(2)}`);
}

async function count() {
  let total = 0;
  for (const e of entries) {
    const r = await api().messages.countTokens({ model: MODEL, system: SYSTEM, messages: [{ role: 'user', content: userPrompt(e, prepared(e)) }] });
    total += r.input_tokens;
    console.log(`${String(r.input_tokens).padStart(7)}  ${e.src}`);
  }
  console.log(`input tokens: ${total}`);
}

async function translateLive() {
  for (const e of entries) {
    if (fs.existsSync(path.join(ROOT, outPath(e.src, LOCALE)))) {
      console.log(`  skip ${e.src} (already translated)`);
      continue;
    }
    const src = prepared(e);
    const user = userPrompt(e, src);
    guard(SYSTEM.length + user.length, MAX_OUT, false);
    console.log(`→ ${e.src}`);
    const r = await liveCall(SYSTEM, user, MAX_OUT, 'medium');
    record('translate', e.src, r.usage, false);
    await finish(e, src, extractBlock(r.text));
  }
}

async function reviewLive() {
  for (const e of entries) {
    const file = path.join(ROOT, outPath(e.src, LOCALE));
    if (!fs.existsSync(file)) continue;
    const src = prepared(e);
    const user = reviewPrompt(e, src, fs.readFileSync(file, 'utf8'));
    guard(REVIEW_SYSTEM.length + user.length, 8000, false);
    const r = await liveCall(REVIEW_SYSTEM, user, 16_000, 'medium', REVIEW_SCHEMA);
    record('review', e.src, r.usage, false);
    applyIssues(e, src, (JSON.parse(r.text) as { issues: Issue[] }).issues);
  }
}

async function batchSubmit(kind: 'translate' | 'review') {
  const todo = entries.filter((e) => {
    const exists = fs.existsSync(path.join(ROOT, outPath(e.src, LOCALE)));
    return kind === 'translate' ? !exists : exists;
  });
  if (!todo.length) return console.log('nothing to submit');
  let chars = 0;
  const requests = todo.map((e) => {
    const src = prepared(e);
    const user = kind === 'translate' ? userPrompt(e, src) : reviewPrompt(e, src, fs.readFileSync(path.join(ROOT, outPath(e.src, LOCALE)), 'utf8'));
    chars += user.length;
    return {
      custom_id: e.src.replace(/[^a-zA-Z0-9_-]/g, '_').slice(-64),
      params: {
        model: MODEL,
        max_tokens: kind === 'translate' ? MAX_OUT : 16_000,
        system: systemBlocks(kind === 'translate' ? SYSTEM : REVIEW_SYSTEM),
        messages: [{ role: 'user' as const, content: user }],
        output_config: { effort: 'medium' as const, ...(kind === 'review' ? { format: { type: 'json_schema' as const, schema: REVIEW_SCHEMA } } : {}) },
      },
    };
  });
  guard(chars, (kind === 'translate' ? MAX_OUT : 8000) * todo.length * 0.4, true);
  const b = await api().messages.batches.create({ requests: requests as never });
  ledger.batches.push({ id: b.id, kind, at: new Date().toISOString(), files: todo.map((e) => e.src) });
  saveLedger();
  console.log(`batch ${b.id} submitted (${todo.length} ${kind} requests). Collect with --batch collect${kind === 'review' ? ' --review' : ''}.`);
}

async function batchCollect(kind: 'translate' | 'review') {
  const open = ledger.batches.filter((b) => b.kind === kind && !b.collected);
  for (const b of open) {
    const s = await api().messages.batches.retrieve(b.id);
    if (s.processing_status !== 'ended') {
      console.log(`batch ${b.id}: ${s.processing_status} (${s.request_counts.processing} processing)`);
      continue;
    }
    const byId = new Map(entries.map((e) => [e.src.replace(/[^a-zA-Z0-9_-]/g, '_').slice(-64), e]));
    for await (const r of await api().messages.batches.results(b.id)) {
      const e = byId.get(r.custom_id);
      if (!e) continue;
      if (r.result.type !== 'succeeded') {
        console.log(`  ${r.result.type} ${e.src}`);
        continue;
      }
      const msg = r.result.message;
      record(kind, e.src, msg.usage as Usage, true);
      const text = msg.content.flatMap((c) => (c.type === 'text' ? [c.text] : [])).join('');
      const src = prepared(e);
      if (kind === 'translate') await finish(e, src, extractBlock(text));
      else applyIssues(e, src, (JSON.parse(text) as { issues: Issue[] }).issues);
    }
    b.collected = true;
    saveLedger();
  }
}

/**
 * --verify-only: no API call, no key needed. Runs the fact lock over every
 * written copy (scripts/i18n/slots.ts verify, the same check apply runs) and
 * exits non-zero if any file fails or is missing. Used for the 31 Dec 2026
 * wave, translated by agents with no API run (Farjad: "Agents here, no API").
 */
function verifyOnly(): void {
  // slots.ts knows only ru and filters by --only; --group is not applied here.
  const args = ['tsx', path.join('scripts', 'i18n', 'slots.ts'), 'verify', ...(ONLY ? ['--only', ONLY] : [])];
  const r = spawnSync('npx', args, { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}

async function main() {
  if (flag('verify-only')) return verifyOnly();
  console.log(`${LOCALE}: ${entries.length} files${GROUP ? ` (group ${GROUP})` : ''}; spent $${ledger.spentUsd.toFixed(2)} of $${CAP}`);
  if (flag('estimate')) return estimate();
  if (flag('count')) return count();
  const kind = REVIEW ? 'review' : 'translate';
  if (BATCH === 'submit') return batchSubmit(kind);
  if (BATCH === 'collect') return batchCollect(kind);
  return REVIEW ? reviewLive() : translateLive();
}

main().catch((err: unknown) => {
  // Never print request headers or credentials: message only.
  console.error(`stopped: ${err instanceof Error ? `${err.constructor.name}: ${err.message.slice(0, 300)}` : 'unknown error'}`);
  process.exit(1);
});
