// ============================================================================
// lib/fa/crs-tool.ts
// The Persian CRS calculator's form → lib/express-entry profile, and its
// «one change» levers (spec design/silk-road/specs/tools.md §4). Pure. Every
// point comes from lib/express-entry/crs-engine (the IRCC grid in
// config/crs-points.json); this file only builds profiles and compares them.
// ============================================================================
import { calculateCRS, computeScoreDelta } from '@/lib/express-entry/crs-engine';
import { EducationLevel, type CandidateProfile, type CrsResult, type LanguageAbilityScores, type WageMultiple } from '@/lib/express-entry/types';

export type Ability = keyof LanguageAbilityScores;
export const ABILITIES: Ability[] = ['speaking', 'listening', 'reading', 'writing'];

export type CrsForm = {
  marital: 'single' | 'with' | 'without';
  age: string;
  education: EducationLevel;
  clb: LanguageAbilityScores;
  /** NCLC in French, the lowest of the four; 0 = no test. */
  french: number;
  canadianYears: CandidateProfile['canadianWorkExperienceYears'];
  foreignYears: CandidateProfile['foreignWorkExperienceYears'];
  highWage: WageMultiple;
  jobOffer: WageMultiple;
  pnp: boolean;
  certificate: boolean;
  canadianEducation: CandidateProfile['canadianEducation'];
  sibling: boolean;
  spouseEducation: EducationLevel;
  /** The spouse's lowest CLB; 0 = no test. */
  spouseClb: number;
  spouseCanadianYears: NonNullable<CandidateProfile['spouseCanadianWorkExperienceYears']>;
};

export const INITIAL_CRS_FORM: CrsForm = {
  marital: 'single',
  age: '',
  education: EducationLevel.BachelorsDegree,
  clb: { speaking: 7, listening: 7, reading: 7, writing: 7 },
  french: 0,
  canadianYears: 0,
  foreignYears: 0,
  highWage: 'none',
  jobOffer: 'none',
  pnp: false,
  certificate: false,
  canadianEducation: 'none',
  sibling: false,
  spouseEducation: EducationLevel.BachelorsDegree,
  spouseClb: 0,
  spouseCanadianYears: 0,
};

const all = (n: number): LanguageAbilityScores => ({ speaking: n, listening: n, reading: n, writing: n });

/** The age as a whole number of years in 17–70, or null (Persian digits accepted). */
export function ageOf(s: string): number | null {
  const n = Number(s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).trim());
  return s.trim() !== '' && Number.isInteger(n) && n >= 17 && n <= 70 ? n : null;
}

/** The engine's profile, or null until the age is valid. */
export function toCandidate(f: CrsForm): CandidateProfile | null {
  const age = ageOf(f.age);
  if (age === null) return null;
  const married = f.marital !== 'single';
  const spouseComing = f.marital === 'with';
  const french = f.french > 0 ? all(f.french) : all(0);
  return {
    maritalStatus: married ? 'married' : 'single',
    spouseComingToCanada: spouseComing,
    age,
    nocCode: '',
    education: f.education,
    firstLanguage: { language: 'english', scores: f.clb },
    ...(f.french > 0 ? { secondLanguage: { language: 'french' as const, scores: french } } : {}),
    canadianWorkExperienceYears: f.canadianYears,
    foreignWorkExperienceYears: f.foreignYears,
    highWageCanadianExperience: f.highWage,
    ...(spouseComing
      ? {
          spouseEducation: f.spouseEducation,
          ...(f.spouseClb > 0 ? { spouseFirstLanguage: all(f.spouseClb) } : {}),
          spouseCanadianWorkExperienceYears: f.spouseCanadianYears,
        }
      : {}),
    certificateOfQualification: f.certificate,
    provincialNomination: f.pnp,
    jobOfferWage: f.jobOffer,
    canadianEducation: f.canadianEducation,
    siblingInCanada: f.sibling,
    frenchSkills: french,
  };
}

export const crsOf = (f: CrsForm): CrsResult | null => {
  const p = toCandidate(f);
  return p ? calculateCRS(p) : null;
};

export type CrsLever = { key: 'language' | 'french' | 'foreign' | 'canadian' | 'education' | 'pnp'; gain: number; newScore: number };

/**
 * Each one-step change the reader could make, scored by the engine against
 * the same profile; only changes that add points, largest first.
 */
export function crsLevers(f: CrsForm): CrsLever[] {
  const base = toCandidate(f);
  if (!base) return [];
  const tries: [CrsLever['key'], Partial<CandidateProfile> | null][] = [
    ['language', ABILITIES.some((a) => f.clb[a] < 10) ? { firstLanguage: { language: 'english', scores: Object.fromEntries(ABILITIES.map((a) => [a, Math.min(10, Math.max(4, f.clb[a] + 1))])) as unknown as LanguageAbilityScores } } : null],
    ['french', f.french < 7 ? { secondLanguage: { language: 'french', scores: all(7) }, frenchSkills: all(7) } : null],
    ['foreign', f.foreignYears < 3 ? { foreignWorkExperienceYears: (f.foreignYears + 1) as CrsForm['foreignYears'] } : null],
    ['canadian', f.canadianYears < 5 ? { canadianWorkExperienceYears: (f.canadianYears + 1) as CrsForm['canadianYears'] } : null],
    ['education', f.education < EducationLevel.DoctoralDegree ? { education: (f.education + 1) as EducationLevel } : null],
    ['pnp', f.pnp ? null : { provincialNomination: true }],
  ];
  const out: CrsLever[] = [];
  for (const [key, mod] of tries) {
    if (!mod) continue;
    const d = computeScoreDelta(base, mod);
    if (d.delta > 0) out.push({ key, gain: d.delta, newScore: d.newScore });
  }
  return out.sort((a, b) => b.gain - a.gain);
}
