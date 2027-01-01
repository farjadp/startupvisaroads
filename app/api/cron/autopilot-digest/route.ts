// ============================================================================
// GET /api/cron/autopilot-digest[?hours=26&dry=1]
//
// Reads the last day of AutopilotRun rows, decides whether each locale's lane
// is working, and sends one Telegram message. Runs once a day, after the last
// writing job.
//
// This endpoint exists because the pipeline could already tell us it was
// failing and had nowhere to say it. `decidePlannedPublication` returns a
// warning, the writers now log it, and Cloud Scheduler discards the response
// body — so a lane can produce nothing for six weeks while every component
// reports success to something nobody reads.
//
// dry=1 returns the message instead of sending it, so the format can be
// checked without spending a Telegram send.
// ============================================================================
import { NextRequest, NextResponse } from 'next/server';
import { withCronAlert } from '@/lib/cron-guard';
import prisma from '@/lib/prisma';
import { authorisedCron } from '@/lib/cron-auth';
import { summarise, buildDigest, summariseSocial, DEFAULT_WINDOW_HOURS } from '@/lib/autopilot/digest';
import { openReviewCount } from '@/lib/knowledge/review';
import { pendingCount } from '@/lib/knowledge/queue';
import { readLinkedinCredentials, tokenHealth, tokenDigestLine } from '@/lib/linkedin/token';
import { queueDigestLines } from '@/lib/linkedin/queue';
import { statsDigestLines } from '@/lib/linkedin/stats';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

async function sendTelegram(text: string): Promise<{ sent: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  // Fail closed and say so, the same way the site's forms do.
  if (!token || !chatId) return { sent: false, error: 'Telegram credentials missing' };
  try {
    // No parse_mode: reasons carry model and feed output, and plain text
    // cannot be made to render as markup.
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    });
    if (!res.ok) return { sent: false, error: `telegram ${res.status}` };
    return { sent: true };
  } catch (e) {
    return { sent: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export const GET = withCronAlert('autopilot-digest', async (req: NextRequest) => {
  if (!(await authorisedCron(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const q = req.nextUrl.searchParams;
  const hours = Math.min(168, Math.max(1, Number(q.get('hours') ?? DEFAULT_WINDOW_HOURS) || DEFAULT_WINDOW_HOURS));
  const dryRun = q.get('dry') === '1';
  const now = new Date();

  const runs = await prisma.autopilotRun.findMany({
    where: { startedAt: { gte: new Date(now.getTime() - hours * 3_600_000) } },
    orderBy: { startedAt: 'desc' },
    take: 200,
  });

  const socialRows = await prisma.socialPost.findMany({
    where: { createdAt: { gte: new Date(now.getTime() - hours * 3_600_000) } },
    select: { destination: true, status: true, createdAt: true, error: true },
    take: 500,
  });

  // What the runs actually left on the site. A topicSeed is set by both
  // writers and by nothing a person creates in the admin.
  const articles = await prisma.article.findMany({
    where: { createdAt: { gte: new Date(now.getTime() - hours * 3_600_000) }, topicSeed: { not: null } },
    select: { locale: true, status: true, createdAt: true },
    take: 500,
  });

  const lanes = summarise(runs, now, { windowHours: hours, articles });
  const social = summariseSocial(socialRows, now, hours);
  // Neither queue is an error, so neither belongs in a lane's reasons. They
  // are things waiting for Farjad, and the digest is the one place he reads
  // every day. A failure to count them must not lose the rest of the report.
  const [reviews, suggestedEn, suggestedFa] = await Promise.all([
    openReviewCount().catch(() => 0),
    pendingCount('en').catch(() => 0),
    pendingCount('fa').catch(() => 0),
  ]);
  // The LinkedIn page token expires every 60 days with no refresh token, and
  // the first set died silently. Its line is said every day until fixed.
  const linkedin = await readLinkedinCredentials()
    .then((c) => tokenDigestLine(tokenHealth(c, now)))
    .catch(() => null);
  const queueLines = await queueDigestLines(now).catch(() => [] as string[]);
  // Refreshes post stats once a day; on Mondays adds the week's totals.
  const statsLines = dryRun ? [] : await statsDigestLines(now).catch(() => [] as string[]);
  const alerts = [...(linkedin ? [linkedin] : []), ...queueLines, ...statsLines];
  const message = buildDigest(lanes, now, social, { reviews, suggestions: suggestedEn + suggestedFa }, alerts);

  // Log it too. If Telegram is down or misconfigured, the digest must still
  // exist somewhere — this endpoint's whole purpose is defeated by a silent
  // failure of its own.
  console.log(`autopilot/digest:\n${message}`);

  if (dryRun) return NextResponse.json({ ok: true, dryRun: true, hours, lanes, social, message });

  const delivery = await sendTelegram(message);
  if (!delivery.sent) console.error(`autopilot/digest: not delivered — ${delivery.error}`);
  return NextResponse.json({ ok: true, hours, lanes, social, delivered: delivery.sent, error: delivery.error });
});
