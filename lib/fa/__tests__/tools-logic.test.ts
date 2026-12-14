// The Persian tools' logic (spec design/silk-road/specs/tools.md): the route
// map, the route checker, the funds tool and the tool map. Every figure the
// tests read comes from lib/routes-v2; none is typed here except where the
// test pins what the data says.
import { describe, it, expect } from 'vitest';
import { toUsdExact } from '@/lib/fx';
import { ROUTES_V2, routeV2 } from '@/lib/routes-v2';
import { extrasOf } from '@/lib/routes-v2/extras';
import { GUIDE_FOR } from '@/lib/fa/route-finder';
import { finderRoutes } from '@/lib/fa/route-finder-data';
import { CHECKS_HELD, TOOL_CHECKS, TOOL_CHECK_SLUGS } from '@/lib/fa/tool-paths';
import { allCheckRoutes, checkRouteFor, fundsRoutes } from '@/lib/fa/tools-data';
import { UNKNOWN, parseAmount, runCheck } from '@/lib/fa/route-check';
import { filtersFromHash, findMapLever, mapHash, parseMapFilters, runMap, type MapFilters } from '@/lib/fa/route-map';
import { fundsFor } from '@/lib/fa/settlement-funds';
import { articleInsertAt, requirementsIndex, toolForArticle, toolForGuide } from '@/lib/silk-road/tool-map';

const routes = finderRoutes();

describe('checker list', () => {
  it('every open or limited route with a Persian guide has a checker, or is held on purpose', () => {
    const covered = new Set(Object.values(TOOL_CHECKS) as string[]);
    for (const key of Object.keys(GUIDE_FOR)) {
      const r = routeV2(key)!;
      if (covered.has(key)) {
        expect(['open', 'limited']).toContain(r.status);
        continue;
      }
      expect(CHECKS_HELD[key], `${key} has a guide but no checker`).toBeDefined();
    }
  });

  it('every checker has at least one condition the engine can check', () => {
    for (const c of allCheckRoutes()) {
      expect(c.criteria.some((x) => x.scoreable), c.slug).toBe(true);
      expect(c.asks.length, c.slug).toBeGreaterThan(0);
    }
    expect(allCheckRoutes()).toHaveLength(TOOL_CHECK_SLUGS.length);
  });

  it('Israel gets no checker until Farjad approves its data', () => {
    expect(Object.values(TOOL_CHECKS)).not.toContain('il-innovation-visa');
  });
});

