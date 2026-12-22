'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrReviewStep.tsx
// Step 4, «بازبینی و تأیید» (spec 19-1 §5.6 row 4): the boarding pass before
// it is printed — dashed outline, «پیش‌نویس», every answer with «تغییر»
// back to its step. Confirm keeps its place while sending (aria-disabled +
// «در حال رزرو…», never unmounted, so focus stays on it).
// ============================================================================
import React, { useState } from 'react';
import { AlertCircle, Globe2 } from 'lucide-react';
import type { Answers, DetailsDraft } from '@/lib/booking/flow';
import { normalisePhone, normaliseTelegram } from '@/lib/booking/schema';
import { offsetLabel } from '@/lib/booking/time';
import { dialOptions } from '@/lib/booking/dial-codes';
import { zoneHint } from '@/lib/booking/zone-hint';
import SrPerforation from '../../SrPerforation';
import { GOLD, QUIET } from './ui';
import SrTwoClocks from './SrTwoClocks';
import { useBookingCopy } from './copy';

export default function SrReviewStep({
  answers,
  labels,
  details,
  start,
  end,
  tz,
  zoneName,
  businessZone,
  submitting,
  problem,
  onEdit,
  onConfirm,
  zoneNameOf,
  zonePicked,
  onZone,
}: {
  answers: Answers;
  labels: { route: string; stage: string; horizon: string };
  details: DetailsDraft;
  start: string;
  end: string;
  tz: string;
  zoneName: string;
  /** Any zone's display name, for the switch button of the zone hint. */
  zoneNameOf: (tz: string) => string;
  /** The reader chose the zone by hand: no phone-country hint then. */
  zonePicked: boolean;
  onZone: (tz: string) => void;
  /** Our team's zone, for the second clock. */
  businessZone: string;
  submitting: boolean;
  /** A failure message (role="alert" is on the parent's slot). */
  problem: React.ReactNode;
  onEdit: (step: 0 | 1 | 2) => void;
  onConfirm: () => void;
}) {
  const copy = useBookingCopy();
  const C = copy.flow;
  const { fmt } = copy;
  const t = Date.parse(start);
  const date2 = fmt.date2(t, tz);
  const phone = normalisePhone(details.phone);
  const wa = details.whatsappSame ? phone : normalisePhone(details.whatsapp);
  const tg = normaliseTelegram(details.telegram);
  const [hintKept, setHintKept] = useState(false);
  const hint = zonePicked || hintKept ? null : zoneHint(phone, tz, t);
  const country = hint ? (dialOptions(copy.locale).find((o) => o.iso === hint.iso)?.name ?? hint.iso) : '';
  const guests = (details.guests ?? []).map((g) => g.trim().toLowerCase()).filter(Boolean);

  const Row = ({ k, v, ltr = false }: { k: string; v: string; ltr?: boolean }) => (
    <div className="flex min-w-0 flex-col-reverse gap-0.5">
      <dt className="text-[12px] font-bold text-sr-ink-muted">{k}</dt>
      <dd className="m-0 min-w-0 break-words text-[14.5px] font-extrabold leading-[1.7] text-sr-mulberry-ink">{ltr ? <bdi dir="ltr">{v}</bdi> : v}</dd>
    </div>
  );

  const Section = ({ title, step, edit, children }: { title: string; step: 0 | 1 | 2; edit: string; children: React.ReactNode }) => (
    <section aria-label={title} className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[13px] font-black text-sr-gold-ink">{title}</h3>
        <button type="button" onClick={() => onEdit(step)} className={QUIET}>
          {edit}
        </button>
      </div>
      <dl className="m-0 grid gap-x-5 gap-y-3 sm:grid-cols-2">{children}</dl>
    </section>
  );

  return (
    <div className="flex flex-col gap-5">
      {problem}
      <div className="relative rounded-sr-ticket border-2 border-dashed border-sr-saffron/70 bg-sr-paper-warm">
        {/* «Not booked yet» until the confirm button is pressed: some readers stopped here thinking it was done. */}
        <span className="absolute -top-3.5 start-6 inline-flex items-center gap-1.5 rounded-full bg-sr-danger px-3 py-1 text-[12px] font-black text-white">
          <AlertCircle aria-hidden="true" className="size-3.5" />
          {C.review.passLabel} · {C.review.notBooked}
        </span>

        {/* Header: the time, big, in the reader's zone. */}
        <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-5 pt-7 sm:px-7">
          <div>
            <p className="text-[12.5px] font-extrabold text-sr-gold-ink">{C.review.when}</p>
            <p className="mt-1 text-[clamp(19px,2vw,23px)] font-black leading-[1.5] text-sr-mulberry">{fmt.date(t, tz)}</p>
            {date2 !== null && <p className="text-[13px] font-bold text-sr-ink-muted">{date2}</p>}
          </div>
          <div className="text-end">
            <p className="text-[clamp(24px,2.6vw,30px)] font-black leading-none tabular-nums text-sr-mulberry">
              {fmt.time(t, tz)}
              <span className="mx-1.5 text-[16px] text-sr-ink-muted">–</span>
              {fmt.time(Date.parse(end), tz)}
            </p>
            <p className="mt-2 text-[12.5px] font-bold text-sr-ink-muted">
              {zoneName} <span dir="ltr">({offsetLabel(t, tz)})</span>
            </p>
          </div>
        </div>
        <div className="px-5 pb-4 sm:px-7">
          <SrTwoClocks t={t} tz={tz} businessZone={businessZone} />
          {/* The phone says another country than the zone on screen: ask once, with a way to switch. */}
          {hint && (
            <div role="status" className="mt-4 flex flex-col gap-3 rounded-sr-card border-s-4 border-sr-saffron bg-sr-blush-tint px-4 py-3">
              <p className="flex gap-2 text-[13.5px] font-bold leading-[1.8] text-sr-mulberry-ink">
                <Globe2 aria-hidden="true" className="mt-1 size-4 shrink-0 text-sr-gold-ink" />
                {C.review.zoneMismatch(country, zoneName)}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => (hint.suggest ? onZone(hint.suggest) : onEdit(1))}
                  className="inline-flex min-h-11 items-center rounded-full bg-sr-mulberry px-4 text-[13.5px] font-black text-white transition-colors hover:bg-sr-mulberry-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
                >
                  {hint.suggest ? C.review.zoneSwitch(zoneNameOf(hint.suggest)) : C.review.zonePick}
                </button>
                <button type="button" onClick={() => setHintKept(true)} className={QUIET}>
                  {C.review.zoneKeep}
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-end px-5 pb-4 sm:px-7">
          <button type="button" onClick={() => onEdit(1)} className={QUIET}>
            {C.review.changeTime}
          </button>
        </div>

        <SrPerforation notch="bg-white" />

        <div className="flex flex-col gap-6 px-5 py-6 sm:px-7">
          <Section title={C.details.title} step={2} edit={C.review.changeDetails}>
            <Row k={C.review.who} v={details.name.trim()} />
            <Row k={C.review.email} v={details.email.trim().toLowerCase()} ltr />
            <Row k={C.review.phone} v={phone} ltr />
            <Row k={C.review.whatsapp} v={wa} ltr />
            <Row k={C.review.telegram} v={tg ? `@${tg}` : C.review.none} ltr={Boolean(tg)} />
            <Row k={C.review.guests} v={guests.length ? guests.join(copy.sep) : C.review.none} ltr={guests.length > 0} />
          </Section>
          <div aria-hidden="true" className="border-t border-sr-line-light" />
          <Section title={C.steps[0]} step={0} edit={C.review.changeAnswers}>
            <Row k={C.review.route} v={labels.route} />
            <Row k={answers.audience === 'business' ? C.review.b2bKind : C.review.stage} v={labels.stage} />
            <Row k={answers.audience === 'business' ? C.review.b2bTopic : C.review.horizon} v={labels.horizon} />
            <Row k={C.review.note} v={answers.note.trim() ? answers.note.trim() : C.review.none} />
          </Section>
        </div>
      </div>

      {/* The confirm bar stays on screen while the ticket scrolls, so the last step cannot be missed. */}
      <div className="sticky bottom-0 z-10 -mx-[18px] flex flex-col gap-3 border-t-2 border-sr-saffron bg-white/95 px-[18px] py-3 shadow-[0_-10px_24px_-14px_rgba(40,20,40,0.35)] backdrop-blur sm:-mx-7 sm:flex-row sm:items-center sm:px-7 lg:-mx-9 lg:px-9">
        <p className="flex items-center sm:order-2 gap-2 text-[13.5px] font-black text-sr-danger">
          <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
          {C.review.barHint}
        </p>
        <button
          type="button"
          onClick={() => {
            if (!submitting) onConfirm();
          }}
          aria-disabled={submitting || undefined}
          aria-describedby="booking-confirm-note"
          className={`${GOLD} min-w-[13rem]`}
        >
          {submitting && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-sr-mulberry-deep/30 border-t-sr-mulberry-deep motion-reduce:animate-none" />}
          {submitting ? C.review.submitting : C.review.confirm}
        </button>
      </div>
      <p id="booking-confirm-note" className="text-[12.5px] leading-[1.8] text-sr-ink-muted">
        {C.review.lead}
      </p>
      <p role="status" className="sr-only">
        {submitting ? C.review.submitting : ''}
      </p>
    </div>
  );
}
