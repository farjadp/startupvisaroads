// ============================================================================
// GET /api/cron/sources?limit=5[&source=<id>]
//
// Work through pending knowledge-source ingest jobs: fetch, chunk, embed,
// digest. Each job saves its step, so a run that hits the budget resumes
// next tick. Cloud Scheduler calls this every 15 minutes; the admin console
// also calls it right after registering a source so the wait is seconds,
// not a quarter hour.
//
// Auth as for the other cron routes: Bearer CRON_SECRET or an admin session.
// ============================================================================
import { NextRequest, NextResponse } from 'next/server';
import { withCronAlert } from '@/lib/cron-guard';
import { runPendingJobs } from '@/lib/knowledge/ingest';
import { authorisedCron } from '@/lib/cron-auth';
import { releaseScheduled } from '@/lib/agent-articles';
import { releaseDueCaseStudies } from '@/lib/case-studies/workflow';
import { runCampaignQueue } from '@/lib/campaign-queue/worker';
import { runLinkedinQueue } from '@/lib/linkedin/queue';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export const GET = withCronAlert('sources', async (req: NextRequest) => {
  if (!(await authorisedCron(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const q = req.nextUrl.searchParams;
  const limit = Math.min(20, Math.max(1, Number(q.get('limit') ?? 5) || 5));
  const sourceId = q.get('source') || undefined;
  const started = Date.now();
  // Held agent articles ride on this 15-minute tick (lib/agent-articles.ts).
  // A failure here must never stop the ingest.
  const released = await releaseScheduled().catch((e) => {
    console.error('[sources] releaseScheduled', e);
    return [] as string[];
  });
  // Held case studies too (lib/case-studies/workflow.ts); the gate is re-checked at release.
  let caseStudies: string[] = [];
  try {
    const cs = await releaseDueCaseStudies();
    caseStudies = cs.released;
    if (cs.released.length || cs.held.length) {
      console.info(`[sources] case studies released ${cs.released.length}, held ${cs.held.length}`, cs.held);
    }
  } catch (e) {
    console.error('[sources] releaseDueCaseStudies', e);
  }
  // Queued marketing campaigns too (lib/campaign-queue/worker.ts). Bounded to
  // about 40 seconds, which fits beside the 200-second ingest budget.
  const campaignQueue = await runCampaignQueue().catch((e) => {
    console.error('[sources] runCampaignQueue', e);
    return null;
  });
  if (campaignQueue?.campaigns) console.info('[sources] campaign queue', campaignQueue);
  // The LinkedIn page queue (lib/linkedin/queue.ts): moves missed slots,
  // publishes one approved post when its slot comes, drafts one new post.
  const linkedin = await runLinkedinQueue().catch((e) => {
    console.error('[sources] runLinkedinQueue', e);
    return null;
  });
  if (linkedin && (linkedin.published || linkedin.failed || linkedin.drafted || linkedin.moved)) console.info('[sources] linkedin queue', linkedin);
  // The ingest gets what is left of the route's 300 seconds after the steps
  // above (a LinkedIn draft can take a minute), never less than one minute.
  const budgetMs = Math.max(60_000, Math.min(200_000, 250_000 - (Date.now() - started)));
  const result = await runPendingJobs({ limit, sourceId, budgetMs });
  return NextResponse.json({ ok: true, seconds: Math.round((Date.now() - started) / 1000), released, caseStudies, campaignQueue, linkedin, ...result });
});