describe('route checker', () => {
  const dk = checkRouteFor('denmark-startup')!;

  it('Denmark asks founders and cash as values, and the household because the funds scale', () => {
    expect(dk.asks.map((a) => a.id)).toEqual(['household', 'founders', 'liquid']);
    expect(dk.asks.find((a) => a.id === 'liquid')).toMatchObject({ kind: 'money', currency: 'DKK' });
  });

  it('nothing answered: every checkable condition is unanswered, none missing (skipped is not zero)', () => {
    const r = runCheck(dk, {}, toUsdExact);
    expect(r.kind).toBe('checked');
    if (r.kind !== 'checked') return;
    expect(r.counts.have).toBe(0);
    expect(r.counts.missing).toBe(0);
    expect(r.counts.unanswered).toBe(r.counts.checkable);
    expect(r.judged.length).toBeGreaterThan(0);
  });

  it('values decide: one founder with the published amount meets both; four founders miss the team cap', () => {
    const amount = extrasOf('dk-startup')!.funds!.find((f) => f.per === 'founder' && f.kind === 'show')!.amount;
    const ok = runCheck(dk, { household: 'solo', founders: '1', liquid: String(amount), 'liquid:cur': 'DKK' }, toUsdExact);
    expect(ok.kind === 'checked' && ok.counts).toMatchObject({ have: 2, missing: 0 });
    const team = runCheck(dk, { founders: '4', liquid: UNKNOWN }, toUsdExact);
    expect(team.kind === 'checked' && team.missing.map((m) => m.key)).toEqual(['team-size']);
  });

  it('the family raises the money bar from the route’s own lines', () => {
    const amount = extrasOf('dk-startup')!.funds!.find((f) => f.per === 'founder' && f.kind === 'show')!.amount;
    const solo = runCheck(dk, { household: 'solo', liquid: String(amount), 'liquid:cur': 'DKK' }, toUsdExact);
    const family = runCheck(dk, { household: 'spouse2', liquid: String(amount), 'liquid:cur': 'DKK' }, toUsdExact);
    expect(solo.kind === 'checked' && solo.counts.have).toBe(1);
    expect(family.kind === 'checked' && family.missing.map((m) => m.key)).toContain('funds');
    expect(family.kind === 'checked' && family.means).toBe('household');
  });

  it('an Iranian passport on a US route gets the route’s reason only', () => {
    const us = checkRouteFor('usa-eb2-niw')!;
    expect(us.asks[0].id).toBe('citizenship');
    const r = runCheck(us, { citizenship: 'ir' }, toUsdExact);
    expect(r.kind).toBe('blocked');
    expect(r.kind === 'blocked' && r.reason).toBe(routeV2('us-eb2-niw')!.blockedCitizenships!.reason.fa);
  });

  it('fact-check: Finland cites Business Finland, Italy is «per the guideline», Denmark counts non-EU founders', () => {
    expect(checkRouteFor('finland-startup')!.criteria.find((c) => c.key === 'team-size')!.source).toBe('https://www.startupinfinland.com/applying');
    const it = checkRouteFor('italy-startup')!.criteria.find((c) => c.key === 'team-size')!;
    expect(it.perGuideline).toBe(true);
    expect(it.source).toMatch(/italiastartupvisa\.mise\.gov\.it/);
    expect(dk.criteria.find((c) => c.key === 'team-size')!.label).toMatch(/غیراروپایی/);
  });

  it('«سه قدم اول من»: missing conditions first, then the route’s own steps, three in all', () => {
    const r = runCheck(dk, { founders: '4' }, toUsdExact);
    if (r.kind !== 'checked') throw new Error('expected checked');
    expect(r.steps).toHaveLength(3);
    expect(r.steps[0].key).toBe('gap-team-size');
    const own = new Set(extrasOf('dk-startup')!.steps!.map((s) => s.key));
    for (const s of r.steps.slice(1)) expect(own.has(s.key)).toBe(true);
  });

  it('parses Persian and Latin digits with separators', () => {
    expect(parseAmount('۱۵۳٬۲۴۰')).toBe(153240);
    expect(parseAmount('12,500.5')).toBe(12500.5);
    expect(parseAmount('abc')).toBeNull();
    expect(parseAmount('')).toBeNull();
  });
});

