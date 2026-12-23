// ============================================================================
// /admin/bookings — own bookings from /fa/book-meeting (spec 19-1 phase 2),
// read-only. The Telegram notice carries no contact details by design; they
// are here, behind the admin guard. Cancelling is done in Google Calendar
// (or by the visitor's own link).
// ============================================================================
import React from 'react';
import prisma from '@/lib/prisma';
import { ALL_HORIZON_OPTIONS, ROUTE_OPTIONS, ALL_STAGE_OPTIONS, labelOf } from '@/content/fa/booking-options';

import { priceFa } from '@/lib/idea/codes';
import IdeaOfferForm from '@/components/admin/IdeaOfferForm';
import { offerState } from '@/lib/idea/offer-store';

export const dynamic = 'force-dynamic';

const fmt = (d: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', dateStyle: 'medium', timeStyle: 'short' }).format(d);

export default async function BookingsPage() {
  let rows: Awaited<ReturnType<typeof prisma.booking.findMany>> = [];
  let warning: string | null = null;
  try {
    rows = await prisma.booking.findMany({
      where: { status: { in: ['CONFIRMED', 'CANCELLED'] } },
      orderBy: { startsAt: 'desc' },
      take: 100,
    });
  } catch (e) {
    console.error('admin/bookings: query failed', e);
    warning = 'Bookings are unavailable right now: the database did not answer.';
  }
  const now = Date.now();
  const offer = await offerState();

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h1 className="mb-2 font-serif text-4xl text-[#1a1a1a]">Bookings</h1>
        <p className="font-sans text-[#1a1a1a]/60">
          Own booking on /fa/book-meeting and /fa/idea-assessment/book. Times in Toronto. Contact details stay here; Telegram gets only the reference and the answers.
        </p>
      </div>
      <IdeaOfferForm state={offer} />
      {warning && <p className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{warning}</p>}
      {!warning && rows.length === 0 && <p className="text-[#1a1a1a]/60">No bookings yet.</p>}
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-[#1a1a1a]/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F2F0E9] text-xs uppercase text-[#1a1a1a]/60">
              <tr>
                <th className="p-3">When (Toronto)</th>
                <th className="p-3">Ref</th>
                <th className="p-3">Status</th>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Phone / WhatsApp</th>
                <th className="p-3">Telegram</th>
                <th className="p-3" dir="rtl">پاسخ‌ها</th>
                <th className="p-3" dir="rtl">یادداشت</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} id={b.ref} className={`scroll-mt-24 border-t border-[#1a1a1a]/5 align-top ${b.startsAt.getTime() < now ? 'text-[#1a1a1a]/50' : ''}`}>
                  <td className="whitespace-nowrap p-3">{fmt(b.startsAt)}<div className="text-xs text-[#1a1a1a]/50">{b.inviteeTz}</div></td>
                  <td className="whitespace-nowrap p-3 font-mono">{b.ref}</td>
                  <td className="p-3">{b.status === 'CANCELLED' ? 'Cancelled' : 'Confirmed'}{b.meetingType === 'idea' && <div className="whitespace-nowrap text-xs font-bold text-[#7C591D]" dir="rtl">ارزیابی ایده</div>}</td>
                  <td className="p-3" dir="auto">{b.name}</td>
                  <td className="p-3"><a className="underline" href={`mailto:${b.email}`}>{b.email}</a></td>
                  <td className="whitespace-nowrap p-3">{b.phone}{b.whatsapp !== b.phone && <div>WA {b.whatsapp}</div>}</td>
                  <td className="p-3">{b.telegram ? `@${b.telegram}` : '—'}{b.telegramChatId && <div className="text-xs text-[#1a1a1a]/50">Bot reminders on</div>}{b.meetUrl && <div><a className="text-xs underline" href={b.meetUrl}>Meet</a></div>}</td>
                  <td className="p-3" dir="rtl">
                    {labelOf(ROUTE_OPTIONS, b.route)} · {labelOf(ALL_STAGE_OPTIONS, b.stage)} · {labelOf(ALL_HORIZON_OPTIONS, b.horizon)}
                    {b.discountCode && <div className="mt-1 text-xs font-bold text-[#7C591D]">کد <bdi>{b.discountCode}</bdi>، مبلغ نهایی: {priceFa(b.priceAfter ?? 0)}</div>}
                  </td>
                  <td className="max-w-xs whitespace-pre-wrap p-3" dir="auto">{b.note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
