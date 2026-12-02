// ============================================================================
// lib/fges/funds.ts
// Settlement funds Alberta asks a Foreign Graduate Entrepreneur candidate to
// show: six months, by family size and size of community (based on LICO).
// Source: alberta.ca, FGES eligibility, settlement fund table, 2026-12-02.
// The one-dollar differences between the two largest columns are Alberta's.
// ============================================================================

/** Community sizes, in the order of Alberta's columns. */
export const COMMUNITIES = ['under1k', 'to30k', 'to100k', 'to500k', 'over500k'] as const;
export type Community = (typeof COMMUNITIES)[number];

/** FUNDS[family size - 1][community index], in CAD. */
export const FUNDS: readonly (readonly number[])[] = [
  [8922, 10151, 11093, 12961, 12960],
  [11107, 12636, 13810, 16135, 16135],
  [13655, 15534, 16977, 19836, 19836],
  [16579, 18861, 20613, 24084, 24083],
  [18803, 21392, 23379, 27315, 27315],
  [21208, 24127, 26367, 30807, 30806],
  [23611, 26861, 29356, 34299, 34299],
];

export const FUNDS_MAX = Math.max(...FUNDS.flat());

export const fundsFor = (family: number, community: number): number => FUNDS[family - 1][community];
