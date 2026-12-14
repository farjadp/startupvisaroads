'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrDetailsStep.tsx
// Step 3, «اطلاعات شما» (spec 19-1 §5.6 row 3): name, email, phone, WhatsApp
// (with «همان شماره‌ی تلفن», checked by default so the form stays short),
// optional Telegram id, consent + a short privacy note. Checked with the same
// zod schema the server uses; on submit the error summary (role="alert")
// takes focus and links to each field. Two columns from md, one on phones.
// A honeypot field sits off-screen (people never reach it, not even by Tab).
// ============================================================================
import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { flow as C } from '@/content/fa/booking';
import { NAME_MAX, detailsSchema, fieldErrors, type ErrorCode } from '@/lib/booking/schema';
import type { DetailsDraft } from '@/lib/booking/flow';
import SrField from '../../SrField';
import { PRIMARY, RING } from './ui';

const FIELD_ORDER = ['name', 'email', 'phone', 'whatsapp', 'telegram', 'consent'] as const;
type FieldKey = (typeof FIELD_ORDER)[number];

export default function SrDetailsStep({
  details,
  serverErrors,
  privacyHref,
  retentionMonths,
  honeypot,
  onChange,
  onHoneypot,
  onNext,
}: {
  details: DetailsDraft;
  /** Field errors the server returned (shown the same way). */
  serverErrors: Partial<Record<string, ErrorCode>> | null;
  privacyHref: string;
  retentionMonths: number;
  honeypot: string;
  onChange: (patch: Partial<DetailsDraft>) => void;
  onHoneypot: (v: string) => void;
  onNext: () => void;
}) {
  const [errors, setErrors] = useState<Partial<Record<FieldKey, ErrorCode>>>({});
  const [submitted, setSubmitted] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const shown: Partial<Record<FieldKey, ErrorCode>> = { ...(serverErrors as Partial<Record<FieldKey, ErrorCode>> | null), ...errors };
  const list = FIELD_ORDER.filter((k) => shown[k]);

  const validate = (d: DetailsDraft) => {
    const r = detailsSchema.safeParse(d);
    return r.success ? {} : (fieldErrors(r.error) as Partial<Record<FieldKey, ErrorCode>>);
  };

  const set = (patch: Partial<DetailsDraft>) => {
    onChange(patch);
    // After a failed submit, clear an error as soon as its field is right.
    if (submitted) setErrors(validate({ ...details, ...patch }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(details);
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    onNext();
  };

  const err = (k: FieldKey) => (shown[k] ? C.errors[shown[k] as keyof typeof C.errors] : undefined);
  const req = { required: true, requiredLabel: C.details.required } as const;

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      {list.length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" className="rounded-sr-card border-s-[3.5px] border-sr-danger bg-sr-danger/[0.05] px-4 py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-sr-mulberry">
          <p className="text-[14.5px] font-black text-sr-danger">{C.details.errorsTitle}</p>
          <ul className="mt-1.5 flex list-disc flex-col gap-1 ps-5 text-[13.5px] leading-[1.8] text-sr-mulberry-ink">
            {list.map((k) => (
              <li key={k}>
                <a href={`#booking-${k}`} className={`rounded-sm underline underline-offset-4 hover:text-sr-mulberry ${RING}`}>
                  {err(k)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-x-5 gap-y-4 md:grid-cols-2">
        <SrField id="booking-name" label={C.details.name} autoComplete="name" value={details.name} onChange={(e) => set({ name: e.target.value })} error={err('name')} maxLength={NAME_MAX} {...req} />
        <SrField
          id="booking-email"
          label={C.details.email}
          type="email"
          dir="ltr"
          inputMode="email"
          autoComplete="email"
          value={details.email}
          onChange={(e) => set({ email: e.target.value })}
          hint={C.details.emailHint}
          error={err('email')}
          maxLength={200}
          {...req}
        />
        <SrField
          id="booking-phone"
          label={C.details.phone}
          type="tel"
          dir="ltr"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+98 912 123 4567"
          value={details.phone}
          onChange={(e) => set({ phone: e.target.value })}
          hint={C.details.phoneHint}
          error={err('phone')}
          maxLength={24}
          {...req}
        />
        <div className="flex flex-col gap-3">
          <label className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-sr-card px-1 text-[14px] font-bold text-sr-mulberry-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sr-mulberry`}>
            <input
              type="checkbox"
              checked={details.whatsappSame}
              onChange={(e) => set({ whatsappSame: e.target.checked })}
              className="size-5 shrink-0 accent-sr-mulberry"
              aria-controls="booking-whatsapp-wrap"
            />
            {C.details.whatsappSame}
          </label>
          <div id="booking-whatsapp-wrap" hidden={details.whatsappSame}>
            {!details.whatsappSame && (
              <SrField
                id="booking-whatsapp"
                label={C.details.whatsapp}
                type="tel"
                dir="ltr"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+98 912 123 4567"
                value={details.whatsapp}
                onChange={(e) => set({ whatsapp: e.target.value })}
                error={err('whatsapp')}
                maxLength={24}
                {...req}
              />
            )}
          </div>
          {details.whatsappSame && shown.whatsapp && (
            <p id="booking-whatsapp" tabIndex={-1} className="text-[13px] font-bold text-sr-danger">
              {err('whatsapp')}
            </p>
          )}
        </div>
        <SrField
          id="booking-telegram"
          label={`${C.details.telegram} (${C.intake.optional})`}
          dir="ltr"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="@username"
          value={details.telegram}
          onChange={(e) => set({ telegram: e.target.value })}
          hint={C.details.telegramHint}
          error={err('telegram')}
          maxLength={40}
        />
      </div>

      {/* Honeypot: off-screen, out of the tab order, hidden from assistive tech. */}
      <div aria-hidden="true" className="absolute -start-[9999px] top-auto size-px overflow-hidden">
        <label htmlFor="booking-website">Website</label>
        <input id="booking-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => onHoneypot(e.target.value)} />
      </div>

      <div className="flex flex-col gap-2 rounded-sr-panel bg-sr-blush-tint p-4">
        <label className="flex cursor-pointer items-start gap-3 rounded-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sr-mulberry">
          <input
            id="booking-consent"
            type="checkbox"
            checked={details.consent}
            onChange={(e) => set({ consent: e.target.checked })}
            aria-invalid={shown.consent ? true : undefined}
            aria-describedby={`booking-privacy${shown.consent ? ' booking-consent-error' : ''}`}
            className="mt-1 size-5 shrink-0 accent-sr-mulberry"
          />
          <span className="text-[14px] font-bold leading-[1.9] text-sr-mulberry-ink">{C.details.consent}</span>
        </label>
        <p id="booking-privacy" className="ps-8 text-[12.5px] leading-[1.9] text-sr-ink-muted">
          {C.details.privacy(retentionMonths)}{' '}
          <Link href={privacyHref} className={`rounded-sm font-bold text-sr-mulberry underline underline-offset-4 ${RING}`}>
            {C.details.privacyLink}
          </Link>
        </p>
        {shown.consent && (
          <p id="booking-consent-error" className="ps-8 text-[13px] font-bold text-sr-danger">
            {err('consent')}
          </p>
        )}
      </div>

      <div className="border-t border-sr-line-light pt-4">
        <button type="submit" className={PRIMARY}>
          {C.details.next}
          <span aria-hidden="true">←</span>
        </button>
      </div>
    </form>
  );
}
