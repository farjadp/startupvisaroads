// ============================================================================
// /api/team-match
// GET  — what the team-match card on /fa/which-path shows: the admin-set
//        teams count, target countries and reply time (lib/team-match/settings).
// POST — one team-match request (lib/team-match/service): size cap, per-IP
//        daily limit, honeypot, zod, then a consent record and the request
//        in one transaction, then a short admin Telegram line.
// Website v2 only: with NEXT_PUBLIC_SITE_V2 off both answer 404, so the
// current site gains no endpoint. Never cached, never indexed.
// ============================================================================
import { NextResponse, type NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { getClientIp } from '@/lib/rateLimit';
import { isSiteV2 } from '@/lib/silk-road/site-v2';
import { loadTeamMatchSettings } from '@/lib/team-match/settings';
import { handleTeamMatch, MAX_BODY } from '@/lib/team-match/service';
import { sendAdminTelegram } from '@/lib/agent-reports/telegram';
import { COUNTRY_FA } from '@/content/fa/team-match';

export const dynamic = 'force-dynamic';

const HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: HEADERS });

export async function GET() {
  if (!isSiteV2()) return json({ error: 'not_found' }, 404);
  const s = await loadTeamMatchSettings(prisma);
  return json({ teams: s.teams, countries: s.countries.map((c) => COUNTRY_FA[c]), replyTime: s.replyTime });
}

export async function POST(req: NextRequest) {
  if (!isSiteV2()) return json({ error: 'not_found' }, 404);
  // Refuse a declared oversize body before reading it.
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY) return json({ error: 'too_large' }, 413);
  let raw = '';
  try {
    raw = await req.text();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const r = await handleTeamMatch(
    { ip: getClientIp(req), raw },
    {
      save: async (row) => {
        await prisma.$transaction(async (tx) => {
          await tx.consentRecord.create({
            data: { id: row.consentId, clientRef: `team-match:${row.id}`, scope: row.consentScope, signedAt: row.signedAt, recordedBy: 'web:/fa/which-path' },
          });
          await tx.teamMatchRequest.create({ data: { id: row.id, consentId: row.consentId, ...row.data } });
        });
      },
      notify: sendAdminTelegram,
    },
  );
  return json(r.body, r.status);
}
