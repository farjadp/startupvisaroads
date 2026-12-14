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
/** which-path «business» answers, plus investor. */
export const STAGE_KEYS = ['revenue', 'mvp', 'idea', 'none', 'investor'] as const;
/** which-path «horizon» answers. */
export const HORIZON_KEYS = ['urgent', 'medium', 'long'] as const;

export type RouteKey = (typeof ROUTE_KEYS)[number];
export type StageKey = (typeof STAGE_KEYS)[number];
export type HorizonKey = (typeof HORIZON_KEYS)[number];

export type ErrorCode =
  | 'name'
  | 'email'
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

const phone = (code: ErrorCode) => z.string().transform(normalisePhone).pipe(z.string().regex(PHONE_RE, code));

export const intakeSchema = z.object({
  route: z.enum(ROUTE_KEYS, 'route'),
  stage: z.enum(STAGE_KEYS, 'stage'),
  horizon: z.enum(HORIZON_KEYS, 'horizon'),
  note: z.string().trim().max(1000, 'note').optional().default(''),
});

export const detailsSchema = z
  .object({
    name: z.string().trim().min(2, 'name').max(120, 'name'),
    email: z.string().trim().toLowerCase().max(200, 'email').pipe(z.email('email')),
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
    return { ...v, whatsapp };
  });

export const requestSchema = z.object({
  intake: intakeSchema,
  details: detailsSchema,
  start: z.iso.datetime({ message: 'start' }),
  tz: z.string().refine(isValidZone, 'tz'),
  /** One per booking attempt, from the browser: a retry of the same click never books twice. */
  idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/),
  /** Honeypot: people never see it. */
  website: z.string().max(0).optional().default(''),
});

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
