// ============================================================================
// Component: components/silk-road/idea/SrIdeaFeatures.tsx
// What each package holds. The few rows that tell the packages apart are in
// sight; the rest slides open under them. Everything is in the server HTML.
// Which rows come first: ideaPage.features.first.
// ============================================================================
import React from 'react';
import {
  BadgeCheck, ChartColumn, Check, ClipboardCheck, Coins, ClipboardList, FileUser, Gauge, Globe, Handshake, Landmark, Languages, Lightbulb, ListChecks, LockKeyhole, Map as MapIcon, Printer, Puzzle, Radar, Rocket, Route, Rows3, ScrollText, SearchCheck, Table2, TrendingUp, Users, type LucideIcon,
} from 'lucide-react';
import { ideaPage } from '@/content/fa/idea-assessment';
import { toPersianDigits as fa } from '@/lib/fa/format';
import SrIdeaMore from './SrIdeaMore';

const ICONS: Record<string, LucideIcon> = {
  path: Route, team: Users, resume: FileUser, search: SearchCheck, lock: LockKeyhole, verdict: BadgeCheck, next: ListChecks,
  market: ChartColumn, map: MapIcon, idea: Lightbulb, language: Languages, score: Gauge, check: SearchCheck, patent: ScrollText,
  rocket: Rocket, globe: Globe, partner: Handshake, papers: ClipboardList, radar: Radar, rows: Rows3, official: Landmark, plan: ClipboardCheck, progress: TrendingUp,
  feature: Puzzle, earning: Coins, stats: Table2, print: Printer,
};

type Item = (typeof ideaPage.features.groups)[number]['items'][number];
type Rows = { title?: string; items: Item[] };

const c = ideaPage;

function Table({ groups, label }: { groups: Rows[]; label: string }) {
  return (
    <table aria-label={label} className="w-full table-fixed border-collapse text-start">
      <colgroup>
        <col />
        {c.plans.items.map((p) => (
          <col key={p.name} className="w-[58px] sm:w-[96px] lg:w-[150px]" />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className="sticky top-20 z-10 border-b-2 border-sr-mulberry bg-white pb-3 pt-4 text-start align-bottom text-sm font-black text-sr-mulberry">
            {c.features.head}
          </th>
          {c.plans.items.map((p) => (
            <th key={p.name} scope="col" className="sticky top-20 z-10 border-b-2 border-sr-mulberry bg-white pb-3 pt-4 text-center align-bottom text-[13px] font-black leading-[1.6] text-sr-mulberry sm:text-[17px]">
              {p.name}
              <span className="block text-[11px] font-bold text-sr-gold-ink sm:text-sm">
                {p.price} {p.unit}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      {groups.map((g) => (
        <tbody key={g.title ?? 'first'}>
          {g.title && <tr>
            <th scope="rowgroup" colSpan={4} className="pb-2 pt-10 text-start text-xl font-black text-sr-mulberry">
              {g.title}
            </th>
          </tr>}
          {g.items.map((f) => {
            const Icon = ICONS[f.icon];
            return (
              <tr key={f.name} className="border-b border-sr-line-light">
                <th scope="row" className="py-4 pe-3 text-start align-top font-normal">
                  <span className="flex gap-4">
                    <Icon aria-hidden="true" strokeWidth={1.75} className="mt-1 hidden h-6 w-6 shrink-0 text-sr-gold-ink sm:block" />
                    <span className="min-w-0">
                      <span className="block text-base font-black leading-[1.7] text-sr-mulberry sm:text-[17px]">{f.name}</span>
                      <span className="mt-0.5 block max-w-[58ch] text-sm leading-[1.85] sm:text-[15px]">{f.body}</span>
                    </span>
                  </span>
                </th>
                {f.in.map((x, n) => (
                  <td key={c.plans.items[n].name} className="px-1 py-4 text-center align-middle text-[13px] font-extrabold leading-[1.6] text-sr-mulberry sm:text-[15px]">
                    {typeof x === 'string' ? (
                      x
                    ) : (
                      <>
                        {x ? (
                          <Check aria-hidden="true" strokeWidth={3} className="mx-auto h-5 w-5 text-sr-gold-ink" />
                        ) : (
                          <span aria-hidden="true" className="mx-auto block h-0.5 w-3 bg-sr-mulberry/25" />
                        )}
                        <span className="sr-only">{x ? c.features.yes : c.features.no}</span>
                      </>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      ))}
    </table>
  );
}

export default function SrIdeaFeatures() {
  const all: Item[] = c.features.groups.flatMap((g) => [...g.items]);
  const isFirst = (f: Item) => (c.features.first as readonly string[]).includes(f.name);
  const first = c.features.first.map((name) => all.find((f) => f.name === name)).filter((f): f is Item => !!f);
  const rest: Rows[] = c.features.groups.map((g) => ({ title: g.title, items: [...g.items].filter((f) => !isFirst(f)) })).filter((g) => g.items.length > 0);
  return (
    <div className="mt-10">
      <Table groups={[{ items: first }]} label={c.features.title} />
      <SrIdeaMore more={c.features.more(fa(all.length - first.length))} less={c.features.less} anchor="features">
        <div className="pt-8">
          <Table groups={rest} label={c.features.rest} />
        </div>
      </SrIdeaMore>
    </div>
  );
}
