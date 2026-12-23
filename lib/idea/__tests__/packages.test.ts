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
});
