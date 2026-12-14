'use client';
// ============================================================================
// Component: components/silk-road/tools/SrCrsCalculator.tsx
// The Persian CRS calculator (spec design/silk-road/specs/tools.md §4): one
// form on the start side, the score, its four sections and the one-change
// levers on the end side, all from lib/express-entry/crs-engine through
// lib/fa/crs-tool. The Express Entry labels are the site's own (messages/
// fa.json «ExpressEntry», passed in by the server).
// ============================================================================
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { EducationLevel, type WageMultiple } from '@/lib/express-entry/types';
import { ABILITIES, INITIAL_CRS_FORM, ageOf, crsLevers, crsOf, type CrsForm } from '@/lib/fa/crs-tool';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { crsCopy as C, toolsCommon as T } from '@/content/fa/tools';
import { trackToolResult } from '@/lib/analytics';
import SrLatin from '../guide/SrLatin';
import { SrSegment, SrSelect, ringMul } from './SrToolParts';

type M = Record<string, string>;

const EDU_KEYS = ['edu_less_secondary', 'edu_secondary', 'edu_one_year', 'edu_two_year', 'edu_bachelors', 'edu_two_plus', 'edu_masters', 'edu_doctoral'];
const WAGE: { id: WageMultiple; key: string }[] = [
  { id: 'none', key: 'wage_none' },
  { id: '1.3x', key: 'wage_1_3' },
  { id: '1.5x', key: 'wage_1_5' },
  { id: '2x', key: 'wage_2' },
];

const clbOptions = (below: string, top: string) => [
  { id: '3', label: below },
  ...[4, 5, 6, 7, 8, 9].map((n) => ({ id: String(n), label: `CLB ${n}` })),
  { id: '10', label: top },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="m-0 grid min-w-0 gap-4 border-0 border-t border-sr-line-light p-0 pt-4 first:border-0 first:pt-0">
      <legend className="float-start mb-1 w-full p-0 text-[16px] font-black text-sr-mulberry">{title}</legend>
      {children}
    </fieldset>
  );
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/15 py-2 text-[14px]">
      <span className="text-white/90">{label}</span>
      <span className="font-black text-sr-saffron-soft">{fa(value)}</span>
    </div>
  );
}

export type DrawRow = { date: string; roundType: string; crsCutoff: number; invitations: number };

