// ============================================================================
// content/fa/services.ts — /fa/services (website v2, template 05; spec 05).
// Persian only and v2 only (lib/fa/paths FA_V2_ONLY): with the switch off the
// route 404s. No copied text: every sentence on the page is imported from
// the live home and mentorship content; the few new labels (title,
// description, h1, section and row labels) are in content/fa/silk-road-labels
// (servicesLabels) and await Farjad's approval.
// ============================================================================
import type { FaPage } from '@/lib/fa/content';
import { home } from './home';
import { page as mentorship } from './mentorship';
import { servicesLabels as L } from './silk-road-labels';
import { servicesStops } from '@/lib/silk-road/itinerary';

/** The last sentence of an answer («اما تضمین نمی‌دهیم — هیچ‌کس نمی‌تواند.»). */
function lastSentence(s: string): string {
  const parts = s.split(/(?<=\.)\s+/);
  return parts[parts.length - 1];
}

/** «… مهاجرت. تصمیم پذیرش با نهاد ارزیاب است.» → the second sentence. */
function secondSentence(s: string): string {
  const parts = s.split(/(?<=\.)\s+/);
  if (parts.length < 2) throw new Error('services: hero.positioning lost its second sentence');
  return parts[1];
}

const mentorshipGallery = mentorship.gallery?.find((g) => g.src === 'mentorship-2');
if (!mentorshipGallery) throw new Error('services: the mentorship-2 photo and its alt are missing from content/fa/mentorship.ts');

/** The six questions of spec 05 §6.1, all live. They are page.faqs → FAQPage. */
const faqs = [home.faqs[0], home.faqs[2], mentorship.faqs[0], mentorship.faqs[1], mentorship.faqs[4], home.faqs[5]];
if (faqs.some((f) => !f)) throw new Error('services: a live FAQ the page quotes is missing');

export const page: FaPage = {
  path: '/services',
  title: L.title,
  description: L.description,
  keywords: ['خدمات استارتاپ ویزا', 'بیزینس پلن استارتاپ ویزا', 'آماده‌سازی تیم استارتاپی', 'تمرین مصاحبه استارتاپ ویزا', 'مدل مالی استارتاپ'],
  hero: {
    eyebrow: L.crumb,
    headline: `${L.h1.before}${L.h1.brand}${L.h1.after}`,
    sub: home.hero.sub,
    cta: home.hero.primary,
  },
  updated: '2026-12-14',
  // The itinerary, split band and FAQ render this page; it has no free sections.
  sections: [],
  faqs,
  closing: [home.hero.primary, home.service.cta],
  image: 'mentorship-2',
  imageAlt: mentorshipGallery.alt,
  entity: { name: 'خدمات و نحوه‌ی همکاری — Startup Visa Roads', type: 'Service' },
};

export const itinerary = {
  eyebrow: home.method.label,
  heading: home.hero.roadmap.heading,
  intro: home.method.intro,
  stops: servicesStops({ roadmap: home.hero.roadmap, method: home.method, ticker: home.ticker }),
  sheetItems: home.ticker,
  footnote: home.hero.positioning,
};

export const split = {
  eyebrow: home.method.heading,
  heading: L.splitHeading,
  team: {
    title: L.splitTeam,
    lead: home.service.lead,
    items: home.service.items,
  },
  licensed: {
    title: L.splitLicensed,
    lead: home.faqs[2].a,
    items: [secondSentence(home.hero.positioning), lastSentence(mentorship.faqs[3].a)],
  },
};
