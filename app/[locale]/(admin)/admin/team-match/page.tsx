// ============================================================================
// Admin: /[locale]/admin/team-match
// Investor team-matching requests from /fa/which-path (website v2): the list
// by status, one request in full (?id=), status changes and notes, and the
// settings the public card shows. Middleware guards /admin; this page and
// every action re-check the session. Nothing is deleted by hand: requests are
// deleted automatically 12 months after they arrive (lib/team-match/purge.ts).
// ============================================================================
import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-guard';
import prisma from '@/lib/prisma';
import { STATUSES, type TeamMatchStatus } from '@/lib/team-match/options';
import { loadTeamMatchSettings, openStartupCountries } from '@/lib/team-match/settings';
import { COUNTRY_FA, TEAM_MATCH_STATUS_LABEL, teamMatch as C } from '@/content/fa/team-match';
import { NotesEditor, SettingsForm, StatusSwitch } from '@/components/admin/team-match/TeamMatchControls';

export const dynamic = 'force-dynamic';

const PAGE = 50;
const fmt = (d: Date) => d.toISOString().slice(0, 16).replace('T', ' ');
const list = (raw: string): string[] => {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
};
const countryLabel = (c: string) => (c === 'any' ? C.language.any : (COUNTRY_FA as Record<string, string>)[c] ?? c);
const STATUS_OPTIONS = STATUSES.map((s) => ({ id: s, label: TEAM_MATCH_STATUS_LABEL[s] }));

/** One request with its consent record's dates (signed, revoked). */
const findOne = (id: string) =>
  prisma.teamMatchRequest.findUnique({ where: { id }, include: { consent: { select: { signedAt: true, revokedAt: true, revokedReason: true } } } });

function href(status: string | null, id?: string) {
  const p = new URLSearchParams();
  if (status) p.set('status', status);
  if (id) p.set('id', id);
  const s = p.toString();
  return `/en/admin/team-match${s ? `?${s}` : ''}`;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-3 border-b border-[#1a1a1a]/5 py-2 text-sm last:border-0">
      <dt className="text-[#1a1a1a]/50">{label}</dt>
      <dd dir="auto" className="text-start text-[#1a1a1a]">
        {children}
      </dd>
    </div>
  );
}

