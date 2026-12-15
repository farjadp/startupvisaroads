// ============================================================================
// lib/fa/flags.ts
// Which national flag belongs to which Persian guide.
//
// Matched on the guide's own path, so no content module has to declare it —
// the same way the eligibility calculator finds its rule.
//
// No flag here is drawn from memory. A national symbol rendered nearly
// right, on a page asking people to trust us with their emigration, is worse
// than no symbol at all. The four European flags are plain geometry at their
// legislated band ratios; the Canadian maple leaf is not, so its path is the
// official Pantone artwork from Wikimedia Commons (public domain), inlined so
// the component stays the single place a flag is defined. The Turkish
// crescent and star are legislated geometry rather than plain bands, so that
// one is the official artwork too, translated into a 0-origin frame.
//
// The United States and the United Kingdom have codes ('us', 'gb') but no
// path here, so no guide hero changes: only the route atlas on /fa/which-path
// names them explicitly. Both are drawn from their specifications — the US
// canton is computed from the Executive Order 10834 table, not inlined, and
// the Union Flag is the Wikimedia public-domain construction (60x30, two
// clip paths for the counterchanged saltire).
//
// Israel has no entry either, and for the first reason rather than the
// second. The legislated spec fixes the field and the two blue bands exactly,
// but not the size of the Star of David between them, and every figure for
// the hexagram we could find is somebody's reconstruction rather than the
// published geometry. A national symbol — this one especially — drawn nearly
// right is worse than none, so /fa/israel carries no flag.
//
// Spain is the civil flag, without the coat of arms. Article 4 of the
// Constitution fixes three horizontal bands, red, yellow, red, the yellow
// twice the width of each red; the arms are optional outside official use.
// Bands are geometry; the arms are not, so they are left out on purpose.
//
// Bulgaria is three equal horizontal bands, white, green, red, at 3:5
// (colours: Constitution art. 166; ratio: Law on the State Seal and the
// National Flag, 1998). Pure geometry.
//
// Chile is two equal bands and a square canton with one five-pointed star
// (Decreto 1534, 1967): the star's points are computed, not traced.
//
// Australia IS here, and only because the official artwork could be had: the
// Union Jack canton, the seven-pointed Commonwealth Star and the Southern
// Cross are none of them geometry to attempt by eye. It is the Wikimedia
// Commons public-domain file, inlined unchanged apart from namespacing its
// ids.
// ============================================================================

export type FlagCode = 'dk' | 'fi' | 'nl' | 'ee' | 'it' | 'es' | 'bg' | 'be' | 'cl' | 'tr' | 'ca' | 'au' | 'gb' | 'us';

const BY_PATH: Record<string, FlagCode> = {
  '/europe/denmark': 'dk',
  '/europe/finland': 'fi',
  '/europe/netherlands': 'nl',
  '/europe/estonia': 'ee',
  '/europe/italy': 'it',
  '/europe/spain': 'es',
  '/europe/bulgaria': 'bg',
  '/europe/belgium': 'be',
  '/start-up-chile': 'cl',
  '/turkey-tech-visa': 'tr',
  '/australia': 'au',
  '/high-impact-startup-pilot': 'ca',
  '/pnp': 'ca',
  '/pnp/bc': 'ca',
  '/pnp/alberta': 'ca',
  '/pnp/alberta/foreign-graduate-entrepreneur': 'ca',
  '/pnp/manitoba': 'ca',
  '/pnp/new-brunswick': 'ca',
  '/pnp/nova-scotia': 'ca',
  '/pnp/pei': 'ca',
  '/canada-startup-visa': 'ca',
};

export function flagFor(path: string): FlagCode | null {
  return BY_PATH[path] ?? null;
}

/**
 * The English twins of the paths above, for the English v2 menus only
 * (content/silk-road/shell.ts). Same countries, same artwork: nothing new is
 * drawn. Kept apart so the live English (v1) menu, which reads flagFor, does
 * not change.
 */
const EN_TWINS: Record<string, FlagCode> = {
  '/country/denmark': 'dk',
  '/country/finland': 'fi',
  '/country/italy': 'it',
  '/country/australia': 'au',
  '/country/turkey': 'tr',
  '/c10-work-permit': 'ca',
  '/startup-visa-canada': 'ca',
};

/** flagFor, plus the English twins when the menu is English. */
export function flagForLocale(path: string, locale: 'en' | 'fa'): FlagCode | null {
  return (locale === 'en' ? EN_TWINS[path] : undefined) ?? flagFor(path);
}

/** The one flag every link in a group shares (drawn once, on the heading), or null. */
export function sharedFlagForLocale(links: { href: string }[], locale: 'en' | 'fa'): FlagCode | null {
  if (links.length < 2) return null;
  const first = flagForLocale(links[0].href, locale);
  return first && links.every((l) => flagForLocale(l.href, locale) === first) ? first : null;
}

/** Persian name of the country, for the flag's accessible label. */
export const FLAG_NAME: Record<FlagCode, string> = {
  dk: 'دانمارک',
  fi: 'فنلاند',
  nl: 'هلند',
  ee: 'استونی',
  it: 'ایتالیا',
  es: 'اسپانیا',
  bg: 'بلغارستان',
  be: 'بلژیک',
  cl: 'شیلی',
  tr: 'ترکیه',
  au: 'استرالیا',
  ca: 'کانادا',
  gb: 'بریتانیا',
  us: 'آمریکا',
};

/**
 * Official proportions, as each country legislates them. Kept as data so the
 * component cannot quietly draw them all at 3:2.
 */
export const FLAG_RATIO: Record<FlagCode, { w: number; h: number }> = {
  dk: { w: 37, h: 28 }, // Dannebrog
  fi: { w: 18, h: 11 },
  nl: { w: 3, h: 2 },
  ee: { w: 11, h: 7 },
  it: { w: 3, h: 2 }, // Legge 5 febbraio 1998, n. 22
  es: { w: 3, h: 2 }, // Ley 39/1981
  bg: { w: 5, h: 3 }, // Law on the State Seal and National Flag, 1998
  be: { w: 15, h: 13 }, // Constitution art. 193; 13:15 is the civil ratio
  cl: { w: 3, h: 2 }, // Decreto 1534, 1967
  tr: { w: 3, h: 2 }, // Türk Bayrağı Kanunu
  au: { w: 2, h: 1 }, // Flags Act 1953
  ca: { w: 2, h: 1 },
  gb: { w: 2, h: 1 }, // Union Flag, 1:2 on land
  us: { w: 19, h: 10 }, // Executive Order 10834 (A = 1.0, B = 1.9)
};
