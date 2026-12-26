// ============================================================================
// content/en/booking.ts
// NEW ENGLISH COPY, mirrors content/fa/booking.ts. Our own booking flow on
// /en/book-meeting (spec 19-1 phase 2), in the same shape as the Persian
// `flow`, `ZONE_NAMES`, `COMMON_ZONES` and `meetApps`, plus the page labels
// (same keys as `bookingLabels` in content/fa/silk-road-labels.ts).
// Facts come from the Persian flow (60-minute free Google Meet session, up to
// five companions, Telegram reminders a day and an hour before, retention
// months from config, recording notice) and the live English page
// (BookMeetingEn: welcome, privacy, free session, reminders, checklist,
// partners). No prices, no new claims. Client-safe: no content imports.
// ============================================================================
import type { flow as faFlow, meetApps as faMeetApps } from '../fa/booking';
import type { bookingLabels as faBookingLabels } from '../fa/silk-road-labels';

/** The Persian copy's shape with every literal widened to string (functions keep their parameters). */
export type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Widen<R>
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : T extends object
        ? { [K in keyof T]: Widen<T[K]> }
        : T;

export type FlowCopy = Widen<typeof faFlow>;
export type MeetAppsCopy = Widen<typeof faMeetApps>;
export type BookingLabelsCopy = Widen<typeof faBookingLabels>;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const flow: FlowCopy = {
  railLabel: 'Booking steps',
  steps: ['A few short questions', 'Meeting time', 'Your details', 'Review and confirm'],
  stepShort: ['Questions', 'Time', 'Details', 'Confirm'],
  stepDone: 'done',
  stepN: (i: number) => `Step ${i}`,
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  stepCurrent: 'Current step',
  railLocked: 'Complete the previous step first',
  /** Under the rail until step 4: the booking is made only by the last button. */
  confirmReminder: 'Remember: the session is booked only when you press "Confirm and book" on the last step.',
  notice: 'This session is an initial assessment; it does not guarantee a visa or an admission.',
  back: 'Back',
  prevStep: 'Previous step',

  intake: {
    title: 'A few short questions',
    lead: 'Three questions, one tap each. They help the session be about your situation from the first minute.',
    counter: (i: number, n: number) => `Question ${i} of ${n}`,
    route: 'Which destination interests you most?',
    doorTitle: 'Who is this session for?',
    doorPerson: 'For me',
    doorPersonDetail: 'A founder or professional, for my own route',
    doorBusiness: 'For my business',
    doorBusinessDetail: 'A consultant, agency, accelerator or company (B2B)',
    b2bRoute: 'Which destination do your clients or team look at most?',
    b2bStage: 'What kind of business are you?',
    b2bTopic: 'What should we talk about?',
    moreRoutes: 'Other destinations',
    moreRoutesCount: (n: number) => plural(n, 'more destination', 'more destinations'),
    stage: 'Which describes you today?',
    answersLabel: 'Your answers',
    change: 'Change',
    noteLabel: 'Anything you would like us to know before the session?',
    optional: 'optional',
    noteHint: 'Do not write passport numbers, financial details or personal documents. This text stays with us only.',
    noteCount: (n: number) => `${n} of 1,000 characters`,
    next: 'Next: choose a time',
    prefilled: (title: string) =>
      title ? `Your answers came from the route assessment (${title}). Change them if you need to.` : 'Your answers came from the route assessment. Change them if you need to.',
  },

  time: {
    title: 'Choose a meeting time',
    lead: 'A free 60-minute online session on Google Meet.',
    zoneLabel: 'Your time zone',
    /** Followed by the zone's name: "Times shown in Toronto". */
    zoneLine: 'Times shown in',
    nowThere: (t: string) => `now ${t}`,
    zoneChange: 'Change',
    attendTitle: 'Who you will meet',
    attendSure: 'In the session',
    attendMaybe: 'May join',
    attendNote: 'Depending on your route and question, one of these mentors may join too.',
    linkedin: 'LinkedIn',
    prevWeek: 'Previous week',
    nextWeek: 'Next week',
    weekRange: (a: string, b: string) => `${a} – ${b}`,
    zoneHint: 'Times are shown in this zone. Changing it does not move the meeting, only how the times are shown.',
    zoneCommon: 'Common',
    zoneAll: 'All time zones',
    daysLabel: 'Days',
    daysHint: 'Use the arrow keys to move between days.',
    dayFree: (n: number) => `${plural(n, 'free time', 'free times')}`,
    dayFull: 'full',
    dayOff: 'closed',
    emptyOff: 'We are closed on this day; no sessions are held.',
    dayToday: 'Today',
    slotsLabel: (day: string) => `Free times on ${day}`,
    slotEnd: (t: string) => `to ${t}`,
    nextDay: (day: string) => `First free day: ${day}`,
    empty: 'There are no free times on this day.',
    emptyWindow: 'There are no free times left in the coming days. Write to us on Telegram and we will arrange a time.',
    loading: 'Loading free times',
    error: 'The times could not be loaded.',
    errorLead: 'We could not reach the calendar. Try again, or book through Telegram or WhatsApp.',
    retry: 'Try again',
    useGoogle: 'Book another way',
    chosen: (when: string) => `Chosen time: ${when}`,
    toronto: (when: string) => `Toronto time: ${when}`,
    clocksLabel: 'The session time in two time zones',
    yourTime: 'Your time',
    teamTime: 'Our team',
    sameZone: 'Same as our team',
    day: 'day',
    night: 'night',
    zoneCheck: 'Somewhere else for the call? Change the time zone.',
    pickFirst: 'Choose a time first.',
    next: 'Next: your details',
  },

  details: {
    title: 'Your details',
    lead: 'To send the invitation and arrange this session.',
    required: 'required',
    name: 'Full name',
    email: 'Email',
    emailHint: 'The Google invitation with the meeting link comes to this address.',
    phone: 'Phone number',
    phoneHint: 'Choose your country and type the number without the leading zero, for example 416 555 0123',
    country: 'Country code',
    emailTypo: (s: string) => `Did you mean ${s}?`,
    emailTypoUse: 'Yes, use that',
    guests: 'Companions in the session (optional)',
    guestsHint: 'If a co-founder or another team member is joining, add their email; the Google invitation goes to them too. Up to 5 people.',
    guestN: (n: number) => `Companion ${n} email`,
    guestAdd: 'Add a companion',
    guestRemove: (n: number) => `Remove companion ${n}`,
    guestsFull: 'Up to 5 companions.',
    recordingTitle: 'The session is recorded',
    recording:
      'We record the session so we can come back to it later. We do not publish the recording without the permission of everyone who took part, and we do not share it with anyone. Your privacy is respected.',
    whatsappSame: 'My WhatsApp number is the same as my phone number',
    whatsapp: 'WhatsApp number',
    telegram: 'Telegram username',
    telegramHint: 'Type the username only, without @. After booking you get the session checklist on Telegram.',
    consent: 'I agree that VisaRoads Inc. keeps the information in this form only to arrange this session and to contact me.',
    /** Names every recipient (security review M3): Google, Telegram, Resend. */
    privacy: (months: number) =>
      `These services receive part of your information: Google (Calendar and Meet) gets your name and email and your companions' emails, to create the meeting and send the invitation; Telegram carries your booking to our team chat, with everything you entered, contact details and note included; Resend, our email service, gets your name and email if we send a confirmation email. Your information is kept for ${plural(months, 'month', 'months')} after the session and then deleted.`,
    privacyLink: 'Privacy policy',
    next: 'Next: review',
    errorsTitle: 'Please fix these',
  },

  errors: {
    name: 'Write your full name in letters, without digits or symbols.',
    email: 'Enter a valid email address, for example name@gmail.com',
    emailFake: 'This email looks temporary or invalid. Use an email you really check; the meeting invitation goes to this address.',
    guests: "Check your companions' emails: real addresses, no repeats, and not your own.",
    phone: 'Enter the number with its country code, for example +1 416 555 0123',
    whatsapp: 'Enter the WhatsApp number with its country code, or tick "same as my phone number".',
    telegram: 'A Telegram username is 5 to 32 Latin letters and digits, for example username',
    consent: 'To book, you need to agree to us keeping this information.',
    note: 'The note can be up to 1,000 characters.',
    route: 'Choose a destination.',
    stage: 'Choose your situation.',
    horizon: 'Choose a time frame.',
    start: 'Choose the meeting time again.',
    tz: 'Choose the time zone again.',
  },

  review: {
    title: 'Review and confirm',
    lead: 'Take one last look. When you confirm, the meeting is created in the calendar and Google sends the invitation.',
    passLabel: 'Draft ticket',
    notBooked: 'Not booked yet',
    barHint: 'One step left: confirm to book the session.',
    zoneMismatch: (country: string, zone: string) =>
      `Your phone number is from ${country}, but the times are shown in ${zone} time. If you'll be in ${country} for the call, change the time zone.`,
    zoneSwitch: (zone: string) => `Show in ${zone} time`,
    zonePick: 'Choose a time zone',
    zoneKeep: 'This is right',
    b2bKind: 'Kind of business',
    b2bTopic: 'Topic',
    when: 'Time',
    zone: 'Time zone',
    who: 'Name',
    email: 'Email',
    phone: 'Phone',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    guests: 'Companions',
    route: 'Destination',
    stage: 'Situation',
    horizon: 'Time frame',
    note: 'Note',
    none: '—',
    changeTime: 'Change time',
    changeDetails: 'Change details',
    changeAnswers: 'Change answers',
    confirm: 'Confirm and book',
    submitting: 'Booking…',
    taken: 'This time was just taken; please choose another.',
    failedTitle: 'The booking did not go through',
    failed: 'The meeting was not created and nothing was saved. Try again or write to us on Telegram.',
    rate: 'Too many requests. Try again in a few minutes.',
    invalid: 'A few things need fixing.',
    pendingTitle: 'The calendar was slow to answer',
    pending:
      'We do not know yet whether the meeting was created. If a Google invitation arrives within a few minutes, it was. You can press "Confirm and book" again; a second meeting will not be created.',
    existsTitle: 'This email already has several sessions booked',
    exists:
      'This email has reached the limit of upcoming sessions. To book another, cancel one with the "Cancel or rebook" link in its Google invitation, or write to us on Telegram.',
  },

  done: {
    sub: 'Session ticket',
    title: 'Your session is booked',
    lead: 'The Google invitation with the meeting link has been sent to your email.',
    ref: 'Booking reference',
    date: 'Date',
    time: 'Time',
    zone: 'Time zone',
    length: 'Length',
    lengthValue: '60 minutes · Google Meet',
    meet: 'The meeting link is in the Google invitation.',
    spam: 'If no email arrives within a few minutes, check your spam folder or let us know on Telegram.',
    ics: 'Add to calendar',
    icsHint: 'An .ics file for your phone or computer calendar',
    manage: 'Cancel or rebook',
    manageHint: 'This link is also in the invitation. Use it to cancel the session and pick a new time.',
    stub: 'See you soon',
  },

  manage: {
    title: 'Manage your booking',
    loading: 'Opening your booking',
    invalid: 'This link is not valid or was not copied in full. Write to us on Telegram and we will help.',
    cancelled: 'This session has been cancelled.',
    past: 'The time for this session has passed.',
    cancel: 'Cancel the session',
    cancelConfirm: 'Cancel the session? The Google invitation is cancelled too, and this cannot be undone.',
    cancelYes: 'Yes, cancel it',
    cancelNo: 'No, keep it',
    cancelling: 'Cancelling…',
    cancelledNow: 'The session is cancelled. Google will email you the cancellation.',
    cancelFailed: 'The cancellation did not go through. Try again or let us know on Telegram.',
    rebook: 'Book a new time',
    when: (date: string, time: string) => `${date}, ${time}`,
    hello: (name: string) => (name ? `${name}, your booking:` : 'Your booking:'),
    close: 'Close',
    timeRange: (a: string, b: string) => `${a} – ${b}`,
    stateBooked: 'Booked',
    stateCancelled: 'Cancelled',
    statePast: 'Past',
  },

  closed: {
    title: 'Online booking is full for today',
    lead: 'Online booking has reached its limit for today. Write to us on Telegram and we will arrange a time, or come back tomorrow.',
    telegram: 'Write on Telegram',
  },

  unavailable: {
    title: 'Online booking is temporarily unavailable',
    lead: 'Message us on Telegram or WhatsApp and we will arrange a time together.',
    telegram: 'Message on Telegram',
    whatsapp: 'Message on WhatsApp',
  },

  telegram: {
    checklistTitle: 'Get the session checklist on Telegram',
    checklistFor: (handle: string) => `For @${handle}: press the button and send "Start" to our bot. Telegram does not let a bot message you before that.`,
    button: 'Reminders on Telegram',
    hint: 'Our bot confirms the session there and reminds you a day and an hour before it.',
    emailLine: 'To get reminders on Telegram, open this link and press "Start":',
    icsLine: 'Reminders on Telegram:',
  },

  noscript: 'Booking on this page needs JavaScript. Without it, message us on Telegram or WhatsApp to arrange a time.',
  eventTitle: (ref: string) => `VisaRoads consultation · ${ref}`,
};

