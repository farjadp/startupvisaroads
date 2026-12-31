// ============================================================================
// lib/silk-road/guide.ts
// Rules of the website v2 (C04 Silk Road) programme page — template 03,
// design/silk-road/specs/03-programme-page.md. Pure functions, so the layout
// (components/silk-road/guide/*) stays declarative and the rules are tested
// (lib/silk-road/__tests__/guide.test.ts).
//
// The rules that decide WHAT a live guide shows (which section is a step
// walker, which is a self-check, where photographs fall) are the same as
// components/fa/FaGuideLayout.tsx's, so v2 drops nothing the live page shows.
// ============================================================================
import srTokens from '@/design/silk-road/tokens.json';
import type { FaPage, FaSection, FaStatus } from '@/lib/fa/content';
import { flagFor, type FlagCode } from '@/lib/fa/flags';
import type { RouteLabels } from '@/components/route/RouteProgress';

const color = (k: keyof typeof srTokens.color) => srTokens.color[k].$value;

/**
 * The theme bridge (spec §4). RouteProvider sets these as the --ra / --rp /
 * --rd / --rs variables that every live guide block reads (Blocks, DataTable,
 * Detail, FaSteps, FaCheck, the visual kit), so they turn navy and gold with
 * no per-file fork. One palette for every route: the flag, the photo and the
 * arc's destination carry the country (open question 1).
 * `accentText` is navy, not gold: saffron on white is 2.40:1.
 */
/**
 * The route-progress words on the Russian guides (31 Dec 2026), translated
 * from RouteProgress's English defaults, in the Silk font.
 */
export const SR_ROUTE_LABELS_RU: RouteLabels = {
  rail: 'Ваш прогресс по этому путеводителю',
  railTitle: 'Пройдите маршрут, чтобы поднять флаг',
  routeComplete: 'Маршрут пройден',
  flagRaised: 'Флаг поднят. Маршрут пройден.',
  checkpoints: '{n} из {total} разделов',
  count: '{n}/{total}',
  digits: 'latin',
  font: 'font-sr',
};

export const SR_ROUTE_THEME = {
  accent: color('saffron'),
  accentInk: color('mulberry-deep'),
  accentText: color('mulberry'),
  primary: color('mulberry'),
  deep: color('mulberry-deep'),
  soft: `color-mix(in srgb, ${color('saffron')} 16%, ${color('parchment')})`,
  accentOnDark: color('saffron-soft'),
} as const;

const NUMBERED = /^([۰-۹0-9]{1,2})[.۰-۹]?\s*[.\-–—:]?\s*/;

export const words = (t: string) => t.split(/\s+/).filter(Boolean).length;

/** A heading cut to a rail-sized label: up to the first colon, dash or question mark (as live). */
export function shortLabel(h: string): string {
  const cut = h.split(/[:—–؟?]/)[0].trim();
  // Whole up to 34 characters (the chip wraps); longer, cut at a word
  // boundary, never inside a word («…می‌…» was the magazine SEO gate's catch).
  if (cut.length <= 34) return cut;
  const head = cut.slice(0, 30);
  const space = head.lastIndexOf(' ');
  return `${(space > 8 ? head.slice(0, space) : head).trim()}…`;
}

export type GuideStep = { n: string; title: string; body: string };

/** Bullets written as «۱. …» become a step walker (as live). */
export function stepsOf(s: FaSection): GuideStep[] | null {
  if (!s.bullets || s.bullets.length < 3) return null;
  const parsed = s.bullets.map((b) => {
    const m = b.match(NUMBERED);
    if (!m) return null;
    const rest = b.slice(m[0].length).trim();
    const cut = rest.search(/[—–:.؛]/);
    if (cut > 0 && cut < 70 && rest.slice(cut + 1).trim()) return { n: m[1], title: rest.slice(0, cut).trim(), body: rest.slice(cut + 1).trim() };
    return { n: m[1], title: rest.replace(/[.。]$/, ''), body: '' };
  });
  return parsed.every(Boolean) ? (parsed as GuideStep[]) : null;
}

/** Paused or closed: nothing on the page may read as open (spec §11, decision 6). */
export const isClosed = (status?: FaStatus) => status?.tone === 'paused' || status?.tone === 'closed';

/**
 * Whether the page may offer the readiness self-check and the deliverables
 * manuscript. Live rule (no verdict on the paused Canada SUV or on Israel),
 * extended to every paused or closed status (decision 6).
 */
export function offersSelfCheck(page: Pick<FaPage, 'path' | 'status'>): boolean {
  if (page.path === '/israel' || page.path.startsWith('/canada-startup-visa')) return false;
  return !isClosed(page.status);
}

/** The live self-check rule: «شرایط» early in the heading, 3–8 bullets, no numbered steps. */
export function isCheckStop(s: FaSection, allowed: boolean): boolean {
  return allowed && !stepsOf(s) && !!s.bullets && s.bullets.length >= 3 && s.bullets.length <= 8 && s.heading.slice(0, 24).includes('شرایط');
}

/** The «نقش ما» stop carries the manuscript (spec §5.7). */
export const isRoleStop = (s: FaSection) => s.heading.trim().startsWith('نقش ما');