describe('route map', () => {
  const none: MapFilters = { answers: {} };

  it('no filters: no route is «fits», «near» or «not now»; runnable routes are unchecked, closed ones keep their reason', () => {
    const r = runMap(none, routes, toUsdExact);
    expect(r.counts.fits + r.counts.near + r.counts.notNow).toBe(0);
    expect(r.counts.unchecked).toBeGreaterThan(20);
    expect(r.rows.find((x) => x.key === 'ca-start-up-visa')!.status).toBe('paused');
    expect(r.rows).toHaveLength(ROUTES_V2.length);
  });

  it('Iran-only passport: US routes are closed with their passport reason', () => {
    const r = runMap({ answers: { citizenship: 'ir' } }, routes, toUsdExact);
    const us = r.rows.filter((x) => x.country === 'US' && x.closed?.why === 'blocked');
    expect(us.length).toBeGreaterThan(3);
    for (const x of us) expect(x.closed!.reason.length).toBeGreaterThan(10);
  });

  it('groups come in order: fits, near, partial, not now, unchecked, closed, paused', () => {
    const r = runMap({ persona: 'founder', answers: { citizenship: 'ir', english: 'i6', liquid: 'b2', team: 'two', business: 'mvp' } }, routes, toUsdExact);
    const order = ['fits', 'near', 'partial', 'notNow', 'unchecked', 'closed', 'paused'];
    const idx = r.rows.map((x) => order.indexOf(x.status));
    expect(idx).toEqual([...idx].sort((a, b) => a - b));
    // A not-now row names its gap.
    for (const x of r.rows.filter((y) => y.status === 'notNow' && !y.team)) expect(x.gaps.some((g) => g.state === 'not-yet')).toBe(true);
  });

  it('the persona orders families first but hides none', () => {
    const a = runMap({ persona: 'student', answers: { citizenship: 'ir' } }, routes, toUsdExact);
    const b = runMap({ persona: 'founder', answers: { citizenship: 'ir' } }, routes, toUsdExact);
    expect(a.rows).toHaveLength(b.rows.length);
    expect(a.families[0]).toBe('study');
    expect(b.families[0]).toBe('startup');
  });

  it('the team rule: one founder is «not now» for Finland, with the rule', () => {
    const r = runMap({ answers: { team: 'solo' } }, routes, toUsdExact);
    const fi = r.rows.find((x) => x.key === 'fi-startup')!;
    expect(fi.status).toBe('notNow');
  });

  it('the lever moves one band up and names what it changes', () => {
    const f: MapFilters = { persona: 'founder', answers: { citizenship: 'ir', english: 'i5', liquid: 'b1', team: 'two' } };
    const lever = findMapLever(f, routes, toUsdExact);
    expect(lever).not.toBeNull();
    expect(['english', 'liquid', 'business']).toContain(lever!.filter);
    expect(lever!.improved.length).toBeGreaterThan(0);
  });

  it('round-trips through the hash and drops unknown values', () => {
    const f: MapFilters = { persona: 'founder', answers: { citizenship: 'ir', english: 'i6' } };
    expect(filtersFromHash(mapHash(f))).toEqual(f);
    expect(parseMapFilters((k) => (k === 'm_english' ? 'nonsense' : k === 'm_persona' ? 'hacker' : ''))).toEqual({ answers: {} });
  });
});

describe('settlement funds', () => {
  const all = fundsRoutes();
  const ee = all.find((r) => r.key === 'ca-express-entry')!;

  it('lists only open or limited routes with money to show; Canada SUV (paused) stays out', () => {
    expect(all.length).toBeGreaterThan(15);
    expect(all.find((r) => r.key === 'ca-start-up-visa')).toBeUndefined();
    for (const r of all) expect(['open', 'limited']).toContain(r.status);
  });

  it('a family of four reads row 4 of the Canadian size table', () => {
    const row4 = extrasOf('ca-express-entry')!.funds!.find((f) => f.householdSize === 4)!;
    const g = fundsFor(ee, { spouse: true, children: 2, founders: 1 });
    expect(g).toEqual([expect.objectContaining({ kind: 'total', amount: row4.amount, currency: 'CAD' })]);
  });

  it('plain lines add spouse and children as the route publishes them (Spain)', () => {
    const es = all.find((r) => r.key === 'es-entrepreneur')!;
    const lines = extrasOf('es-entrepreneur')!.funds!.filter((f) => f.kind === 'show');
    const [lead, spouse, child] = ['founder', 'spouse', 'child'].map((p) => lines.find((l) => l.per === p)!.amount);
    const g = fundsFor(es, { spouse: true, children: 2, founders: 1 });
    expect(g[0]).toMatchObject({ kind: 'total', amount: lead + spouse + 2 * child, family: 'scaled' });
  });

  it('two applicant lines are alternatives, never summed (Nova Scotia)', () => {
    const ns = all.find((r) => r.key === 'ca-pnp-nova-scotia')!;
    expect(fundsFor(ns, { spouse: false, children: 0, founders: 1 })[0].kind).toBe('alternatives');
  });

  it('a family the route publishes no line for keeps the applicant figure, flagged', () => {
    const bg = all.find((r) => r.key === 'bg-startup-visa')!;
    expect(fundsFor(bg, { spouse: true, children: 1, founders: 1 })[0]).toMatchObject({ kind: 'total', family: 'single-only' });
  });
});

