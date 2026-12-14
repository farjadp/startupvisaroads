// ============================================================================
// Component: components/silk-road/destinations/SrDestinationsTable.tsx
// Every destination side by side, as a real <table> in the server HTML
// (template 01 SEO audit, 14 Dec 2026, #1–#2): the same rows the compare
// panel reads (programme, status and the eight fact rows), for all fifteen.
// The two-destination panel above stays an enhancement over it.
//
// Values are the guides' own facts (DestinationEntry.rows), never retyped. A
// missing fact reads «در راهنما» as plain text; the row's header links to
// the guide once (fifteen links, not one per empty cell).
// Server component. On narrow screens the table scrolls inside its own
// focusable region, its first column sticky.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import SrLatin from '../guide/SrLatin';
import { ROW_ORDER, type DestinationEntry, type RowKey } from '@/lib/silk-road/compare';
import { destinationsLabels as L } from '@/content/fa/silk-road-labels';
import { toPersianDigits as fa } from '@/lib/fa/format';

export const TABLE_ID = 'destinations-table';

const missing = <span className="text-sr-ink-muted">{L.inGuide}</span>;

function Cell({ e, row }: { e: DestinationEntry; row: RowKey }) {
  if (row === 'programme') return <SrLatin text={e.programme} />;
  if (row === 'status') return e.status ? <>{e.status}</> : missing;
  const values = e.rows[row];
  if (!values.length) return missing;
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {values.map((v) => (
        <li key={`${v.label}-${v.value}`}>
          {v.label && <span className="block text-[11px] font-bold leading-[1.7] text-sr-ink-muted">{v.label}</span>}
          <SrLatin text={v.value} />
        </li>
      ))}
    </ul>
  );
}

export default function SrDestinationsTable({ entries }: { entries: DestinationEntry[] }) {
  const headingId = `${TABLE_ID}-heading`;
  return (
    <section className="mx-auto max-w-sr-wide px-[5.5%] pb-14 md:pb-16">
      <h2 id={headingId} className="mb-2 text-2xl font-black leading-[1.3] text-sr-mulberry md:text-[28px]">
        {L.tableHeading}
      </h2>
      <p className="mb-5 max-w-3xl text-sm leading-[1.9] text-sr-ink-muted">{L.tableCaption(fa(String(entries.length)))}</p>
      <p className="mb-3 text-xs font-bold text-sr-ink-muted 2xl:hidden" aria-hidden="true">
        {L.tableScroll}
      </p>
      {/* Focusable so a keyboard user can scroll it (WCAG 2.1.1, scrollable region). */}
      <div
        id={TABLE_ID}
        role="region"
        aria-labelledby={headingId}
        tabIndex={0}
        className="overflow-x-auto rounded-sr-panel border border-sr-line-light bg-white shadow-sr-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
      >
        <table className="w-full min-w-[1440px] border-collapse text-start text-[13px] leading-[1.75] text-sr-mulberry-ink">
          <caption className="sr-only">{L.tableHeading}</caption>
          <thead>
            <tr className="bg-sr-mulberry text-white">
              <th scope="col" className="sticky start-0 z-[1] bg-sr-mulberry px-4 py-3 text-start text-xs font-black">
                {L.tableDestination}
              </th>
              {ROW_ORDER.map((r) => (
                <th key={r} scope="col" className="px-4 py-3 text-start align-bottom text-xs font-black">
                  {L.rows[r]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.key} className="border-t border-sr-line-light align-top odd:bg-sr-blush-tint even:bg-white">
                <th scope="row" className="sticky start-0 z-[1] min-w-[9rem] bg-inherit md:min-w-[13rem] px-4 py-3 text-start font-black text-sr-mulberry">
                  <Link
                    href={e.href}
                    className="rounded-sm underline decoration-sr-saffron decoration-2 underline-offset-4 hover:decoration-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
                  >
                    {e.name}
                  </Link>
                  <span className="mt-1 block text-[11px] font-bold leading-[1.6] text-sr-ink-muted">
                    <SrLatin text={e.routeName} />
                  </span>
                </th>
                {ROW_ORDER.map((r) => (
                  <td key={r} className={`px-4 py-3 ${r === 'programme' ? 'min-w-[13rem]' : 'min-w-36'}`}>
                    <Cell e={e} row={r} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
