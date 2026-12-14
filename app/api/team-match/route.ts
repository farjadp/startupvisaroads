// ============================================================================
// /api/team-match
// GET  — what the team-match card on /fa/which-path shows: the admin-set
//        teams count, target countries and reply time (lib/team-match/settings).
// POST — one team-match request (lib/team-match/service): size cap (read as a
//        stream, never past MAX_BODY), honeypot, zod, site-wide and per-IP
//        daily limits counted in the database, then a consent record and the
//        request in one transaction, then a short, throttled admin Telegram line.
// Website v2 only: with NEXT_PUBLIC_SITE_V2 off both answer 404, so the
// current site gains no endpoint. Never cached, never indexed.
// ============================================================================
import { NextResponse, type NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { clientIpBucket } from '@/lib/client-ip';
import { readCapped } from '@/lib/read-capped';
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
  // Refuse a declared oversize body before reading it; then read at most MAX_BODY + 1 bytes whatever the header said.
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY) return json({ error: 'too_large' }, 413);
  const body = await readCapped(req.body, MAX_BODY);
  if (body === 'error') return json({ error: 'bad_request' }, 400);
  if (body === 'too_large') return json({ error: 'too_large' }, 413);
  const r = await handleTeamMatch(
    { ip: clientIpBucket(req.headers), raw: body },
    {
      countSince: (since, ipHash) => prisma.teamMatchRequest.count({ where: { createdAt: { gte: since }, ...(ipHash ? { ipHash } : {}) } }),
      save: async (row) => {
        await prisma.$transaction(async (tx) => {
          await tx.consentRecord.create({
            data: { id: row.consentId, clientRef: `team-match:${row.id}`, scope: row.consentScope, signedAt: row.signedAt, recordedBy: 'web:/fa/which-path' },
          });
          await tx.teamMatchRequest.create({ data: { id: row.id, consentId: row.consentId, ipHash: row.ipHash, ...row.data } });
        });
      },
      notify: sendAdminTelegram,
    },
  );
  return json(r.body, r.status);
}

