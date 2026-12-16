'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrDetailsStep.tsx
// Step 3, «اطلاعات شما» (spec 19-1 §5.6 row 3): name, email, phone, WhatsApp
// (with «همان شماره‌ی تلفن», checked by default so the form stays short),
// optional Telegram id, consent + a short privacy note. Checked with the same
// zod schema the server uses; on submit the error summary (role="alert")
// takes focus and links to each field. Two columns from md, one on phones.
// A honeypot field sits off-screen (people never reach it, not even by Tab).
// 15 Dec 2026 (Farjad): the phone has a country picker (Iran first), the
// Telegram id a fixed «@», throwaway emails are refused (and the server asks
// DNS whether the domain takes mail), a typo hint offers «gmail.com» for
// «gmial.com», up to five companions can be invited, and a notice says the
// meeting is recorded and never shared without everyone's permission.
// ============================================================================
import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Video } from 'lucide-react';
import { NAME_MAX, detailsErrors, type ErrorCode } from '@/lib/booking/schema';
import type { DetailsDraft } from '@/lib/booking/flow';
import { emailTypoSuggestion } from '@/lib/booking/email-check';
import SrField from '../../SrField';
import SrPhoneField from './SrPhoneField';
import SrTelegramField from './SrTelegramField';
import SrGuestsField from './SrGuestsField';
import { PRIMARY, RING } from './ui';
import { useBookingCopy } from './copy';

const FIELD_ORDER = ['name', 'email', 'phone', 'whatsapp', 'telegram', 'guests', 'consent'] as const;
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
  const copy = useBookingCopy();
  const C = copy.flow;
  const [errors, setErrors] = useState<Partial<Record<FieldKey, ErrorCode>>>({});
  const [submitted, setSubmitted] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const shown: Partial<Record<FieldKey, ErrorCode>> = { ...(serverErrors as Partial<Record<FieldKey, ErrorCode>> | null), ...errors };
  const list = FIELD_ORDER.filter((k) => shown[k]);

  const validate = (d: DetailsDraft) => {
    return detailsErrors(d) as Partial<Record<FieldKey, ErrorCode>>;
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
  const typo = emailTypoSuggestion(details.email);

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
        {typo && (
          <p className="-mt-2 flex flex-wrap items-center gap-2 text-[13px] font-bold text-sr-gold-ink md:col-span-2" aria-live="polite">
            {C.details.emailTypo(typo)}
            <button type="button" onClick={() => set({ email: typo })} className={`rounded-full border border-sr-mulberry/40 px-3 py-1 text-[12.5px] text-sr-mulberry hover:bg-sr-blush-tint ${RING}`}>
              {C.details.emailTypoUse}
            </button>
          </p>
        )}
        <SrPhoneField id="booking-phone" label={C.details.phone} value={details.phone} onChange={(v) => set({ phone: v })} hint={C.details.phoneHint} error={err('phone')} requiredLabel={C.details.required} />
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
              <SrPhoneField id="booking-whatsapp" label={C.details.whatsapp} value={details.whatsapp} onChange={(v) => set({ whatsapp: v })} error={err('whatsapp')} requiredLabel={C.details.required} />
            )}
          </div>
          {details.whatsappSame && shown.whatsapp && (
            <p id="booking-whatsapp" tabIndex={-1} className="text-[13px] font-bold text-sr-danger">
              {err('whatsapp')}
            </p>
          )}
        </div>
        <SrTelegramField
          id="booking-telegram"
          label={`${C.details.telegram} (${C.intake.optional})`}
          value={details.telegram}
          onChange={(v) => set({ telegram: v })}
          hint={C.details.telegramHint}
          error={err('telegram')}
        />
      </div>

      <SrGuestsField value={details.guests ?? []} onChange={(v) => set({ guests: v })} error={err('guests')} />

      <div className="flex items-start gap-3 rounded-sr-panel border border-sr-saffron/50 bg-sr-saffron/[0.08] p-4">
        <Video aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sr-gold-ink" />
        <div>
          <p className="text-[14px] font-black text-sr-mulberry">{C.details.recordingTitle}</p>
          <p className="mt-1 text-[13px] leading-[1.9] text-sr-mulberry-ink">{C.details.recording}</p>
        </div>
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
          <span aria-hidden="true">{copy.arrowNext}</span>
        </button>
      </div>
    </form>
  );
}
