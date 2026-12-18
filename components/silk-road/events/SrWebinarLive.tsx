'use client';

// ============================================================================
// Component: components/silk-road/events/SrWebinarLive.tsx
// Template 20, the two client parts of /fa/webinar (spec 15-20 §20):
//   · SrMeetupTicket — date, countdown / live / over / none, city clocks;
//     the same phase logic as FaWebinar, the clock starts after mount so the
//     server and the first client render agree.
//   · SrWebinarForm — the registration form. The submit logic is FaWebinar's,
//     unchanged: registerWebinar with the same field names, trackLead on
//     success, the server's message on failure. Only the look is Silk Road.
// ============================================================================
import React, { useEffect, useState, useTransition } from 'react';
import { registerWebinar } from '@/app/[locale]/(public)/webinar/actions';
import { webinar, WEBINAR_DATE, WEBINAR_MINUTES, MEETUP_ZONES } from '@/content/fa/webinar';
import { toPersianDigits } from '@/lib/fa/format';
import { trackLead } from '@/lib/analytics';
import SrField from '../SrField';
import { goldPill, textLink } from '../buttons';

const START = WEBINAR_DATE ? new Date(WEBINAR_DATE) : null;
const END = START ? new Date(START.getTime() + WEBINAR_MINUTES * 60_000) : null;

const hm = (d: Date, timeZone?: string) =>
  new Intl.DateTimeFormat('fa-IR', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);

/** «چهارشنبه ۲۰ آبان» or with the year; from parts (ICU's fa-IR pattern puts the year first). */
function jalali(d: Date, timeZone: string | undefined, withYear: boolean) {
  const parts = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d);
  const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? '';
  return [get('weekday'), get('day'), get('month'), withYear ? get('year') : ''].filter(Boolean).join(' ');
}

type Phase = 'none' | 'upcoming' | 'live' | 'over';

function phaseAt(now: number | null): Phase {
  if (!START || !END) return 'none';
  if (now === null) return 'upcoming';
  if (now < START.getTime()) return 'upcoming';
  if (now < END.getTime()) return 'live';
  return 'over';
}

function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function Countdown({ now }: { now: number }) {
  if (!START) return null;
  const diff = Math.max(0, START.getTime() - now);
  const c = webinar.when.countdown;
  const parts = [
    [Math.floor(diff / 864e5), c.days],
    [Math.floor((diff % 864e5) / 36e5), c.hours],
    [Math.floor((diff % 36e5) / 6e4), c.minutes],
    [Math.floor((diff % 6e4) / 1e3), c.seconds],
  ] as const;
  return (
    <div className="flex gap-2.5" role="timer" aria-label="شمارش معکوس تا شروع دورهمی">
      {parts.map(([n, l]) => (
        <div key={l} className="flex min-w-[58px] flex-col items-center rounded-sr-card border border-sr-line-light bg-white px-2 py-2">
          <span className="font-sr-num text-[26px] font-bold leading-none tabular-nums text-sr-mulberry">{toPersianDigits(String(n).padStart(2, '0'))}</span>
          <span className="mt-1 text-[11.5px] font-bold text-sr-ink-muted">{l}</span>
        </div>
      ))}
    </div>
  );
}

