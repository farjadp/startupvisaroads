import { describe, it, expect } from 'vitest';
import { ROUTES_V2 } from '@/lib/routes-v2';
import { rank } from '@/lib/routes-v2/match';
import { toUsdExact } from '@/lib/fx';
import { FA_PATHS } from '@/lib/fa/paths';
import { finderRoutes, finderCountryCount, finderPageStats } from '@/lib/fa/route-finder-data';
import {
  GUIDE_FOR,
  OPTIONS,
  PERSONA_FAMILIES,
  QUESTIONS_FOR,
  SKIP,
  bookingHrefFromFinder,
  findLever,
  householdFactor,
  parseFinderForm,
  runFinder,
  stepsFor,
  toProfile,
  type FinderAnswers,
} from '@/lib/fa/route-finder';

const routes = finderRoutes();
const run = (a: FinderAnswers) => runFinder(a, routes, toUsdExact);

const soloFounderIR: FinderAnswers = {
  persona: 'founder',
  answers: { citizenship: 'ir', household: 'solo', english: 'i65', business: 'r50', team: 'solo', liquid: 'b2', investment: 'b2' },
};
const professionalFamily4: FinderAnswers = {
  persona: 'professional',
  answers: { citizenship: 'ir', household: 'spouse2', english: 'i6', age: 'a30', degree: 'master', work: 'w5', jobOffer: 'no', liquid: 'b1' },
};
const researcherIR: FinderAnswers = {
  persona: 'researcher',
  answers: { citizenship: 'ir', english: 'i7', degree: 'phd', signals: 's3', age: 'a35', work: 'w5', jobOffer: 'no' },
};

describe('route finder: data', () => {
  it('has one slim route per routes-v2 route', () => {
    expect(routes.map((r) => r.key)).toEqual(ROUTES_V2.map((r) => r.key));
  });

  it('links only to Persian guides that exist', () => {
    for (const [key, path] of Object.entries(GUIDE_FOR)) {
      expect(ROUTES_V2.some((r) => r.key === key), key).toBe(true);
      expect((FA_PATHS as readonly string[]).includes(path), path).toBe(true);
    }
  });

  it('the h1 count and the stats line come from the same set: open or limited routes', () => {
    const live = ROUTES_V2.filter((r) => r.status === 'open' || r.status === 'limited');
    expect(finderCountryCount()).toBe(new Set(live.map((r) => r.country)).size);
    expect(finderPageStats()).toEqual({ countries: finderCountryCount(), routes: ROUTES_V2.length, open: live.length });
  });

  it('every persona asks between five and eight questions, citizenship first', () => {
    for (const qs of Object.values(QUESTIONS_FOR)) {
      expect(qs.length).toBeGreaterThanOrEqual(5);
      expect(qs.length).toBeLessThanOrEqual(8);
      expect(qs[0]).toBe('citizenship');
    }
    expect(stepsFor('student')).toEqual(['persona', 'citizenship', 'household', 'english', 'admission', 'liquid', 'priority']);
  });
});

describe('route finder: engine wiring', () => {
  it('scores each route exactly as the app engine does, and ranks every route the engine can score', () => {
    const a: FinderAnswers = { persona: 'student', answers: { citizenship: 'other', household: 'solo', english: 'i6', admission: 'yes', liquid: 'b2' } };
    const { profile } = toProfile(a);
    const engine = rank(ROUTES_V2.filter((r) => r.family === 'study'), profile, toUsdExact, 'study');
    const mine = run(a).ranked;
    expect(new Set(mine.map((c) => c.key))).toEqual(new Set(engine.map((m) => m.route)));
    for (const m of engine) expect(mine.find((c) => c.key === m.route)!.match.pct).toBe(m.pct);
  });

  it('matches only the families the persona picks', () => {
    const r = run(soloFounderIR);
    for (const c of r.ranked) expect(PERSONA_FAMILIES.founder).toContain(c.family);
    expect(r.top.length).toBe(3);
  });

  it('never ranks paused or closed routes; Canada SUV is listed as paused with its own fact', () => {
    const r = run(soloFounderIR);
    expect(r.ranked.some((c) => c.key === 'ca-start-up-visa')).toBe(false);
    const suv = r.closed.find((c) => c.key === 'ca-start-up-visa');
    expect(suv?.why).toBe('paused');
    expect(suv?.reason).toBe(ROUTES_V2.find((x) => x.key === 'ca-start-up-visa')!.fact.fa);
  });

  it('thin routes show met-of-checkable, not a %', () => {
    const r = run(soloFounderIR);
    for (const c of r.ranked) {
      if (c.match.thin) {
        expect(c.display.kind).toBe('thin');
        if (c.display.kind === 'thin') expect(c.display.checkable + c.display.unchecked).toBe(c.rows.length);
      } else expect(c.display).toEqual({ kind: 'pct', pct: c.match.pct, scored: c.match.coverage.scored, of: c.match.coverage.of });
    }
  });
});

