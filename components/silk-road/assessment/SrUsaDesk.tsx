'use client';
// ============================================================================
// Component: components/silk-road/assessment/SrUsaDesk.tsx
// /fa/usa/assessment with website v2 on (spec 07 §3 B): the live US
// readiness form re-skinned as a Silk Road desk. Same COPY (components/usa/
// usaAssessmentCopy.ts, moved out of UsaAssessment unchanged), same field names and values,
// same assess() verdict, the same sendUsaAssessment action and the same
// trackLead('usa_assessment', 'fa', eventId) on success only. Added: the
// server's own name/email rule said before sending, focus on the first error.
//
// Layout (design QA 14 Dec 2026): one <form> holds the desk (SrDesk "quiz":
// the three fieldsets in the white pane; the live verdict in the navy side
// pane, sticky under the 80px header from lg and released on short
// viewports; inline under the fieldsets below lg) and the lead card under
// it, so the payload is still one submission. The verdict text is a polite
// live region: nothing is read on load, each change is read once.
// ============================================================================
import React, { useMemo, useRef, useState, useTransition } from 'react';
import { Send } from 'lucide-react';
import { assess, type Degree, type O1Criterion, type Passport } from '@/lib/usa/assessment';
import { sendUsaAssessment } from '@/app/[locale]/(public)/usa/assessment/actions';
import { trackLead } from '@/lib/analytics';
import { COPY, ORDER_CRITERIA, ORDER_PASSPORTS } from '@/components/usa/usaAssessmentCopy';
import { hasErrors, validateUsaLead, type UsaLeadErrors } from '@/lib/silk-road/quiz-flow';
import { assessmentLabels as L } from '@/content/fa/silk-road-labels';
import { SrCheckCard } from '../SrChoiceCard';
import SrField from '../SrField';
import SrDesk from '../SrDesk';
import SrRouteRings from './SrRouteRings';
import { ui as wp } from '@/content/fa/which-path';

const ringMul = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';
const legend = 'mb-3 text-[clamp(19px,1.8vw,23px)] font-black leading-[1.4] text-sr-mulberry';

