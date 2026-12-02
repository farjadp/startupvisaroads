// ============================================================================
// lib/fges/points.ts
// Alberta's published points grid for the Foreign Graduate Entrepreneur
// Stream (alberta.ca, eligibility page, Table 3, read 2026-12-02) as a pure
// function, so what the calculator shows is testable. Maximum 200. (The 175
// seen elsewhere is the Rural Entrepreneur Stream's grid.)
//
// The total is arithmetic on a public table. It predicts nothing: Alberta
// publishes no invited scores for this stream and verifies every point.
// ============================================================================

export type Area = 'urban' | 'regional';
export type Section = 'language' | 'education' | 'experience' | 'plan' | 'invest' | 'extra' | 'jobs';

export const SECTIONS: readonly Section[] = ['language', 'education', 'experience', 'plan', 'invest', 'extra', 'jobs'];
export const SECTION_MAX: Record<Section, number> = { language: 30, education: 35, experience: 35, plan: 40, invest: 25, extra: 20, jobs: 15 };
export const MAX_TOTAL = 200;

/** Sections whose points rest on something you undertake to do in Alberta. */
export const PROMISES: readonly Section[] = ['invest', 'extra', 'jobs'];

export const CLB = { below: 0, clb5: 10, clb6: 15, clb7: 20, clb8: 30 } as const;
export const DEGREE = { none: 0, bachelor: 5, master: 10, doctorate: 15 } as const;
export const EXPERIENCE = { less: 0, m6: 5, under1: 10, y1to2: 15, over2: 20 } as const;
/** Urban and regional bands carry the same points; only the dollars differ. */
export const INVEST = { i0: 0, i1: 5, i2: 11, i3: 18, i4: 25 } as const;
export const EXTRA = { e0: 0, e1: 5, e2: 10, e3: 15, e4: 20 } as const;
export const JOBS = { j0: 0, j1: 5, j2: 10, j3: 15 } as const;
export const RECENT = 10;
export const STEM = 5;
export const BUSINESS = 5;
export const OWNER = 15;
export const PLAN = 40;

export type Answers = {
  area: Area;
  clb: keyof typeof CLB | null;
  degree: keyof typeof DEGREE | null;
  recent: boolean;
  stem: boolean;
  business: boolean;
  experience: keyof typeof EXPERIENCE | null;
  owner: boolean;
  plan: boolean | null;
  invest: keyof typeof INVEST | null;
  extra: keyof typeof EXTRA | null;
  jobs: keyof typeof JOBS | null;
};

export const EMPTY: Answers = {
  area: 'urban', clb: null, degree: null, recent: false, stem: false, business: false,
  experience: null, owner: false, plan: null, invest: null, extra: null, jobs: null,
};

export type Score = {
  total: number;
  sections: Record<Section, number>;
  /** Of the total, the points that rest on investment or hiring you promise. */
  promised: number;
  /** Sections answered, of SECTIONS.length. */
  answered: number;
};

export function score(a: Answers): Score {
  const degree = a.degree ? DEGREE[a.degree] : 0;
  const experience = a.experience ? EXPERIENCE[a.experience] : 0;
  const sections: Record<Section, number> = {
    language: a.clb ? CLB[a.clb] : 0,
    education: degree ? degree + (a.recent ? RECENT : 0) + (a.stem ? STEM : 0) + (a.business ? BUSINESS : 0) : 0,
    experience: experience ? experience + (a.owner ? OWNER : 0) : 0,
    plan: a.plan ? PLAN : 0,
    invest: a.invest ? INVEST[a.invest] : 0,
    extra: a.extra ? EXTRA[a.extra] : 0,
    jobs: a.jobs ? JOBS[a.jobs] : 0,
  };
  const answered = [a.clb, a.degree, a.experience, a.plan, a.invest, a.extra, a.jobs].filter((v) => v !== null).length;
  return {
    sections,
    total: SECTIONS.reduce((n, s) => n + sections[s], 0),
    promised: PROMISES.reduce((n, s) => n + sections[s], 0),
    answered,
  };
}

export type Hint = { section: Section; gain: number; promise: boolean; patch: Partial<Answers> };

function next<T extends Record<string, number>>(table: T, current: keyof T): keyof T | null {
  const keys = Object.keys(table) as (keyof T)[];
  return keys[keys.indexOf(current) + 1] ?? null;
}

/**
 * The next band up in each answered section that a person can still change,
 * largest gain first. Degree level, date and field are facts, so education
 * never appears; nor does owning a business in the past.
 */
export function hints(a: Answers): Hint[] {
  const base = score(a).total;
  const patches: [Section, Partial<Answers> | null][] = [
    ['language', a.clb && step('clb', next(CLB, a.clb))],
    ['experience', a.experience && step('experience', next(EXPERIENCE, a.experience))],
    ['plan', a.plan === false ? { plan: true } : null],
    ['invest', a.invest && step('invest', next(INVEST, a.invest))],
    ['extra', a.extra && step('extra', next(EXTRA, a.extra))],
    ['jobs', a.jobs && step('jobs', next(JOBS, a.jobs))],
  ];
  return patches
    .filter((p): p is [Section, Partial<Answers>] => !!p[1])
    .map(([section, patch]) => ({ section, patch, promise: PROMISES.includes(section), gain: score({ ...a, ...patch }).total - base }))
    .filter((h) => h.gain > 0)
    .sort((x, y) => y.gain - x.gain);
}

function step<K extends keyof Answers>(key: K, value: Answers[K] | null): Partial<Answers> | null {
  return value === null ? null : ({ [key]: value } as Partial<Answers>);
}

/** Every mandatory criterion the grid scores, met at its minimum. */
export const MINIMUM_TOTAL = CLB.clb5 + DEGREE.bachelor + EXPERIENCE.m6 + PLAN + INVEST.i1;
