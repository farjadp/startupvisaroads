'use client';
// ============================================================================
// components/silk-road/booking/own/copy.tsx
// The own-booking flow's words and formatters, per language. The DEFAULT is
// the Persian bundle (content/fa/booking.ts, Jalali dates with the Gregorian
// beside them, Persian digits, Saturday-first weeks, RTL), so /fa renders
// exactly as before without a provider. /en/book-meeting wraps the flow in
// <BookingCopyProvider locale="en"> (a locale, not the bundle: functions do
// not cross the server/client boundary).
// ============================================================================
import React, { createContext, useContext } from 'react';
import { flow as faFlow, ZONE_NAMES as faZones, COMMON_ZONES as faCommon, meetApps as faMeet } from '@/content/fa/booking';
import { flow as enFlow, ZONE_NAMES as enZones, COMMON_ZONES as enCommon, meetApps as enMeet, type FlowCopy, type MeetAppsCopy } from '@/content/en/booking';
import { flow as ruFlow, ZONE_NAMES as ruZones, COMMON_ZONES as ruCommon, meetApps as ruMeet } from '@/content/en/booking.ru';
import { enDate, enParts, enTime, faDigits, faGregorianDate, faJalaliDate, faTime, jalaliParts, noonOf, parseDateKey, wallIn } from '@/lib/booking/time';
import { ideaBooking } from '@/content/fa/idea-booking';
import type { BookingLocale } from '@/lib/booking/schema';

export type BookingCopy = {
  locale: BookingLocale;
  dir: 'rtl' | 'ltr';
  flow: FlowCopy;
  zoneNames: Record<string, string>;
  commonZones: string[];
  meetApps: MeetAppsCopy;
  /** When the device zone cannot be read. */
  fallbackZone: string;
  /** Screen-reader note on links that open a new window. */
  newWindow: string;
  /** Link text for the Telegram fallback links. */
  telegram: string;
  /** Greet with the remembered /fa/which-path result (Persian titles: Persian page only). */
  rememberQuiz: boolean;
  /** Week starts on this weekday (0 = Sunday): Saturday for Persian, Monday for English. */
  weekStart: number;
  /** Day-grid column headers, in display order. */
  week: { s: string; l: string }[];
  /** Separator inside lists and between a day and its state. */
  sep: string;
  /** Arrow glyphs on «next» and «previous» buttons (they point the reading direction). */
  arrowNext: string;
  arrowBack: string;
  /** Step-rail numbers. */
  stepDigits: readonly string[];
  /** Phone field: preferred country and its placeholder. */
  phone: { preferIso: string; placeholder: string };
  fmt: {
    time: (at: Date | number, tz: string) => string;
    /** The main date line («Monday 21 December 2026»). */
    date: (at: Date | number, tz: string) => string;
    /** A second calendar's date under the main one (Persian: Gregorian); null = none. */
    date2: (at: Date | number, tz: string) => string | null;
    /** Full day name for the grid cell's label. */
    dayLabel: (key: string) => string;
    /** Short day (no year), for the slots legend and «next free day». */
    dayShort: (key: string) => string;
    /** The ends of the week caption. */
    weekEdge: (key: string) => string;
    /** The big number and the small line in a day cell. */
    cell: (key: string) => { big: string | number; small: string | number };
    /** Month caption over the grid; `second` = the other calendar, or null. */
    caption: (first: string, last: string) => { main: string; second: string | null };
    /** The chosen-time line's date and time. */
    when: (at: number, tz: string) => string;
  };
};

const range = (a: { month: string; year: string }, b: { month: string; year: string }) =>
  a.month === b.month ? `${a.month} ${a.year}` : `${a.month}${a.year === b.year ? '' : ` ${a.year}`} – ${b.month} ${b.year}`;

