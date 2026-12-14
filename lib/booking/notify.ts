// ============================================================================
// lib/booking/notify.ts
// Server only. Who hears about a booking:
//  - the team's Telegram chat (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID, the
//    same chat the webinar action uses): reference, time, first name and the
//    three intake answers. No email, phone, note or link: those stay in the
//    database and /admin/bookings (spec 19-1 §11.4.3).
//  - the visitor, by our own Persian email, only if Resend is already
//    configured (RESEND_API_KEY or the marketing setting, plus
//    BOOKING_FROM_EMAIL or the marketing sender). Otherwise Google's
//    invitation is the only email, which is enough: it carries the Meet link
//    and the manage link.
// ============================================================================
import { flow } from '@/content/fa/booking';
import { HORIZON_OPTIONS, labelOf, ROUTE_OPTIONS, STAGE_OPTIONS } from '@/content/fa/booking-options';
import type { Notifier } from './service';
import { errorCode } from './calendar';
import type { BookingRow } from './store';
import { faGregorianDate, faJalaliDate, faTime } from './time';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const first = (name: string) => name.trim().split(/\s+/)[0] ?? '';

async function telegram(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Telegram HTTP ${res.status}`);
}

/** The team notice. Exported for the test that holds it free of contact data. */
export function teamNotice(b: BookingRow, kind: 'booked' | 'cancelled'): string {
  const when = (tz: string) => `${faJalaliDate(b.startsAt, tz)} (${faGregorianDate(b.startsAt, tz)}) ساعت ${faTime(b.startsAt, tz)}`;
  const head = kind === 'booked' ? `📅 رزرو تازه‌ی جلسه: ${b.ref}` : `❌ لغو جلسه: ${b.ref}`;
  return [
    head,
    '----------------------------------',
    `🕘 تورنتو: ${when('America/Toronto')}`,
    b.inviteeTz !== 'America/Toronto' ? `🌍 ${b.inviteeTz}: ${when(b.inviteeTz)}` : '',
    `👤 ${first(b.name)}`,
    `🧭 مقصد: ${labelOf(ROUTE_OPTIONS, b.route)}`,
    `💼 وضعیت: ${labelOf(STAGE_OPTIONS, b.stage)}`,
    `⏳ بازه: ${labelOf(HORIZON_OPTIONS, b.horizon)}`,
    `📝 یادداشت: ${b.note ? 'دارد' : 'ندارد'}`,
    '----------------------------------',
    'تماس‌ها و یادداشت: /admin/bookings',
  ]
    .filter(Boolean)
    .join('\n');
}

export function confirmationEmail(b: BookingRow, link: string): { subject: string; html: string } {
  const tz = b.inviteeTz;
  const date = `${faJalaliDate(b.startsAt, tz)} · ${faGregorianDate(b.startsAt, tz)}`;
  return {
    subject: `${flow.done.title} · ${b.ref}`,
    html: `<div dir="rtl" style="font-family:Tahoma,sans-serif;line-height:1.9;color:#1B2A44"><p>${esc(first(b.name))} عزیز، ${esc(flow.done.title)}.</p><p><strong>${esc(flow.done.ref)}:</strong> <bdi dir="ltr">${esc(b.ref)}</bdi><br><strong>${esc(flow.done.date)}:</strong> ${esc(date)}<br><strong>${esc(flow.done.time)}:</strong> ${esc(faTime(b.startsAt, tz))} (<bdi dir="ltr">${esc(tz)}</bdi>)<br><strong>${esc(flow.done.length)}:</strong> ${esc(flow.done.lengthValue)}</p><p>${esc(flow.done.meet)}</p><p><a href="${esc(link)}">${esc(flow.done.manage)}</a></p><p style="color:#555"><bdi dir="ltr">VisaRoads Inc.</bdi> · انتاریو، کانادا</p></div>`,
  };
}

async function email(b: BookingRow, link: string): Promise<void> {
  const { getMarketingSettings, sendEmail } = await import('@/lib/marketing');
  const s = await getMarketingSettings();
  const apiKey = process.env.RESEND_API_KEY || s.marketing_resend_api_key;
  const fromEmail = process.env.BOOKING_FROM_EMAIL || s.marketing_sender_email;
  if (!apiKey || !fromEmail) return; // not configured: Google's invitation is the email
  const { subject, html } = confirmationEmail(b, link);
  const r = await sendEmail({ to: b.email, subject, html, fromName: s.marketing_sender_name || 'VisaRoads', fromEmail, apiKey });
  if (r.error) throw new Error('resend-failed'); // the message can hold the address: never logged
}

/** The production notifier. Each channel fails on its own; none can undo a booking. */
export const liveNotifier: Notifier = {
  async booked(b, link) {
    const results = await Promise.allSettled([telegram(teamNotice(b, 'booked')), email(b, link)]);
    for (const r of results) if (r.status === 'rejected') console.error('[booking] notice failed:', errorCode(r.reason));
  },
  async cancelled(b) {
    await telegram(teamNotice(b, 'cancelled')).catch((e) => console.error('[booking] notice failed:', errorCode(e)));
  },
};
