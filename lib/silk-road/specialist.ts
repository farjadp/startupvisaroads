// ============================================================================
// lib/silk-road/specialist.ts
// Rules of the website v2 (C04 Silk Road) country overview (template 02) and
// specialist guide (template 04): design/silk-road/specs/02-country-overview.md
// and 04-specialist-guide.md. Pure functions, tested in
// lib/silk-road/__tests__/specialist.test.ts.
//
// Every figure the tools add up comes from lib/canada-suv.ts (IRCC's fee list
// and settlement-funds table, with their dates). Nothing here invents a number.
// ============================================================================
import { IRCC_FEES, SUV_SETTLEMENT_FUNDS, SUV_SETTLEMENT_FUNDS_EXTRA_PER_PERSON } from '@/lib/canada-suv';

// ---------------------------------------------------------------------------
// Which v2 template a Persian path renders with
// ---------------------------------------------------------------------------
export type SrTemplate = 'country' | 'specialist';

/** Template 04 routes (spec 04 §1). */
export const SPECIALIST_PATHS = [
  '/canada-startup-visa/cost',
  '/canada-startup-visa/requirements',
  '/canada-startup-visa/designated-organizations',
  '/usa/why-petitions-fail',
  '/usa/o-1a-eb-1a-niw',
  '/usa/founder-readiness',
] as const;

/** Template 02 routes rendered by FaPageLayout (/pnp has its own hub component). */
export const COUNTRY_PATHS = ['/usa'] as const;

export function srTemplateFor(path: string): SrTemplate | null {
  if ((COUNTRY_PATHS as readonly string[]).includes(path)) return 'country';
  if ((SPECIALIST_PATHS as readonly string[]).includes(path)) return 'specialist';
  return null;
}

// ---------------------------------------------------------------------------
// Which section of which route opens with which tool (spec 04 §11). Kept in
// code, not in the content modules, so the v2-off pages render unchanged.
// ---------------------------------------------------------------------------
export type SpecialistWidget = 'fee-estimator' | 'funds' | 'do-types';

export const SPECIALIST_SECTIONS: Record<string, { widgets?: Record<number, SpecialistWidget>; costList?: number[] }> = {
  // Section 2 «هزینه‌های دولتی IRCC» opens with the estimator; section 5's
  // «label — text» bullets become the folding cost list.
  '/canada-startup-visa/cost': { widgets: { 2: 'fee-estimator' }, costList: [5] },
  // Section 2 «تمکن مالی» opens with the funds band (the table it quotes).
  '/canada-startup-visa/requirements': { widgets: { 2: 'funds' } },
  // Section 2 «سه نوع سازمان» opens with the three official minimums.
  '/canada-startup-visa/designated-organizations': { widgets: { 2: 'do-types' } },
};

/** The widget key of 1-based section n on a path, if any. */
export const widgetFor = (path: string, n: number): SpecialistWidget | undefined => SPECIALIST_SECTIONS[path]?.widgets?.[n];

/** Does 1-based section n on a path render its bullets as the cost list? */
export const isCostList = (path: string, n: number): boolean => !!SPECIALIST_SECTIONS[path]?.costList?.includes(n);

// ---------------------------------------------------------------------------
// Fee estimator (spec 04 §5.4)
// ---------------------------------------------------------------------------
export type Fees = {
  principalProcessing: number;
  rprf: number;
  spouseProcessing: number;
  child: number;
  biometricsPerPerson: number;
  biometricsFamilyMax: number;
};

export const CHILDREN_MAX = 10;

export type FeeLine = { key: 'principal' | 'partner' | 'children'; amount: number; count?: number };

export type FeeEstimate = {
  people: number;
  lines: FeeLine[];
  total: number;
  biometrics: number;
  totalWithBiometrics: number;
};

export const clampChildren = (n: number) => Math.min(CHILDREN_MAX, Math.max(0, Math.floor(Number.isFinite(n) ? n : 0)));

/**
 * IRCC's government fees for one household: principal (processing + RPRF),
 * partner (processing + RPRF), each dependent child, and biometrics capped per
 * family. The total is shown twice — without biometrics (the receipt's lines)
 * and with them, which is the figure the live page quotes (family of four: 4,795).
 */