describe('route finder: team size', () => {
  it('a solo founder gets Finland (two founders or more) in the closed list, with the rule, not ranked', () => {
    const r = run(soloFounderIR);
    expect(r.ranked.some((c) => c.key === 'fi-startup')).toBe(false);
    expect(r.closed.find((c) => c.key === 'fi-startup')).toMatchObject({ why: 'team', team: { min: 2, founders: 1 } });
    const team = run({ ...soloFounderIR, answers: { ...soloFounderIR.answers, team: 'two' } });
    expect(team.ranked.some((c) => c.key === 'fi-startup')).toBe(true);
  });
  it('a skipped team question gates nothing', () => {
    const r = run({ ...soloFounderIR, answers: { ...soloFounderIR.answers, team: SKIP } });
    expect(r.closed.some((c) => c.why === 'team')).toBe(false);
  });
});

describe('route finder: passport gate', () => {
  it('Iranian passport only: every US route is blocked, with its reason, never ranked', () => {
    const r = run(researcherIR);
    const us = ROUTES_V2.filter((x) => x.country === 'US' && PERSONA_FAMILIES.researcher.includes(x.family));
    expect(us.length).toBeGreaterThan(0);
    for (const x of us) {
      expect(r.ranked.some((c) => c.key === x.key)).toBe(false);
      const c = r.closed.find((y) => y.key === x.key);
      expect(c?.why).toBe('blocked');
      expect(c?.reason).toBe(x.blockedCitizenships!.reason.fa);
    }
  });

  it('another passport opens the US routes again', () => {
    const r = run({ ...researcherIR, answers: { ...researcherIR.answers, citizenship: 'other' } });
    expect(r.ranked.some((c) => c.key === 'us-eb1a')).toBe(true);
    expect(r.closed.some((c) => c.why === 'blocked')).toBe(false);
  });

  it('an EU passport lists EU/EEA routes as not needed', () => {
    const r = run({ ...soloFounderIR, answers: { ...soloFounderIR.answers, citizenship: 'eu' } });
    expect(r.ranked.some((c) => c.country === 'FI' || c.country === 'DK')).toBe(false);
    expect(r.closed.find((c) => c.key === 'fi-startup')?.why).toBe('not-needed');
  });
});

describe('route finder: household means', () => {
  it('reads Canada’s size table and the per-member lines', () => {
    const ee = routes.find((r) => r.key === 'ca-express-entry')!;
    expect(householdFactor(ee.funds, { spouse: true, children: 2, founders: 1 })).toBeCloseTo(28362 / 15263, 6);
    const se = routes.find((r) => r.key === 'se-self-employed')!;
    expect(householdFactor(se.funds, { spouse: true, children: 2, founders: 1 })).toBeCloseTo((200000 + 100000 + 2 * 50000) / 200000, 6);
    const dk = routes.find((r) => r.key === 'dk-startup')!;
    // Denmark's child add-on is one flat line for all children.
    expect(householdFactor(dk.funds, { spouse: false, children: 3, founders: 1 })).toBeCloseTo((153240 + 50424) / 153240, 6);
    // No family lines: the factor cannot be read.
    const bg = routes.find((r) => r.key === 'bg-startup-visa')!;
    expect(householdFactor(bg.funds, { spouse: true, children: 0, founders: 1 })).toBeNull();
  });

  it('the same money meets a single person’s threshold and not a family of four’s', () => {
    // USD 30–75k: above Sweden’s SEK 200,000 for one person, inside the SEK 400,000 a family of four needs.
    const founder = (household: string) => run({ ...soloFounderIR, answers: { ...soloFounderIR.answers, household } });
    const funds = (r: ReturnType<typeof run>) => r.ranked.find((c) => c.key === 'se-self-employed')!;
    expect(funds(founder('solo')).rows.find((x) => x.key === 'funds')!.state).toBe('met');
    expect(funds(founder('spouse2')).rows.find((x) => x.key === 'funds')!.state).toBe('close');
    expect(funds(founder('spouse2')).means).toBe('household');
    expect(funds(founder('solo')).means).toBe('single');
    // A route that publishes only a one-person figure says so instead of guessing.
    expect(founder('spouse2').ranked.find((c) => c.key === 'bg-startup-visa')!.means).toBe('single-only');
  });

  it('Canada’s proof of funds for a family of four uses the four-person row', () => {
    const r = run({ ...professionalFamily4, answers: { ...professionalFamily4.answers, liquid: 'b1' } });
    const ee = r.ranked.find((c) => c.key === 'ca-express-entry')!;
    expect(ee.means).toBe('household');
  });
});

