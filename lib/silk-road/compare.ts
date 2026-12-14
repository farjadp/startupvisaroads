// ============================================================================
// lib/silk-road/compare.ts
// The /fa/destinations data (spec 01 §4, §6): the home atlas entries plus
// each guide's region, English name, review date and the compare rows.
//
// No value is typed here. Each row names the FaFact LABELS that answer it;
// the values are read from the guide's own `facts` when the page is built.
// A destination without a matching fact shows «در راهنما» (a link to its
// guide), never «—». The test in __tests__/compare.test.ts pins which rows
// each guide answers today, so renaming a fact breaks the build instead of
// emptying a cell. No passport rank, HDI or health index (decided 14 Dec).
// Server only: it imports all fifteen guides.
// ============================================================================
import type { FaFact, FaPage } from '@/lib/fa/content';
import { buildAtlas, guideHead, type AtlasEntry } from '@/lib/silk-road/atlas';
import { haystackOf, regionOf, type Region } from '@/lib/silk-road/destinations';
import { destinationsLabels as L } from '@/content/fa/silk-road-labels';
import { page as denmark } from '@/content/fa/europe-denmark';
import { page as netherlands } from '@/content/fa/europe-netherlands';
import { page as finland } from '@/content/fa/europe-finland';
import { page as estonia } from '@/content/fa/europe-estonia';
import { page as italy } from '@/content/fa/europe-italy';
import { page as spain } from '@/content/fa/europe-spain';
import { page as belgium } from '@/content/fa/europe-belgium';
import { page as bulgaria } from '@/content/fa/europe-bulgaria';
import { page as uk } from '@/content/fa/uk-innovator-founder';
import { page as pnp } from '@/content/fa/pnp';
import { page as usa } from '@/content/fa/usa';
import { page as chile } from '@/content/fa/start-up-chile';
import { page as turkey } from '@/content/fa/turkey-tech-visa';
import { page as australia } from '@/content/fa/australia';
import { page as israel } from '@/content/fa/israel';
import type { StampTone } from '@/components/silk-road/SrStamp';

/** The guide behind each atlas destination, by its path. */
export const GUIDE_PAGES: Record<string, FaPage> = Object.fromEntries(
  [denmark, netherlands, finland, estonia, italy, spain, belgium, bulgaria, uk, pnp, usa, chile, turkey, australia, israel].map((p) => [p.path, p]),
);


export type FactRowKey = 'evaluator' | 'capital' | 'funds' | 'team' | 'permit' | 'pr' | 'language' | 'family';
export type RowKey = 'programme' | 'status' | FactRowKey;

/** Fact labels per row (spec 01 §6‌ب). `prefix` rows also take labels that start with it. */
export const ROW_LABELS: Record<FactRowKey, { labels: string[]; prefix?: string }> = {
  evaluator: { labels: ['نهاد ارزیاب', 'نهادهای تأییدکننده', 'دروازه‌ی ورود', 'شرط ورود'] },
  capital: { labels: ['سرمایه‌گذاری الزامی', 'حداقل سرمایه‌گذاری', 'سرمایه‌ی شرکت', 'حداقل سرمایه‌ی آورده', 'کمترین سرمایه‌گذاری'] },
  funds: { labels: ['معاش شخصی'], prefix: 'تمکن مالی' },
  team: { labels: ['اندازه‌ی تیم', 'حداقل بنیان‌گذاران', 'سقف بنیان‌گذاران', 'تیم روی گواهی'] },
  permit: {
    labels: ['مدت مجوز', 'مدت مجوز کار', 'مدت اقامت اولیه', 'اقامت اولیه', 'مدت ویزا و اقامت اول', 'اعتبار کارت', 'اعتبار گواهی', 'مدت اقامت', 'اقامت', 'نوع ویزا'],
  },
  pr: { labels: ['اقامت دائم', 'اقامت بلندمدت اروپا'] },
  language: { labels: ['زبان', 'مدرک زبان'] },
  family: { labels: ['خانواده', 'اجازه‌ی کار همسر'] },
};

