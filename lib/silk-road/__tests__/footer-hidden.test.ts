// The v2 footer leaves out «اسرائیل (باز نیست)»; the shared lib/nav.ts keeps it
// for the live footer, and /fa/destinations still lists the Israel guide.
import { describe, it, expect } from 'vitest';
import { footerColumns } from '@/lib/nav';
import { withoutFooterHidden } from '@/lib/silk-road/nav';
import { atlasDestinations } from '@/content/fa/silk-road';

describe('v2 footer: closed routes left out', () => {
  const links = footerColumns('fa').flatMap((c) => c.groups.flatMap((g) => g.links));

  it('the shared nav still has /israel (live footer unchanged)', () => {
    expect(links.some((l) => l.href === '/israel')).toBe(true);
  });

  it('withoutFooterHidden drops /israel and nothing else', () => {
    const out = withoutFooterHidden(links);
    expect(out.some((l) => l.href === '/israel')).toBe(false);
    expect(out).toHaveLength(links.length - 1);
  });

  it('the Israel guide stays reachable from /fa/destinations', () => {
    expect(atlasDestinations.some((d) => d.href === '/israel')).toBe(true);
  });
});