describe('route finder: skipped answers', () => {
  it('a skipped question is unscored, never zero', () => {
    const skipped = run({ ...professionalFamily4, answers: { ...professionalFamily4.answers, liquid: SKIP } });
    const zero = run({ ...professionalFamily4, answers: { ...professionalFamily4.answers, liquid: 'b0' } });
    const row = (r: ReturnType<typeof run>) => r.ranked.find((c) => c.key === 'ca-express-entry')!.rows.find((x) => x.key === 'proof-of-funds')!;
    expect(row(skipped).state).toBe('unscored');
    expect(row(zero).state).not.toBe('unscored');
    expect(toProfile({ ...professionalFamily4, answers: { ...professionalFamily4.answers, liquid: SKIP } }).profile).not.toHaveProperty('liquid');
  });

  it('"no English test yet" leaves English unscored', () => {
    expect(toProfile({ persona: 'student', answers: { english: 'none' } }).profile).not.toHaveProperty('englishClb');
  });

  it('answers to questions the persona does not ask are ignored', () => {
    expect(toProfile({ persona: 'student', answers: { signals: 's5', english: 'i6' } }).profile).toEqual({ englishClb: [7, 7] });
  });
});

describe('route finder: priority only reorders', () => {
  it('keeps the same routes, % and states, and moves only routes the engine ranked equal', () => {
    for (const base of [soloFounderIR, professionalFamily4, researcherIR]) {
      const plain = run(base).ranked;
      for (const priority of ['speed', 'cost', 'euPassport'] as const) {
        const withP = run({ ...base, priority }).ranked;
        const key = (c: (typeof plain)[number]) => `${c.key}:${c.match.pct}:${c.rows.map((r) => r.state).join(',')}`;
        expect([...withP.map(key)].sort()).toEqual([...plain.map(key)].sort());
        // The (thin, %) sequence is unchanged: only ties moved.
        expect(withP.map((c) => `${c.match.thin}:${c.match.pct}`)).toEqual(plain.map((c) => `${c.match.thin}:${c.match.pct}`));
      }
    }
  });
});

