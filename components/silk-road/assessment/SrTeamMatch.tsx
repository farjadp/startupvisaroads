'use client';
// ============================================================================
// Component: components/silk-road/assessment/SrTeamMatch.tsx
// /fa/which-path with website v2 on: the investor team-matching card, under
// the navy result panel of the route map, only when the reader's persona is
// «سرمایه‌ای دارم…» (Farjad, 14 Dec 2026, option A: a few questions, then a
// human introduction). The teams count, countries and reply time come only
// from the admin settings (GET /api/team-match); unset → the fallback copy.
// The form is five choice steps, then contact and consent, posted to
// /api/team-match. No step or result is ever a URL.
// ============================================================================
import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Users } from 'lucide-react';
import {
  ANY_COUNTRY,
  BUDGETS,
  EMPTY_DRAFT,
  ENGLISH,
  LAST_STEP,
  QUESTION_STEPS,
  ROLES,
  SKILLS,
  TIMELINES,
  stepErrors,
  toggleCountry,
  type StepErrors,
  type TeamMatchDraft,
} from '@/lib/team-match/options';
import { TEAM_MATCH_PRIVACY, TEAM_MATCH_SOURCES, TEAM_MATCH_SOURCES_CHECKED, teamMatch as C } from '@/content/fa/team-match';
import { readLeadSource } from '@/lib/lead-source';
import { faDate } from '@/lib/fa/format';
import { trackLead } from '@/lib/analytics';
import SrField from '../SrField';
import { ringMul } from '../tools/SrToolParts';

type Cfg = { teams: number | null; countries: string[]; replyTime: string | null };
type SendState = 'idle' | 'sending' | 'done' | 'error' | 'limited';

/** The first field with an error on each step, in DOM order. */
const ORDER: (keyof TeamMatchDraft)[] = ['budget', 'role', 'skills', 'english', 'countries', 'timeline', 'name', 'telegram', 'email', 'whatsapp', 'consent'];

function isCfg(v: unknown): v is Cfg {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return (o.teams === null || typeof o.teams === 'number') && Array.isArray(o.countries) && (o.replyTime === null || typeof o.replyTime === 'string');
}