describe('tool map', () => {
  it('a guide maps to its checker, a guide without one to the route map', () => {
    expect(toolForGuide('/europe/denmark').href).toBe('/tools/check/denmark-startup');
    expect(toolForGuide('/fa/europe/finland').href).toBe('/tools/check/finland-startup');
    expect(toolForGuide('/canada-startup-visa').href).toBe('/which-path');
    expect(toolForGuide('/israel').href).toBe('/which-path');
    expect(toolForGuide('/pnp').href).toBe('/which-path');
  });

  it('an article: its guide first, then its category, then the route map', () => {
    expect(toolForArticle({ guideHref: '/europe/italy', categorySlug: 'canada' }).href).toBe('/tools/check/italy-startup');
    expect(toolForArticle({ categorySlug: 'work-and-skilled-immigration' }).href).toBe('/tools/express-entry');
    expect(toolForArticle({ categorySlug: 'life-and-family-abroad' }).href).toBe('/tools/settlement-funds');
    expect(toolForArticle({ categorySlug: 'unknown' }).href).toBe('/which-path');
  });

  it('the guide card follows the requirements section', () => {
    expect(requirementsIndex(['مسیر در یک نگاه', 'شرایط و مدارک', 'هزینه'])).toBe(1);
    expect(requirementsIndex(['الف', 'ب', 'ج'])).toBe(1);
    expect(requirementsIndex([])).toBe(-1);
  });

  it('the article card goes before the third h2, else past 40% at a block boundary', () => {
    const three = '<p>a</p><h2>1</h2><p>b</p><h2>2</h2><p>c</p><h2>3</h2><p>d</p>';
    expect(three.slice(articleInsertAt(three)).startsWith('<h2>3</h2>')).toBe(true);
    const flat = '<p>aaaa</p><p>bbbb</p><ul><li><p>x</p></li></ul><p>cccc</p><p>dddd</p><p>eeee</p>';
    const at = articleInsertAt(flat);
    expect(at).toBeGreaterThan(flat.length * 0.4 - 1);
    expect(flat[at]).toBe('<');
    expect(flat.slice(at).startsWith('<li')).toBe(false);
    expect(articleInsertAt('<p>short</p>')).toBe(-1);
  });
});

describe('CRS calculator form', () => {
  // Imported lazily so the rest of the file does not load the CRS grid.
  it('no score until the age is valid; then the engine’s own total', async () => {
    const { INITIAL_CRS_FORM, crsOf, toCandidate } = await import('@/lib/fa/crs-tool');
    const { calculateCRS } = await import('@/lib/express-entry/crs-engine');
    expect(crsOf(INITIAL_CRS_FORM)).toBeNull();
    expect(crsOf({ ...INITIAL_CRS_FORM, age: '16' })).toBeNull();
    const f = { ...INITIAL_CRS_FORM, age: '۲۹' };
    expect(crsOf(f)!.total).toBe(calculateCRS(toCandidate(f)!).total);
  });

  it('a spouse who is not coming leaves the single tables in use', async () => {
    const { INITIAL_CRS_FORM, crsOf } = await import('@/lib/fa/crs-tool');
    const single = crsOf({ ...INITIAL_CRS_FORM, age: '30' })!;
    const without = crsOf({ ...INITIAL_CRS_FORM, age: '30', marital: 'without' })!;
    const withSpouse = crsOf({ ...INITIAL_CRS_FORM, age: '30', marital: 'with' })!;
    expect(without.total).toBe(single.total);
    expect(withSpouse.total).toBeLessThan(single.total);
  });

  it('levers: only gains, largest first, a nomination worth the grid’s points', async () => {
    const { INITIAL_CRS_FORM, crsLevers, crsOf } = await import('@/lib/fa/crs-tool');
    const f = { ...INITIAL_CRS_FORM, age: '30' };
    const levers = crsLevers(f);
    expect(levers.length).toBeGreaterThan(2);
    for (let i = 1; i < levers.length; i++) expect(levers[i - 1].gain).toBeGreaterThanOrEqual(levers[i].gain);
    const pnp = levers.find((l) => l.key === 'pnp')!;
    expect(pnp.newScore).toBe(crsOf({ ...f, pnp: true })!.total);
    expect(crsLevers({ ...f, pnp: true }).find((l) => l.key === 'pnp')).toBeUndefined();
  });
});

