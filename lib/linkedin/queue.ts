// ============================================================================
// lib/linkedin/queue.ts
// The VisaRoads LinkedIn page's only poster.
//
// Rides on the 15-minute sources cron. Each tick does at most three small
// things, in this order:
//   1. moves a post whose slot passed unpublished to the next free slot;
//   2. publishes ONE due post: APPROVED, or — only when Farjad has switched
//      the approval mode to "auto" — a DRAFT the validator found clean;
//   3. drafts ONE new post when fewer than a week's slots are filled.
//
// Approval is required by default. Nothing goes to LinkedIn until a person
// presses Approve in /admin/linkedin, the token is valid, and the slot has
// come. Every failure goes to the admin Telegram the moment it happens and
// into the daily digest.
// ============================================================================
import prisma from '@/lib/prisma';
import { chatJson, WRITER_MODEL } from '@/lib/autopilot/pipeline';
import { sendAdminTelegram } from '@/lib/agent-reports/telegram';
import { SITE_URL } from '@/lib/seo';
import { readCredential, readLinkedinCredentials, tokenHealth } from './token';
import { createPost, createComment, postUrl, DEFAULT_API_VERSION, type LinkedinAuth } from './api';
import { parseCadence, nextFreeSlot, torontoDay, torontoWeekKey, type Cadence } from './schedule';
import { classify, pickBest, MAX_AGE_DAYS, type Candidate, type SourceKind } from './select';
import { generatePost, pageText, type Writer } from './generate';
import { postIssues } from './validate';

export const DESTINATION = 'linkedin-visaroads';
/** A slot missed by more than this is moved, not posted late in the afternoon. */
export const LATE_MS = 3 * 3_600_000;

export const SETTING_KEYS = {
  mode: 'LINKEDIN_APPROVAL_MODE', // required (default) | auto
  link: 'LINKEDIN_LINK_PLACEMENT', // comment (default) | body
  days: 'LINKEDIN_POST_DAYS', // Tue,Wed,Thu
  time: 'LINKEDIN_POST_TIME', // 08:30, Toronto
  version: 'LINKEDIN_API_VERSION',
} as const;

export type QueueSettings = {
  mode: 'required' | 'auto';
  link: 'comment' | 'body';
  cadence: Cadence;
  version: string;
};

export async function readQueueSettings(): Promise<QueueSettings> {
  const [mode, link, days, time, version] = await Promise.all(Object.values(SETTING_KEYS).map(readCredential));
  return {
    mode: mode === 'auto' ? 'auto' : 'required',
    link: link === 'body' ? 'body' : 'comment',
    cadence: parseCadence(days, time),
    version: version || DEFAULT_API_VERSION,
  };
}

// ── Sources ────────────────────────────────────────────────────────────────

const dateLine = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const usDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export type Source = { title: string; url: string; text: string; kind: SourceKind };

/** The page a post is written from, as text — also what an edited post is re-checked against. */
export async function loadSource(sourceType: string, sourceId: string): Promise<Source | null> {
  if (sourceType === 'case-study') {
    const c = await prisma.caseStudy.findUnique({ where: { id: sourceId } });
    if (!c) return null;
    const meta = [
      c.citation && `Citation ${c.citation}`,
      c.court && `Court: ${c.court}`,
      c.decisionDate && `Decided ${dateLine(c.decisionDate)} (${usDate(c.decisionDate)})`,
      c.keyTakeaway,
    ]
      .filter(Boolean)
      .join('\n');
    return { title: c.title, url: `${SITE_URL}/en/case-studies/${c.slug}`, text: `${meta}\n${pageText(c.content)}`, kind: 'case-study' };
  }
  const a = await prisma.article.findUnique({ where: { id: sourceId } });
  if (!a) return null;
  const meta = [`Published ${dateLine(a.createdAt)} (${usDate(a.createdAt)})`, a.keyTakeaway].filter(Boolean).join('\n');
  return {
    title: a.title,
    url: `${SITE_URL}/en/blog/${a.slug}`,
    text: `${meta}\n${pageText(a.content)}`,
    kind: classify({ sourceType: 'article', title: a.title }),
  };
}

