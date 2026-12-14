// ============================================================================
// lib/silk-road/contact-topic.ts
// `?topic=` on /fa/contact (spec 22 §5.3): a whitelist from a short key to
// one of the live objective options, so another page can open the form with
// the route already chosen. Anything else, or an option that is no longer in
// the list, prefills nothing. «pricing» waits for its objective string
// (spec 22 open question 3).
// ============================================================================
const TOPICS: Record<string, string> = {
  b2b: 'همکاری B2B (سازمان‌ها و شرکا)',
  unsure: 'هنوز نمی‌دانم',
  pnp: 'برنامه‌های استانی کانادا',
  niw: 'EB-2 NIW آمریکا',
};

export function contactTopic(param: string | null | undefined, objectives: readonly string[]): string | null {
  if (!param) return null;
  const hit = TOPICS[param.trim().toLowerCase()];
  return hit && objectives.includes(hit) ? hit : null;
}

/** The server action's own rule (contact/actions.ts), said before sending. */
export const CONTACT_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function contactErrors(name: string, email: string): { name?: true; email?: true } {
  const out: { name?: true; email?: true } = {};
  if (!name.trim()) out.name = true;
  if (!CONTACT_EMAIL_RE.test(email.trim())) out.email = true;
  return out;
}
