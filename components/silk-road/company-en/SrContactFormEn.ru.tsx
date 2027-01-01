'use client';
// ============================================================================
// Component: components/silk-road/company-en/SrContactFormEn.tsx
// The live English contact form (ContactEn.tsx) in Silk Road. Same fields,
// names, placeholders and option values, same server action
// (sendContactForm), lead source and trackLead call; nothing added to the
// payload. What changes: visible labels tied to their fields, the live
// required fields checked before sending (focus to the first one in error),
// a pending state, a focused success block in place of the browser alert
// (without the alert's placeholder reference number) and an error box with
// Telegram. Until React hydrates the button stays disabled and the form
// posts, never GETs: no personal data in a URL.
// ============================================================================
import React, { useEffect, useRef, useState, useTransition } from 'react';
import { Send } from 'lucide-react';
import { sendContactForm } from '@/app/[locale]/(public)/contact/actions';
import { MAIN_CONTACT } from '@/content/contact';
import { trackLead } from '@/lib/analytics';
import { attachLeadSource } from '@/lib/lead-source';
import { CONTACT_FIELDS_EN, CONTACT_OBJECTIVES_EN, contactErrorsEn, contactTopicEn, type ContactErrorsEn, type ContactFieldEn } from '@/lib/silk-road/contact-ru';
import SrField from '../SrField';
import { goldPill, outlinePill, textLink } from '../buttons';

const ERRORS: Record<ContactFieldEn, string> = {
  name: 'Введите ваше имя.',
  email: 'Введите действительный адрес эл. почты, например name@example.com.',
  phone: 'Введите номер телефона или WhatsApp.',
  brief: 'Кратко расскажите о вашем бизнесе.',
};

export default function SrContactFormEn() {
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [errs, setErrs] = useState<ContactErrorsEn>({});
  const [objective, setObjective] = useState('');
  const [pending, start] = useTransition();
  const refs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    phone: useRef<HTMLInputElement>(null),
    brief: useRef<HTMLTextAreaElement>(null),
  };
  const doneRef = useRef<HTMLDivElement>(null);
  const focusName = useRef(false);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    setObjective(contactTopicEn(new URLSearchParams(window.location.search).get('topic')));
  }, []);

  useEffect(() => {
    if (state === 'done') doneRef.current?.focus();
    if (state === 'idle' && focusName.current) {
      focusName.current = false;
      refs.name.current?.focus();
    }
    // refs are stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: ContactFieldEn) => String(data.get(k) ?? '');
    const found = contactErrorsEn({ name: get('name'), email: get('email'), phone: get('phone'), brief: get('brief') });
    setErrs(found);
    const first = CONTACT_FIELDS_EN.find((k) => found[k]);
    if (first) return refs[first].current?.focus();
    const source = attachLeadSource(data);
    start(async () => {
      const r = await sendContactForm(data);
      if (r.success) trackLead('contact', 'ru', r.eventId, source);
      setMessage(r.success ? '' : r.message);
      setState(r.success ? 'done' : 'error');
    });
  };

  // Once a field shows its error, it clears as soon as the value passes.
  const recheck = (field: ContactFieldEn) => (e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!errs[field]) return;
    const v = e.currentTarget.value;
    const sample = { name: 'x', email: 'a@b.c', phone: '1', brief: 'x', [field]: v };
    if (!contactErrorsEn(sample)[field]) setErrs((p) => ({ ...p, [field]: undefined }));
  };

  if (state === 'done')
    return (
      <div ref={doneRef} role="status" tabIndex={-1} className="rounded-sr-panel border border-sr-saffron bg-sr-blush-tint p-6 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry">
        <p className="text-lg font-black leading-[1.6] text-sr-mulberry">Заявка получена.</p>
        <button
          type="button"
          onClick={() => {
            focusName.current = true;
            setErrs({});
            setState('idle');
          }}
          className={`mt-4 ${outlinePill}`}
        >
          Отправить ещё одно сообщение
        </button>
      </div>
    );

  const req = 'обязательно';
  return (
    <form method="post" noValidate onSubmit={onSubmit} aria-busy={pending || undefined} className="grid gap-4">
      <input type="hidden" name="locale" value="en" />
      {/* Honeypot: off-screen, out of the tab order, hidden from assistive tech. Filled = the server pretends success and stores nothing. */}
      <div aria-hidden="true" className="absolute -start-[9999px] top-auto size-px overflow-hidden">
        <label htmlFor="ct-website">Website</label>
        <input id="ct-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SrField id="ct-name" name="name" label="Полное имя" placeholder="Ваше имя" required requiredLabel={req} autoComplete="name" ref={refs.name} onInput={recheck('name')} error={errs.name ? ERRORS.name : undefined} />
        <SrField id="ct-company" name="company" label="Компания / стартап" placeholder="Ваш текущий проект" autoComplete="organization" />
        <SrField
          id="ct-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          label="Адрес эл. почты"
          placeholder="email@domain.com"
          required
          requiredLabel={req}
          ref={refs.email}
          onInput={recheck('email')}
          error={errs.email ? ERRORS.email : undefined}
        />
        <SrField
          id="ct-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          label="Телефон / WhatsApp"
          placeholder="+1 ..."
          required
          requiredLabel={req}
          ref={refs.phone}
          onInput={recheck('phone')}
          error={errs.phone ? ERRORS.phone : undefined}
        />
      </div>
      <SrField as="select" id="ct-objective" name="objective" label="Основная цель" value={objective} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setObjective(e.currentTarget.value)}>
        <option value="" disabled>
          Выберите направление…
        </option>
        {CONTACT_OBJECTIVES_EN.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </SrField>
      <SrField
        as="textarea"
        id="ct-brief"
        name="brief"
        rows={6}
        maxLength={4000}
        label="Кратко о проекте"
        placeholder="Опишите бизнес-модель, текущие результаты и доступный капитал…"
        required
        requiredLabel={req}
        ref={refs.brief}
        onInput={recheck('brief')}
        error={errs.brief ? ERRORS.brief : undefined}
      />
      <div>
        <button type="submit" disabled={pending || !hydrated} className={`${goldPill} disabled:cursor-wait disabled:opacity-60`}>
          {pending ? 'Отправка…' : 'Отправить запрос'}
          <Send aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
      {state === 'error' && (
        <p role="alert" className="rounded-sr-card border border-sr-danger bg-white p-4 text-[14.5px] font-bold leading-[1.8] text-sr-danger">
          Ошибка: {message} Вы также можете написать нам в Telegram:{' '}
          <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className={textLink}>
            {MAIN_CONTACT.telegramHandle}
            <span className="sr-only"> (откроется в новой вкладке)</span>
          </a>
        </p>
      )}
    </form>
  );
}
