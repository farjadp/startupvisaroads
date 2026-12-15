// ============================================================================
// lib/silk-road/atlas-en.ts
// The English v2 home's destinations atlas, built like the Persian one
// (lib/silk-road/atlas.ts) from copy that already exists. No copy is written
// here:
//   · names, paths and photos: content/silk-road/home-en.ts;
//   · eyebrow: the destination's region in the English menu (lib/nav.ts);
//   · body: the English guide's own meta description; link text: the head
//     of its <title> + "guide" ("Denmark Startup Visa guide");
//   · status: the English menu's status tag (Canada: "Start-Up Visa · paused").
// Kept free of React so it can be tested.
// ============================================================================
import { pageCopy } from '@/lib/pageMeta';
import { NAV, type NavLink } from '@/lib/nav';
import { flagForLocale, type FlagCode } from '@/lib/fa/flags';
import { atlasDestinationsEn, atlasGuideSuffix } from '@/content/silk-road/home-en';
import type { AtlasEntry } from '@/lib/silk-road/atlas';
import { page as belgium } from '@/content/en/europe-belgium';
import { page as uk } from '@/content/en/uk-innovator-founder';
import { page as chile } from '@/content/en/start-up-chile';
import { page as usa } from '@/content/en/usa';
import { SPAIN_EN } from '@/app/[locale]/(public)/europe/spain/meta';
import { EN_META as BULGARIA_EN } from '@/app/[locale]/(public)/europe/bulgaria/meta';

/**
 * /en/europe/estonia keeps its metadata inside the page component
 * (app/[locale]/(public)/europe/estonia/EstoniaEn.tsx → EN_META), which pulls
 * the whole page and its client navigation into anything that imports it.
 * Until it moves to a meta.ts like Spain's and Bulgaria's, the home holds the
 * same two strings; lib/silk-road/__tests__/home-en.test.ts fails the moment
 * they differ from the page's.
 */
export const ESTONIA_EN = {
  title: 'Estonia Startup Visa 2026: Committee, MVP, Costs, Steps',
  description:
    'Estonia’s Startup Committee decides in 10 working days. €880 a month in funds, D visa €120, permit €350–€380, an MVP required, no dual citizenship.',
};

/** Guides whose metadata is not in lib/pageMeta.ts: each page's own English title and description. */
const OWN_META: Record<string, { title: string; description: string }> = {
  '/europe/estonia': ESTONIA_EN,
  '/europe/spain': SPAIN_EN,
  '/europe/bulgaria': BULGARIA_EN,
  '/europe/belgium': belgium,
  '/uk/innovator-founder': uk,
  '/start-up-chile': chile,
  '/country/usa': usa,
};

/** Flags the shared drawing can make but the English paths do not map to. */
const EXTRA_FLAGS: Record<string, FlagCode> = { '/uk/innovator-founder': 'gb', '/country/usa': 'us' };

/**
 * The head of an English guide <title>: before " — ", ": " or " | ", without
 * a trailing year. "Denmark Startup Visa 2026" → "Denmark Startup Visa";
 * "Türkiye Tech Visa: Three Years, …" → "Türkiye Tech Visa".
 */
export function guideHeadEn(title: string): string {
  return title
    .split(/ — |: | \| /)[0]
    .replace(/\s+\d{4}$/, '')
    .trim();
}

/** The English published title and description of a guide path. */
export function guideMetaEn(path: string): { title: string; description: string } | null {
  return OWN_META[path] ?? pageCopy(path, 'en');
}

/** The English menu's status for `statusFrom`, named as the menu names it when it belongs to another route. */
export function statusForEn(d: { href: string; statusFrom?: string }, links: NavLink[] = NAV.en.regions.flatMap((r) => r.links)): string | null {
  if (!d.statusFrom) return null;
  const link = links.find((l) => l.href === d.statusFrom);
  if (!link?.status) return null;
  return d.statusFrom === d.href ? link.status : `${link.label} · ${link.status}`;
}

function regionOf(href: string): string | null {
  return NAV.en.regions.find((r) => r.links.some((l) => l.href === href))?.title ?? null;
}

/** The English home's atlas: every destination of content/silk-road/home-en.ts, in order. */
export function homeAtlasEn(): AtlasEntry[] {
  return atlasDestinationsEn.map((d) => {
    const meta = guideMetaEn(d.href);
    const region = regionOf(d.href);
    if (!meta || !region) throw new Error(`atlas-en: no English guide copy or menu entry for ${d.href}`);
    return {
      ...d,
      eyebrow: region,
      title: d.name,
      body: meta.description,
      linkText: `${guideHeadEn(meta.title)} ${atlasGuideSuffix}`,
      status: statusForEn(d),
      flag: flagForLocale(d.href, 'en') ?? EXTRA_FLAGS[d.href] ?? null,
      fromHomeCard: false,
    };
  });
}
