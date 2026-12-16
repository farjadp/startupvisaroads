// ============================================================================
// lib/silk-road/contact-en.ts
// The English contact form in website v2 (/en/contact): the live form's
// objective options (same values, so the Telegram lead reads as before) and
// its required fields, checked before sending. The live form marks name,
// email, phone and brief required; the server action itself needs a name and
// a valid email (contact/actions.ts, CONTACT_EMAIL_RE).
// ============================================================================
import { CONTACT_EMAIL_RE } from './contact-topic';

/** The live English options (ContactEn.tsx), value and label unchanged. */
export const CONTACT_OBJECTIVES_EN = [
  { value: 'ca', label: 'Canada (SUV / ICT / PNP)' },
  { value: 'au', label: 'Australia (NIV Innovation)' },
  { value: 'uk', label: 'UK (Innovator Founder)' },
  { value: 'eu', label: 'Europe (Denmark / Finland)' },
  { value: 'uae', label: 'UAE (Golden Visa)' },
  { value: 'other', label: 'Global Strategy Audit' },
  { value: 'b2b', label: 'B2B Partnership' },
] as const;

export type ContactFieldEn = 'name' | 'email' | 'phone' | 'brief';
export type ContactErrorsEn = Partial<Record<ContactFieldEn, true>>;

/** The order focus moves in: the first field in error gets it. */
export const CONTACT_FIELDS_EN: readonly ContactFieldEn[] = ['name', 'email', 'phone', 'brief'];

export function contactErrorsEn(v: Record<ContactFieldEn, string>): ContactErrorsEn {
  const out: ContactErrorsEn = {};
  if (!v.name.trim()) out.name = true;
  if (!CONTACT_EMAIL_RE.test(v.email.trim())) out.email = true;
  if (!v.phone.trim()) out.phone = true;
  if (!v.brief.trim()) out.brief = true;
  return out;
}

/** `?topic=b2b` (the partner pages link it) preselects the B2B option; nothing else does. */
export function contactTopicEn(param: string | null | undefined): string {
  const key = (param ?? '').trim().toLowerCase();
  return CONTACT_OBJECTIVES_EN.some((o) => o.value === key) ? key : '';
}
