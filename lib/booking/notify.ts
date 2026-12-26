// ============================================================================
// lib/booking/notify.ts
// Server only. Who hears about a booking:
//  - the team's Telegram chat (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID, the
//    same chat the webinar action uses): everything the visitor entered —
//    full name, email, phone, WhatsApp, Telegram handle, guests, the intake
//    answers and the note — plus the Meet link and a link to the row in
//    /en/admin/bookings. Farjad asked for the full form here on 26 Dec 2026
//    (this replaces spec 19-1 §11.4.3, which kept contact data out).
//  - the guest on Telegram when the booking is cancelled, if they linked
//    their chat with «یادآوری در تلگرام» (lib/booking/telegram.ts).
//  - the visitor, by our own email (Persian for a guest in Iran, English
//    for everyone else: guestLang), only if Resend is already
//    configured (RESEND_API_KEY or the marketing setting, plus
//    BOOKING_FROM_EMAIL or the marketing sender). Otherwise Google's
//    invitation is the only email, which is enough: it carries the Meet link
//    and the manage link.
// ============================================================================
import { flow as consultFlow } from '@/content/fa/booking';
import { ideaBooking } from '@/content/fa/idea-booking';
import { SITE_URL } from '@/lib/seo';
import { ALL_HORIZON_OPTIONS, ALL_STAGE_OPTIONS, labelOf, ROUTE_OPTIONS } from '@/content/fa/booking-options';
import { guestLang, isBusinessKey } from './schema';
import { priceFa } from '@/lib/idea/codes';
import type { Notifier } from './service';
import { errorCode } from './calendar';
import type { BookingRow } from './store';
import { enDate, enTime, faGregorianDate, faJalaliDate, faTime } from './time';
import { emailEn } from '@/content/en/booking-bot';
import { botApiSend, guestCancelledText } from './telegram';
import { telegramStartUrl } from './token';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const first = (name: string) => name.trim().split(/\s+/)[0] ?? '';

/** One message from our bot; a failure throws a short code (never a message that could hold data). */
async function telegram(chatId: string | undefined | null, text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !chatId) return;
  const r = await botApiSend(token)(chatId, text);
  if (!r.ok) throw Object.assign(new Error('telegram'), { code: `telegram-${r.code}` });
}