export function SrMeetupTicket() {
  const w = webinar;
  const now = useNow();
  const mounted = now !== null;
  const phase = phaseAt(now);
  const [localZone, setLocalZone] = useState<string | null>(null);
  useEffect(() => setLocalZone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);

  return (
    <div className="rounded-sr-ticket border border-sr-line-light bg-white shadow-sr-card">
      <div className="flex flex-col gap-6 border-b border-dashed border-sr-line-light p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div>
          <p className="text-[12.5px] font-extrabold text-sr-gold-ink">{w.when.label}</p>
          {START ? (
            <p className="mt-1 min-h-[2.4rem] text-[22px] font-black leading-[1.5] text-sr-mulberry md:text-[26px]">
              {mounted && (
                <>
                  {jalali(START, 'Asia/Tehran', true)}
                  <span className="text-sr-gold-ink"> · ساعت {hm(START, 'Asia/Tehran')} به وقت تهران</span>
                </>
              )}
            </p>
          ) : (
            <p className="mt-1 text-[20px] font-black leading-[1.6] text-sr-mulberry">{w.when.none}</p>
          )}
          {START && <p className="mt-1 text-[13.5px] text-sr-ink-muted">{w.when.duration} · Google Meet</p>}
        </div>
        <div aria-live="polite">
          {phase === 'upcoming' && now !== null && <Countdown now={now} />}
          {phase === 'live' && (
            <p className="flex max-w-md items-center gap-3 font-bold text-sr-mulberry">
              <span className="relative flex h-3 w-3 shrink-0">
                <span className="absolute inline-flex h-full w-full rounded-full bg-sr-danger opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-sr-danger" />
              </span>
              {w.when.live}
            </p>
          )}
          {phase === 'over' && <p className="max-w-md rounded-sr-card bg-sr-blush px-4 py-3 text-[14.5px] font-bold leading-[1.8] text-sr-mulberry">{w.when.expired}</p>}
        </div>
      </div>

      {START && END && (
        <div className="p-6 md:p-8">
          <h2 className="text-[18px] font-black text-sr-mulberry">{w.when.zonesHeading}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-6">
            {MEETUP_ZONES.map((z) => (
              <li key={z.tz} className="rounded-sr-card border border-sr-line-light bg-sr-blush-tint p-4">
                <span className="block text-[11.5px] font-bold text-sr-ink-muted">{z.region}</span>
                <span className="block text-[13.5px] font-extrabold text-sr-mulberry">{z.city}</span>
                <span className="mt-2 block min-h-[2rem] font-sr-num text-[24px] font-bold tabular-nums text-sr-mulberry">{mounted ? hm(START, z.tz) : ''}</span>
                <span className="block min-h-[1.25rem] text-[12.5px] text-sr-ink-muted">{mounted ? `تا ${hm(END, z.tz)} · ${jalali(START, z.tz, false)}` : ''}</span>
              </li>
            ))}
            <li className="rounded-sr-card bg-sr-mulberry p-4 text-white">
              <span className="block text-[11.5px] font-bold text-sr-saffron-soft">{w.when.yours}</span>
              <span className="block truncate text-[13.5px] font-extrabold" dir="ltr">
                {localZone ?? ''}
              </span>
              <span className="mt-2 block min-h-[2rem] font-sr-num text-[24px] font-bold tabular-nums text-sr-saffron">{mounted ? hm(START) : ''}</span>
              <span className="block min-h-[1.25rem] text-[12.5px] text-white/75">{mounted ? `تا ${hm(END)} · ${jalali(START, undefined, false)}` : ''}</span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

export function SrWebinarForm() {
  const w = webinar;
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [onCalendar, setOnCalendar] = useState(false);
  const [pending, start] = useTransition();

  // FaWebinar's submit, word for word (spec 15-20: the sign-up logic is not touched).
  const submit = (data: FormData) =>
    start(async () => {
      const r = await registerWebinar(data);
      if (r.success) {
        trackLead('webinar', 'fa', r.eventId);
        setOnCalendar(r.calendar === 'added' || r.calendar === 'exists');
        setState('done');
      } else {
        setMessage(r.message);
        setState('error');
      }
    });

  if (state === 'done')
    return (
      <div aria-live="polite" className="py-2">
        <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-sr-saffron text-xl font-black text-sr-mulberry-deep">
          ✓
        </span>
        <h2 className="mt-5 text-[22px] font-black text-sr-mulberry">{w.form.doneTitle}</h2>
        <p className="mt-2 leading-[1.9] text-sr-ink">{onCalendar ? w.form.done : w.form.donePending}</p>
        <a href={w.telegram.channel.href} target="_blank" rel="noopener noreferrer" className={`mt-4 ${textLink}`}>
          {w.telegram.channel.label}
        </a>
      </div>
    );

  return (
    <>
      <h2 className="text-[24px] font-black text-sr-mulberry">{w.form.heading}</h2>
      <p className="mt-1 text-[14px] leading-[1.8] text-sr-ink-muted">{w.form.body}</p>
      <form action={submit} className="mt-6 grid gap-4 [&_input]:scroll-mt-28">
        <input type="hidden" name="event" value={w.eventLabel} />
        <div className="hidden" aria-hidden>
          <label>
            وب‌سایت
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <SrField id="mt-name" name="name" label={w.form.name} required requiredLabel={w.form.required} autoComplete="name" />
        <SrField id="mt-email" name="email" type="email" label={w.form.email} required requiredLabel={w.form.required} autoComplete="email" dir="ltr" className="text-left" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SrField id="mt-phone" name="phone" label={`${w.form.phone} (${w.form.optional})`} autoComplete="tel" dir="ltr" />
          <SrField id="mt-residence" name="residence" label={`${w.form.residence} (${w.form.optional})`} autoComplete="country-name" />
        </div>
        <fieldset>
          <legend className="mb-1.5 text-[13.5px] font-extrabold text-sr-mulberry">
            {w.form.interest.label} <span className="text-[12px] font-bold text-sr-ink-muted">({w.form.optional})</span>
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {w.form.interest.options.map((o) => (
              <label key={o} className="cursor-pointer">
                <input type="radio" name="interest" value={o} className="peer sr-only" />
                <span className="flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-sr-ink-muted/70 px-3 text-center text-[13.5px] font-bold text-sr-mulberry transition-colors hover:border-sr-mulberry peer-checked:border-sr-mulberry peer-checked:bg-sr-mulberry peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sr-mulberry">
                  {o}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <SrField id="mt-idea" name="startupIdea" label={`${w.form.idea} (${w.form.optional})`} />
        <button type="submit" disabled={pending} className={`${goldPill} mt-1 disabled:opacity-60`}>
          {pending ? w.form.sending : w.form.submit}
        </button>
        {state === 'error' && (
          <p className="text-[13.5px] font-bold text-sr-danger" role="alert">
            {message ?? w.form.error}
          </p>
        )}
        <p className="text-[12.5px] leading-[1.7] text-sr-ink-muted">{w.form.privacy}</p>
      </form>
    </>
  );
}