export default function SrUsaDesk() {
  const c = COPY.fa;
  const [passports, setPassports] = useState<Passport[]>([]);
  const [criteria, setCriteria] = useState<O1Criterion[]>([]);
  const [degree, setDegree] = useState<Degree>('none');
  const [nationalImportance, setNi] = useState(false);
  const [plan, setPlan] = useState(false);
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  const [errors, setErrors] = useState<UsaLeadErrors>({});
  const [pending, start] = useTransition();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLParagraphElement>(null);

  const r = useMemo(() => assess({ criteria, degree, nationalImportance, plan, passports }), [criteria, degree, nationalImportance, plan, passports]);
  const toggle = <T,>(list: T[], v: T, on: boolean) => (on ? (list.includes(v) ? list : [...list, v]) : list.filter((x) => x !== v));

  const submit = (fd: FormData) => {
    const e = validateUsaLead({ name: String(fd.get('name') ?? ''), email: String(fd.get('email') ?? '') });
    setErrors(e);
    if (hasErrors(e)) {
      (e.name ? nameRef.current : emailRef.current)?.focus();
      return;
    }
    start(async () => {
      try {
        const res = await sendUsaAssessment(fd);
        if (res.success) trackLead('usa_assessment', 'fa', res.eventId);
        setState(res.success ? 'done' : 'error');
        if (res.success) requestAnimationFrame(() => doneRef.current?.focus());
      } catch {
        setState('error');
      }
    });
  };

  // Decorative rings (spec 07 §5 B): passports, criteria, NIW.
  const done = [passports.length > 0, criteria.length > 0, degree !== 'none' || nationalImportance || plan];
  const progress = done.filter(Boolean).length / 3;

  const verdict = (
    <div className="flex h-full flex-col gap-5 bg-sr-mulberry-deep p-6 text-white sm:p-7 lg:p-8">
      <div className="flex flex-col gap-5 lg:sticky lg:top-[104px] [@media(max-height:640px)]:lg:static">
        <div className="relative mx-auto w-full max-w-[260px]">
          <SrRouteRings count={3} current={done.findIndex((d) => !d)} progress={progress} done={done} />
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[21px] font-black leading-[1.4] text-sr-parchment">{c.resultTitle}</h3>
          <span className="rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-extrabold text-sr-saffron-soft">{c.count(new Set(criteria).size)}</span>
        </div>
        <div aria-live="polite" className="flex flex-col gap-3 text-[14.5px] leading-[1.9]">
          {passports.length > 0 && <p className={r.gate === 'blocked' ? 'font-extrabold text-sr-saffron-soft' : 'text-white/90'}>{c.gate[r.gate]}</p>}
          <p className="text-white/90">{c.o1[r.o1]}</p>
          <p className="text-white/90">{c.niw[r.niw]}</p>
        </div>
      </div>
    </div>
  );

  const fields = (
    <div className="grid gap-10 p-5 sm:p-7 lg:p-9">
      <noscript>
        <p className="rounded-sr-card bg-sr-blush-tint px-4 py-3 text-[14px] leading-[1.8] text-sr-mulberry-ink">
          {L.noscript}{' '}
          <a href={wp.lead.telegramUrl} target="_blank" rel="noopener noreferrer" className="font-extrabold text-sr-gold-ink underline underline-offset-4">
            {wp.lead.telegramCta}
          </a>
        </p>
      </noscript>
      <fieldset className="grid gap-2.5">
        <legend className={legend}>{c.passportsTitle}</legend>
        {ORDER_PASSPORTS.map((p) => (
          <SrCheckCard key={p} name="passports" value={p} checked={passports.includes(p)} label={c.passports[p]} onChange={(on) => setPassports(toggle(passports, p, on))} />
        ))}
      </fieldset>
      <fieldset className="grid gap-2.5">
        <legend className={legend}>{c.criteriaTitle}</legend>
        <p className="-mt-1 mb-1 text-[13.5px] leading-[1.8] text-sr-ink-muted">{c.criteriaHint}</p>
        {ORDER_CRITERIA.map((k) => (
          <SrCheckCard key={k} name="criteria" value={k} checked={criteria.includes(k)} label={c.criteria[k]} onChange={(on) => setCriteria(toggle(criteria, k, on))} />
        ))}
      </fieldset>
      <fieldset className="grid gap-2.5">
        <legend className={legend}>{c.niwTitle}</legend>
        <SrField as="select" id="usa-degree" name="degree" label={c.degreeLabel} value={degree} onChange={(e) => setDegree(e.target.value as Degree)}>
          {(Object.keys(c.degrees) as Degree[]).map((d) => (
            <option key={d} value={d}>
              {c.degrees[d]}
            </option>
          ))}
        </SrField>
        <SrCheckCard name="nationalImportance" value="on" checked={nationalImportance} label={c.nationalImportance} onChange={setNi} />
        <SrCheckCard name="plan" value="on" checked={plan} label={c.plan} onChange={setPlan} />
      </fieldset>
    </div>
  );

  return (
    <section id="assessment" aria-label={L.usaStart} className="scroll-mt-28 font-sr text-sr-mulberry-ink">
      <form action={submit} noValidate aria-busy={pending} className="grid gap-6">
        <input type="hidden" name="locale" value="fa" />
        {/* overflow-clip, not hidden: a hidden overflow box is a scroll container and would stop the verdict sticking. */}
        <SrDesk ratio="quiz" asideLabel={c.resultTitle} main={fields} aside={verdict} className="!overflow-clip" />

        <div className="mx-auto w-full max-w-sr-desk">
          <div className="rounded-sr-spread bg-white p-5 shadow-sr-desk sm:p-7">
            {state === 'done' ? (
              <p ref={doneRef} tabIndex={-1} role="status" className="rounded-sr-card bg-sr-blush-tint px-5 py-4 text-[15px] font-bold leading-[1.8] text-sr-mulberry focus:outline-none">
                {c.done}
              </p>
            ) : (
              <fieldset className="grid gap-4">
                <legend className={legend}>{c.contactTitle}</legend>
                <p className="-mt-1 text-[13.5px] leading-[1.8] text-sr-ink-muted">{c.contactHint}</p>
                <SrField ref={nameRef} id="usa-name" name="name" label={c.name} required requiredLabel={L.required} autoComplete="name" error={errors.name ? L.errors.name : undefined} />
                <SrField
                  ref={emailRef}
                  id="usa-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  dir="ltr"
                  label={c.email}
                  required
                  requiredLabel={L.required}
                  error={errors.email === 'email' ? L.errors.emailInvalid : errors.email ? L.errors.email : undefined}
                />
                <SrField id="usa-phone" name="phone" type="tel" autoComplete="tel" dir="ltr" label={c.phone} />
                <SrField as="textarea" id="usa-startup" name="startup" rows={3} label={c.startup} />
                <p className="text-[12.5px] leading-[1.8] text-sr-ink-muted">{L.privacyUsa}</p>
                <button
                  type="submit"
                  aria-disabled={pending}
                  onClick={(e) => pending && e.preventDefault()}
                  className={`inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full bg-sr-saffron px-7 py-3 text-[14.5px] font-black text-sr-mulberry-deep transition-colors duration-150 hover:bg-sr-saffron-soft ${pending ? 'opacity-60' : ''} ${ringMul}`}
                >
                  {pending ? c.sending : c.submit}
                  <Send aria-hidden="true" className="h-4 w-4" />
                </button>
                {state === 'error' && (
                  <p role="alert" className="text-[13.5px] font-bold leading-[1.8] text-sr-danger">
                    {c.error}
                  </p>
                )}
              </fieldset>
            )}
          </div>
        </div>
      </form>
    </section>
  );
}