/** English names for the common zones in the select (the rest show their IANA id). Same keys as the Persian list. */
export const ZONE_NAMES: Record<string, string> = {
  'America/Toronto': 'Toronto',
  'America/Vancouver': 'Vancouver',
  'America/Montreal': 'Montreal',
  'America/Halifax': 'Halifax',
  'America/Edmonton': 'Edmonton',
  'America/New_York': 'New York',
  'America/Los_Angeles': 'Los Angeles',
  'Europe/London': 'London',
  'Europe/Amsterdam': 'Amsterdam',
  'Europe/Copenhagen': 'Copenhagen',
  'Europe/Berlin': 'Berlin',
  'Europe/Paris': 'Paris',
  'Europe/Madrid': 'Madrid',
  'Europe/Rome': 'Rome',
  'Europe/Stockholm': 'Stockholm',
  'Europe/Helsinki': 'Helsinki',
  'Europe/Tallinn': 'Tallinn',
  'Europe/Istanbul': 'Istanbul',
  'Asia/Dubai': 'Dubai',
  'Asia/Tehran': 'Tehran',
  'Asia/Baku': 'Baku',
  'Asia/Yerevan': 'Yerevan',
  'Asia/Tbilisi': 'Tbilisi',
  'Australia/Sydney': 'Sydney',
};