export default async function AdminTeamMatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  // Middleware already guards /admin; the page checks again before reading any request.
  try {
    await requireAdmin();
  } catch {
    redirect(`/${locale}/admin/login`);
  }
  const sp = await searchParams;
  const status = typeof sp.status === 'string' && (STATUSES as readonly string[]).includes(sp.status) ? (sp.status as TeamMatchStatus) : null;
  const id = typeof sp.id === 'string' ? sp.id.slice(0, 64) : null;

  const settings = await loadTeamMatchSettings(prisma);
  const options = openStartupCountries().map((c) => ({ code: c, name: COUNTRY_FA[c] }));

  let rows: Awaited<ReturnType<typeof prisma.teamMatchRequest.findMany>> | null = null;
  let counts: Record<string, number> = {};
  let one: Awaited<ReturnType<typeof findOne>> = null;
  try {
    const [r, grouped, single] = await Promise.all([
      prisma.teamMatchRequest.findMany({ where: status ? { status } : {}, orderBy: { createdAt: 'desc' }, take: PAGE }),
      prisma.teamMatchRequest.groupBy({ by: ['status'], _count: { _all: true } }),
      id ? findOne(id) : Promise.resolve(null),
    ]);
    rows = r;
    counts = Object.fromEntries(grouped.map((g) => [g.status, g._count._all]));
    one = single;
  } catch (e) {
    console.error('admin/team-match: query failed', e instanceof Error ? e.name : 'error');
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h1 className="mb-2 font-serif text-4xl text-[#1a1a1a]">Team matching</h1>
        <p className="max-w-3xl font-sans text-[#1a1a1a]/60">
          Readers of the route map who chose «سرمایه‌ای دارم…» and asked to be introduced to a team. Each one agreed to be contacted and to an anonymised profile being shown to a team before any
          introduction (consent record linked). Never share a name or contact detail with a team before the reader agrees to that specific introduction.
        </p>
      </div>

      {!rows ? (
        <p className="mb-10 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">The requests are unavailable right now: the database did not answer.</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Link href={href(null)} className={`rounded-full px-3 py-1 text-sm ${!status ? 'bg-[#1a1a1a] text-[#CCFF00]' : 'bg-white text-[#1a1a1a]/70 hover:text-[#1a1a1a]'}`}>
              All ({total})
            </Link>
            {STATUSES.map((s) => (
              <Link key={s} href={href(s)} className={`rounded-full px-3 py-1 text-sm ${status === s ? 'bg-[#1a1a1a] text-[#CCFF00]' : 'bg-white text-[#1a1a1a]/70 hover:text-[#1a1a1a]'}`}>
                {TEAM_MATCH_STATUS_LABEL[s]} ({counts[s] ?? 0})
              </Link>
            ))}
          </div>

          {one && (
            <section aria-labelledby="tm-one" className="mb-8 rounded-2xl border border-[#1a1a1a]/10 bg-white p-6 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 id="tm-one" className="font-serif text-2xl text-[#1a1a1a]">
                  {one.name}
                </h2>
                <Link href={href(status)} className="text-sm underline">
                  Close
                </Link>
              </div>
              <StatusSwitch id={one.id} current={one.status} statuses={STATUS_OPTIONS} />
              <dl className="mt-4">
                <Row label="Received">{fmt(one.createdAt)} UTC</Row>
                <Row label="Budget">{C.budget.options[one.budget as keyof typeof C.budget.options] ?? one.budget}</Row>
                <Row label="Role">{C.role.options[one.role as keyof typeof C.role.options] ?? one.role}</Row>
                <Row label="Skills">{list(one.skills).map((s) => C.skills.options[s as keyof typeof C.skills.options] ?? s).join('، ')}</Row>
                {one.skillsNote && <Row label="Skills note">{one.skillsNote}</Row>}
                <Row label="English">{C.language.englishOptions[one.english as keyof typeof C.language.englishOptions] ?? one.english}</Row>
                {one.otherLanguages && <Row label="Other languages">{one.otherLanguages}</Row>}
                <Row label="Countries">{list(one.countries).map(countryLabel).join('، ')}</Row>
                <Row label="Timeline">{C.timeline.options[one.timeline as keyof typeof C.timeline.options] ?? one.timeline}</Row>
                <Row label="Passport (map)">{one.passport ?? '—'}</Row>
                <Row label="Persona (map)">{one.persona ?? '—'}</Row>
                <Row label="Telegram">{one.telegram ?? '—'}</Row>
                <Row label="Email">{one.email ?? '—'}</Row>
                <Row label="WhatsApp">{one.whatsapp ?? '—'}</Row>
                {one.notes && <Row label="Reader's notes">{one.notes}</Row>}
                {one.source && <Row label="Came from">{one.source}</Row>}
                <Row label="Consent record">
                  {one.consentId ?? '—'}
                  {one.consent && ` · signed ${fmt(one.consent.signedAt)} UTC`}
                </Row>
                <Row label="Consent revoked">
                  {one.consent?.revokedAt ? (
                    <span className="font-semibold text-red-700">
                      {fmt(one.consent.revokedAt)} UTC{one.consent.revokedReason ? ` · ${one.consent.revokedReason}` : ''}. Do not contact or introduce.
                    </span>
                  ) : (
                    'No'
                  )}
                </Row>
              </dl>
              <div className="mt-5">
                <NotesEditor id={one.id} initial={one.adminNotes ?? ''} />
              </div>
            </section>
          )}
          {id && !one && <p className="mb-6 text-sm text-[#1a1a1a]/60">That request was not found.</p>}

          {rows.length === 0 ? (
            <div className="mb-12 rounded-2xl border border-dashed border-[#1a1a1a]/15 bg-white/60 p-10 text-center text-sm text-[#1a1a1a]/60">No requests{status ? ' with this status' : ' yet'}.</div>
          ) : (
            <div className="mb-12 overflow-x-auto rounded-2xl border border-[#1a1a1a]/5 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#1a1a1a]/10 text-xs uppercase tracking-wider text-[#1a1a1a]/50">
                  <tr>
                    <th className="px-4 py-3">Received</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Budget</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Countries</th>
                    <th className="px-4 py-3">Timeline</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className={`border-b border-[#1a1a1a]/5 last:border-0 ${one?.id === r.id ? 'bg-[#CCFF00]/20' : ''}`}>
                      <td className="whitespace-nowrap px-4 py-3 text-[#1a1a1a]/70">{fmt(r.createdAt)}</td>
                      <td className="px-4 py-3 font-medium">
                        <Link href={href(status, r.id)} className="underline">
                          {r.name}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#1a1a1a]/70" dir="rtl">
                        {C.budget.options[r.budget as keyof typeof C.budget.options] ?? r.budget}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#1a1a1a]/70" dir="rtl">
                        {C.role.options[r.role as keyof typeof C.role.options] ?? r.role}
                      </td>
                      <td className="px-4 py-3 text-[#1a1a1a]/70">{list(r.countries).join(', ')}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#1a1a1a]/70" dir="rtl">
                        {C.timeline.options[r.timeline as keyof typeof C.timeline.options] ?? r.timeline}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.status === 'NEW' ? 'bg-[#CCFF00] text-[#1a1a1a]' : 'bg-[#1a1a1a]/5 text-[#1a1a1a]/70'}`}>
                          {TEAM_MATCH_STATUS_LABEL[r.status as TeamMatchStatus] ?? r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <section aria-labelledby="tm-settings">
        <h2 id="tm-settings" className="mb-1 font-serif text-2xl text-[#1a1a1a]">
          What the card says
        </h2>
        <p className="mb-4 text-sm text-[#1a1a1a]/60">
          The card on /fa/which-path (website v2, investor persona) shows these. Nothing is invented: with no number set it uses the general line. Retention: requests are deleted
          automatically 12 months after they arrive, with their consent record (the daily team-match-purge job).
        </p>
        <SettingsForm teams={settings.teams} countries={settings.countries} replyTime={settings.replyTime} options={options} />
      </section>
    </div>
  );
}