async function candidates(now: Date): Promise<Candidate[]> {
  const since = new Date(now.getTime() - MAX_AGE_DAYS * 86_400_000);
  const used = await prisma.linkedinPost.findMany({ where: { destination: DESTINATION }, select: { sourceType: true, sourceId: true } });
  const seen = new Set(used.map((u) => `${u.sourceType}:${u.sourceId}`));
  const [articles, cases] = await Promise.all([
    prisma.article.findMany({
      where: { locale: 'en', status: 'PUBLISHED', createdAt: { gte: since } },
      select: { id: true, title: true, slug: true, createdAt: true },
      take: 200,
    }),
    prisma.caseStudy.findMany({
      where: { locale: 'en', status: 'PUBLISHED', sample: false, publishedAt: { gte: since } },
      select: { id: true, title: true, slug: true, publishedAt: true },
      take: 50,
    }),
  ]);
  const out: Candidate[] = [
    ...articles.map((a) => ({ sourceType: 'article' as const, sourceId: a.id, title: a.title, url: `${SITE_URL}/en/blog/${a.slug}`, publishedAt: a.createdAt })),
    ...cases.map((c) => ({ sourceType: 'case-study' as const, sourceId: c.id, title: c.title, url: `${SITE_URL}/en/case-studies/${c.slug}`, publishedAt: c.publishedAt! })),
  ];
  return out.filter((c) => !seen.has(`${c.sourceType}:${c.sourceId}`));
}

// ── The tick ───────────────────────────────────────────────────────────────

const OPEN = ['DRAFT', 'APPROVED'];

export type TickResult = { moved: number; published?: string; failed?: string; drafted?: string; note?: string };

export type QueueDeps = { fetch?: typeof fetch; write?: Writer; alert?: (text: string) => Promise<unknown> };

const defaultWriter: Writer = (prompt) => chatJson<{ post?: string }>(prompt, 0.6);
const defaultAlert = (text: string) => sendAdminTelegram(text);

/** Posts already holding a slot, for "one a day". */
async function bookedSlots(exceptId?: string): Promise<Date[]> {
  const rows = await prisma.linkedinPost.findMany({
    where: { destination: DESTINATION, scheduledFor: { not: null }, status: { in: [...OPEN, 'PUBLISHED'] }, ...(exceptId ? { id: { not: exceptId } } : {}) },
    select: { scheduledFor: true, publishedAt: true },
  });
  return rows.map((r) => r.publishedAt ?? r.scheduledFor!);
}

export async function runLinkedinQueue(now = new Date(), deps: QueueDeps = {}): Promise<TickResult> {
  const settings = await readQueueSettings();
  const alert = deps.alert ?? defaultAlert;
  const result: TickResult = { moved: 0 };

  // 1. Missed slots move forward; they are not posted at 4 pm.
  const missed = await prisma.linkedinPost.findMany({
    where: { destination: DESTINATION, status: { in: OPEN }, scheduledFor: { lt: new Date(now.getTime() - LATE_MS) } },
    orderBy: { scheduledFor: 'asc' },
  });
  for (const m of missed) {
    const slot = nextFreeSlot(now, settings.cadence, await bookedSlots(m.id));
    await prisma.linkedinPost.update({ where: { id: m.id }, data: { scheduledFor: slot } });
    result.moved++;
  }

  // 2. Publish one due post.
  const due = await prisma.linkedinPost.findFirst({
    where: {
      destination: DESTINATION,
      scheduledFor: { lte: now, gte: new Date(now.getTime() - LATE_MS) },
      OR: [{ status: 'APPROVED' }, ...(settings.mode === 'auto' ? [{ status: 'DRAFT', issues: '[]' }] : [])],
    },
    orderBy: { scheduledFor: 'asc' },
  });
  if (due) {
    // At most one a day, counted on Toronto's calendar.
    const recent = await prisma.linkedinPost.findMany({
      where: { destination: DESTINATION, status: 'PUBLISHED', publishedAt: { gte: new Date(now.getTime() - 36 * 3_600_000) } },
      select: { publishedAt: true },
    });
    const sameDay = recent.some((p) => torontoDay(p.publishedAt!) === torontoDay(now));
    const creds = await readLinkedinCredentials();
    const health = tokenHealth(creds, now);
    if (sameDay) {
      result.note = 'already posted today';
    } else if (!['ok', 'expiring', 'unknown-expiry'].includes(health.state)) {
      // The digest names the token problem every morning; no attempt, no failure row.
      result.note = `not publishing: token ${health.state}`;
    } else {
      const auth: LinkedinAuth = { token: creds.token!, orgUrn: creds.orgUrn!, version: settings.version };
      const r = await publish(due, auth, settings, deps.fetch ?? fetch, alert);
      if (r.ok) result.published = due.id;
      else result.failed = due.id;
    }
  }

  // 3. Keep a week of slots filled, one draft per tick.
  const upcoming = await prisma.linkedinPost.findMany({
    where: { destination: DESTINATION, status: { in: OPEN }, scheduledFor: { gte: now } },
    select: { sourceType: true, sourceTitle: true, scheduledFor: true },
  });
  if (upcoming.length < settings.cadence.days.length) {
    result.drafted = (await draftNext(now, settings, deps.write ?? defaultWriter)) ?? undefined;
  }
  return result;
}

