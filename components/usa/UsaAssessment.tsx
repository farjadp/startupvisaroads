'use client';

// ============================================================================
// Component: components/usa/UsaAssessment.tsx
// The US readiness form on /usa/assessment, both locales. The verdict updates
// as the founder ticks boxes — the point is that they learn where they stand
// before they give us anything — and the contact fields only send it on.
// Scoring lives in lib/usa/assessment.ts and is re-run on the server.
// ============================================================================
import React, { useMemo, useState, useTransition } from 'react';
import { Send } from 'lucide-react';
import { assess, type Degree, type O1Criterion, type Passport } from '@/lib/usa/assessment';
import { COPY, ORDER_CRITERIA, ORDER_PASSPORTS } from './usaAssessmentCopy';
import { sendUsaAssessment } from '@/app/[locale]/(public)/usa/assessment/actions';
import { trackLead } from '@/lib/analytics';

export default function UsaAssessment({ locale }: { locale: 'en' | 'fa' }) {
  const c = COPY[locale];
  const [passports, setPassports] = useState<Passport[]>([]);
  const [criteria, setCriteria] = useState<O1Criterion[]>([]);
  const [degree, setDegree] = useState<Degree>('none');
  const [nationalImportance, setNi] = useState(false);
  const [plan, setPlan] = useState(false);
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  const [pending, start] = useTransition();

  const r = useMemo(
    () => assess({ criteria, degree, nationalImportance, plan, passports }),
    [criteria, degree, nationalImportance, plan, passports],
  );
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const submit = (fd: FormData) =>
    start(async () => {
      const res = await sendUsaAssessment(fd);
      if (res.success) trackLead('usa_assessment', locale, res.eventId);
      setState(res.success ? 'done' : 'error');
    });

  const head = locale === 'fa' ? 'font-estedad font-black' : 'font-serif';
  const box = 'mt-1 h-5 w-5 shrink-0 accent-[#1a1a1a]';
  const input = 'border border-[#1a1a1a]/30 bg-transparent px-4 py-3 focus:border-[#1a1a1a] outline-none w-full';

  return (
    <section id="assessment" className="scroll-mt-28 border-t border-[#1a1a1a] pt-10">
      <form action={submit} className="grid gap-12">
        <input type="hidden" name="locale" value={locale} />

        <fieldset className="grid gap-3">
          <legend className={`${head} text-2xl md:text-3xl mb-4`}>{c.passportsTitle}</legend>
          {ORDER_PASSPORTS.map((p) => (
            <label key={p} className="flex gap-3 items-start cursor-pointer">
              <input type="checkbox" name="passports" value={p} className={box} checked={passports.includes(p)} onChange={() => setPassports(toggle(passports, p))} />
              <span>{c.passports[p]}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className={`${head} text-2xl md:text-3xl mb-2`}>{c.criteriaTitle}</legend>
          <p className="text-sm text-[#1a1a1a]/60 mb-2">{c.criteriaHint}</p>
          {ORDER_CRITERIA.map((k) => (
            <label key={k} className="flex gap-3 items-start cursor-pointer">
              <input type="checkbox" name="criteria" value={k} className={box} checked={criteria.includes(k)} onChange={() => setCriteria(toggle(criteria, k))} />
              <span>{c.criteria[k]}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className={`${head} text-2xl md:text-3xl mb-2`}>{c.niwTitle}</legend>
          <label className="grid gap-2">
            <span className="text-sm font-bold">{c.degreeLabel}</span>
            <select name="degree" value={degree} onChange={(e) => setDegree(e.target.value as Degree)} className={input}>
              {(Object.keys(c.degrees) as Degree[]).map((d) => <option key={d} value={d}>{c.degrees[d]}</option>)}
            </select>
          </label>
          <label className="flex gap-3 items-start cursor-pointer">
            <input type="checkbox" name="nationalImportance" className={box} checked={nationalImportance} onChange={(e) => setNi(e.target.checked)} />
            <span>{c.nationalImportance}</span>
          </label>
          <label className="flex gap-3 items-start cursor-pointer">
            <input type="checkbox" name="plan" className={box} checked={plan} onChange={(e) => setPlan(e.target.checked)} />
            <span>{c.plan}</span>
          </label>
        </fieldset>

        <div aria-live="polite" className="bg-[#1a1a1a] text-[#F2F0E9] p-7 md:p-10 border-t-2 border-[#CCFF00] grid gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className={`${head} text-2xl md:text-3xl`}>{c.resultTitle}</h3>
            <span className="text-xs text-[#CCFF00]">{c.count(new Set(criteria).size)}</span>
          </div>
          {passports.length > 0 && <p className={r.gate === 'blocked' ? 'text-[#CCFF00] font-bold leading-relaxed' : 'leading-relaxed'}>{c.gate[r.gate]}</p>}
          <p className="leading-relaxed text-[#F2F0E9]/85">{c.o1[r.o1]}</p>
          <p className="leading-relaxed text-[#F2F0E9]/85">{c.niw[r.niw]}</p>
        </div>

        {state === 'done' ? (
          <p className="border-s-4 border-[#CCFF00] ps-6 py-4 font-bold">{c.done}</p>
        ) : (
          <fieldset className="grid gap-4 max-w-xl">
            <legend className={`${head} text-2xl md:text-3xl mb-2`}>{c.contactTitle}</legend>
            <p className="text-sm text-[#1a1a1a]/60 mb-2">{c.contactHint}</p>
            <input name="name" required placeholder={c.name} className={input} />
            <input name="email" type="email" required placeholder={c.email} className={input} dir="ltr" />
            <input name="phone" placeholder={c.phone} className={input} dir="ltr" />
            <textarea name="startup" rows={3} placeholder={c.startup} className={input} />
            <button type="submit" disabled={pending} className="inline-flex items-center justify-center gap-3 bg-[#1a1a1a] text-[#F2F0E9] px-8 py-4 font-bold disabled:opacity-50 hover:bg-[#CCFF00] hover:text-black transition-colors">
              {pending ? c.sending : c.submit}
              <Send className="w-4 h-4" />
            </button>
            {state === 'error' && <p className="text-sm text-[#b91c1c]">{c.error}</p>}
          </fieldset>
        )}
      </form>
    </section>
  );
}
