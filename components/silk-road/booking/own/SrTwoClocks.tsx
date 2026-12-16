'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrTwoClocks.tsx
// The chosen time on two clock faces: the reader's zone and our team's
// (Toronto), each with the city, the time and a day/night mark. Some readers
// miss the zone line above the slots; two clocks side by side make it plain
// which wall clock the meeting is on. One clock when both zones agree.
// ============================================================================
import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useBookingCopy } from './copy';

/** Hour (0–23) and minute of an instant on a zone's wall clock. */
export function wallClock(t: number, tz: string): { h: number; m: number } {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(t);
  const n = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { h: n('hour') % 24, m: n('minute') };
}

function Face({ h, m, dark }: { h: number; m: number; dark: boolean }) {
  const hourAngle = ((h % 12) + m / 60) * 30;
  const minAngle = m * 6;
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-14 shrink-0">
      <circle cx="24" cy="24" r="22" className={dark ? 'fill-sr-mulberry-deep stroke-sr-saffron' : 'fill-white stroke-sr-mulberry'} strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="24" y1="5" x2="24" y2={i % 3 === 0 ? 9 : 7} transform={`rotate(${i * 30} 24 24)`} className={dark ? 'stroke-sr-saffron' : 'stroke-sr-mulberry'} strokeWidth={i % 3 === 0 ? 2 : 1} strokeLinecap="round" />
      ))}
      <line x1="24" y1="24" x2="24" y2="13" transform={`rotate(${hourAngle} 24 24)`} className={dark ? 'stroke-white' : 'stroke-sr-mulberry-ink'} strokeWidth="3" strokeLinecap="round" />
      <line x1="24" y1="24" x2="24" y2="8.5" transform={`rotate(${minAngle} 24 24)`} className="stroke-sr-saffron" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="24" r="2" className="fill-sr-saffron" />
    </svg>
  );
}

function Clock({ t, tz, title, place }: { t: number; tz: string; title: string; place: string }) {
  const copy = useBookingCopy();
  const { h, m } = wallClock(t, tz);
  const night = h < 6 || h >= 19;
  const Mark = night ? Moon : Sun;
  return (
    <div className={`flex min-w-0 items-center gap-3 rounded-sr-card border-[1.5px] px-3 py-3 ${night ? 'border-sr-mulberry bg-sr-mulberry text-white' : 'border-sr-saffron/70 bg-sr-paper-warm text-sr-mulberry-ink'}`}>
      <Face h={h} m={m} dark={night} />
      <div className="flex min-w-0 flex-col">
        <span className={`text-[12px] font-extrabold ${night ? 'text-sr-saffron' : 'text-sr-gold-ink'}`}>{title}</span>
        <span className="text-[22px] font-black leading-[1.3] tabular-nums">{copy.fmt.time(t, tz)}</span>
        <span className={`flex min-w-0 items-center gap-1.5 text-[12.5px] font-bold ${night ? 'text-white/80' : 'text-sr-ink-muted'}`}>
          <Mark aria-hidden="true" className="size-3.5 shrink-0" />
          <bdi className="truncate">{place}</bdi>
          <span className="sr-only">({night ? copy.flow.time.night : copy.flow.time.day})</span>
        </span>
      </div>
    </div>
  );
}

export default function SrTwoClocks({ t, tz, businessZone }: { t: number; tz: string; businessZone: string }) {
  const copy = useBookingCopy();
  const C = copy.flow.time;
  const name = (z: string) => copy.zoneNames[z] ?? z.split('/').pop()?.replace(/_/g, ' ') ?? z;
  const a = wallClock(t, tz);
  const b = wallClock(t, businessZone);
  const same = a.h === b.h && a.m === b.m;
  return (
    <figure aria-label={C.clocksLabel} className="m-0 grid gap-2.5 motion-safe:animate-sr-fade sm:grid-cols-2">
      <Clock t={t} tz={tz} title={C.yourTime} place={name(tz)} />
      {same ? <p className="self-center text-[13px] font-bold text-sr-ink-muted">{C.sameZone}</p> : <Clock t={t} tz={businessZone} title={C.teamTime} place={name(businessZone)} />}
    </figure>
  );
}