type Row = { id: string; body: string; comment: string; sourceUrl: string; sourceTitle: string; sourceType: string; sourceId: string };

async function publish(
  row: Row,
  auth: LinkedinAuth,
  settings: QueueSettings,
  f: typeof fetch,
  alert: (t: string) => Promise<unknown>,
): Promise<{ ok: boolean }> {
  const text = settings.link === 'body' ? withLinkInBody(row.body, row.sourceUrl) : row.body;
  const post = await createPost(auth, text, f).catch((e) => ({ ok: false as const, status: 0, error: e instanceof Error ? e.message : String(e) }));
  if (!post.ok) {
    await prisma.linkedinPost.update({ where: { id: row.id }, data: { status: 'FAILED', error: post.error } });
    await recordSocial(row, 'failed', post.error);
    await alert(`⚠️ LinkedIn VisaRoads page: post FAILED — "${row.sourceTitle}"\n${post.error}\nRetry it in /admin/linkedin.`).catch(() => null);
    return { ok: false };
  }
  let commentUrn: string | null = null;
  let commentError: string | null = null;
  if (settings.link === 'comment') {
    const c = await createComment(auth, post.urn, row.comment, f).catch((e) => ({ ok: false as const, status: 0, error: e instanceof Error ? e.message : String(e) }));
    if (c.ok) commentUrn = c.urn || null;
    else commentError = c.error;
  }
  await prisma.linkedinPost.update({
    where: { id: row.id },
    data: { status: 'PUBLISHED', publishedAt: new Date(), postUrn: post.urn, commentUrn, commentError, error: null },
  });
  await recordSocial(row, 'posted', commentError ? `posted; link comment failed: ${commentError}` : undefined, postUrl(post.urn));
  if (commentError) {
    await alert(
      `⚠️ LinkedIn VisaRoads page: the post is live but the link comment failed.\n${postUrl(post.urn)}\n${commentError}\nAdd the link as a comment by hand. If this repeats, set link placement to "body" in /admin/linkedin.`,
    ).catch(() => null);
  }
  return { ok: true };
}

/** Fallback when comments are not allowed: the link above the hashtags. */
export function withLinkInBody(body: string, url: string): string {
  const lines = body.trimEnd().split('\n');
  const tags = lines.pop() ?? '';
  return `${lines.join('\n').trimEnd()}\n\nFull article: ${url}\n\n${tags}`;
}

async function recordSocial(row: Row, status: 'posted' | 'failed', error?: string, remoteUrl?: string) {
  try {
    await prisma.socialPost.create({
      data: {
        articleId: row.sourceType === 'article' ? row.sourceId : null,
        destination: DESTINATION,
        kind: 'native',
        status,
        error: error ?? null,
        remoteUrl: remoteUrl ?? null,
        postedAt: status === 'posted' ? new Date() : null,
      },
    });
  } catch {
    // A retry of the same article hits the unique constraint; the queue row is the record.
  }
}