describe('route map lead text', () => {
  it('recomputes the groups on the server from the filters only', async () => {
    const { mapLeadText } = await import('@/lib/fa/route-finder-data');
    const t = mapLeadText({ persona: 'founder', answers: { citizenship: 'ir', team: 'solo' } }, { name: 'n', email: 'e@x.y', telegram: '', source: '' });
    expect(t).toContain('route-map lead');
    expect(t).toContain('citizenship=ir');
    expect(t).toMatch(/Closed for them: .*us-eb2-niw \(blocked\)/);
    expect(t).toMatch(/Not now: .*fi-startup/);
  });
});

describe('guide cards', () => {
  it('route guides carry their checker or the map; Israel and non-route pages carry none', async () => {
    const { guideCard } = await import('@/lib/silk-road/tool-map');
    expect(guideCard('/europe/denmark')?.href).toBe('/tools/check/denmark-startup');
    expect(guideCard('/canada-startup-visa')?.href).toBe('/which-path');
    expect(guideCard('/usa')?.href).toBe('/which-path');
    expect(guideCard('/israel')).toBeNull();
    expect(guideCard('/about')).toBeNull();
  });

  it('every checker has its Persian guide page for the guide FAQ and link', async () => {
    const { guidePage } = await import('@/lib/fa/tool-guides');
    for (const c of allCheckRoutes()) expect(guidePage(c.guide), c.slug).toBeDefined();
  });
});

describe('article card HTML', () => {
  it('escapes its text, links the Persian tool, and goes in as one block', async () => {
    const { toolCardHtml, withToolCard, CRS_TOOL } = await import('@/lib/silk-road/tool-map');
    const card = toolCardHtml(CRS_TOOL, { eyebrow: 'a', title: '<شرط>', body: 'ب', cta: 'c' });
    expect(card).toContain('&lt;شرط&gt;');
    expect(toolCardHtml(CRS_TOOL, { eyebrow: 'a', title: 'شرایط (Start-up Denmark)؟', body: 'b', cta: 'c' })).toContain('(<bdi dir="ltr" class="whitespace-nowrap">Start-up Denmark</bdi>)');
    expect(card).toContain('href="/fa/tools/express-entry"');
    expect(card).toContain('data-tool-link="crs"');
    const body = '<p>1</p><h2>a</h2><p>2</p><h2>b</h2><p>3</p><h2>c</h2><p>4</p>';
    const out = withToolCard(body, card);
    expect(out.indexOf(card)).toBe(body.indexOf('<h2>c</h2>'));
    expect(withToolCard('<p>x</p>', card)).toBe('<p>x</p>');
  });
});

describe('v2 nav', () => {
  it('«ابزارها» follows the destinations menu in the header and /which-path in the footer, once', async () => {
    const { NAV } = await import('@/lib/nav');
    const { v2Top, withToolsLink, TOOLS_LINK } = await import('@/lib/silk-road/nav');
    const top = v2Top(NAV.fa.top);
    const i = top.findIndex((t) => t.kind === 'destinations');
    expect(top[i + 1]).toMatchObject({ kind: 'link', href: '/tools' });
    expect(v2Top(top).filter((t) => 'href' in t && t.href === '/tools')).toHaveLength(1);
    expect(NAV.fa.top.some((t) => 'href' in t && t.href === '/tools')).toBe(false);
    const links = withToolsLink([{ href: '/which-path', label: 'a' }, { href: '/x', label: 'b' }], TOOLS_LINK);
    expect(links.map((l) => l.href)).toEqual(['/which-path', '/tools', '/x']);
  });
});

describe('Latin runs in checker names', () => {
  it('a Latin list with a comma stays one isolated run', async () => {
    const { latinRuns } = await import('@/lib/silk-road/guide');
    expect(latinRuns('ویزای نوآوری ملی استرالیا (National Innovation, subclass 858)').filter((r) => r.latin).map((r) => r.text)).toEqual(['National Innovation, subclass 858']);
    expect(latinRuns('Start-up Denmark، و').filter((r) => r.latin).map((r) => r.text)).toEqual(['Start-up Denmark']);
  });
});

