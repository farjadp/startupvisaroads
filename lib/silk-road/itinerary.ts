// ============================================================================
// lib/silk-road/itinerary.ts
// Data for the v2 itinerary (components/silk-road/SrItinerary, spec 05 §5.1):
// the stops and the document sheet they fill, built from live copy only.
//
//   /fa/services   three stops: home.hero.roadmap × home.method (both have
//                  exactly three steps and describe the same three stages);
//                  the sheet is the five home.ticker words, each ticked by
//                  the stop whose output names it.
//   /fa/mentorship eight stops parsed from the «هفته به هفته» bullets; the
//                  sheet is the «با چه چیزی بیرون می‌آیید» list, ticked week
//                  by week (WEEK_TICKS).
//
// Pure. A live string that no longer parses throws, so a wording change in
// content/fa/* fails the build instead of rendering half a week.
// ============================================================================

export type ItineraryStop = {
  key: string;
  /** 1-based, as printed (Persian digits at render time). */
  num: number;
  /** Tab label. */
  label: string;
  /** Tab sub-line. */
  sub: string;
  /** Lead line under the panel heading, when the source has one. */
  lead?: string;
  /** Row «کار تیم VisaRoads». */
  team: string;
  /** Row «خروجی». */
  output: string;
  /** A sentence that follows the output in the source; rendered after it. */
  outputNote?: string;
  /** Stamp word on the sheet. */
  stamp: string;
  /** Sheet items ticked once this stop is reached (cumulative, indices). */
  ticks: number[];
};

type Step = { title: string; body: string };
type RoadmapStep = Step & { output: string };

export type ServicesSource = {
  roadmap: { steps: RoadmapStep[] };
  method: { steps: Step[] };
  ticker: string[];
};

/** Which ticker words each services stop produces: the ones its output names. */
export function servicesTicks(outputs: string[], ticker: string[]): number[][] {
  const per = outputs.map((o) => ticker.flatMap((t, k) => (o.includes(t) ? [k] : [])));
  const covered = new Set(per.flat());
  const missing = ticker.filter((_, k) => !covered.has(k));
  if (missing.length) throw new Error(`itinerary: no services stop produces «${missing.join('»، «')}»`);
  return per;
}

/** Cumulative: stop i holds every tick of stops 0..i, sorted. */
export function cumulative(per: number[][]): number[][] {
  const seen = new Set<number>();
  return per.map((p) => {
    p.forEach((k) => seen.add(k));
    return [...seen].sort((a, b) => a - b);
  });
}

export function servicesStops(src: ServicesSource): ItineraryStop[] {
  const { roadmap, method, ticker } = src;
  if (roadmap.steps.length !== 3 || method.steps.length !== 3) {
    throw new Error(`itinerary: services needs 3 roadmap and 3 method steps, got ${roadmap.steps.length} and ${method.steps.length}`);
  }
  const ticks = cumulative(servicesTicks(roadmap.steps.map((s) => s.output), ticker));
  return roadmap.steps.map((r, i) => ({
    key: `stage-${i + 1}`,
    num: i + 1,
    label: r.title,
    sub: method.steps[i].title,
    lead: r.body,
    team: method.steps[i].body,
    output: r.output,
    stamp: method.steps[i].title,
    ticks: ticks[i],
  }));
}

/** One «هفته به هفته» bullet, in parts. Joining them gives the bullet back. */
export type WeekParts = { prefix: string; label: string; work: string; output: string; note?: string };

const WEEK_RE = /^(هفته‌ی [۰-۹]+) — ([^.]+)\. (.+?) خروجی: ([^.]+)\.(?: (.+))?$/u;

export function parseWeek(bullet: string): WeekParts {
  const m = WEEK_RE.exec(bullet);
  if (!m) throw new Error(`itinerary: week bullet does not parse: «${bullet.slice(0, 40)}…»`);
  const [, prefix, label, work, output, note] = m;
  return { prefix, label, work, output, ...(note ? { note } : {}) };
}

export function joinWeek(w: WeekParts): string {
  return `${w.prefix} — ${w.label}. ${w.work} خروجی: ${w.output}.${w.note ? ` ${w.note}` : ''}`;
}

/**
 * Week → the «با چه چیزی بیرون می‌آیید» items it produces (spec 05 §5.1):
 * week 2 → market and competitors (3), week 4 → financial model (1),
 * week 5 → business plan (0), week 6 → pitch deck (2), week 7 → interview
 * readiness (4), week 8 → organisation list and six-month roadmap (5, 6).
 */
export const WEEK_TICKS: number[][] = [[], [3], [], [1], [0], [2], [4], [5, 6]];

export function mentorshipStops(weeks: string[], sheetItems: number): ItineraryStop[] {
  if (weeks.length !== WEEK_TICKS.length) throw new Error(`itinerary: expected ${WEEK_TICKS.length} weeks, got ${weeks.length}`);
  const max = Math.max(...WEEK_TICKS.flat());
  if (max >= sheetItems || new Set(WEEK_TICKS.flat()).size !== sheetItems) {
    throw new Error(`itinerary: week ticks must cover the ${sheetItems} sheet items exactly once`);
  }
  const ticks = cumulative(WEEK_TICKS);
  return weeks.map((b, i) => {
    const w = parseWeek(b);
    if (joinWeek(w) !== b) throw new Error(`itinerary: week ${i + 1} does not rebuild its bullet`);
    return {
      key: `week-${i + 1}`,
      num: i + 1,
      label: w.label,
      sub: w.output,
      team: w.work,
      output: w.output,
      ...(w.note ? { outputNote: w.note } : {}),
      stamp: w.prefix,
      ticks: ticks[i],
    };
  });
}
