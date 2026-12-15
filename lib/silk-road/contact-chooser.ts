// ============================================================================
// lib/silk-road/contact-chooser.ts
// The route chooser beside the contact form (spec 22-1 §5): four options
// built from live copy only — channels ۰۳ (assessment), ۰۴ (free session),
// ۰۵ (webinar) of content/fa/contact.ts, and the partner page's own Persian
// eyebrow for «همکاری». Assessment is the default. Only «همکاری» also sets
// the form's objective (the live B2B option); the others leave it alone.
// ============================================================================
import { contactTopic } from './contact-topic';

export type ChooserKey = 'assess' | 'session' | 'webinar' | 'partner';
export type ChooserOption = { key: ChooserKey; title: string; sub: string; href: string; cta: string };

type Channel = { title: string; body: string; cta: { label: string; href: string } };

const BY_HREF: [ChooserKey, (href: string) => boolean][] = [
  ['assess', (h) => h === '/which-path'],
  ['session', (h) => h === '#booking' || h === '/book-meeting'],
  ['webinar', (h) => h === '/webinar'],
];

export function chooserOptions(
  channels: readonly Channel[],
  partner: { title: string; sub: string; cta: string },
): ChooserOption[] {
  const out: ChooserOption[] = [];
  for (const [key, match] of BY_HREF) {
    const ch = channels.find((c) => match(c.cta.href));
    if (ch) out.push({ key, title: ch.title, sub: ch.body, href: ch.cta.href, cta: ch.cta.label });
  }
  out.push({ key: 'partner', title: partner.title, sub: partner.sub, href: '/partners', cta: partner.cta });
  return out;
}

/** The objective a pick puts in the form, or null to leave the form alone. */
export function chooserObjective(key: ChooserKey, objectives: readonly string[]): string | null {
  return key === 'partner' ? contactTopic('b2b', objectives) : null;
}

/** Visible label of a live objective; the submitted value never changes. */
export function objectiveLabel(value: string, pausedSuv: string): string {
  return value === 'ویزای استارتاپ کانادا' ? pausedSuv : value;
}