describe('route finder: the lever', () => {
  it('is computed by re-running the engine one band up, and picks the change that moves most routes', () => {
    const lever = findLever(soloFounderIR, routes, toUsdExact);
    expect(lever).not.toBeNull();
    // Recompute every candidate by hand and check the winner.
    const before = new Map(run(soloFounderIR).ranked.map((c) => [c.key, c]));
    const rankOf = { met: 2, close: 1, 'not-yet': 0, unscored: -1 } as const;
    const hasNotYet = (rows: { state: keyof typeof rankOf }[]) => rows.some((r) => r.state === 'not-yet');
    const tally: Record<string, { improved: number; opened: number }> = {};
    for (const q of ['english', 'liquid', 'investment', 'business'] as const) {
      const opts = OPTIONS[q].filter((o) => o.id !== 'none');
      const i = opts.findIndex((o) => o.id === soloFounderIR.answers[q]);
      const after = run({ ...soloFounderIR, answers: { ...soloFounderIR.answers, [q]: opts[i + 1].id } }).ranked;
      // A route not ranked before (nothing checkable) counts when it now has a met condition.
      const up = after.filter((c) => {
        const b = before.get(c.key);
        return b ? c.rows.some((r, j) => rankOf[r.state] > rankOf[b.rows[j].state]) : c.rows.some((r) => r.state === 'met');
      });
      tally[q] = { improved: up.length, opened: up.filter((c) => (before.get(c.key) ? hasNotYet(before.get(c.key)!.rows) : true) && !hasNotYet(c.rows)).length };
    }
    const win = tally[lever!.question];
    expect(win).toEqual({ improved: lever!.improved.length, opened: lever!.opened.length });
    for (const t of Object.values(tally)) {
      expect(t.opened).toBeLessThanOrEqual(win.opened);
      if (t.opened === win.opened) expect(t.improved).toBeLessThanOrEqual(win.improved);
    }
    expect(lever!.from).toBe(soloFounderIR.answers[lever!.question]);
    expect(lever!.changes.map((c) => c.key)).toEqual(lever!.improved);
  });

  it('never moves a skipped answer, "no test yet" or a top band', () => {
    const a: FinderAnswers = { persona: 'founder', answers: { citizenship: 'ir', english: 'none', business: 'r1m', liquid: SKIP, investment: 'b6' } };
    expect(findLever(a, routes, toUsdExact)).toBeNull();
  });

  it('English one band up on a professional with IELTS 5.5 moves routes that test CLB 7', () => {
    const lever = findLever({ ...professionalFamily4, answers: { ...professionalFamily4.answers, english: 'i55', liquid: SKIP } }, routes, toUsdExact);
    expect(lever?.question).toBe('english');
    expect(lever?.to).toBe('i6');
    expect(lever?.improved).toContain('ca-express-entry');
  });
});

describe('route finder: booking link and lead form', () => {
  it('builds the /book-meeting query the booking page reads', () => {
    expect(bookingHrefFromFinder(soloFounderIR, 'FI')).toBe('/book-meeting?route=finland&stage=revenue');
    expect(bookingHrefFromFinder({ persona: 'founder', answers: { business: 'mvp' } }, 'DK')).toBe('/book-meeting?route=denmark&stage=mvp');
    expect(bookingHrefFromFinder({ persona: 'investor', answers: {} }, 'CA')).toBe('/book-meeting?route=canada&stage=investor');
    expect(bookingHrefFromFinder({ persona: 'professional', answers: {} }, 'AT')).toBe('/book-meeting');
    expect(bookingHrefFromFinder({ persona: 'founder', answers: { business: SKIP } })).toBe('/book-meeting');
  });

  it('parses only known values from the form', () => {
    const f = new Map(Object.entries({ persona: 'founder', fq_english: 'i6', fq_liquid: 'skip', fq_age: 'a30', fq_team: '<script>', priority: 'speed' }));
    const a = parseFinderForm((k) => f.get(k) ?? '');
    expect(a).toEqual({ persona: 'founder', answers: { english: 'i6', liquid: 'skip' }, priority: 'speed' });
    expect(parseFinderForm(() => '').persona).toBeUndefined();
  });
});

describe('route finder: closed list grouping', () => {
  it('routes closed for the same reason are one entry', async () => {
    const { groupClosed } = await import('@/lib/fa/route-finder');
    const r = run(researcherIR);
    const groups = groupClosed(r.closed, (c) => c.reason);
    const blocked = groups.filter((g) => g.why === 'blocked');
    expect(blocked.length).toBeLessThan(r.closed.filter((c) => c.why === 'blocked').length);
    expect(groups.flatMap((g) => g.routes)).toHaveLength(r.closed.length);
  });
});