describe('route map personas (design QA 14 Dec 2026)', () => {
  const ENTREPRENEUR = new Set(['startup', 'entrepreneur']);
  const run = async (f: Parameters<typeof import('@/lib/fa/route-map').runMap>[0]) => {
    const { runMap } = await import('@/lib/fa/route-map');
    const { finderRoutes } = await import('@/lib/fa/route-finder-data');
    const { toUsdExact } = await import('@/lib/fx');
    return runMap(f, finderRoutes(), toUsdExact);
  };

  it('a student never «fits» an entrepreneur, startup or investor stream', async () => {
    const r = await run({ persona: 'student', answers: { english: 'i6', admission: 'yes' } });
    expect(r.rows.filter((x) => x.status === 'fits' && ENTREPRENEUR.has(x.family)).map((x) => x.key)).toEqual([]);
    expect(r.rows.find((x) => x.key === 'ca-pnp-alberta')?.status).toBe('partial');
  });

  it('skip-all: nothing fits, nothing is near', async () => {
    const r = await run({ answers: {} });
    expect(r.counts.fits + r.counts.near + r.counts.partial).toBe(0);
  });

  it('a family of four alone fits nothing: money is not answered', async () => {
    const r = await run({ persona: 'professional', answers: { household: 'spouse2' } });
    expect(r.counts.fits).toBe(0);
    expect(r.rows.find((x) => x.key === 'ca-pnp-alberta')?.status).not.toBe('fits');
  });

  it('an Iran-only founder with about €60k: US routes closed, every fit has its money answered and met', async () => {
    const r = await run({ persona: 'founder', answers: { citizenship: 'ir', liquid: 'b2' } });
    for (const k of ['us-eb2-niw', 'us-eb1a', 'us-o1a']) expect(r.rows.find((x) => x.key === k)?.status, k).toBe('closed');
    for (const x of r.rows.filter((y) => y.status === 'fits')) {
      expect(x.tally!.answered * 2, x.key).toBeGreaterThanOrEqual(x.tally!.scoreable);
      expect(x.gaps, x.key).toEqual([]);
    }
  });

  it('the tally counts every scoreable criterion; judged ones are only the unscoreable', async () => {
    const r = await run({ persona: 'student', answers: { english: 'i6', admission: 'yes' } });
    for (const x of r.rows.filter((y) => y.tally)) {
      const c = x.card!;
      expect(x.tally!.scoreable + x.tally!.judged, x.key).toBe(c.rows.length);
      expect(x.tally!.judged, x.key).toBe(c.rows.filter((y) => y.judged).length);
    }
  });
});

describe('checker money rows carry the amount', () => {
  it('Denmark, family of four, short of the funds: the row names 356,904 DKK', () => {
    const dk = checkRouteFor('denmark-startup')!;
    const r = runCheck(dk, { household: 'spouse2', liquid: '10000', 'liquid:cur': 'EUR' }, toUsdExact);
    if (r.kind !== 'checked') throw new Error(r.kind);
    const row = [...r.missing, ...r.met].find((x) => x.required?.some((q) => q.field === 'liquid'));
    expect(row?.required?.[0]).toMatchObject({ amount: 356904, currency: 'DKK' });
  });
  it('the Netherlands names its amount too', () => {
    const nl = checkRouteFor('netherlands-startup')!;
    const r = runCheck(nl, { liquid: '1' }, toUsdExact);
    if (r.kind !== 'checked') throw new Error(r.kind);
    for (const x of r.missing) if (x.key.match(/fund|mean|money/)) expect(x.required?.length, x.key).toBeGreaterThan(0);
    expect(r.missing.some((x) => x.required?.length)).toBe(true);
  });
});

describe('published alternatives are not requirements', () => {
  it('EB-2 NIW: a bachelor plus 5 years meets the degree gate; neither way becomes a first step', () => {
    const eb2 = checkRouteFor('usa-eb2-niw')!;
    const r = runCheck(eb2, { citizenship: 'other', degree: 'bachelor', workYears: 'w5' }, toUsdExact);
    if (r.kind !== 'checked') throw new Error(r.kind);
    expect(r.met.map((x) => x.key)).toContain('advanced-degree');
    const r2 = runCheck(eb2, { citizenship: 'other', degree: 'bachelor', workYears: 'w1' }, toUsdExact);
    if (r2.kind !== 'checked') throw new Error(r2.kind);
    expect(r2.missing.map((x) => x.key)).toEqual(['advanced-degree']);
  });
  it('Turkey: USD 100,000 meets the capital row; it is not a missing item of its own', () => {
    const tr = checkRouteFor('turkey-tech-visa')!;
    expect(tr.criteria.some((c) => c.key === 'usd-waiver')).toBe(false);
    const r = runCheck(tr, { investment: '120000', 'investment:cur': 'USD' }, toUsdExact);
    if (r.kind !== 'checked') throw new Error(r.kind);
    expect(r.met.map((x) => x.key)).toContain('partner-capital');
    expect(r.missing).toEqual([]);
    expect(r.steps.some((s) => s.key.startsWith('gap-'))).toBe(false);
  });
});

