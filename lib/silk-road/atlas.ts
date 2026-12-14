// ============================================================================
// lib/silk-road/atlas.ts
// Builds the v2 home page's destinations atlas from content that already
// exists. No copy is written here:
//   · the five destinations with a home page card keep that card's eyebrow,
//     title and body (content/fa/home.ts → paths.cards);
//   · the other ten use their own guide's hero eyebrow and meta description;
//   · status tags come from lib/nav.ts, the header's own data.
// Kept free of React so it can be tested.
// ============================================================================
import { home } from '@/content/fa/home';
import { atlasDestinations, ui, type AtlasDestination } from '@/content/fa/silk-road';
import { NAV, type NavLink } from '@/lib/nav';
import { flagFor, type FlagCode } from '@/lib/fa/flags';
import type { FaPage } from '@/lib/fa/content';
import { page as italy } from '@/content/fa/europe-italy';
import { page as spain } from '@/content/fa/europe-spain';
import { page as belgium } from '@/content/fa/europe-belgium';
import { page as bulgaria } from '@/content/fa/europe-bulgaria';
import { page as uk } from '@/content/fa/uk-innovator-founder';
import { page as usa } from '@/content/fa/usa';
import { page as chile } from '@/content/fa/start-up-chile';
import { page as turkey } from '@/content/fa/turkey-tech-visa';
import { page as australia } from '@/content/fa/australia';
import { page as israel } from '@/content/fa/israel';

/** Guides whose meta description stands in for a home card. Keyed by path. */
const GUIDES: Record<string, FaPage> = Object.fromEntries(
  [italy, spain, belgium, bulgaria, uk, usa, chile, turkey, australia, israel].map((p) => [p.path, p]),
);

/** The two flags lib/fa/flags.ts can draw but does not map to a guide path. */
const EXTRA_FLAGS: Record<string, FlagCode> = { '/uk/innovator-founder': 'gb', '/usa': 'us' };

export type AtlasEntry = AtlasDestination & {
  eyebrow: string;
  /** The strip's heading: the home card title, or the country name. */
  title: string;
  body: string;
  /**
   * The guide link's text: «راهنمای» + the home card title for the five
   * destinations the live page linked from a card, so the route keyword stays
   * in the anchor («راهنمای ویزای استارتاپ دانمارک», «راهنمای کارآفرینی
   * استانی کانادا»); for the other ten, «راهنمای» + the head of the guide's
   * own <title> (guideHead), e.g. «راهنمای ویزای استارتاپ ایتالیا».
   */
  linkText: string;
  /** «‹label› · ‹status›» from lib/nav.ts, or null. */
  status: string | null;
  flag: FlagCode | null;
  /** True for the five destinations that had a home page card. */
  fromHomeCard: boolean;
};

/**
 * The head of a guide's <title>: the part before « — » or «: », without a
 * trailing year. Existing wording only («ویزای استارتاپ ایتالیا — سی روز تا
 * تصمیم…» → «ویزای استارتاپ ایتالیا»; «استارتاپ شیلی ۲۰۲۶: …» → «استارتاپ شیلی»).
 */
export function guideHead(title: string): string {
  return title
    .split(/ — |: /)[0]
    .replace(/\s+[۰-۹]{4}$/, '')
    .trim();
}

function navLinks(): NavLink[] {
  return NAV.fa.regions.flatMap((r) => r.links);
}

/**
 * The status tag a strip shows, as the header shows it. When the status
 * belongs to another route than the strip links to (Canada links to /pnp but
 * reports the paused federal Start-up Visa), the route's nav label is named.
 */
export function statusFor(d: Pick<AtlasDestination, 'href' | 'statusFrom'>, links: NavLink[] = navLinks()): string | null {
  if (!d.statusFrom) return null;
  const link = links.find((l) => l.href === d.statusFrom);
  if (!link?.status) return null;
  return d.statusFrom === d.href ? link.status : `${link.label} · ${link.status}`;
}

export function buildAtlas(destinations: AtlasDestination[] = atlasDestinations): AtlasEntry[] {
  const cards = home.paths.cards;
  return destinations.map((d) => {
    const card = cards.find((c) => c.href === d.href);
    const guide = GUIDES[d.href];
    if (!card && !guide) throw new Error(`atlas: no copy for ${d.href}`);
    return {
      ...d,
      eyebrow: card ? card.eyebrow : guide.hero.eyebrow,
      title: card ? card.title : d.name,
      body: card ? card.body : guide.description,
      linkText: `${ui.guidePrefix} ${card ? card.title : guideHead(guide.title)}`,
      status: statusFor(d),
      flag: flagFor(d.href) ?? EXTRA_FLAGS[d.href] ?? null,
      fromHomeCard: Boolean(card),
    };
  });
}

/**
 * Destinations the home page atlas leaves out. Israel's route is closed to
 * Iranian passports (Farjad's review, 14 Dec 2026), so the Persian home does
 * not offer it; /fa/destinations, compare and the guide itself are unchanged.
 */
export const HOME_ATLAS_HIDDEN: ReadonlySet<string> = new Set(['israel']);

/** The home page's atlas: every destination bar HOME_ATLAS_HIDDEN, in order. */
export function homeAtlas(): AtlasEntry[] {
  return buildAtlas().filter((d) => !HOME_ATLAS_HIDDEN.has(d.key));
}

/** The home page's sixth card («کدام مسیر برای تیم شما؟»), shown as a band under the atlas. */
export function assessmentCard() {
  const card = home.paths.cards.find((c) => c.href === '/which-path');
  if (!card) throw new Error('atlas: the /which-path card is missing from content/fa/home.ts');
  return card;
}
