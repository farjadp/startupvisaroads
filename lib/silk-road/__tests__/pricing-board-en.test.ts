// ============================================================================
// content/en/pricing-board.ts keeps step with the Persian guides it
// translates: same routes and four phases. Since 1 Jan 2027 the Persian guides
// carry Farjad's Persian-only cooperation model (four instalments); English
// keeps its own three instalments, on phases 1, 2 and 4,
// same refund shape (three "what we undertake" items, four outside it, four
// bullets, a callout), and no amount anywhere.
// ============================================================================
import { describe, it, expect } from 'vitest';
import { ROUTES, parseRoute } from '@/lib/silk-road/instalments';
import { EN_BOARD_ROUTES, EN_COLUMN_IMAGE } from '@/content/en/pricing-board';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

describe('English pricing board', () => {
  for (const en of EN_BOARD_ROUTES) {
    const src = ROUTES.find((r) => r.key === en.key)!;
    const fa = parseRoute(src.key, src.group, src.page);
    it(`${en.key} matches the Persian guide's structure`, () => {
      expect(en.group).toBe(fa.group);
      expect(en.guidePath).toBe(fa.guidePath);
      expect(en.phases).toHaveLength(fa.phases.length);
      expect(en.phases.map((p) => Boolean(p.instalment))).toEqual([true, true, false, true]);
      expect(en.deliverables).toHaveLength(fa.deliverables.length);
      expect(en.refund.watch.items).toHaveLength(fa.refund.watch.items.length);
      expect(en.refund.bullets).toHaveLength(fa.refund.bullets.length);
      expect(Boolean(en.refund.callout)).toBe(Boolean(fa.refund.callout));
    });
    it(`${en.key} states no amount and a credited photo`, () => {
      expect(JSON.stringify(en).replace(/100%|Phase \d/g, '')).not.toMatch(/[€$]|\d/);
      expect(existsSync(join(process.cwd(), 'public', EN_COLUMN_IMAGE[en.key].src))).toBe(true);
    });
  }
});
