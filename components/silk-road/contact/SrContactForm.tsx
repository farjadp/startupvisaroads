'use client';
// ============================================================================
// Component: components/silk-road/contact/SrContactForm.tsx
// The live contact form in Silk Road (spec 22 §5.4). Same fields, same
// server action (sendContactForm), same lead source and the same trackLead
// call as FaContactForm; nothing added to the payload. What changes: visible
// labels, the action's own name/email rule checked before sending (focus to
// the first invalid field), a pending state, a focused success block and an
// error box with Telegram. `?topic=` prefills the route (contactTopic) on
// mount only, so the server HTML is the empty form. A hidden `website`
// honeypot and a server-side rate limit guard it (contact/actions.ts). 22-1: `picked` (from the chooser) sets
// the objective; the paused Canada SUV option shows «(متوقف)» in its label
// while its submitted value stays the live string.
// ============================================================================
import React, { useEffect, useRef, useState, useTransition } from 'react';
import { Send } from 'lucide-react';
import { sendContactForm } from '@/app/[locale]/(public)/contact/actions';
import { contact } from '@/content/fa/contact';
import { MAIN_CONTACT } from '@/content/contact';
import { assessmentLabels } from '@/content/fa/silk-road-labels';
import { trackLead } from '@/lib/analytics';
import { attachLeadSource } from '@/lib/lead-source';
import { contactErrors, contactTopic } from '@/lib/silk-road/contact-topic';
import { objectiveLabel } from '@/lib/silk-road/contact-chooser';
import SrField from '../SrField';
import { goldPill, outlinePill, textLink } from '../buttons';
import { contactWords as cw } from './words';

type Errs = { name?: true; email?: true };

export default function SrContactForm({ picked }: { picked?: { value: string; n: number } | null } = {}) {
  const f = contact.form;
  const E = assessmentLabels.errors;
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  const [errs, setErrs] = useState<Errs>({});
  const [objective, setObjective] = useState('');
  const [pending, start] = useTransition();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const focusName = useRef(false);
  // Until React has hydrated, a native submit would bypass the action; the
  // button stays disabled and the form posts (never GET: no PII in a URL).
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    const t = contactTopic(new URLSearchParams(window.location.search).get('topic'), f.objectives);
    if (t) setObjective(t);
  }, [f.objectives]);

  useEffect(() => {
    if (picked && f.objectives.includes(picked.value)) setObjective(picked.value);
  }, [picked, f.objectives]);

  useEffect(() => {
    if (state === 'done') doneRef.current?.focus();
    if (state === 'idle' && focusName.current) {
      focusName.current = false;
      nameRef.current?.focus();
    }
  }, [state]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const found = contactErrors(String(data.get('name') ?? ''), String(data.get('email') ?? ''));
    setErrs(found);
    if (found.name) return nameRef.current?.focus();
    if (found.email) return emailRef.current?.focus();
    const source = attachLeadSource(data);
    start(async () => {
      const r = await sendContactForm(data);
      if (r.success) trackLead('contact', 'fa', r.eventId, source);
      setState(r.success ? 'done' : 'error');
    });
  };

  // Once a field shows its error, it clears as soon as the value passes.
  const recheck = (field: 'name' | 'email') => (e: React.FormEvent<HTMLInputElement>) => {
    if (!errs[field]) return;
    const v = e.currentTarget.value;
    const ok = field === 'name' ? !contactErrors(v, 'a@b.c').name : !contactErrors('x', v).email;
    if (ok) setErrs((p) => ({ ...p, [field]: undefined }));
  };

  if (state === 'done')
    return (
      <div ref={doneRef} role="status" tabIndex={-1} className="rounded-sr-panel border border-sr-saffron bg-sr-blush-tint p-6 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry">
        <p className="text-lg font-black leading-[1.7] text-sr-mulberry">{f.done}</p>
        <button
          type="button"
          onClick={() => {
            focusName.current = true;
            setErrs({});
            setState('idle');
          }}
          className={`mt-4 ${outlinePill}`}
        >
          {cw.again}
        </button>
      </div>
    );

  const emailErr = errs.email ? E.emailInvalid : undefined;
  return (
    <form method="post" noValidate onSubmit={onSubmit} aria-busy={pending || undefined} className="grid gap-4">
      <input type="hidden" name="locale" value="fa" />
      {/* Honeypot: off-screen, out of the tab order, hidden from assistive tech. Filled = the server pretends success and stores nothing. */}
      <div aria-hidden="true" className="absolute -start-[9999px] top-auto size-px overflow-hidden">
        <label htmlFor="ct-website">Website</label>
        <input id="ct-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SrField id="ct-name" name="name" label={f.name} required requiredLabel={assessmentLabels.required} autoComplete="name" ref={nameRef} onInput={recheck('name')} error={errs.name ? E.name : undefined} />
        <SrField
          id="ct-email"
          name="email"
          type="email"
          dir="ltr"
          inputMode="email"
          autoComplete="email"
          label={f.email}
          required
          requiredLabel={assessmentLabels.required}
          ref={emailRef}
          onInput={recheck('email')}
          error={emailErr}
        />
        <SrField id="ct-phone" name="phone" dir="ltr" autoComplete="tel" autoCapitalize="off" spellCheck={false} label={f.phone} />
        <SrField id="ct-company" name="company" autoComplete="organization" label={f.company} />
      </div>
      <SrField as="select" id="ct-objective" name="objective" label={f.objective} value={objective} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setObjective(e.currentTarget.value)}>
        <option value="">—</option>
        {f.objectives.map((o) => (
          <option key={o} value={o}>
            {objectiveLabel(o, cw.suvPaused)}
          </option>
        ))}
      </SrField>
      <SrField as="textarea" id="ct-brief" name="brief" rows={5} maxLength={4000} label={f.brief} />
      <div>
        <button type="submit" disabled={pending || !hydrated} className={`${goldPill} disabled:cursor-wait disabled:opacity-60`}>
          {pending ? f.sending : f.submit}
          <Send aria-hidden="true" className="h-4 w-4 -scale-x-100" />
        </button>
      </div>
      {state === 'error' && (
        <p role="alert" className="rounded-sr-card border border-sr-danger bg-white p-4 text-[14.5px] font-bold leading-[1.9] text-sr-danger">
          {f.error}{' '}
          <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className={textLink}>
            <bdi dir="ltr">{MAIN_CONTACT.telegramHandle}</bdi>
            <span className="sr-only"> (در پنجره‌ی تازه)</span>
          </a>
        </p>
      )}
    </form>
  );
}