async function draftNext(now: Date, settings: QueueSettings, write: Writer): Promise<string | null> {
  if (!process.env.OPENAI_API_KEY) return null;
  const slot = nextFreeSlot(now, settings.cadence, await bookedSlots());
  if (!slot) return null;
  const week = torontoWeekKey(slot);
  const sameWeek = await prisma.linkedinPost.findMany({
    where: { destination: DESTINATION, status: { in: [...OPEN, 'PUBLISHED'] }, scheduledFor: { not: null } },
    select: { sourceType: true, sourceTitle: true, scheduledFor: true },
  });
  const bookedKinds = sameWeek
    .filter((p) => torontoWeekKey(p.scheduledFor!) === week)
    .map((p) => classify({ sourceType: p.sourceType as Candidate['sourceType'], title: p.sourceTitle }));
  const pick = pickBest(await candidates(now), now, bookedKinds);
  if (!pick) return null;
  const source = await loadSource(pick.sourceType, pick.sourceId);
  if (!source) return null;
  const g = await generatePost({ title: source.title, url: source.url, kind: source.kind, text: source.text }, write);
  const row = await prisma.linkedinPost.create({
    data: {
      destination: DESTINATION,
      sourceType: pick.sourceType,
      sourceId: pick.sourceId,
      sourceUrl: source.url,
      sourceTitle: source.title,
      body: g.body,
      comment: g.comment,
      status: 'DRAFT',
      scheduledFor: slot,
      issues: JSON.stringify(g.issues),
      aiModel: WRITER_MODEL,
    },
  });
  return row.id;
}

/** "Draft the next post now" in the admin: one draft, no publishing. */
export async function draftNow(now = new Date(), write: Writer = defaultWriter): Promise<string | null> {
  return draftNext(now, await readQueueSettings(), write);
}

/** The next free slot, for a post sent back into the queue. */
export async function freeSlot(now = new Date(), exceptId?: string): Promise<Date | null> {
  const settings = await readQueueSettings();
  return nextFreeSlot(now, settings.cadence, await bookedSlots(exceptId));
}

/** Re-check an edited post against its source. Used by the admin on save. */
export async function recheck(sourceType: string, sourceId: string, body: string): Promise<string[]> {
  const source = await loadSource(sourceType, sourceId);
  if (!source) return ['The source page no longer exists.'];
  return postIssues(body, `${source.title}\n${source.text}`);
}

// ── Digest ─────────────────────────────────────────────────────────────────

/** Lines for the daily digest: what waits for Farjad, and what broke. */
export async function queueDigestLines(now: Date): Promise<string[]> {
  const lines: string[] = [];
  const settings = await readQueueSettings();
  const waiting = await prisma.linkedinPost.findMany({
    where: { destination: DESTINATION, status: 'DRAFT', scheduledFor: { gte: now } },
    orderBy: { scheduledFor: 'asc' },
    select: { scheduledFor: true },
  });
  if (waiting.length && settings.mode === 'required') {
    const next = waiting[0].scheduledFor!;
    const hours = Math.round((next.getTime() - now.getTime()) / 3_600_000);
    lines.push(`📝 LinkedIn: ${waiting.length} post(s) waiting for approval in /admin/linkedin — the next slot is in ${hours} h.`);
  }
  const failed = await prisma.linkedinPost.count({
    where: { destination: DESTINATION, status: 'FAILED', updatedAt: { gte: new Date(now.getTime() - 26 * 3_600_000) } },
  });
  if (failed) lines.push(`⚠️ LinkedIn: ${failed} post(s) failed in the last day — see /admin/linkedin.`);
  const commentFailed = await prisma.linkedinPost.count({
    where: { destination: DESTINATION, status: 'PUBLISHED', commentError: { not: null }, publishedAt: { gte: new Date(now.getTime() - 26 * 3_600_000) } },
  });
  if (commentFailed) lines.push(`⚠️ LinkedIn: ${commentFailed} post(s) went out without their link comment.`);
  return lines;
}