describe('route finder: the order (brief of 14 Dec 2026)', () => {
  it('persona families come first: a founder sees startup routes before self-employed ones', () => {
    const r = run(soloFounderIR);
    const fam = r.ranked.map((c) => c.family);
    const firstEntrepreneur = fam.indexOf('entrepreneur');
    expect(fam[0]).toBe('startup');
    expect(fam.slice(0, firstEntrepreneur).every((f) => f === 'startup')).toBe(true);
    expect(fam.slice(firstEntrepreneur).every((f) => f === 'entrepreneur')).toBe(true);
    expect(r.top.every((c) => c.family === 'startup')).toBe(true);
  });

  it('within a family: no failed condition, then more met, then a Persian guide, then coverage', () => {
    const r = run(soloFounderIR);
    const startup = r.ranked.filter((c) => c.family === 'startup');
    for (let i = 1; i < startup.length; i++) {
      const x = startup[i - 1];
      const y = startup[i];
      const fx = x.gates.failed > 0 ? 1 : 0;
      const fy = y.gates.failed > 0 ? 1 : 0;
      expect(fx).toBeLessThanOrEqual(fy);
      if (fx === fy) {
        expect(x.gates.met).toBeGreaterThanOrEqual(y.gates.met);
        if (x.gates.met === y.gates.met) expect(x.guide ? 0 : 1).toBeLessThanOrEqual(y.guide ? 0 : 1);
      }
    }
  });

  it('the revenue and solo answers count: Estonia scores the business stage, Denmark the team of up to three', () => {
    const r = run(soloFounderIR);
    const ee = r.ranked.find((c) => c.key === 'ee-startup')!;
    expect(ee.rows.find((x) => x.key === 'stage')!.state).toBe('met');
    const dk = r.ranked.find((c) => c.key === 'dk-startup')!;
    expect(dk.rows.find((x) => x.key === 'team-size')!.state).toBe('met');
    const it = r.ranked.find((c) => c.key === 'it-startup')!;
    expect(it.rows.find((x) => x.key === 'team-size')!.state).toBe('met');
    // An idea-stage founder fails Estonia's stage and drops below the routes without a failed condition.
    const idea = run({ ...soloFounderIR, answers: { ...soloFounderIR.answers, business: 'idea' } });
    const eeIdea = idea.ranked.find((c) => c.key === 'ee-startup')!;
    expect(eeIdea.rows.find((x) => x.key === 'stage')!.state).toBe('not-yet');
    const startup = idea.ranked.filter((c) => c.family === 'startup');
    expect(startup.indexOf(eeIdea)).toBeGreaterThan(startup.findIndex((c) => c.gates.failed === 0));
  });

  it('a team of two scores Finland’s two-founder rule as met', () => {
    const r = run({ ...soloFounderIR, answers: { ...soloFounderIR.answers, team: 'two', business: 'mvp' } });
    expect(r.ranked.find((c) => c.key === 'fi-startup')!.rows.find((x) => x.key === 'team-size')!.state).toBe('met');
  });

  it('authority-decided rows are marked judged; skipped ones are not', () => {
    const dk = run(soloFounderIR).ranked.find((c) => c.key === 'dk-startup')!;
    expect(dk.rows.find((x) => x.key === 'panel-approval')!.judged).toBe(true);
    const ee = run(soloFounderIR).ranked.find((c) => c.key === 'ee-startup')!;
    // Income is scoreable in the data, but the finder does not ask founders for it: unscored, not judged.
    expect(ee.rows.find((x) => x.key === 'income')).toMatchObject({ state: 'unscored', judged: false });
  });

  it('other families are listed after, only families the answers speak to, only when nothing failed', () => {
    const f = run(soloFounderIR);
    expect(f.others.length).toBeGreaterThan(0);
    for (const c of f.others) {
      expect(['express', 'talent']).toContain(c.family);
      expect(c.gates.failed).toBe(0);
    }
    // A professional answered no business question: no business routes as «others».
    expect(run(professionalFamily4).others).toEqual([]);
  });

  it('thin routes never carry a %', () => {
    for (const c of run(soloFounderIR).ranked) if (c.match.thin) expect(c.display.kind).toBe('thin');
  });
});

describe('route finder: the researcher note', () => {
  it('says the publication-scoring routes are all closed to an Iranian passport', () => {
    const r = run(researcherIR);
    expect(r.signalsClosed.length).toBeGreaterThan(0);
    for (const name of r.signalsClosed) expect(r.closed.some((c) => c.name === name)).toBe(true);
    expect(run({ ...researcherIR, answers: { ...researcherIR.answers, citizenship: 'other' } }).signalsClosed).toEqual([]);
  });
});