export default function SrCrsCalculator({
  m,
  draws,
  drawsSource,
  drawsRead,
  sourceUrl,
  clbUrl,
}: {
  m: M;
  draws: DrawRow[];
  drawsSource: string;
  drawsRead: string;
  sourceUrl: string;
  clbUrl: string;
}) {
  const [f, setF] = useState<CrsForm>(INITIAL_CRS_FORM);
  const up = <K extends keyof CrsForm>(k: K, v: CrsForm[K]) => setF((s) => ({ ...s, [k]: v }));
  const result = useMemo(() => crsOf(f), [f]);
  const levers = useMemo(() => crsLevers(f), [f]);
  const ageBad = f.age.trim() !== '' && ageOf(f.age) === null;

  const [said, setSaid] = useState('');
  const tracked = useRef(false);
  useEffect(() => {
    if (!result) return;
    const t = setTimeout(() => {
      setSaid(`${C.score}: ${fa(result.total)}`);
      if (!tracked.current) {
        tracked.current = true;
        trackToolResult('crs');
      }
    }, 700);
    return () => clearTimeout(t);
  }, [result]);

  const edu = EDU_KEYS.map((k, i) => ({ id: String(i), label: m[k] ?? k }));
  const yesNo = [
    { id: 'no', label: m.no ?? T.no },
    { id: 'yes', label: m.yes ?? T.yes },
  ];
  const years = (max: number) => Array.from({ length: max + 1 }, (_, i) => ({ id: String(i), label: i === max ? `${fa(i)} ${m.or_more ?? ''}`.trim() : fa(i) }));
  const wage = (noneKey: string) => WAGE.map((w) => ({ id: w.id, label: m[w.id === 'none' ? noneKey : w.key] ?? w.id }));
  const b = result?.breakdown;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
      <section aria-labelledby="crs-form" className="rounded-sr-panel border border-sr-line-light bg-white px-5 py-5 sm:px-7 sm:py-6">
        <h2 id="crs-form" className="sr-only">
          {C.h1}
        </h2>
        <form onSubmit={(e) => e.preventDefault()} className="grid gap-6">
          <Section title={C.sections.you}>
            <SrSegment
              name="crs-marital"
              legend={m.marital_status}
              options={[
                { id: 'single', label: m.marital_single },
                { id: 'with', label: `${m.marital_married} · ${m.spouse_yes}` },
                { id: 'without', label: `${m.marital_married} · ${m.spouse_no}` },
              ]}
              value={f.marital}
              onChange={(v) => up('marital', v as CrsForm['marital'])}
            />
            {f.marital !== 'single' && <p className="-mt-2 text-[12.5px] leading-[1.75] text-sr-ink-muted">{m.spouse_coming}</p>}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="crs-age" className="text-[13.5px] font-extrabold text-sr-mulberry">
                {m.age}
              </label>
              <input
                id="crs-age"
                inputMode="numeric"
                dir="ltr"
                autoComplete="off"
                value={f.age}
                onChange={(e) => up('age', e.target.value.slice(0, 3))}
                aria-invalid={ageBad || undefined}
                aria-describedby={ageBad ? 'crs-age-err' : 'crs-age-hint'}
                className={`block min-h-11 w-32 rounded-sr-card border-[1.5px] border-sr-ink-muted/70 bg-white px-3.5 py-2 text-end text-[15px] font-bold hover:border-sr-mulberry aria-[invalid=true]:border-sr-danger ${ringMul}`}
              />
              <p id="crs-age-hint" className="text-[12px] text-sr-ink-muted">
                {m.age_note}
              </p>
              {ageBad && (
                <p id="crs-age-err" className="text-[13px] font-bold text-sr-danger">
                  {C.ageInvalid}
                </p>
              )}
            </div>
            <SrSelect id="crs-edu" label={m.education_label} options={edu} value={String(f.education)} onChange={(v) => up('education', Number(v) as EducationLevel)} />
          </Section>

          <Section title={C.sections.language}>
            <p className="-mt-2 text-[12.5px] leading-[1.75] text-sr-ink-muted">
              <SrLatin text={C.clbHint} />{' '}
              <a href={clbUrl} target="_blank" rel="noopener noreferrer" className={`font-extrabold text-sr-gold-ink underline underline-offset-4 ${ringMul}`}>
                {C.clbTable}
              </a>
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {ABILITIES.map((a) => (
                <SrSelect key={a} id={`crs-clb-${a}`} label={m[a]} options={clbOptions(C.clbBelow, C.clbTop)} value={String(f.clb[a])} onChange={(v) => up('clb', { ...f.clb, [a]: Number(v) })} />
              ))}
            </div>
            <SrSelect
              id="crs-french"
              label={C.frenchLabel}
              hint={m.french_note}
              options={[{ id: '0', label: C.frenchNone }, ...[4, 5, 6, 7, 8, 9, 10].map((n) => ({ id: String(n), label: `NCLC ${n}${n === 10 ? '+' : ''}` }))]}
              value={String(f.french)}
              onChange={(v) => up('french', Number(v))}
            />
          </Section>

          <Section title={C.sections.work}>
            <div className="grid gap-4 sm:grid-cols-2">
              <SrSelect id="crs-can" label={m.canadian_exp_label} options={years(5)} value={String(f.canadianYears)} onChange={(v) => up('canadianYears', Number(v) as CrsForm['canadianYears'])} />
              <SrSelect id="crs-for" label={m.foreign_exp_label} options={years(3)} value={String(f.foreignYears)} onChange={(v) => up('foreignYears', Number(v) as CrsForm['foreignYears'])} />
            </div>
            {f.canadianYears > 0 && <SrSelect id="crs-hw" label={m.high_wage_exp_label} hint={m.high_wage_exp_note} options={wage('high_wage_exp_none')} value={f.highWage} onChange={(v) => up('highWage', v as WageMultiple)} />}
            <SrSelect id="crs-job" label={m.job_offer_label} hint={m.job_offer_lmi_note} options={wage('wage_none')} value={f.jobOffer} onChange={(v) => up('jobOffer', v as WageMultiple)} />
            <SrSegment name="crs-cert" legend={m.cert_label} options={yesNo} value={f.certificate ? 'yes' : 'no'} onChange={(v) => up('certificate', v === 'yes')} />
          </Section>

          <Section title={C.sections.extra}>
            <SrSegment name="crs-pnp" legend={m.pnp_label} options={yesNo} value={f.pnp ? 'yes' : 'no'} onChange={(v) => up('pnp', v === 'yes')} />
            <SrSelect
              id="crs-canedu"
              label={m.canadian_edu_label}
              options={[
                { id: 'none', label: m.edu_none },
                { id: 'oneTwo', label: m.edu_one_two },
                { id: 'threeOrMore', label: m.edu_three_plus },
              ]}
              value={f.canadianEducation}
              onChange={(v) => up('canadianEducation', v as CrsForm['canadianEducation'])}
            />
            <SrSegment name="crs-sib" legend={m.sibling_label} options={yesNo} value={f.sibling ? 'yes' : 'no'} onChange={(v) => up('sibling', v === 'yes')} />
          </Section>

          {f.marital === 'with' && (
            <Section title={C.sections.spouse}>
              <SrSelect id="crs-sp-edu" label={C.spouseEducation} options={edu} value={String(f.spouseEducation)} onChange={(v) => up('spouseEducation', Number(v) as EducationLevel)} />
              <SrSelect id="crs-sp-clb" label={C.spouseLanguage} options={[{ id: '0', label: C.spouseLanguageNone }, ...clbOptions(C.clbBelow, C.clbTop)]} value={String(f.spouseClb)} onChange={(v) => up('spouseClb', Number(v))} />
              <SrSelect id="crs-sp-can" label={C.spouseCanadianExp} options={years(5)} value={String(f.spouseCanadianYears)} onChange={(v) => up('spouseCanadianYears', Number(v) as CrsForm['spouseCanadianYears'])} />
            </Section>
          )}
        </form>
      </section>

      <div className="grid gap-5 lg:sticky lg:top-24">
        <section aria-labelledby="crs-result" className="rounded-sr-panel bg-sr-mulberry-deep px-5 py-5 text-white sm:px-7 sm:py-6">
          <h2 id="crs-result" className="text-[15px] font-extrabold text-sr-saffron-soft">
            {C.score}
          </h2>
          <p role="status" aria-live="polite" className="sr-only">
            {said}
          </p>
          {result && b ? (
            <>
              <p className="mt-1 text-[56px] font-black leading-none">{fa(result.total)}</p>
              <div className="mt-4">
                <Bar label={m.core_hc} value={b.coreHumanCapital.subtotal} />
                {f.marital === 'with' && <Bar label={m.spouse_factors} value={b.spouseFactors.subtotal} />}
                <Bar label={m.transferability} value={b.skillTransferability.subtotal} />
                <Bar label={m.additional} value={b.additionalPoints.subtotal} />
              </div>
              <details className="mt-3 text-[13px]">
                <summary className={`inline-flex min-h-11 cursor-pointer items-center rounded-sm font-extrabold text-white underline underline-offset-4 ${ringMul}`}>{m.breakdown_title}</summary>
                <div className="mt-1">
                  <Bar label={m.age} value={b.coreHumanCapital.age} />
                  <Bar label={m.education} value={b.coreHumanCapital.education} />
                  <Bar label={m.first_lang} value={b.coreHumanCapital.firstLanguage} />
                  <Bar label={m.second_lang} value={b.coreHumanCapital.secondLanguage} />
                  <Bar label={m.lmi_pts} value={b.coreHumanCapital.labourMarketIntegration} />
                  <Bar label={m.pnp_pts} value={b.additionalPoints.provincialNomination} />
                  <Bar label={m.french_pts} value={b.additionalPoints.frenchLanguage} />
                  <Bar label={m.can_edu_pts} value={b.additionalPoints.canadianEducation} />
                  <Bar label={m.sibling_pts} value={b.additionalPoints.sibling} />
                </div>
              </details>
            </>
          ) : (
            <p className="mt-2 text-[14px] leading-[1.85] text-white/85">{m.age_note}</p>
          )}
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center rounded-sm text-[12.5px] font-extrabold text-sr-saffron-soft underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron">
            {C.sourceLabel}
          </a>
        </section>

        {result && (
          <section aria-labelledby="crs-levers" className="rounded-sr-panel border border-sr-line-light bg-white px-5 py-5 sm:px-6">
            <h2 id="crs-levers" className="text-[17px] font-black text-sr-mulberry">
              {C.levers}
            </h2>
            {levers.length ? (
              <ul className="m-0 mt-3 grid list-none gap-2.5 p-0">
                {levers.map((l) => (
                  <li key={l.key} className="flex items-start justify-between gap-3 text-[14px] leading-[1.75]">
                    <span>
                      <SrLatin text={C.lever[l.key]} />
                      <span className="block text-[12.5px] text-sr-ink-muted">{C.newScore(l.newScore)}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-sr-saffron px-2.5 py-0.5 text-[12.5px] font-black text-sr-mulberry-deep">{C.points(l.gain)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[14px] text-sr-ink-muted">{C.leversNone}</p>
            )}
          </section>
        )}

        {draws.length > 0 && (
          <section aria-labelledby="crs-draws" className="rounded-sr-panel border border-sr-line-light bg-white px-5 py-5 sm:px-6">
            <h2 id="crs-draws" className="text-[17px] font-black text-sr-mulberry">
              {C.draws.heading}
            </h2>
            <p className="mt-1 text-[12.5px] leading-[1.75] text-sr-ink-muted">
              {C.draws.note(drawsRead)}{' '}
              <a href={drawsSource} target="_blank" rel="noopener noreferrer" className={`font-extrabold text-sr-gold-ink underline underline-offset-4 ${ringMul}`}>
                {T.source}
              </a>
            </p>
            <table className="mt-3 w-full border-collapse text-start text-[13px]">
              <thead>
                <tr className="border-b border-sr-line-light text-sr-ink-muted">
                  <th scope="col" className="py-1.5 text-start font-extrabold">
                    {C.draws.date}
                  </th>
                  <th scope="col" className="py-1.5 text-start font-extrabold">
                    {C.draws.type}
                  </th>
                  <th scope="col" className="py-1.5 text-end font-extrabold">
                    {C.draws.cutoff}
                  </th>
                </tr>
              </thead>
              <tbody>
                {draws.map((d) => (
                  <tr key={`${d.date}-${d.roundType}`} className="border-b border-sr-line-light/70">
                    <td className="whitespace-nowrap py-1.5 pe-2">{d.date}</td>
                    <td className="py-1.5 pe-2" dir="ltr">
                      <span className="block text-start">{d.roundType}</span>
                    </td>
                    <td className="py-1.5 text-end font-black text-sr-mulberry">{fa(d.crsCutoff)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </div>
  );
}