export const FA_BOOKING: BookingCopy = {
  locale: 'fa',
  dir: 'rtl',
  flow: faFlow,
  zoneNames: faZones,
  commonZones: faCommon,
  meetApps: faMeet,
  fallbackZone: 'Asia/Tehran',
  newWindow: '(در پنجره‌ی تازه)',
  telegram: 'تلگرام',
  rememberQuiz: true,
  weekStart: 6,
  week: [
    { s: 'ش', l: 'شنبه' },
    { s: 'ی', l: 'یکشنبه' },
    { s: 'د', l: 'دوشنبه' },
    { s: 'س', l: 'سه‌شنبه' },
    { s: 'چ', l: 'چهارشنبه' },
    { s: 'پ', l: 'پنجشنبه' },
    { s: 'ج', l: 'جمعه' },
  ],
  sep: '، ',
  arrowNext: '←',
  arrowBack: '→',
  stepDigits: ['۱', '۲', '۳', '۴', '۵', '۶'],
  phone: { preferIso: 'IR', placeholder: '912 123 4567' },
  fmt: {
    time: faTime,
    date: (at, tz) => faJalaliDate(at, tz),
    date2: (at, tz) => faGregorianDate(at, tz),
    dayLabel: (key) => {
      const at = noonOf(key);
      return `${faJalaliDate(at, 'UTC')}، ${faGregorianDate(at, 'UTC')}`;
    },
    dayShort: (key) => faJalaliDate(noonOf(key), 'UTC', false),
    weekEdge: (key) => faJalaliDate(noonOf(key), 'UTC', false),
    cell: (key) => ({ big: jalaliParts(noonOf(key), 'UTC').day, small: parseDateKey(key).d }),
    caption: (first, last) => {
      const a = jalaliParts(noonOf(first), 'UTC');
      const b = jalaliParts(noonOf(last), 'UTC');
      const ga = faGregorianDate(noonOf(first), 'UTC').split(' ');
      const gb = faGregorianDate(noonOf(last), 'UTC').split(' ');
      return { main: range(a, b), second: range({ month: ga[1], year: ga[2] }, { month: gb[1], year: gb[2] }) };
    },
    when: (at, tz) => `${faJalaliDate(at, tz)} (${faGregorianDate(at, tz)})، ساعت ${faTime(at, tz)}`,
  },
};

export const EN_BOOKING: BookingCopy = {
  locale: 'en',
  dir: 'ltr',
  flow: enFlow,
  zoneNames: enZones,
  commonZones: enCommon,
  meetApps: enMeet,
  fallbackZone: 'America/Toronto',
  newWindow: '(opens in a new window)',
  telegram: 'Telegram',
  rememberQuiz: false,
  weekStart: 1,
  week: [
    { s: 'Mon', l: 'Monday' },
    { s: 'Tue', l: 'Tuesday' },
    { s: 'Wed', l: 'Wednesday' },
    { s: 'Thu', l: 'Thursday' },
    { s: 'Fri', l: 'Friday' },
    { s: 'Sat', l: 'Saturday' },
    { s: 'Sun', l: 'Sunday' },
  ],
  sep: ', ',
  arrowNext: '→',
  arrowBack: '←',
  stepDigits: ['1', '2', '3', '4', '5', '6'],
  phone: { preferIso: 'CA', placeholder: '416 555 0123' },
  fmt: {
    time: enTime,
    date: (at, tz) => enDate(at, tz),
    date2: () => null,
    dayLabel: (key) => enDate(noonOf(key), 'UTC'),
    dayShort: (key) => enDate(noonOf(key), 'UTC', false),
    weekEdge: (key) => {
      const p = enParts(noonOf(key), 'UTC');
      return `${p.day} ${p.monthShort}`;
    },
    cell: (key) => ({ big: parseDateKey(key).d, small: enParts(noonOf(key), 'UTC').monthShort }),
    caption: (first, last) => ({ main: range(enParts(noonOf(first), 'UTC'), enParts(noonOf(last), 'UTC')), second: null }),
    when: (at, tz) => `${enDate(at, tz)}, ${enTime(at, tz)}`,
  },
};

