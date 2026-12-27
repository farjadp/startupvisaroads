import { describe, expect, it } from 'vitest';
import { ideaPage } from '@/content/fa/idea-assessment';

describe('the package table of /fa/idea-assessment', () => {
  const items = ideaPage.features.groups.flatMap((g) => [...g.items]);

  it('has one value per package, and a dearer package never holds less', () => {
    for (const f of items) {
      expect(f.in).toHaveLength(ideaPage.plans.items.length);
      const held = f.in.map(Boolean);
      expect(held, f.name).toEqual([...held].sort((a, b) => Number(a) - Number(b)));
    }
  });

  it('names each feature once', () => {
    expect(new Set(items.map((f) => f.name)).size).toBe(items.length);
  });

  it('shows six known rows before the drawer, and they tell the packages apart', () => {
    const first = ideaPage.features.first.map((name) => items.find((f) => f.name === name));
    expect(first).toHaveLength(6);
    expect(first.every(Boolean)).toBe(true);
    expect(first.filter((f) => new Set(f!.in as readonly unknown[]).size > 1).length).toBeGreaterThanOrEqual(3);
  });
});
