import { describe, it, expect } from 'vitest';
import { ROUTES, BOARD_KEYS, parseRoute, splitPhase, joinPhase, instalmentRoutes } from '../instalments';
import { DEFAULT_PRICING } from '@/lib/pricing/defaults';
import { resolveGroups } from '@/lib/pricing/resolve';

describe('instalment board data (spec 06 §6.2)', () => {
  for (const r of ROUTES) {
    describe(r.key, () => {
      const route = parseRoute(r.key, r.group, r.page);
      it('has four phases, each with its instalment (50/20/25/5), each rebuilding its bullet', () => {
        expect(route.phases).toHaveLength(4);
        expect(route.phases.map((p) => Boolean(p.instalment))).toEqual([true, true, true, true]);
        expect(route.phases.map((p) => p.instalment?.match(/\(([۰-۹]+)٪\)/)?.[1])).toEqual(['۵۰', '۲۰', '۲۵', '۵']);
        const bullets = (r.page.sections.find((s) => s.heading.startsWith('هزینه، اقساط'))?.bullets ?? []).filter((b) => b.startsWith('فاز '));
        expect(route.phases.map(joinPhase)).toEqual(bullets);
        expect(r.page.sections[Number(route.anchor.slice(2)) - 1].heading.startsWith('هزینه، اقساط')).toBe(true);
        route.phases.forEach((p) => p.instalment && expect(p.instalment.startsWith('قسط ')).toBe(true));
      });
      it('quotes the refund section verbatim, and its anchor lands on it', () => {
        const n = Number(route.refund.anchor.slice(2));
        const s = r.page.sections[n - 1];
        expect(s.heading).toBe(route.refund.heading);
        expect(s.body).toContain(route.refund.undertaking);
        expect(route.refund.bullets).toEqual(s.bullets);
        expect(route.refund.why.items.length).toBeGreaterThan(0);
        expect(route.refund.watch.items.length).toBeGreaterThan(0);
      });
      it('carries a term, an approval label and phase-1 deliverables, with no amount', () => {
        expect(route.term.startsWith('مدت قرارداد')).toBe(true);
        expect(route.approvalLabel.length).toBeGreaterThan(2);
        expect(route.deliverables.length).toBeGreaterThan(1);
        const all = JSON.stringify(route.phases) + route.term;
        expect(all).not.toMatch(/یورو|€|EUR|دلار|\$/);
      });
    });
  }

  it('reads the board approval labels the spec names', () => {
    const dk = parseRoute('denmark', 'eu-nordic', ROUTES[0].page);
    const nl = parseRoute('netherlands', 'eu-nordic', ROUTES[1].page);
    expect(dk.approvalLabel).toBe('تأییدیه‌ی پنل');
    expect(nl.approvalLabel).toBe('تأییدیه‌ی فسیلیتیتور');
    expect(dk.deliverables[0]).toBe('بررسی ایده');
  });

  it('splits a phase once and leaves the unpaid phase without an instalment', () => {
    const p = splitPhase('فاز سوم — همراهی در آماده‌سازی مدارک و ثبت درخواست اقامت در SIRI.');
    expect(p).toEqual({ name: 'فاز سوم', text: 'همراهی در آماده‌سازی مدارک و ثبت درخواست اقامت در SIRI.' });
    expect(() => splitPhase('مدت قرارداد دوازده ماه')).toThrow();
  });

  it('is gated by the admin data: only routes of active groups survive', () => {
    const active = new Set(resolveGroups(DEFAULT_PRICING, 'fa', { showDrafts: false }).filter((g) => g.status === 'active').map((g) => g.key));
    const routes = instalmentRoutes(active);
    for (const r of routes) expect(active.has(r.group)).toBe(true);
    expect(instalmentRoutes(new Set())).toEqual([]);
    expect(instalmentRoutes(new Set(['eu-nordic'])).map((r) => r.key)).toEqual(BOARD_KEYS);
  });
});
