// ============================================================================
// lib/fa/settlement-funds.ts
// «چقدر پول لازم است؟» — the family-funds tool (website v2, spec
// design/silk-road/specs/tools.md §5). For one route and one household,
// the official money to show, read only from lib/routes-v2 extras funds
// lines of kind 'show' (each with its source). Pure.
//
// How a household figure is read, and nothing else:
//   - a size table (Canada's settlement funds): the row for the household,
//     or the table's last row when it is open-ended (its label says what to
//     add per member);
//   - plain lines: the applicant's line, plus the route's own spouse and
//     child lines, the same rule the app's Funds tool and the route finder
//     use (lib/fa/route-finder householdFactor);
//   - two applicant lines in one currency and period are alternatives
//     (Nova Scotia: Halifax or elsewhere): both are listed, no sum;
//   - a family the route publishes no line for: the applicant's figure,
//     and «سهم همراهان را از منبع رسمی ببینید».
// Income tests (basis 'prevYearIncome') are not money to show and stay out.
// ============================================================================
import type { L10n, MoneyBasis, RouteV2, V2Currency } from '@/lib/routes-v2/types';
import type { FundLine } from '@/lib/routes-v2/extras-types';
import { householdFactor, type Who } from './route-finder';

const faOf = (l: L10n) => l.fa ?? l.en;

export type FundsLine = Pick<FundLine, 'key' | 'per' | 'amount' | 'currency' | 'basis' | 'householdSize' | 'openEnded' | 'table' | 'source'> & { label: string };

export type FundsRoute = {
  key: string;
  name: string;
  country: RouteV2['country'];
  status: RouteV2['status'];
  agency: string;
  guide?: string;
  lines: FundsLine[];
};

/** Routes the tool lists: open or limited, with at least one money-to-show line. */
export function toFundsRoute(r: RouteV2, funds: FundLine[] | undefined, guide?: string): FundsRoute | null {
  if (r.status !== 'open' && r.status !== 'limited') return null;
  const lines = (funds ?? [])
    .filter((f) => f.kind === 'show' && f.basis !== 'prevYearIncome')
    .map((f) => {
      const l: FundsLine = { key: f.key, label: faOf(f.label), per: f.per, amount: f.amount, currency: f.currency, basis: f.basis, source: f.source };
      if (f.householdSize != null) l.householdSize = f.householdSize;
      if (f.openEnded) l.openEnded = true;
      if (f.table) l.table = f.table;
      return l;
    });
  if (!lines.length) return null;
  return { key: r.key, name: faOf(r.name), country: r.country, status: r.status, agency: faOf(r.agency), ...(guide ? { guide } : {}), lines };
}

export type FundsGroup =
  /** One figure for this household; `parts` are the lines it is made of (count = how many times a line counts). */
  | { kind: 'total'; currency: V2Currency; basis: MoneyBasis; amount: number; parts: { line: FundsLine; count: number }[]; family: 'scaled' | 'single' | 'single-only' }
  /** Alternatives the route publishes side by side (no sum). */
  | { kind: 'alternatives'; currency: V2Currency; basis: MoneyBasis; lines: FundsLine[] };

const APPLICANT: FundLine['per'][] = ['person', 'founder', 'household'];

export const householdSize = (who: Who): number => 1 + (who.spouse ? 1 : 0) + who.children;

/** The route's money to show for this household, one group per currency and period (and size table). */
export function fundsFor(route: FundsRoute, who: Who): FundsGroup[] {
  const size = householdSize(who);
  const groups = new Map<string, FundsLine[]>();
  for (const l of route.lines) {
    const k = `${l.currency}|${l.basis}|${l.householdSize != null ? `t:${l.table ?? ''}` : 'plain'}`;
    groups.set(k, [...(groups.get(k) ?? []), l]);
  }
  const out: FundsGroup[] = [];
  for (const lines of groups.values()) {
    const { currency, basis } = lines[0];
    if (lines[0].householdSize != null) {
      const row = lines.find((l) => l.householdSize === size) ?? lines.find((l) => l.openEnded && size >= (l.householdSize ?? Infinity));
      if (row) out.push({ kind: 'total', currency, basis, amount: row.amount, parts: [{ line: row, count: 1 }], family: size > 1 ? 'scaled' : 'single' });
      continue;
    }
    const leads = lines.filter((l) => APPLICANT.includes(l.per));
    if (leads.length !== 1) {
      if (leads.length > 1) out.push({ kind: 'alternatives', currency, basis, lines: leads });
      continue;
    }
    const lead = leads[0];
    if (size === 1) {
      out.push({ kind: 'total', currency, basis, amount: lead.amount, parts: [{ line: lead, count: 1 }], family: 'single' });
      continue;
    }
    const factor = householdFactor(lines.map((l) => ({ per: l.per, amount: l.amount, currency: l.currency, basis: l.basis })), who);
    if (factor === null || factor === 1) {
      out.push({ kind: 'total', currency, basis, amount: lead.amount, parts: [{ line: lead, count: 1 }], family: 'single-only' });
      continue;
    }
    const parts: { line: FundsLine; count: number }[] = [{ line: lead, count: 1 }];
    for (const l of lines) {
      if (l.per === 'spouse' && who.spouse) parts.push({ line: l, count: 1 });
      if (l.per === 'child' && who.children > 0) parts.push({ line: l, count: who.children });
      if (l.per === 'children' && who.children > 0) parts.push({ line: l, count: 1 });
    }
    out.push({ kind: 'total', currency, basis, amount: Math.round(lead.amount * factor * 100) / 100, parts, family: 'scaled' });
  }
  return out;
}