/** A radio or checkbox group drawn as pills; the error is tied to every input. */
function Choices({
  name,
  legend,
  hint,
  multi,
  options,
  selected,
  onPick,
  error,
}: {
  name: string;
  legend: React.ReactNode;
  hint?: string;
  multi?: boolean;
  options: { id: string; label: string }[];
  selected: string[];
  onPick: (id: string) => void;
  error?: string;
}) {
  const hintId = hint ? `${name}-hint` : '';
  const errId = error ? `${name}-error` : '';
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0" aria-invalid={error ? true : undefined}>
      <legend className="mb-1 p-0 text-[15px] font-black leading-[1.7] text-sr-mulberry">{legend}</legend>
      {hint && (
        <p id={hintId} className="-mt-1 text-[12.5px] leading-[1.75] text-sr-ink-muted">
          {hint}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => {
          const on = selected.includes(o.id);
          return (
            <label
              key={o.id}
              className={`relative inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-4 text-[13.5px] font-bold transition-colors duration-150 motion-reduce:transition-none has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sr-mulberry ${
                on ? 'border-sr-mulberry bg-sr-mulberry text-white' : error ? 'border-sr-danger bg-white text-sr-mulberry-ink hover:bg-sr-blush-tint' : 'border-sr-line-light bg-white text-sr-mulberry-ink hover:border-sr-saffron hover:bg-sr-blush-tint'
              }`}
            >
              <input
                id={`${name}-${i}`}
                type={multi ? 'checkbox' : 'radio'}
                name={name}
                value={o.id}
                checked={on}
                onChange={() => onPick(o.id)}
                aria-describedby={describedBy}
                className="sr-only"
              />
              {multi && on && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
              <span>{o.label}</span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={errId} className="text-[13px] font-bold leading-[1.7] text-sr-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export default function SrTeamMatch({ countries, passport, persona }: { countries: { code: string; name: string }[]; passport?: string; persona?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [cfg, setCfg] = useState<Cfg | null | 'loading'>('loading');
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [d, setD] = useState<TeamMatchDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<StepErrors>({});
  const [said, setSaid] = useState('');
  const [send, setSend] = useState<SendState>('idle');
  const trapRef = useRef<HTMLInputElement>(null);
  const stepHeadRef = useRef<HTMLParagraphElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    let live = true;
    fetch('/api/team-match', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: unknown) => live && setCfg(isCfg(j) ? j : null))
      .catch(() => live && setCfg(null));
    return () => {
      live = false;
    };
  }, []);

  // Focus follows the flow: a new step → its heading; sent → the thank-you.
  useEffect(() => {
    if (!moved.current) return;
    stepHeadRef.current?.focus();
  }, [step, open]);
  useEffect(() => {
    if (send === 'done') doneRef.current?.focus();
  }, [send]);

  const set = <K extends keyof TeamMatchDraft>(k: K, v: TeamMatchDraft[K]) => {
    setD((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const toggleSkill = (v: string) => {
    const s = v as TeamMatchDraft['skills'][number];
    set('skills', d.skills.includes(s) ? d.skills.filter((x) => x !== s) : [...d.skills, s]);
  };

  const err = (k: keyof TeamMatchDraft) => (errors[k] ? C.errors[errors[k]!] : undefined);

  /** Checks this step; on errors, announces the first and moves focus to it. */
  const check = (): boolean => {
    const e = stepErrors(step, d);
    setErrors(e);
    const first = ORDER.find((k) => e[k]);
    if (!first) {
      setSaid('');
      return true;
    }
    setSaid(C.errors[e[first]!]);
    const choice = document.getElementById(`tm${uid}-${first}-0`);
    const field = document.getElementById(`tm${uid}-${first}`);
    (choice ?? field)?.focus();
    return false;
  };

  const go = (to: number) => {
    moved.current = true;
    setErrors({});
    setSaid('');
    setStep(to);
  };

  const submit = async () => {
    setSend('sending');
    const src = readLeadSource();
    const body = {
      ...d,
      passport: passport || undefined,
      persona: persona || undefined,
      source: src ? (src.route ? `${src.from}/${src.route}` : src.from) : undefined,
      website: trapRef.current?.value ?? '',
    };
    try {
      const r = await fetch('/api/team-match', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (r.status === 429) return setSend('limited');
      if (!r.ok) return setSend('error');
      trackLead('team_match', 'fa', undefined, src);
      setSend('done');
    } catch {
      setSend('error');
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (send === 'sending' || !check()) return;
    if (step < LAST_STEP) go(step + 1);
    else void submit();
  };

  const countLine =
    cfg === 'loading'
      ? null
      : C.lines(cfg?.teams ?? null, cfg?.countries ?? []).map((line, i, all) => (
          <p key={i} className={i === 0 && all.length > 1 ? 'mt-2 text-[15px] font-black leading-[1.8] text-sr-mulberry' : 'mt-1.5 text-[14px] leading-[1.85] text-sr-mulberry-ink'}>
            {line}
          </p>
        ));

  const replyTime = cfg && cfg !== 'loading' ? cfg.replyTime : null;
  const id = (k: string) => `tm${uid}-${k}`;

  const stepBody = () => {
    switch (step) {
      case 1:
        return (
          <Choices name={id('budget')} legend={C.budget.title} hint={C.budget.hint} options={BUDGETS.map((b) => ({ id: b, label: C.budget.options[b] }))} selected={d.budget ? [d.budget] : []} onPick={(v) => set('budget', v as TeamMatchDraft['budget'])} error={err('budget')} />
        );
      case 2:
        return (
          <div className="grid gap-3">
            <Choices name={id('role')} legend={C.role.title} options={ROLES.map((r) => ({ id: r, label: C.role.options[r] }))} selected={d.role ? [d.role] : []} onPick={(v) => set('role', v as TeamMatchDraft['role'])} error={err('role')} />
            {d.role === 'capital' && (
              <p role="note" className="rounded-sr-card border-s-4 border-sr-saffron bg-sr-blush-tint px-4 py-3 text-[13.5px] leading-[1.85] text-sr-mulberry-ink motion-safe:animate-sr-fade">
                <span className="font-extrabold text-sr-mulberry">{C.role.capitalLead}</span> {C.role.capitalNote}
              </p>
            )}
          </div>
        );
      case 3:
        return (
          <div className="grid gap-4">
            <Choices name={id('skills')} legend={C.skills.title} hint={C.skills.hint} multi options={SKILLS.map((s) => ({ id: s, label: C.skills.options[s] }))} selected={d.skills} onPick={toggleSkill} error={err('skills')} />
            <SrField id={id('skillsNote')} label={`${C.skills.note} (${C.optional})`} hint={C.skills.noteHint} value={d.skillsNote} maxLength={300} onChange={(e) => set('skillsNote', e.target.value)} />
          </div>
        );
      case 4:
        return (
          <div className="grid gap-5">
            <p className="text-[15px] font-black text-sr-mulberry">{C.language.title}</p>
            <Choices name={id('english')} legend={C.language.english} options={ENGLISH.map((x) => ({ id: x, label: C.language.englishOptions[x] }))} selected={d.english ? [d.english] : []} onPick={(v) => set('english', v as TeamMatchDraft['english'])} error={err('english')} />
            <SrField id={id('otherLanguages')} label={`${C.language.other} (${C.optional})`} hint={C.language.otherHint} value={d.otherLanguages} maxLength={120} onChange={(e) => set('otherLanguages', e.target.value)} />
            <Choices
              name={id('countries')}
              legend={C.language.countries}
              hint={C.language.countriesHint}
              multi
              options={[...countries.map((c) => ({ id: c.code, label: c.name })), { id: ANY_COUNTRY, label: C.language.any }]}
              selected={d.countries}
              onPick={(v) => set('countries', toggleCountry(d.countries, v))}
              error={err('countries')}
            />
          </div>
        );
      case 5:
        return (
          <Choices name={id('timeline')} legend={C.timeline.title} options={TIMELINES.map((t) => ({ id: t, label: C.timeline.options[t] }))} selected={d.timeline ? [d.timeline] : []} onPick={(v) => set('timeline', v as TeamMatchDraft['timeline'])} error={err('timeline')} />
        );
      default:
        return (
          <div className="grid gap-4">
            <div>
              <p className="text-[15px] font-black text-sr-mulberry">{C.contact.title}</p>
              <p className="mt-1 text-[12.5px] leading-[1.75] text-sr-ink-muted">{C.contact.hint}</p>
            </div>
            <SrField id={id('name')} label={C.contact.name} required requiredLabel={C.required} autoComplete="name" maxLength={120} value={d.name} onChange={(e) => set('name', e.target.value)} error={err('name')} />
            <div className="grid gap-4 sm:grid-cols-3">
              <SrField id={id('telegram')} label={C.contact.telegram} dir="ltr" autoCapitalize="off" spellCheck={false} maxLength={33} value={d.telegram} onChange={(e) => set('telegram', e.target.value)} error={err('telegram')} />
              <SrField id={id('email')} label={C.contact.email} type="email" inputMode="email" autoComplete="email" dir="ltr" maxLength={200} value={d.email} onChange={(e) => set('email', e.target.value)} error={err('email')} />
              <SrField id={id('whatsapp')} label={C.contact.whatsapp} hint={C.contact.whatsappHint} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={24} value={d.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} error={err('whatsapp')} />
            </div>
            <SrField as="textarea" id={id('notes')} label={`${C.contact.notes} (${C.optional})`} rows={3} maxLength={1000} value={d.notes} onChange={(e) => set('notes', e.target.value)} />
            <div className="flex flex-col gap-1.5">
              <label htmlFor={id('consent')} className="flex min-h-11 cursor-pointer items-start gap-3 text-[13.5px] leading-[1.85] text-sr-mulberry-ink">
                <input
                  id={id('consent')}
                  type="checkbox"
                  checked={d.consent}
                  onChange={(e) => set('consent', e.target.checked)}
                  aria-invalid={errors.consent ? true : undefined}
                  aria-describedby={errors.consent ? `${id('consent')}-error` : undefined}
                  className={`mt-1 size-5 shrink-0 accent-sr-mulberry ${ringMul}`}
                />
                <span>{C.contact.consent}</span>
              </label>
              {/* Outside the label, so a tap on the link does not tick the box. The English page opens in a new tab and keeps the form. */}
              <a
                href={TEAM_MATCH_PRIVACY.href}
                target="_blank"
                rel="noopener"
                className={`ms-8 inline-flex min-h-11 items-center self-start text-[13px] font-bold text-sr-mulberry underline underline-offset-4 ${ringMul}`}
              >
                {TEAM_MATCH_PRIVACY.label}
              </a>
              {errors.consent && (
                <p id={`${id('consent')}-error`} className="text-[13px] font-bold leading-[1.7] text-sr-danger">
                  {C.errors.consent}
                </p>
              )}
            </div>
            <p className="text-[12.5px] leading-[1.8] text-sr-ink-muted">{C.contact.privacy}</p>
            {/* Honeypot: hidden from people and assistive tech; a bot that fills it gets a fake success. */}
            <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
              <label htmlFor={id('website')}>website</label>
              <input ref={trapRef} id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
            </div>
          </div>
        );
    }
  };

  return (
    <section aria-labelledby={id('heading')} className="relative mt-3 rounded-sr-panel border-[1.5px] border-sr-saffron bg-white px-5 py-5 motion-safe:animate-sr-rise sm:px-6">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="mt-0.5 hidden size-9 shrink-0 sm:inline-flex items-center justify-center rounded-full bg-sr-blush-tint text-sr-mulberry">
          <Users className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={id('heading')} className="text-[17px] font-black leading-[1.6] text-sr-mulberry">
            {C.heading}
          </h3>
          <div aria-live="polite" className="min-h-[3.4rem]">
            {countLine}
          </div>
          <p className="mt-2 text-[12.5px] leading-[1.85] text-sr-ink-muted">{C.honesty}</p>
          <details className="mt-1 text-[12.5px]">
            <summary className={`inline-flex min-h-11 cursor-pointer items-center rounded-sm font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>{C.sources}</summary>
            <ul className="m-0 grid list-none gap-0.5 p-0">
              {TEAM_MATCH_SOURCES.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-9 items-center rounded-sm text-sr-mulberry-ink underline decoration-sr-saffron underline-offset-4 hover:decoration-sr-mulberry ${ringMul}`}>
                    <bdi dir="ltr">{s.label}</bdi>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-sr-ink-muted">{C.sourcesChecked(faDate(TEAM_MATCH_SOURCES_CHECKED))}</p>
          </details>
        </div>
      </div>

      {send === 'done' ? (
        <div ref={doneRef} tabIndex={-1} role="status" className="mt-4 flex items-start gap-2 rounded-sr-card bg-sr-blush-tint px-5 py-4 text-[15px] font-bold leading-[1.8] text-sr-mulberry focus:outline-none motion-safe:animate-sr-fade">
          <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0" />
          {C.done(replyTime)}
        </div>
      ) : !open ? (
        <button
          ref={startRef}
          type="button"
          onClick={() => {
            moved.current = true;
            setOpen(true);
          }}
          aria-expanded={false}
          aria-controls={id('form')}
          className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-sr-saffron px-5 py-2.5 text-[14px] font-black text-sr-mulberry-deep transition-colors duration-150 hover:bg-sr-saffron-soft motion-reduce:transition-none ${ringMul}`}
        >
          {C.start}
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        </button>
      ) : (
        <form id={id('form')} aria-label={C.formLabel} noValidate onSubmit={onSubmit} aria-busy={send === 'sending'} className="mt-4 border-t border-sr-line-light pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p ref={stepHeadRef} tabIndex={-1} className="text-[13px] font-extrabold text-sr-gold-ink focus:outline-none">
              {step <= QUESTION_STEPS ? C.stepOf(step, QUESTION_STEPS) : C.contactStep}
            </p>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setErrors({});
                setSaid('');
                requestAnimationFrame(() => startRef.current?.focus());
              }}
              className={`inline-flex min-h-11 items-center rounded-sm px-1 text-[13px] font-bold text-sr-ink-muted underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}
            >
              {C.close}
            </button>
          </div>
          <div aria-hidden="true" className="mt-2 flex gap-1">
            {Array.from({ length: LAST_STEP }, (_, i) => (
              <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none ${i < step ? 'bg-sr-saffron' : 'bg-sr-line-light'}`} />
            ))}
          </div>
          <p role="status" aria-live="polite" className="sr-only">
            {said}
          </p>

          <div key={step} className="mt-4 motion-safe:animate-sr-fade">
            {stepBody()}
          </div>

          {(send === 'error' || send === 'limited') && (
            <p role="alert" className="mt-4 text-[13.5px] font-bold leading-[1.8] text-sr-danger">
              {send === 'limited' ? C.rateLimited : C.sendFailed}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              aria-disabled={send === 'sending'}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-sr-saffron px-6 py-2.5 text-[14px] font-black text-sr-mulberry-deep transition-colors duration-150 hover:bg-sr-saffron-soft motion-reduce:transition-none ${send === 'sending' ? 'opacity-60' : ''} ${ringMul}`}
            >
              {step < LAST_STEP ? C.next : send === 'sending' ? C.sending : C.submit}
              {step < LAST_STEP && <ArrowLeft aria-hidden="true" className="h-4 w-4" />}
            </button>
            {step > 1 && (
              <button
                type="button"
                onClick={() => go(step - 1)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-sr-line-light bg-white px-4 text-[13.5px] font-extrabold text-sr-mulberry hover:border-sr-mulberry ${ringMul}`}
              >
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
                {C.back}
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
