// ============================================================================
// lib/silk-road/instalments.ts
// The /fa/pricing instalment board and refund slips (website v2, spec 06
// §5.1, §5.2, §6.2). Pure: reads the route guides' own sections and returns
// them split for the board. No amount anywhere: the guides describe four
// phases and four instalments tied to events (50/20/25/5 %, Farjad's new
// cooperation model for the Persian site, 1 Jan 2027), and that is all the
// board shows. Prices stay on the pricing cards.
//
// Parsing (throws on any mismatch, so a guide rewrite fails CI instead of
// breaking the board quietly):
//   «هزینه، اقساط …» section → bullets starting «فاز » split once on « — »;
//   inside the rest, the sentence starting «قسط » is the instalment. The
//   bullet starting «مدت قرارداد» is the term.
//   «تعهد بازگشت وجه …» section → whyWatch lead, the body paragraph with
//   «صد در صد», bullets and callout, verbatim.
// Gate: a route shows only when its admin group is active after
// resolveGroups (hidden, soon, awaiting review → gone).
// ============================================================================
import type { FaPage, FaSection } from '@/lib/fa/content';
import { page as denmark } from '@/content/fa/europe-denmark';
import { page as netherlands } from '@/content/fa/europe-netherlands';
import { page as estonia } from '@/content/fa/europe-estonia';
import { page as italy } from '@/content/fa/europe-italy';
import { page as spain } from '@/content/fa/europe-spain';
import { page as bulgaria } from '@/content/fa/europe-bulgaria';
import { page as turkey } from '@/content/fa/turkey-tech-visa';

export type RouteKey = 'denmark' | 'netherlands' | 'estonia' | 'italy' | 'spain' | 'bulgaria' | 'turkey';

export type Phase = {
  /** «فاز اول» */
  name: string;
  text: string;
  /** «قسط اول هنگام عقد قرارداد.» — absent on the phase without a payment. */
  instalment?: string;
};

export type Refund = {
  heading: string;
  why: { heading: string; items: string[] };
  watch: { heading: string; items: string[] };
  undertaking: string;
  bullets: string[];
  callout?: string;
  /** «#s‹n›»: the section's position in the guide (anchors are positional). */
  anchor: string;
};

export type InstalmentRoute = {
  key: RouteKey;
  group: string;
  guidePath: string;
  /** «#s‹n›» of the guide's «هزینه، اقساط …» section. */
  anchor: string;
  phases: Phase[];
  /** Phase 3's gatekeeper: «تأییدیه‌ی پنل», «تأییدیه‌ی فسیلیتیتور». */
  approvalLabel: string;
  term: string;
  /** Phase 1 deliverables, for the single-route strip. */
  deliverables: string[];
  /** The guides' own caption: «چهار فاز، چهار قسط، قرارداد دوازده‌ماهه». */
  caption?: string;
  /** The section intro's second sentence, verbatim minus its colon: «هر قسط به یک اتفاق واقعی …». */
  rule?: string;
  refund: Refund;
};

/** Guide and admin group of every route with the two sections (spec 06 §5.1 gate). */
export const ROUTES: { key: RouteKey; group: string; page: FaPage }[] = [
  { key: 'denmark', group: 'eu-nordic', page: denmark },
  { key: 'netherlands', group: 'eu-nordic', page: netherlands },
  { key: 'estonia', group: 'other-routes', page: estonia },
  { key: 'italy', group: 'eu-spain-italy', page: italy },
  { key: 'spain', group: 'eu-spain-italy', page: spain },
  { key: 'bulgaria', group: 'eu-belgium-bulgaria', page: bulgaria },
  { key: 'turkey', group: 'tr-tech-visa', page: turkey },
];

/** The two columns of the board; the rest are «same structure» links. */
export const BOARD_KEYS: RouteKey[] = ['denmark', 'netherlands'];

const SPLIT = ' — ';

function sectionIndex(page: FaPage, start: string): number {
  const i = page.sections.findIndex((s) => s.heading.startsWith(start));
  if (i < 0) throw new Error(`instalments: ${page.path} has no section starting «${start}»`);
  return i;
}

