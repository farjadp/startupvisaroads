// ============================================================================
// /admin/contact-leads — messages from the contact form (/contact, /fa/contact),
// read-only, newest first. Every lead is saved here before the Telegram notice,
// so this list is complete even when Telegram was down ("Telegram: no").
// Behind the admin guard in proxy.ts, like the other admin pages.
// ============================================================================
import React from 'react';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const fmt = (d: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', dateStyle: 'medium', timeStyle: 'short' }).format(d);

const clip = (s: string | null, n = 220) => (!s ? '—' : s.length > n ? `${s.slice(0, n)}…` : s);

export default async function ContactLeadsPage() {
  let rows: Awaited<ReturnType<typeof prisma.contactLead.findMany>> = [];
  let warning: string | null = null;
  try {
    rows = await prisma.contactLead.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
  } catch (e) {
    console.error('admin/contact-leads: query failed', e);
    warning = 'Contact leads are unavailable right now: the database did not answer.';
  }

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h1 className="mb-2 font-serif text-4xl text-[#1a1a1a]">Contact leads <span dir="rtl" className="text-2xl text-[#1a1a1a]/60">(پیام‌های فرم تماس)</span></h1>
        <p className="font-sans text-[#1a1a1a]/60">
          The contact form on /contact and /fa/contact. Saved before Telegram is told, so nothing is lost when Telegram fails. Newest 200, times in Toronto.
        </p>
      </div>
      {warning && <p className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{warning}</p>}
      {!warning && rows.length === 0 && <p className="text-[#1a1a1a]/60">No contact leads yet.</p>}
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-[#1a1a1a]/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F2F0E9] text-xs uppercase text-[#1a1a1a]/60">
              <tr>
                <th className="p-3">When (Toronto)</th>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Phone</th>
                <th className="p-3" dir="rtl">هدف</th>
                <th className="p-3" dir="rtl">پیام</th>
                <th className="p-3">Telegram</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.id} className="border-t border-[#1a1a1a]/5 align-top">
                  <td className="whitespace-nowrap p-3">
                    {fmt(l.createdAt)}
                    <div className="text-xs text-[#1a1a1a]/50">{l.locale}{l.source ? ` · ${l.source}` : ''}</div>
                  </td>
                  <td className="p-3" dir="auto">
                    {l.name}
                    {l.company && <div className="text-xs text-[#1a1a1a]/50" dir="auto">{l.company}</div>}
                  </td>
                  <td className="p-3"><a className="underline" href={`mailto:${l.email}`}>{l.email}</a></td>
                  <td className="whitespace-nowrap p-3" dir="ltr">{l.phone || '—'}</td>
                  <td className="p-3" dir="auto">{l.objective || '—'}</td>
                  <td className="max-w-xs whitespace-pre-wrap p-3" dir="auto" title={l.brief ?? undefined}>{clip(l.brief)}</td>
                  <td className="whitespace-nowrap p-3">{l.telegramSent ? 'Yes' : <span className="font-bold text-red-700">No</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
