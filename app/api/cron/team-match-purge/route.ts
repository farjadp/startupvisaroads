// ============================================================================
// GET /api/cron/team-match-purge
// Daily maintenance of investor team-match requests: deletes rows older than
// TEAM_MATCH_RETENTION_MONTHS (default 12; the consent line promises it),
// each with its ConsentRecord when nothing else links to that record.
// Logic and tests: lib/team-match/purge.ts.
// Auth as the other cron routes: Bearer CRON_SECRET or an admin session.
// ============================================================================
import { NextRequest, NextResponse } from 'next/server';
import { withCronAlert } from '@/lib/cron-guard';
import { authorisedCron } from '@/lib/cron-auth';
import prisma from '@/lib/prisma';
import { prismaPurgeStore, purgeTeamMatches } from '@/lib/team-match/purge';

export const dynamic = 'force-dynamic';

export const GET = withCronAlert('team-match-purge', async (req: NextRequest) => {
  if (!(await authorisedCron(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const result = await purgeTeamMatches({ store: prismaPurgeStore(prisma) });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    // Error name/code only: a database error can echo the values it was given.
    const code = (e as { code?: unknown })?.code;
    console.error('[team-match] purge failed:', typeof code === 'string' ? code : e instanceof Error ? e.name : 'error');
    return NextResponse.json({ ok: false }, { status: 500 });
  }
});