/** «… بازارسنجی. قسط اول هنگام عقد قرارداد.» → text + instalment sentence. */
export function splitPhase(bullet: string): Phase {
  const at = bullet.indexOf(SPLIT);
  if (!bullet.startsWith('فاز ') || at < 0) throw new Error(`instalments: not a phase bullet: «${bullet.slice(0, 30)}…»`);
  const name = bullet.slice(0, at);
  const rest = bullet.slice(at + SPLIT.length);
  const k = rest.indexOf(' قسط ');
  if (k < 0) return { name, text: rest };
  return { name, text: rest.slice(0, k), instalment: rest.slice(k + 1) };
}

export function joinPhase(p: Phase): string {
  return `${p.name}${SPLIT}${p.text}${p.instalment ? ` ${p.instalment}` : ''}`;
}

/** Phase 3's approval: the steps lead's third label, or the tiles' «…، …، ‹approval›، …» sub. */
function approvalOf(s: FaSection): string {
  const lead = s.lead;
  if (lead?.type === 'steps' && lead.steps[2]) return lead.steps[2].label;
  if (lead?.type === 'tiles') {
    const sub = lead.tiles.find((t) => t.sub && t.sub.split('، ').length === 4)?.sub;
    if (sub) return sub.split('، ')[2];
  }
  throw new Error('instalments: no approval label in the instalment section lead');
}

function captionOf(s: FaSection): string | undefined {
  const lead = s.lead;
  if (lead?.type === 'steps') return lead.caption;
  if (lead?.type === 'tiles') return lead.label;
  return undefined;
}

/** «عقد قرارداد، بررسی ایده، بازارسنجی، …» → the work items after the contract. */
function deliverablesOf(phase1: Phase): string[] {
  return phase1.text
    .replace(/\.$/, '')
    .split('،')
    .map((x) => x.trim().replace(/^و /, ''))
    .filter((x) => x && x !== 'عقد قرارداد');
}

function ruleOf(s: FaSection): string | undefined {
  const first = s.body[0] ?? '';
  const k = first.indexOf('. ');
  return k < 0 ? undefined : first.slice(k + 2).replace(/:$/, '').trim() || undefined;
}

export function parseRoute(key: RouteKey, group: string, page: FaPage): InstalmentRoute {
  const si = sectionIndex(page, 'هزینه، اقساط');
  const s = page.sections[si];
  const bullets = s.bullets ?? [];
  const phases = bullets.filter((b) => b.startsWith('فاز ')).map(splitPhase);
  if (phases.length !== 4) throw new Error(`instalments: ${page.path} has ${phases.length} phases, expected 4`);
  phases.forEach((p, i) => {
    if (joinPhase(p) !== bullets.filter((b) => b.startsWith('فاز '))[i]) throw new Error(`instalments: ${page.path} phase ${i + 1} does not rebuild`);
  });
  const paid = phases.map((p) => Boolean(p.instalment));
  if (paid.join() !== 'true,true,true,true') throw new Error(`instalments: ${page.path} has a phase without its instalment (expected four)`);
  const term = bullets.find((b) => b.startsWith('مدت قرارداد'));
  if (!term) throw new Error(`instalments: ${page.path} has no term bullet`);

  const ri = sectionIndex(page, 'تعهد بازگشت وجه');
  const r = page.sections[ri];
  if (r.lead?.type !== 'whyWatch') throw new Error(`instalments: ${page.path} refund lead is not whyWatch`);
  const undertaking = r.body.find((p) => p.includes('صد در صد'));
  if (!undertaking) throw new Error(`instalments: ${page.path} refund section has no undertaking paragraph`);

  return {
    key,
    group,
    guidePath: page.path,
    anchor: `#s${si + 1}`,
    phases,
    approvalLabel: approvalOf(s),
    term,
    deliverables: deliverablesOf(phases[0]),
    caption: captionOf(s),
    rule: ruleOf(s),
    refund: {
      heading: r.heading,
      why: { heading: r.lead.why.heading, items: r.lead.why.items },
      watch: { heading: r.lead.watch.heading, items: r.lead.watch.items },
      undertaking,
      bullets: r.bullets ?? [],
      callout: r.callout,
      anchor: `#s${ri + 1}`,
    },
  };
}

/** Every route whose admin group is active (keys of resolveGroups' active groups). */
export function instalmentRoutes(activeGroups: ReadonlySet<string>): InstalmentRoute[] {
  return ROUTES.filter((r) => activeGroups.has(r.group)).map((r) => parseRoute(r.key, r.group, r.page));
}
