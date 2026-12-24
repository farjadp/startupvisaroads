import { describe, it, expect } from 'vitest';
import { closestPath, distance, normalisePath, FA_CANDIDATES, EN_CANDIDATES } from '../closest';

describe('normalisePath', () => {
  it('drops the locale, query, hash, case and trailing slash', () => {
    expect(normalisePath('/fa/Europe/Finland/?x=1#top')).toBe('/europe/finland');
    expect(normalisePath('/en')).toBe('');
    expect(normalisePath('/english-page')).toBe('/english-page');
  });
});

describe('distance', () => {
  it('counts edits', () => {
    expect(distance('finland', 'finlnd')).toBe(1);
    expect(distance('', 'abc')).toBe(3);
    expect(distance('same', 'same')).toBe(0);
  });
});

describe('closestPath', () => {
  const pool = ['', '/pnp', '/pnp/bc', '/europe/finland', '/europe/netherlands', '/book-meeting'];

  it('finds a one-letter typo', () => {
    expect(closestPath('/fa/europe/finlnd', pool)).toBe('/europe/finland');
  });
  it('finds a page whose parent was dropped', () => {
    expect(closestPath('/fa/netherland', pool)).toBe('/europe/netherlands');
  });
  it('finds a typo in a short page', () => {
    expect(closestPath('/en/book-meting', pool)).toBe('/book-meeting');
  });
  it('does not guess for nonsense or the home page', () => {
    expect(closestPath('/fa/zzz-test-404', pool)).toBeNull();
    expect(closestPath('/fa', pool)).toBeNull();
    expect(closestPath('/fa/abc', pool)).toBeNull();
  });
  it('works on the real candidate lists', () => {
    expect(closestPath('/fa/europe/finlnd', FA_CANDIDATES)).toBe('/europe/finland');
    expect(EN_CANDIDATES).toContain('/book-meeting');
    expect(EN_CANDIDATES).not.toContain('');
  });
});
