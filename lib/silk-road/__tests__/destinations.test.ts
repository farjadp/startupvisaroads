import { describe, it, expect } from 'vitest';
import {
  REGION_OF, regionOf, normaliseFa, matches, haystackOf, parseState, serialiseState,
  pick, setSlot, swap, clearSecond, slotOf,
} from '@/lib/silk-road/destinations';
import { atlasDestinations } from '@/content/fa/silk-road';

const KEYS = atlasDestinations.map((d) => d.key);
const params = (q: string) => new URLSearchParams(q);

describe('regions', () => {
  it('puts every atlas destination in one of Stitch’s three groups: 9 / 3 / 3', () => {
    expect(Object.keys(REGION_OF).sort()).toEqual([...KEYS].sort());
    const count = (r: string) => KEYS.filter((k) => regionOf(k) === r).length;
    expect([count('europe'), count('americas'), count('other')]).toEqual([9, 3, 3]);
    expect(regionOf('uk')).toBe('europe');
    expect(regionOf('canada')).toBe('americas');
    expect(regionOf('israel')).toBe('other');
  });
});

describe('normaliseFa', () => {
  it('folds Arabic letters, tatweel, ZWNJ, diacritics and digits', () => {
    expect(normaliseFa('هـلند')).toBe('هلند');
    expect(normaliseFa('كانادا')).toBe('کانادا');
    expect(normaliseFa('ايتاليا')).toBe('ایتالیا');
    expect(normaliseFa('مقایسه‌ی')).toBe('مقایسهی');
    expect(normaliseFa('آمریکا')).toBe('امریکا');
    expect(normaliseFa('Türkiye')).toBe('turkiye');
    expect(normaliseFa('  ۲۰۲۶   ٣ ')).toBe('2026 3');
    expect(normaliseFa('NETHERLANDS')).toBe('netherlands');
  });
});

describe('matches', () => {
  const nl = { haystack: haystackOf(['هلند', 'Netherlands', 'هلند · ویزای استارتاپ', 'خانه‌های باریک کنار کانال، آمستردام، هلند', 'اروپا']) };
  it('finds Netherlands by Persian, Latin, a city and a tatweel spelling', () => {
    for (const q of ['هلند', 'هـلند', 'netherlands', 'آمستردام', 'NETHER', 'اروپا']) expect(matches(nl, q), q).toBe(true);
  });
  it('needs every word, and the empty query matches all', () => {
    expect(matches(nl, '')).toBe(true);
    expect(matches(nl, '   ')).toBe(true);
    expect(matches(nl, 'هلند کانال')).toBe(true);
    expect(matches(nl, 'هلند کانادا')).toBe(false);
    expect(matches(nl, 'denmark')).toBe(false);
  });
});

describe('URL state', () => {
  it('reads only listed regions and known keys, dedupes and caps at two', () => {
    expect(parseState(params(''), KEYS)).toEqual({ region: 'all', pair: null });
    expect(parseState(params('region=europe&compare=denmark'), KEYS)).toEqual({ region: 'europe', pair: ['denmark', null] });
    expect(parseState(params('region=mars&compare=denmark,finland'), KEYS)).toEqual({ region: 'all', pair: ['denmark', 'finland'] });
    expect(parseState(params('compare=narnia,denmark,denmark,spain,italy'), KEYS).pair).toEqual(['denmark', 'spain']);
    expect(parseState(params('compare=narnia'), KEYS).pair).toBeNull();
    expect(parseState(params('compare=Denmark'), KEYS).pair).toEqual(['denmark', null]);
  });
  it('writes only region and compare, never anything else', () => {
    expect(serialiseState({ region: 'all', pair: null })).toBe('');
    expect(serialiseState({ region: 'other', pair: null })).toBe('?region=other');
    expect(serialiseState({ region: 'all', pair: ['canada', null] })).toBe('?compare=canada');
    expect(serialiseState({ region: 'europe', pair: ['denmark', 'finland'] })).toBe('?region=europe&compare=denmark,finland');
  });
  it('round-trips', () => {
    const s = { region: 'americas' as const, pair: ['usa', 'chile'] as const };
    expect(parseState(params(serialiseState(s).slice(1)), KEYS)).toEqual(s);
  });
});

describe('compare pair', () => {
  it('follows the spec table for a card press', () => {
    expect(pick(null, 'denmark')).toEqual(['denmark', null]);
    expect(pick(['denmark', null], 'finland')).toEqual(['denmark', 'finland']);
    expect(pick(['denmark', 'finland'], 'finland')).toEqual(['denmark', 'finland']);
    expect(pick(['denmark', 'finland'], 'denmark')).toEqual(['denmark', 'finland']);
    expect(pick(['denmark', 'finland'], 'spain')).toEqual(['denmark', 'spain']);
  });
  it('pickers set a slot, and picking the other slot’s destination swaps', () => {
    expect(setSlot(['denmark', null], 1, 'italy')).toEqual(['denmark', 'italy']);
    expect(setSlot(['denmark', 'italy'], 1, null)).toEqual(['denmark', null]);
    expect(setSlot(['denmark', 'italy'], 0, 'spain')).toEqual(['spain', 'italy']);
    expect(setSlot(['denmark', 'italy'], 0, 'italy')).toEqual(['italy', 'denmark']);
    expect(setSlot(['denmark', 'italy'], 1, 'denmark')).toEqual(['italy', 'denmark']);
    expect(setSlot(['denmark', null], 0, null)).toEqual(['denmark', null]);
  });
  it('swaps, clears and reports slots', () => {
    expect(swap(['a', 'b'])).toEqual(['b', 'a']);
    expect(swap(['a', null])).toEqual(['a', null]);
    expect(clearSecond(['a', 'b'])).toEqual(['a', null]);
    expect(slotOf(['a', 'b'], 'b')).toBe(2);
    expect(slotOf(['a', 'b'], 'a')).toBe(1);
    expect(slotOf(['a', 'b'], 'c')).toBeNull();
    expect(slotOf(null, 'a')).toBeNull();
  });
});

import { compareKeyFor, compareHref } from '@/lib/silk-road/destinations';

describe('compareKeyFor', () => {
  it('maps guides to their destination, Canada and US sub-pages to their country', () => {
    expect(compareKeyFor('/europe/denmark', atlasDestinations)).toBe('denmark');
    expect(compareKeyFor('/pnp', atlasDestinations)).toBe('canada');
    expect(compareKeyFor('/pnp/bc', atlasDestinations)).toBe('canada');
    expect(compareKeyFor('/high-impact-startup-pilot', atlasDestinations)).toBe('canada');
    expect(compareKeyFor('/canada-startup-visa/cost', atlasDestinations)).toBe('canada');
    expect(compareKeyFor('/usa', atlasDestinations)).toBe('usa');
    expect(compareKeyFor('/usa/o-1a', atlasDestinations)).toBe('usa');
    expect(compareKeyFor('/pricing', atlasDestinations)).toBeNull();
    expect(compareHref('chile')).toBe('/destinations?compare=chile#compare');
  });
});
