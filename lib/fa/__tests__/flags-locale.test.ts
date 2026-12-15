import { describe, expect, it } from 'vitest';
import { flagFor, flagForLocale, sharedFlagForLocale } from '../flags';
import { NAV } from '@/lib/nav';

describe('flags in the English v2 menus', () => {
  it('leaves the shared map (and the live English menu) unchanged', () => {
    expect(flagFor('/country/denmark')).toBeNull();
    expect(flagForLocale('/country/denmark', 'fa')).toBeNull();
  });

  it('draws one maple leaf on the English Canada heading, as Persian does', () => {
    const canada = NAV.en.regions.find((r) => r.key === 'canada')!;
    expect(sharedFlagForLocale(canada.links, 'en')).toBe('ca');
  });

  it('gives every English European country the flag its Persian twin has', () => {
    for (const href of ['/country/denmark', '/country/finland', '/country/italy', '/europe/netherlands', '/europe/spain']) {
      expect(flagForLocale(href, 'en'), href).not.toBeNull();
    }
  });
});
