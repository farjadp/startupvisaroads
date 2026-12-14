// Waiting/busy booking buttons keep AA text contrast (design QA 11).
import { readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { GOLD, PRIMARY } from '@/components/silk-road/booking/own/ui';

const tokens = JSON.parse(readFileSync(join(__dirname, '../../../design/silk-road/tokens.json'), 'utf8'));
function find(d: Record<string, unknown>, k: string): string | undefined {
  for (const [kk, v] of Object.entries(d)) {
    if (kk === k && v && typeof v === 'object' && '$value' in v) return (v as { $value: string }).$value;
    if (v && typeof v === 'object') {
      const r = find(v as Record<string, unknown>, k);
      if (r) return r;
    }
  }
}
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe('waiting buttons (design QA 11)', () => {
  it('primary waits as ink-muted on blush, AA', () => {
    expect(PRIMARY).toContain('aria-disabled:bg-sr-blush');
    expect(PRIMARY).toContain('aria-disabled:text-sr-ink-muted');
    expect(ratio(find(tokens, 'ink-muted')!, find(tokens, 'blush')!)).toBeGreaterThanOrEqual(4.5);
  });
  it('busy gold is not faded; mulberry-deep on saffron-soft, AA', () => {
    expect(GOLD).not.toMatch(/aria-disabled:opacity/);
    expect(ratio(find(tokens, 'mulberry-deep')!, find(tokens, 'saffron-soft')!)).toBeGreaterThanOrEqual(4.5);
  });
});