/** Shown first in the select: Toronto (our business zone) and the North American zones, then Europe and the rest. */
export const COMMON_ZONES = Object.keys(ZONE_NAMES);

/** After booking: get Google Meet ready. */
export const meetApps: MeetAppsCopy = {
  title: 'Get Google Meet ready beforehand',
  hint: 'On a phone you need the Google Meet app; on a computer the browser is enough.',
  ios: 'iPhone',
  android: 'Android',
  web: 'Meet in the browser',
};

/**
 * Page labels for /en/book-meeting (same keys as the Persian bookingLabels).
 * Welcome, privacy box, free session, reminders, checklist and help block are
 * the live English page's words (BookMeetingEn in app/[locale]/(public)/book-meeting/page.tsx).
 */
export const bookingLabels: BookingLabelsCopy = {
  h1: 'Book a meeting',
  crumbHome: 'Home',
  crumb: 'Book a meeting',
  stepsLabel: 'Booking steps',
  steps: ['Meeting time', 'Details', 'Confirm'],
  remembered: (title: string) => `Your suggested route: ${title}`,

  chips: ['Online Meeting', 'Free 60 Min Appointments', 'Google Meet info added after booking'],

  workspaceTitle: 'Choose a day and time for the session',
  clocksLabel: 'Time right now',
  zones: [
    { id: 'Asia/Tehran', label: 'Tehran' },
    { id: 'America/Toronto', label: 'Toronto' },
    { id: 'Europe/Helsinki', label: 'Helsinki' },
  ],
  workingHours: 'Working hours',
  clockNote: 'Calendar times are shown in your device time zone.',
  frameTitle: 'Booking calendar for a free consultation',
  open: 'Open the calendar',
  opening: 'The calendar is opening',
  tag: 'Google Calendar · opens on click',
  thirdParty: "Opening the calendar loads Google's booking page. Google receives the name and email you enter there to create the meeting and send the invitation.",
  slow: 'Calendar not opening? Open the booking page in a new tab or book on Telegram.',
  newTab: 'Booking page in a new tab',
  newWindow: '(opens in a new window)',
  skipFrame: 'Skip the calendar',
  alternatives: 'Other ways to book',
  telegram: 'Book on Telegram',
  whatsapp: 'WhatsApp',

  asideTitle: 'What happens in this session?',
  asideLead: 'Come prepared, and we will give you an honest read on your situation and the route that fits it.',
  asideList: ['Free · 60 minutes · online on Google Meet', 'The focus is on getting your business ready', 'No legal advice and no immigration case filing'],
  asideAlt: 'Four members of the VisaRoads team on a video call',
  asideFoot: 'Not sure which route yet?',
  momentsTitle: 'Our sessions and events',
  momentsLead: 'Most of our work happens online; these are a few moments from sessions with teams and from events we have taken part in.',

  ticketSub: 'After booking',
  ticketTitle: 'This is what arrives in your inbox',
  ticketMeta: [
    { k: 'Invitation', v: 'From Google Calendar' },
    { k: 'Meeting link', v: 'Google Meet, inside the invitation' },
    { k: 'Length', v: '60 minutes' },
  ],
  ticketNotice: 'If no email arrives within a few minutes, check your spam folder or let us know on Telegram.',
  ticketStub: 'Google sends you this ticket',

  welcomeTitle: 'Hello, my dear friend.',
  welcome:
    'Thank you for trusting us. We will do our best to provide the right answer to your needs. The information collected from you will be used strictly for your purposes and no one will disturb you.',
  privacyBox:
    'We assure you that your privacy is your most valuable asset and a red line for us. Even many of our colleagues at Data Processors (the parent company) will not have access to this information.',
  freeTitle: 'Consultation sessions are free',
  free: 'There is no charge for a consultation session. Pick a time in the calendar, come prepared, and we will give you an honest read on your situation and the route that fits it.',
  freeItem: 'One-hour online session, no fee',
  partners: { before: 'Immigration firms and partners: book on the ', link: 'partner page', middle: ', or email ', after: '' },
  remindersTitle: 'Important Reminders',
  reminders: [
    { k: 'Mentorship only:', v: 'We are startup mentors. We have never claimed to be lawyers or immigration agencies.' },
    { k: 'Platform:', v: 'All meetings are held on the Google Meet platform.' },
    {
      k: 'Privacy & Recording:',
      v: 'Meetings are recorded. Neither we nor you are allowed to publish these meetings. Publishing without permission will definitely result in legal action. The privacy of all participants is strictly respected.',
    },
  ],
  checklistTitle: 'Your checklist for a successful meeting',
  checklist: [
    'Always check your email and ensure emails are from us.',
    'The meeting link will be sent automatically by Google.',
    'Be present exactly at the time you book.',
    'Provide us with correct and accurate information.',
  ],
  helpTitle: 'Need assistance?',
  phone: 'Phone',
  whatsappChat: 'Chat with us on WhatsApp',
  email: 'Email',
  telegramSupport: 'Telegram',
  youtube: 'YouTube',
  webinar: 'Webinar registration',
  webinarLead: 'Prefer a free group session?',
};