/** The team notice. Exported for the test that holds it free of contact data. */
export function teamNotice(b: BookingRow, kind: 'booked' | 'cancelled', siteUrl: string = SITE_URL): string {
  const when = (tz: string) => `${faJalaliDate(b.startsAt, tz)} (${faGregorianDate(b.startsAt, tz)}) ساعت ${faTime(b.startsAt, tz)}`;
  const head = kind === 'booked' ? `📅 رزرو تازه‌ی جلسه: ${b.ref}` : `❌ لغو جلسه: ${b.ref}`;
  const idea = b.meetingType === 'idea';
  return [
    head,
    idea ? '💡 ارزیابی ایده، ۳۰ دقیقه' : '',
    '----------------------------------',
    `🕘 تورنتو: ${when('America/Toronto')}`,
    b.inviteeTz !== 'America/Toronto' ? `🌍 ${b.inviteeTz}: ${when(b.inviteeTz)}` : '',
    `👤 ${b.name}`,
    `📧 ${b.email}`,
    `📞 ${b.phone}`,
    b.whatsapp && b.whatsapp !== b.phone ? `💬 واتساپ: ${b.whatsapp}` : b.whatsapp ? '💬 واتساپ: همین شماره' : '',
    b.telegram ? `✈️ تلگرام: ${b.telegram}` : '',
    b.guests ? `👥 مهمان‌ها: ${b.guests.split(',').filter(Boolean).join('، ')}` : '',
    b.locale === 'en' ? '🌐 رزرو از سایت انگلیسی؛ جلسه به انگلیسی' : '',
    `✉️ دعوت‌نامه و ایمیل مهمان: ${guestLang(b.inviteeTz) === 'fa' ? 'فارسی (از ایران)' : 'انگلیسی (خارج از ایران)'}`,
    isBusinessKey(b.stage) ? '🏢 B2B: جلسه برای یک کسب‌وکار یا همکار' : '',
    `🧭 مقصد: ${labelOf(ROUTE_OPTIONS, b.route)}`,
    isBusinessKey(b.stage) ? `🏢 نوع کسب‌وکار: ${labelOf(ALL_STAGE_OPTIONS, b.stage)}` : `💼 وضعیت: ${labelOf(ALL_STAGE_OPTIONS, b.stage)}`,
    idea ? `📦 پکیج: ${labelOf(ALL_HORIZON_OPTIONS, b.horizon)}` : isBusinessKey(b.horizon) ? `💬 موضوع: ${labelOf(ALL_HORIZON_OPTIONS, b.horizon)}` : `⏳ بازه: ${labelOf(ALL_HORIZON_OPTIONS, b.horizon)}`,
    b.discountCode ? `🏷 کد تخفیف: ${b.discountCode}، مبلغ نهایی: ${priceFa(b.priceAfter ?? 0)}` : '',
    b.note ? `📝 یادداشت:\n${b.note}` : '📝 یادداشت: ننوشته',
    `🎥 Meet: ${b.meetUrl ?? 'در دعوت‌نامه‌ی گوگل'}`,
    b.telegramChatId ? '🔔 یادآوری تلگرام: وصل است' : '',
    '----------------------------------',
    `تماس‌ها و یادداشت: ${siteUrl.replace(/\/$/, '')}/en/admin/bookings#${b.ref}`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** The English email for a booking made on /en/book-meeting. */
function confirmationEmailEn(b: BookingRow, link: string, telegramUrl: string | null): { subject: string; html: string } {
  const tz = b.inviteeTz;
  const E = emailEn;
  const tg = telegramUrl ? `<p>${esc(E.telegramLine)}<br><a href="${esc(telegramUrl)}">${esc(E.telegramButton)}</a></p>` : '';
  return {
    subject: E.subject(b.ref),
    html: `<div dir="ltr" style="font-family:Arial,sans-serif;line-height:1.7;color:#1B2A44"><p>${esc(E.hello(first(b.name)))}</p><p><strong>${esc(E.ref)}:</strong> ${esc(b.ref)}<br><strong>${esc(E.date)}:</strong> ${esc(enDate(b.startsAt, tz))}<br><strong>${esc(E.time)}:</strong> ${esc(enTime(b.startsAt, tz))} (${esc(tz)})<br><strong>${esc(E.length)}:</strong> ${esc(b.meetingType === 'idea' ? E.ideaLengthValue : E.lengthValue)}</p><p>${esc(E.meet)}</p><p><a href="${esc(link)}">${esc(E.manage)}</a></p>${tg}<p style="color:#555">${esc(E.foot)}</p></div>`,
  };
}

export function confirmationEmail(b: BookingRow, link: string, telegramUrl: string | null = null): { subject: string; html: string } {
  if (guestLang(b.inviteeTz) === 'en') return confirmationEmailEn(b, link, telegramUrl);
  const flow = b.meetingType === 'idea' ? ideaBooking.flow : consultFlow;
  const tz = b.inviteeTz;
  const tg = telegramUrl ? `<p>${esc(flow.telegram.emailLine)}<br><a href="${esc(telegramUrl)}">${esc(flow.telegram.button)}</a></p>` : '';
  const date = `${faJalaliDate(b.startsAt, tz)} · ${faGregorianDate(b.startsAt, tz)}`;
  return {
    subject: `${flow.done.title} · ${b.ref}`,
    html: `<div dir="rtl" style="font-family:Tahoma,sans-serif;line-height:1.9;color:#1B2A44"><p>${esc(first(b.name))} عزیز، ${esc(flow.done.title)}.</p><p><strong>${esc(flow.done.ref)}:</strong> <bdi dir="ltr">${esc(b.ref)}</bdi><br><strong>${esc(flow.done.date)}:</strong> ${esc(date)}<br><strong>${esc(flow.done.time)}:</strong> ${esc(faTime(b.startsAt, tz))} (<bdi dir="ltr">${esc(tz)}</bdi>)<br><strong>${esc(flow.done.length)}:</strong> ${esc(flow.done.lengthValue)}</p><p>${esc(flow.done.meet)}</p><p><a href="${esc(link)}">${esc(flow.done.manage)}</a></p>${tg}<p style="color:#555"><bdi dir="ltr">VisaRoads Inc.</bdi> · انتاریو، کانادا</p></div>`,
  };
}

async function email(b: BookingRow, link: string): Promise<void> {
  const { getMarketingSettings, sendEmail } = await import('@/lib/marketing');
  const s = await getMarketingSettings();
  const apiKey = process.env.RESEND_API_KEY || s.marketing_resend_api_key;
  const fromEmail = process.env.BOOKING_FROM_EMAIL || s.marketing_sender_email;
  if (!apiKey || !fromEmail) return; // not configured: Google's invitation is the email
  const { subject, html } = confirmationEmail(b, link, telegramStartUrl(b.id));
  const r = await sendEmail({ to: b.email, subject, html, fromName: s.marketing_sender_name || 'VisaRoads', fromEmail, apiKey });
  if (r.error) throw new Error('resend-failed'); // the message can hold the address: never logged
}

/** The production notifier. Each channel fails on its own; none can undo a booking. */
export const liveNotifier: Notifier = {
  async booked(b, link) {
    const results = await Promise.allSettled([telegram(process.env.TELEGRAM_CHAT_ID, teamNotice(b, 'booked')), email(b, link)]);
    for (const r of results) if (r.status === 'rejected') console.error('[booking] notice failed:', errorCode(r.reason));
  },
  async cancelled(b) {
    const results = await Promise.allSettled([
      telegram(process.env.TELEGRAM_CHAT_ID, teamNotice(b, 'cancelled')),
      telegram(b.telegramChatId, guestCancelledText(b, SITE_URL)),
    ]);
    for (const r of results) if (r.status === 'rejected') console.error('[booking] notice failed:', errorCode(r.reason));
  },
};