describe('checker answers in the hash', () => {
  it('round-trips this route’s answers only', async () => {
    const { checkHash, answersFromHash } = await import('@/lib/fa/route-check');
    const dk = checkRouteFor('denmark-startup')!;
    const a = { household: 'spouse2', liquid: '60000', 'liquid:cur': 'EUR', evil: 'x', founders: UNKNOWN };
    const h = checkHash(dk, a);
    expect(h.startsWith('#')).toBe(true);
    expect(h).not.toContain('evil');
    expect(answersFromHash(dk, h)).toEqual({ household: 'spouse2', liquid: '60000', 'liquid:cur': 'EUR' });
    expect(checkHash(dk, {})).toBe('');
  });
});

describe('funds announcement', () => {
  it('names the household and the amount', async () => {
    const { fundsCopy } = await import('@/content/fa/tools');
    expect(fundsCopy.announce('X', 4, [{ kind: 'total', amount: 356904, currency: 'DKK' }])).toBe('X، برای ۴ نفر: ۳۵۶٬۹۰۴ DKK');
  });
});

describe('v2 nav start panel', () => {
  it('describes the map, not seven questions; lib/nav stays as v1 reads it', async () => {
    const { NAV } = await import('@/lib/nav');
    const { v2Nav } = await import('@/lib/silk-road/nav');
    expect(v2Nav(NAV.fa).start?.quiz?.body).not.toMatch(/هفت سؤال/);
    expect(NAV.fa.start?.quiz?.body).toMatch(/هفت سؤال/);
  });
});

describe('checker search copy (SEO gate)', () => {
  it('every checker has a «ویزا» title that keeps the brand, and a unique 140–160 character description', async () => {
    const { CHECKER_SEO } = await import('@/content/fa/checker-seo');
    const { TOOL_CHECK_SLUGS } = await import('@/lib/fa/tool-paths');
    const { brandedTitle } = await import('@/lib/seo');
    const bad: string[] = [];
    for (const s of TOOL_CHECK_SLUGS as readonly string[]) {
      const c = CHECKER_SEO[s];
      if (!c) { bad.push(`${s}: missing`); continue; }
      if (!c.title.includes('ویزا')) bad.push(`${s}: no ویزا`);
      if (!brandedTitle(c.title).endsWith('| VisaRoads')) bad.push(`${s}: title ${c.title.length + 12}`);
      if (c.description.length < 140 || c.description.length > 160) bad.push(`${s}: desc ${c.description.length}`);
    }
    expect(bad).toEqual([]);
    const descs = Object.values(CHECKER_SEO).map((c) => c.description);
    expect(new Set(descs).size).toBe(descs.length);
  });
});

describe('every guide with a checker links to it', () => {
  it('guideCard(guide) is the route’s own checker, and the guide renders a layout that shows the card', async () => {
    const { TOOL_CHECKS } = await import('@/lib/fa/tool-paths');
    const { GUIDE_FOR } = await import('@/lib/fa/route-finder');
    const { guideCard } = await import('@/lib/silk-road/tool-map');
    const missing: string[] = [];
    for (const [slug, key] of Object.entries(TOOL_CHECKS as Record<string, string>)) {
      const guide = GUIDE_FOR[key];
      if (!guide) { missing.push(`${slug}: no guide`); continue; }
      if (guideCard(guide)?.slug !== slug) missing.push(`${slug}: ${guide} → ${guideCard(guide)?.href}`);
    }
    expect(missing).toEqual([]);
  });
});