export function feeEstimate({ partner, children }: { partner: boolean; children: number }, fees: Fees = IRCC_FEES): FeeEstimate {
  const kids = clampChildren(children);
  const lines: FeeLine[] = [{ key: 'principal', amount: fees.principalProcessing + fees.rprf }];
  if (partner) lines.push({ key: 'partner', amount: fees.spouseProcessing + fees.rprf });
  if (kids > 0) lines.push({ key: 'children', amount: kids * fees.child, count: kids });
  const people = 1 + (partner ? 1 : 0) + kids;
  const total = lines.reduce((sum, l) => sum + l.amount, 0);
  const biometrics = Math.min(people * fees.biometricsPerPerson, fees.biometricsFamilyMax);
  return { people, lines, total, biometrics, totalWithBiometrics: total + biometrics };
}

// ---------------------------------------------------------------------------
// Settlement funds band (spec 04 §5.5)
// ---------------------------------------------------------------------------
export const FUNDS_MAX = 9;
export const FUNDS_LISTED = 7;

export type FundsResult = {
  size: number;
  amount: number;
  /** The table row to mark: a family size 1–7, or 'extra' past seven. */
  row: number | 'extra';
  /** People past seven (0 when the size is listed). */
  extra: number;
};

/** IRCC's settlement-funds figure for a household of `size` (1–9 in the band). */
export function fundsFor(size: number, table: Readonly<Record<number, number>> = SUV_SETTLEMENT_FUNDS, extraEach = SUV_SETTLEMENT_FUNDS_EXTRA_PER_PERSON): FundsResult {
  const n = Math.min(FUNDS_MAX, Math.max(1, Math.floor(Number.isFinite(size) ? size : 1)));
  if (n <= FUNDS_LISTED) return { size: n, amount: table[n], row: n, extra: 0 };
  const extra = n - FUNDS_LISTED;
  return { size: n, amount: table[FUNDS_LISTED] + extra * extraEach, row: 'extra', extra };
}

// ---------------------------------------------------------------------------
// Cost list (spec 04 §5.6): «label — text» bullets fold into label + panel.
// The text is not changed, only split at its first dash or colon.
// ---------------------------------------------------------------------------
export function splitCostItem(b: string): { label: string; text: string } | null {
  const m = b.match(/\s[—–]\s|:\s|：/);
  if (!m || m.index === undefined) return null;
  const label = b.slice(0, m.index).trim();
  const text = b.slice(m.index + m[0].length).trim();
  if (!label || !text || label.length > 80) return null;
  return { label, text };
}

// ---------------------------------------------------------------------------
// Headings that carry their own number («۱. …») hide the «بخش n از N» counter
// so the number is not said twice (spec 04 §6.5).
// ---------------------------------------------------------------------------
export const numberedHeading = (h: string) => /^[۰-۹0-9]+\.\s/.test(h.trim());

// ---------------------------------------------------------------------------
// Route accordion (spec 02 §5): exactly one item open; the hash wins.
// ---------------------------------------------------------------------------
export function openIndex(keys: readonly string[], hash: string | null | undefined): number {
  const h = (hash ?? '').replace(/^#/, '');
  if (!h) return 0;
  const i = keys.indexOf(h);
  return i < 0 ? 0 : i;
}

/** The accordion's key for a path: «/usa/o-1a» → «usa-o-1a». */
export const keyOf = (path: string) => path.replace(/^\/+/, '').replace(/\//g, '-') || 'home';

/** A programme code inside a Persian title, for the preview's LTR code line: «O-1A برای فاندرها» → «O-1A». */
export function codeOf(title: string): string | null {
  const m = title.match(/[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*(?:\s+[A-Z]{2,}[A-Z0-9-]*)*/);
  return m ? m[0] : null;
}

/** 4795 → «۴٬۷۹۵» (Persian digits, Persian thousands separator). */
export const faMoney = (n: number) =>
  n
    .toLocaleString('en-US')
    .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
    .replace(/,/g, '٬');
