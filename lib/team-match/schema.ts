// ============================================================================
// lib/team-match/schema.ts
// Server-side validation of a team-match request (zod). The browser checks
// each step first (options.ts stepErrors); this is the one that counts.
// Unknown keys are dropped, every string is trimmed and capped, and at least
// one way to reach the reader is required.
// ============================================================================
import { z } from 'zod';
import { ANY_COUNTRY, BUDGETS, EMAIL_RE, ENGLISH, PASSPORTS, ROLES, SKILLS, TELEGRAM_RE, TIMELINES, WHATSAPP_RE } from './options';
import { PERSONAS } from '@/lib/fa/route-finder';
import { openStartupCountries } from './settings';

/** '' and whitespace read as absent. */
const blank = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const text = (max: number) => z.preprocess(blank, z.string().trim().max(max).optional());
const pattern = (re: RegExp, max: number) => z.preprocess(blank, z.string().trim().max(max).regex(re).optional());

export function teamMatchSchema(open: readonly string[] = openStartupCountries()) {
  const countryIds: [string, ...string[]] = [ANY_COUNTRY, ...open];
  return z
    .object({
      budget: z.enum(BUDGETS),
      role: z.enum(ROLES),
      skills: z.array(z.enum(SKILLS)).min(1).max(SKILLS.length),
      skillsNote: text(300),
      english: z.enum(ENGLISH),
      otherLanguages: text(120),
      countries: z.array(z.enum(countryIds)).min(1).max(countryIds.length),
      timeline: z.enum(TIMELINES),
      name: z.string().trim().min(1).max(120),
      telegram: pattern(TELEGRAM_RE, 33),
      email: z.preprocess(blank, z.string().trim().max(200).regex(EMAIL_RE).optional()),
      whatsapp: pattern(WHATSAPP_RE, 24),
      notes: text(1000),
      consent: z.literal(true),
      // From the route map, when the reader set them.
      passport: z.preprocess(blank, z.enum(PASSPORTS).optional()),
      persona: z.preprocess(blank, z.enum(PERSONAS).optional()),
      source: pattern(/^[a-z0-9-]{1,40}(\/[a-z0-9-]{1,40})?$/, 81),
    })
    .refine((v) => !!(v.telegram || v.email || v.whatsapp), { path: ['telegram'], message: 'contact' })
    .transform((v) => ({
      ...v,
      skills: [...new Set(v.skills)],
      // «هر کجا» stands alone.
      countries: v.countries.includes(ANY_COUNTRY) ? [ANY_COUNTRY] : [...new Set(v.countries)],
      telegram: v.telegram ? `@${v.telegram.replace(/^@/, '')}` : undefined,
    }));
}

export type TeamMatchInput = z.output<ReturnType<typeof teamMatchSchema>>;