/** Fact labels that say no more than the row's own label: shown without a sub-label. */
const SAME_AS_ROW: Record<FactRowKey, string[]> = {
  evaluator: ['نهاد ارزیاب'],
  capital: ['سرمایه‌گذاری الزامی'],
  funds: ['تمکن مالی'],
  team: ['اندازه‌ی تیم'],
  permit: ['مدت مجوز'],
  pr: ['اقامت دائم'],
  language: ['زبان'],
  family: ['خانواده'],
};

export const FACT_ROWS: readonly FactRowKey[] = ['evaluator', 'capital', 'funds', 'team', 'permit', 'pr', 'language', 'family'];
export const ROW_ORDER: readonly RowKey[] = ['programme', 'status', ...FACT_ROWS];

/** One value in a compare cell: the fact's own label is kept when it differs from the row's. */
export type CellValue = { value: string; label: string | null };

/** The facts of one guide that answer a row, in the guide's order. */
export function resolveRow(facts: FaFact[] | undefined, row: FactRowKey): CellValue[] {
  const { labels, prefix } = ROW_LABELS[row];
  return (facts ?? [])
    .filter((f) => labels.includes(f.label) || (prefix ? f.label.startsWith(prefix) : false))
    .map((f) => ({ value: f.value, label: f.label === L.rows[row] || SAME_AS_ROW[row].includes(f.label) ? null : f.label }));
}

export type DestinationEntry = AtlasEntry & {
  region: Region;
  /** English country name from the guide's entity (search only). */
  latin: string;
  /** The programme the guide is about (entity.name). */
  programme: string;
  /** ISO date of the guide's last review. */
  updated: string;
  /**
   * The card's text on /fa/destinations: the guide's own hero lead. The home
   * atlas shows the home card or meta description (`body`); the hub shows a
   * different live line so the two pages do not repeat each other (audit #2).
   */
  summary: string;
  /** The head of the guide's <title> (guideHead): ItemList name, table row. */
  routeName: string;
  rows: Record<FactRowKey, CellValue[]>;
  /** The status stamp's tone, from the row's own guide; null when that guide has no status line. */
  statusTone: StampTone | null;
  /** Normalised search text: name, English name, eyebrow, programme, place, region. */
  haystack: string;
};

export function buildDestinations(): DestinationEntry[] {
  return buildAtlas().map((a) => {
    const guide = GUIDE_PAGES[a.href];
    if (!guide) throw new Error(`destinations: no guide for ${a.href}`);
    const region = regionOf(a.key);
    const rows = Object.fromEntries(FACT_ROWS.map((r) => [r, resolveRow(guide.facts, r)])) as Record<FactRowKey, CellValue[]>;
    const latin = guide.entity?.country ?? '';
    const programme = guide.entity?.name ?? a.eyebrow;
    // SEO gate 14 Dec 2026: a row's status comes from that row's own guide only.
    // Canada's row is /fa/pnp, which has no status line, so it shows none (the
    // paused federal SUV tag implied the provincial programmes were paused).
    const own = a.statusFrom === a.href && guide.status ? a.status : null;
    return {
      ...a,
      status: own,
      statusTone: own ? guide.status!.tone : null,
      region,
      latin,
      programme,
      updated: guide.updated,
      summary: guide.hero.sub,
      routeName: guideHead(guide.title),
      rows,
      // Also the guide's own title, eyebrow, lead and facts, so Latin names already
      // in the content (Amsterdam, O-1A, Business Finland …) find their destination.
      haystack: haystackOf([
        a.name, a.title, latin, a.eyebrow, programme, a.imageAlt, L.regions[region],
        guide.title, guide.description, guide.hero.eyebrow, guide.hero.sub, guide.imageAlt,
        ...(guide.facts ?? []).flatMap((f) => [f.label, f.value]),
      ]),
    };
  });
}
