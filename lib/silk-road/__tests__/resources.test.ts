import { describe, it, expect } from 'vitest';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { resources, detailResources, fileCount, relatedResources, resourceHref, REGISTRY_SLUGS, RESOURCE_SLUGS } from '../resources';
import { toLatinDigits as faDigitsToLatin } from '@/lib/fa/format';

const PUBLIC = join(process.cwd(), 'public');

describe('resource registry (spec 17 §6)', () => {
  it('lists the four real works and eight files', () => {
    expect(resources().map((r) => r.slug)).toEqual([
      'finland-startup-blueprint-2026',
      'finland-residency-redesign',
      'start-up-chile-big13-checklist',
      'alberta-fges-slides',
    ]);
    expect(fileCount()).toBe(8);
  });

  it('keeps the path list and the registry in step', () => {
    expect([...REGISTRY_SLUGS]).toEqual([...RESOURCE_SLUGS]);
  });

  it('every file exists and a stated size matches the file within 10%', () => {
    for (const r of resources()) {
      for (const f of r.files) {
        const path = join(PUBLIC, f.href);
        expect(existsSync(path), f.href).toBe(true);
        if (f.size) {
          const mb = Number(faDigitsToLatin(f.size).replace(/[^0-9.]/g, ''));
          const actual = statSync(path).size / 1_000_000;
          expect(Math.abs(actual - mb) / actual, f.href).toBeLessThan(0.1);
        }
      }
    }
  });

  it('reads titles from the guide, the primary file first and Persian', () => {
    const chile = resources().find((r) => r.slug === 'start-up-chile-big13-checklist')!;
    expect(chile.title).toBe('چک‌لیست درخواست Start-Up Chile BIG 13');
    expect(chile.primary.lang).toBe('fa');
    expect(chile.primary.format).toBe('PDF');
    expect(chile.files.map((f) => f.lang)).toEqual(['fa', 'fa', 'en', 'en']);
    const fges = resources().find((r) => r.slug === 'alberta-fges-slides')!;
    expect(fges.title).toBe(fges.primary.title);
    expect(fges.guidePath).toBe('/pnp/alberta/foreign-graduate-entrepreneur');
  });

  it('gives a page only to resources with detail, and links the rest to their guide', () => {
    for (const r of resources()) {
      expect(resourceHref(r)).toBe(r.detail ? `/resources/${r.slug}` : `${r.guidePath}#downloads`);
    }
    for (const r of detailResources()) {
      expect(r.detail!.sections.length).toBeGreaterThanOrEqual(3);
      expect(r.detail!.sections.length).toBeLessThanOrEqual(8);
    }
  });

  it('relates the same destination first, never itself', () => {
    const blueprint = resources()[0];
    const related = relatedResources(blueprint);
    expect(related[0].slug).toBe('finland-residency-redesign');
    expect(related.map((r) => r.slug)).not.toContain(blueprint.slug);
    expect(related).toHaveLength(3);
  });
});
