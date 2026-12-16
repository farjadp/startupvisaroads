// ============================================================================
// lib/booking/schema.ts
// What a booking request may contain, checked with zod on the server (and
// the same rules on the client, so errors match). Phone numbers are
// normalised before they are checked: Persian and Arabic digits, spaces,
// dashes, dots and brackets are accepted, «00» becomes «+».
// Client-safe.
// ============================================================================
import { z } from 'zod';
import { isValidZone } from './time';
import { isDisposableEmail } from './email-check';

/** The real destinations (content/fa/silk-road.ts atlas keys) and «not sure yet». */
export const ROUTE_KEYS = [
  'denmark',
  'netherlands',
  'finland',
  'estonia',
  'italy',
  'spain',
  'belgium',
  'bulgaria',
  'uk',
  'canada',
  'usa',
  'chile',
  'turkey',
  'australia',
  'israel',
  'unsure',
] as const;
/** which-path «business» answers, plus investor; then the B2B door's «kind of business» answers. */
export const PERSON_STAGE_KEYS = ['revenue', 'mvp', 'idea', 'none', 'investor'] as const;
export const B2B_STAGE_KEYS = ['b2b-advisor', 'b2b-agency', 'b2b-incubator', 'b2b-company', 'b2b-other'] as const;
export const STAGE_KEYS = [...PERSON_STAGE_KEYS, ...B2B_STAGE_KEYS] as const;
/** which-path «horizon» answers; then the B2B door's «topic» answers (stored in the same column). */
export const PERSON_HORIZON_KEYS = ['urgent', 'medium', 'long'] as const;
export const B2B_HORIZON_KEYS = ['b2b-partner', 'b2b-clients', 'b2b-team', 'b2b-other'] as const;
export const HORIZON_KEYS = [...PERSON_HORIZON_KEYS, ...B2B_HORIZON_KEYS] as const;

/** A booking from the B2B door (a business, firm or partner) rather than a founder for themselves. */
export const isBusinessKey = (v: string | undefined | null) => typeof v === 'string' && v.startsWith('b2b-');

/** Languages the booking flow speaks. */
export const BOOKING_LOCALES = ['fa', 'en'] as const;
export type BookingLocale = (typeof BOOKING_LOCALES)[number];
export const bookingLocale = (v: unknown): BookingLocale => (v === 'en' ? 'en' : 'fa');

export type RouteKey = (typeof ROUTE_KEYS)[number];
export type StageKey = (typeof STAGE_KEYS)[number];
export type HorizonKey = (typeof HORIZON_KEYS)[number];

export type ErrorCode =
  | 'name'
  | 'email'
  | 'emailFake'
  | 'guests'
  | 'phone'
  | 'whatsapp'
  | 'telegram'
  | 'consent'
  | 'note'
  | 'route'
  | 'stage'
  | 'horizon'
  | 'start'
  | 'tz';

const FA = '۰۱۲۳۴۵۶۷۸۹';
const AR = '٠١٢٣٤٥٦٧٨٩';

/** «۰۰۹۸ ۹۱۲-۱۲۳ ۴۵۶۷» → «+989121234567». Leaves anything else for the check to reject. */
export function normalisePhone(raw: string): string {
  let s = raw
    .replace(/[۰-۹]/g, (c) => String(FA.indexOf(c)))
    .replace(/[٠-٩]/g, (c) => String(AR.indexOf(c)))
    .replace(/[\s\-().‎‏‪-‮]/g, '');
  if (s.startsWith('00')) s = `+${s.slice(2)}`;
  return s;
}

/** International format: a + then 8–15 digits, no leading zero (E.164). */
export const PHONE_RE = /^\+[1-9]\d{7,14}$/;
/** Telegram username: 5–32 letters, digits or underscores, starting with a letter. */
export const TELEGRAM_RE = /^[A-Za-z][A-Za-z0-9_]{4,31}$/;

export function normaliseTelegram(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\/t\.me\//i, '')
    .replace(/^@/, '');
}

/**
 * A person's name, nothing else (security review H1e): Persian/Arabic-script
 * or Latin letters, combining marks, the zero-width non-joiner, spaces and
 * . ' - only; no digits, no @, nothing that reads as a web address
 * («example.com», «www»). 2–80 characters after spaces are collapsed.
 */
export const NAME_MAX = 80;

