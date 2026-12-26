// ============================================================================
// content/en/booking-bot.ts
// What our bot and our confirmation email say to a guest who booked on
// /en/book-meeting (lib/booking/telegram.ts, lib/booking/notify.ts). NEW
// ENGLISH COPY, mirrors `bot` and the email lines in content/fa/booking.ts.
// Plain text for Telegram: the bot sends no markup. The team notice stays
// Persian.
// ============================================================================

export const botEn = {
  linked: (name: string) => (name ? `Hi ${name}, your session is booked and the reminders will come to this chat.` : 'Your session is booked and the reminders will come to this chat.'),
  reminder24: 'Reminder: your consultation is in one day.',
  reminder1: 'Reminder: your consultation starts within the hour.',
  date: 'Date',
  time: (time: string, zone: string) => `${time}, ${zone} time`,
  ref: 'Booking reference',
  meet: 'Meeting link',
  meetInInvite: 'The Google Meet link is in the Google invitation in your email.',
  prepareTitle: 'To prepare for the session:',
  prepareMeet: 'Try Google Meet on the same device beforehand, and find a quiet place with a stable connection.',
  prepareStage: {
    revenue: 'A few key numbers for your business: monthly revenue, number of customers and team size.',
    mvp: 'A link or demo of your product, and any numbers you have from users or tests.',
    idea: 'Your idea in a few lines: what problem it solves, and for whom.',
    none: 'A short summary of your work history, education and skills.',
    investor: 'The investment range you have in mind and your overall plan.',
    'b2b-advisor': 'A short introduction to your practice and the kinds of cases you handle.',
    'b2b-agency': 'A short introduction to your firm and the kinds of cases you handle.',
    'b2b-incubator': 'A short introduction to your programme and the founders in it.',
    'b2b-company': 'A short introduction to the company and the roles or people you have in mind.',
    'b2b-other': 'A short introduction to your business and what you hope to get from working together.',
  } as Record<string, string>,
  prepareRoute: (label: string) => `Your questions about the ${label} route, in a short list.`,
  prepareUnsure: 'The two or three countries you are considering, and your questions about each.',
  prepareNoDocs: 'No documents or passport number are needed; please do not send them on Telegram.',
  remindersNext: 'We will send a reminder here one day and one hour before the session.',
  manage: 'Cancel or change the time:',
  contact: (telegram: string, whatsapp: string) => `Questions? Telegram ${telegram} · WhatsApp ${whatsapp}`,
  welcome:
    'Hello! This bot sends confirmations and reminders for VisaRoads consultations. To connect your session, press "Remind me on Telegram" on the booking confirmation page.',
  foreign: 'This booking is already connected to another Telegram account. If the booking is yours, please message our support.',
  inactive: 'This booking is no longer active; it was cancelled or its time has passed. To book again:',
  cancelled: 'Your session was cancelled.',
  rebook: 'To pick a new time:',
} as const;

/** English names for the destinations in the bot's prepare list (keys: lib/booking/schema.ts ROUTE_KEYS). */
export const ROUTE_NAMES_EN: Record<string, string> = {
  denmark: 'Denmark',
  netherlands: 'Netherlands',
  finland: 'Finland',
  estonia: 'Estonia',
  italy: 'Italy',
  spain: 'Spain',
  belgium: 'Belgium',
  bulgaria: 'Bulgaria',
  uk: 'UK',
  canada: 'Canada',
  usa: 'USA',
  chile: 'Chile',
  turkey: 'Turkey',
  australia: 'Australia',
  israel: 'Israel',
};

/** The confirmation email (sent only when Resend is configured; Google's invitation is always sent). */
export const emailEn = {
  subject: (ref: string) => `Your session is booked · ${ref}`,
  hello: (name: string) => (name ? `Hi ${name}, your session is booked.` : 'Your session is booked.'),
  ref: 'Booking reference',
  date: 'Date',
  time: 'Time',
  length: 'Length',
  lengthValue: '60 minutes · Google Meet',
  ideaLengthValue: '30 minutes · Google Meet',
  meet: 'The meeting link is in the Google invitation.',
  manage: 'Cancel or rebook',
  telegramLine: 'For reminders on Telegram, open this link and press "Start":',
  telegramButton: 'Remind me on Telegram',
  foot: 'VisaRoads Inc. · Ontario, Canada',
} as const;

/** The Google Calendar event (lib/booking/service.ts). */
export const eventEn = {
  title: (ref: string) => `VisaRoads consultation · ${ref}`,
  ideaTitle: (ref: string) => `VisaRoads idea assessment · ${ref}`,
  description: (ref: string, link: string) => [`Booking reference: ${ref}`, 'The Google Meet link is in this invitation.', `Cancel or rebook: ${link}`].join('\n'),
} as const;