/** Russian date parts in a zone, from Intl (ru-RU): «понедельник», «пн», «14», «декабря», «дек.», «2026». */
function ruParts(at: Date | number, tz: string) {
  const d = typeof at === 'number' ? new Date(at) : at;
  const get = (o: Intl.DateTimeFormatOptions, t: Intl.DateTimeFormatPartTypes) =>
    new Intl.DateTimeFormat('ru-RU', { timeZone: tz, ...o }).formatToParts(d).find((x) => x.type === t)?.value ?? '';
  return {
    weekday: get({ weekday: 'long' }, 'weekday'),
    day: get({ day: 'numeric' }, 'day'),
    /** Genitive, as in a date: «14 декабря». */
    monthOf: get({ day: 'numeric', month: 'long' }, 'month'),
    /** Nominative, as in a caption: «декабрь». */
    month: new Intl.DateTimeFormat('ru-RU', { timeZone: tz, month: 'long' }).format(d),
    monthShort: get({ day: 'numeric', month: 'short' }, 'month'),
    year: get({ year: 'numeric' }, 'year'),
  };
}
const ruTime = (at: Date | number, tz: string) => {
  const w = wallIn(at, tz);
  return `${String(w.hh).padStart(2, '0')}:${String(w.mm).padStart(2, '0')}`;
};
const ruDate = (at: Date | number, tz: string, withYear = true) => {
  const p = ruParts(at, tz);
  return `${p.weekday}, ${p.day} ${p.monthOf}${withYear ? ` ${p.year} г.` : ''}`;
};

/**
 * Russian (31 Dec 2026): the English flow's behaviour (LTR, Monday-first
 * weeks, Latin digits, no second calendar) with the words of
 * content/en/booking.ru.ts and Russian dates. The booking itself is sent as
 * an English booking (`locale: 'en'`): the session is held in English and
 * its emails are the English ones.
 */
export const RU_BOOKING: BookingCopy = {
  ...EN_BOOKING,
  flow: ruFlow,
  zoneNames: ruZones,
  commonZones: ruCommon,
  meetApps: ruMeet,
  newWindow: '(откроется в новом окне)',
  telegram: 'Telegram',
  week: [
    { s: 'Пн', l: 'понедельник' },
    { s: 'Вт', l: 'вторник' },
    { s: 'Ср', l: 'среда' },
    { s: 'Чт', l: 'четверг' },
    { s: 'Пт', l: 'пятница' },
    { s: 'Сб', l: 'суббота' },
    { s: 'Вс', l: 'воскресенье' },
  ],
  fmt: {
    time: ruTime,
    date: (at, tz) => ruDate(at, tz),
    date2: () => null,
    dayLabel: (key) => ruDate(noonOf(key), 'UTC'),
    dayShort: (key) => ruDate(noonOf(key), 'UTC', false),
    weekEdge: (key) => {
      const p = ruParts(noonOf(key), 'UTC');
      return `${p.day} ${p.monthShort}`;
    },
    cell: (key) => ({ big: parseDateKey(key).d, small: ruParts(noonOf(key), 'UTC').monthShort }),
    caption: (first, last) => ({ main: range(ruParts(noonOf(first), 'UTC'), ruParts(noonOf(last), 'UTC')), second: null }),
    when: (at, tz) => `${ruDate(at, tz)}, ${ruTime(at, tz)}`,
  },
};

/** Persian digits for numbers in Persian copy; identity in English. */
export const digitsFor = (locale: BookingLocale) => (locale === 'fa' ? faDigits : (s: string | number) => String(s));

export const bookingCopyFor = (locale: BookingLocale): BookingCopy => (locale === 'en' ? EN_BOOKING : FA_BOOKING);

const Ctx = createContext<BookingCopy>(FA_BOOKING);

/** `ru`: the Russian words over the English flow (RU_BOOKING); the booking is still an English one. */
export function BookingCopyProvider({ locale, ru = false, children }: { locale: BookingLocale; ru?: boolean; children: React.ReactNode }) {
  return <Ctx.Provider value={ru ? RU_BOOKING : bookingCopyFor(locale)}>{children}</Ctx.Provider>;
}

/** The idea-assessment session: the Persian flow with its own few sentences (content/fa/idea-booking.ts). */
const IDEA_BOOKING: BookingCopy = { ...FA_BOOKING, flow: ideaBooking.flow };

export function IdeaBookingCopyProvider({ children }: { children: React.ReactNode }) {
  return <Ctx.Provider value={IDEA_BOOKING}>{children}</Ctx.Provider>;
}

export function useBookingCopy(): BookingCopy {
  return useContext(Ctx);
}