const NAME_CHAR = /^(?:[\p{Script=Latin}\p{Script=Arabic}]|\p{M}|[\u200c .'\-’])$/u;

export function normaliseName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

export function isPersonName(name: string): boolean {
  if (name.length < 2 || name.length > NAME_MAX) return false;
  if (/\p{N}/u.test(name) || /www|https?|\.(?:\p{L}){2,}/iu.test(name)) return false;
  if (!/\p{L}.*\p{L}/u.test(name)) return false;
  for (const ch of name) {
    if (!NAME_CHAR.test(ch)) return false;
    // Script=Arabic also holds punctuation and symbols (، ؟ ٪): letters and marks only.
    if (!/[\p{L}\p{M}\u200c .'\-’]/u.test(ch)) return false;
  }
  return true;
}

/** What Google may see of the name: the first and last word only. */
export function calendarName(name: string): string {
  const words = normaliseName(name).split(' ').filter(Boolean);
  return (words.length > 1 ? `${words[0]} ${words[words.length - 1]}` : (words[0] ?? '')).slice(0, NAME_MAX);
}

/** Other people the visitor invites to the same meeting (15 Dec 2026): at most five emails. */
export const MAX_GUESTS = 5;
const EMAIL_SHAPE = z.email();
const cleanEmail = (s: string) => s.trim().toLowerCase();

const phone = (code: ErrorCode) => z.string().transform(normalisePhone).pipe(z.string().regex(PHONE_RE, code));

export const intakeSchema = z.object({
  route: z.enum(ROUTE_KEYS, 'route'),
  stage: z.enum(STAGE_KEYS, 'stage'),
  horizon: z.enum(HORIZON_KEYS, 'horizon'),
  note: z.string().trim().max(1000, 'note').optional().default(''),
})
  // Both answers come from one door: a B2B kind of business goes with a B2B topic, and a founder's stage with a «when».
  .refine((x) => isBusinessKey(x.stage) === isBusinessKey(x.horizon), { message: 'horizon', path: ['horizon'] });

export const detailsSchema = z
  .object({
    name: z.string().transform(normaliseName).refine(isPersonName, 'name'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(200, 'email')
      .pipe(z.email('email'))
      .refine((v) => !isDisposableEmail(v), 'emailFake'),
    guests: z
      .array(z.string().max(200, 'guests'))
      .max(MAX_GUESTS, 'guests')
      .optional()
      .default([])
      .transform((list) => list.map(cleanEmail).filter(Boolean))
      .refine((list) => list.every((g) => EMAIL_SHAPE.safeParse(g).success && !isDisposableEmail(g)), 'guests')
      .refine((list) => new Set(list).size === list.length, 'guests'),
    phone: phone('phone'),
    whatsappSame: z.boolean(),
    whatsapp: z.string().optional().default(''),
    telegram: z
      .string()
      .optional()
      .default('')
      .transform(normaliseTelegram)
      .refine((v) => v === '' || TELEGRAM_RE.test(v), 'telegram'),
    consent: z.literal(true, 'consent'),
  })
  .transform((v, ctx) => {
    const whatsapp = v.whatsappSame ? v.phone : normalisePhone(v.whatsapp);
    if (!PHONE_RE.test(whatsapp)) {
      ctx.addIssue({ code: 'custom', message: 'whatsapp', path: ['whatsapp'] });
      return z.NEVER;
    }
    if (v.guests.includes(v.email)) {
      ctx.addIssue({ code: 'custom', message: 'guests', path: ['guests'] });
      return z.NEVER;
    }
    return { ...v, whatsapp };
  });

export const requestSchema = z.object({
  intake: intakeSchema,
  details: detailsSchema,
  start: z.iso.datetime({ message: 'start' }),
  tz: z.string().refine(isValidZone, 'tz'),
  /** One per booking attempt, from the browser: a retry of the same click never books twice. */
  idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/),
  /** The page the booking came from: picks the language of the bot's messages and the manage link (16 Dec 2026). */
  locale: z.enum(BOOKING_LOCALES).optional().default('fa'),
  /** Honeypot: people never see it. */
  website: z.string().max(0).optional().default(''),
});

/**
 * Every field error at once, for the form (design QA 3). zod runs the
 * WhatsApp transform only after every other field is valid, so its error
 * would appear last, on its own; here it is checked alongside the rest.
 */
export function detailsErrors(d: Omit<z.input<typeof detailsSchema>, 'consent'> & { consent: boolean }): Partial<Record<string, ErrorCode>> {
  const r = detailsSchema.safeParse(d);
  if (r.success) return {};
  const out = fieldErrors(r.error);
  if (!d.whatsappSame && !out.whatsapp && !PHONE_RE.test(normalisePhone(d.whatsapp ?? ''))) out.whatsapp = 'whatsapp';
  return out;
}

export type Intake = z.infer<typeof intakeSchema>;
export type Details = z.infer<typeof detailsSchema>;
export type DetailsInput = z.input<typeof detailsSchema>;
export type BookingRequest = z.infer<typeof requestSchema>;

/** zod issues → one error code per field (the first), for the form. */
export function fieldErrors(error: z.ZodError): Partial<Record<string, ErrorCode>> {
  const out: Partial<Record<string, ErrorCode>> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[issue.path.length - 1] ?? '');
    if (field && !out[field]) out[field] = (issue.message as ErrorCode) || (field as ErrorCode);
  }
  return out;
}