/**
 * English captions for the shipped team photos (lib/team-photos.ts STATIC_MOMENTS, by URL).
 * Admin photos carry Persian captions: on the English page an unknown Persian caption is dropped (see momentsForEn).
 */
export const MOMENT_CAPTIONS: Record<string, string> = {
  '/img/moments/team-call.webp': "The mentor team's weekly meeting",
  '/img/moments/elevate-badge.webp': 'Elevate Festival, Toronto',
  '/img/moments/founders-call.webp': "An online session with a team's founders",
  '/img/moments/event-group.webp': 'At an entrepreneurship event in Canada',
  '/img/moments/program-call.webp': "A meeting with an accelerator's programme director",
  '/img/moments/studio.webp': 'Sessions are held online',
  '/img/moments/elevate-techstars.webp': 'Elevate, with the head of Techstars Toronto',
  '/img/moments/community-event.webp': "An online founders' community event",
  '/img/moments/mentors-call-2.webp': "Mentors working on a team's case",
  '/img/moments/schulich-event.webp': 'An event at the Schulich School of Business',
  '/img/moments/google-office.webp': "Google's office in Toronto",
  '/img/moments/elevate-investor.webp': 'Elevate, with an investor',
  '/img/moments/daily-call.webp': 'A daily session with a team',
  '/img/moments/program-cohort.webp': 'A group session of an accelerator programme',
  '/img/moments/mentors-call.webp': 'A mentors meeting',
  '/img/moments/elevate-backdrop.webp': 'Elevate Festival',
};

/** The photos with English captions: known ones translated, other Persian captions dropped. */
export function momentsForEn<T extends { url: string; caption: string }>(photos: T[]): T[] {
  return photos.map((p) => ({ ...p, caption: MOMENT_CAPTIONS[p.url] ?? (/[؀-ۿ]/.test(p.caption) ? '' : p.caption) }));
}