/** Does this section draw a journey (steps lead) or a step walker (numbered bullets)? */
export const hasSteps = (s: FaSection) => s.lead?.type === 'steps' || !!stepsOf(s);

/**
 * Where the hero's «دیدن مراحل» button goes: the first stop with steps, as
 * `s{k}`. None when the page has no steps or its programme is paused/closed.
 */
export function ghostTarget(page: Pick<FaPage, 'sections' | 'status'>): string | null {
  if (isClosed(page.status)) return null;
  const k = page.sections.findIndex(hasSteps);
  return k < 0 ? null : `s${k + 1}`;
}

/**
 * The h1 split at its first colon: the part before it is set in saffron (the
 * design's `h1 span`). No colon, no highlight. The text is unchanged either way.
 */
export function splitHeadline(h: string): { lead: string; rest: string } {
  const at = h.indexOf(':');
  if (at <= 0) return { lead: '', rest: h };
  return { lead: h.slice(0, at + 1), rest: h.slice(at + 1) };
}

/** Latin runs (programme codes, agency names) inside Persian text, for <bdi dir="ltr">. */
export function latinRuns(text: string): { text: string; latin: boolean }[] {
  const out: { text: string; latin: boolean }[] = [];
  // Unicode script, not A–Z: «Türkiye», «Déclaration», «España» stay one run.
  // Handles and e-mail addresses («@startupvisamentor», «farjad@visaroads.com») are one run too.
  const re = /@?\p{Script=Latin}[\p{Script=Latin}0-9.\-–+&'’/@_]*(?:,?\s+[\p{Script=Latin}0-9][\p{Script=Latin}0-9.\-–+&'’/@_]*)*/gu;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: text.slice(last, i), latin: false });
    // A sentence's full stop is Persian punctuation, not part of the Latin run:
    // inside <bdi dir="ltr"> it would show mid-line («…Start-up Denmark.»).
    const t = m[0].replace(/\.+$/, '');
    if (!t) continue;
    out.push({ text: t, latin: true });
    last = i + t.length;
  }
  if (last < text.length) out.push({ text: text.slice(last), latin: false });
  return out;
}

/**
 * The status stamp's words (spec §6 Missing content 3). A change: the status
 * title up to its first «—» or «:». A pause: the header's own label for the
 * route if it has one, else the title cut the same way. A closure: the header
 * label, or, where the closure is about the Iranian passport, the live
 * wording that says so.
 */
export function stampLabel(status: FaStatus, labels: { paused: string; closed: string; closedPassport: string }, navStatus?: string): string {
  const cut = status.title.split(/\s*[—:]\s*/)[0].trim();
  if (status.tone === 'changed') return cut;
  if (status.tone === 'closed') return /پاسپورت ایرانی/.test(status.title) ? labels.closedPassport : navStatus ?? labels.closed;
  return navStatus ?? (cut || labels.paused);
}

/** The registrable host of a source URL, for its luggage tag: «migri.fi», «ircc.canada.ca». */
export function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** Where gallery photograph k falls: after section slotFor(k) (1-based), spread evenly (as live). */
export const gallerySlot = (k: number, sections: number, photos: number) => Math.floor(((k + 1) * sections) / (photos + 1));

/**
 * The flag of a v2 page. lib/fa/flags.ts › flagFor is shared with the v2-off
 * pages and the header, so the routes it leaves out (the Canada SUV
 * sub-pages, the US cluster) are completed here, for v2 only.
 */
export function srFlagFor(path: string): FlagCode | undefined {
  const own = flagFor(path);
  if (own) return own;
  if (path.startsWith('/canada-startup-visa/')) return 'ca';
  if (path === '/usa' || path.startsWith('/usa/') || path.startsWith('/usa-')) return 'us';
  return undefined;
}

// ---------------------------------------------------------------------------
// The mid-guide booking band (SrMidGuideCta)
// ---------------------------------------------------------------------------

/**
 * Which destination key a guide path pre-selects on /book-meeting (`?route=`,
 * read by lib/booking/flow.ts prefillFromQuery). Same path in both locales;
 * null when the page is about no single destination (the form then asks).
 */
export function bookingRouteFor(path: string): string | null {
  const p = path.replace(/\/+$/, '');
  const europe = /^\/europe\/(denmark|netherlands|finland|estonia|italy|spain|belgium|bulgaria)$/.exec(p);
  if (europe) return europe[1];
  const country = /^\/country\/(denmark|netherlands|finland|estonia|italy|spain|belgium|bulgaria|uk|canada|usa|chile|turkey|australia|israel)$/.exec(p);
  if (country) return country[1];
  if (/^\/(canada-startup-visa|pnp|high-impact-startup-pilot)(\/|$)/.test(p)) return 'canada';
  if (/^\/usa(\/|-|$)/.test(p)) return 'usa';
  if (p.startsWith('/uk/')) return 'uk';
  if (p === '/start-up-chile') return 'chile';
  if (p === '/turkey-tech-visa') return 'turkey';
  if (p === '/australia') return 'australia';
  if (p === '/israel') return 'israel';
  return null;
}

/** Index of the section the band follows: the middle of the guide (none under three sections). */
export function midGuideIndex(sections: number): number {
  return sections >= 3 ? Math.floor(sections / 2) - 1 : -1;
}
