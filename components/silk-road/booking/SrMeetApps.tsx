// ============================================================================
// Component: components/silk-road/booking/SrMeetApps.tsx
// After booking (15 Dec 2026, Farjad): Google Calendar and Google Meet marks,
// and where to get Meet before the session (App Store, Google Play, or the
// browser). The marks are simplified drawings in Google's colours that name
// the product; they are not the official logo files. Links only, nothing sent.
// ============================================================================
import React from 'react';
import { meetApps as FA_MEET } from '@/content/fa/booking';

export const MEET_LINKS = {
  ios: 'https://apps.apple.com/app/google-meet/id1013231476',
  android: 'https://play.google.com/store/apps/details?id=com.google.android.apps.tachyon',
  web: 'https://meet.google.com/',
} as const;

/** Google Meet: a camera in Google's four colours (simplified). */
export function MeetMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden="true">
      <path d="M0 10 10 0h18v10H10v20H0z" fill="#EA4335" />
      <path d="M0 30h10v10H3a3 3 0 0 1-3-3z" fill="#1E88E5" />
      <path d="M10 30h18v10H10z" fill="#4285F4" />
      <path d="M28 0h3a3 3 0 0 1 3 3v12l-6 5V0z" fill="#FBBC04" />
      <path d="M28 20l6-5v22a3 3 0 0 1-3 3h-3z" fill="#34A853" />
      <path d="M28 10h0v20H10V10z" fill="#fff" />
      <path d="M34 15l11-8.5c1.2-.9 3 0 3 1.5v24c0 1.5-1.8 2.4-3 1.5L34 25z" fill="#00AC47" />
    </svg>
  );
}

/** Google Calendar: a square page in Google's colours with the day (simplified). */
export function CalendarMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="0" y="0" width="40" height="40" rx="5" fill="#4285F4" />
      <rect x="5" y="5" width="30" height="30" rx="2" fill="#fff" />
      <path d="M30 35h5a5 5 0 0 0 5-5v-5H30z" fill="#EA4335" />
      <path d="M0 30v5h5" fill="#1967D2" />
      <rect x="0" y="30" width="30" height="10" rx="0" fill="#34A853" />
      <rect x="30" y="0" width="10" height="30" fill="#FBBC04" />
      <rect x="5" y="5" width="25" height="25" fill="#fff" />
      <text x="17.5" y="24.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="15" fill="#1A73E8">31</text>
    </svg>
  );
}

function AppleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true" fill="currentColor">
      <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.9-1.1-2.9-4.3zM13.9 5.4c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z" />
    </svg>
  );
}

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
      <path d="M3.6 1.8 13.4 12l-9.8 10.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1z" fill="#00D7FE" />
      <path d="M16.8 8.6 13.4 12 3.6 1.8c.2-.1.5-.1.8 0z" fill="#00F076" />
      <path d="m16.8 15.4-12.4 6.8c-.3.1-.6.1-.8 0L13.4 12z" fill="#F8364B" />
      <path d="m20.6 10.7-3.8-2.1L13.4 12l3.4 3.4 3.8-2.1c1-.6 1-2 0-2.6z" fill="#FFC600" />
    </svg>
  );
}

const pill =
  'inline-flex min-h-11 items-center gap-2 rounded-full border border-sr-line-light bg-white px-4 py-2 text-[13px] font-extrabold text-sr-mulberry transition-[transform,border-color] duration-200 hover:border-sr-mulberry motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

/** «Meet را از قبل نصب کنید» with the three links. `tone="ink"` on the white ticket, `tone="plain"` inside cards. */
export default function SrMeetApps({ newWindow, copy: M = FA_MEET }: { newWindow: string; copy?: { title: string; hint: string; ios: string; android: string; web: string } }) {
  return (
    <div className="flex flex-col gap-3 rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-4">
      <div className="flex items-center gap-3">
        <span className="flex shrink-0 items-center gap-2">
          <CalendarMark className="size-8" />
          <MeetMark className="h-8 w-9" />
        </span>
        <div>
          <p className="text-[14px] font-black text-sr-mulberry">{M.title}</p>
          <p className="text-[13px] leading-[1.8] text-sr-mulberry-ink">{M.hint}</p>
        </div>
      </div>
      <ul className="flex flex-wrap gap-2">
        <li>
          <a href={MEET_LINKS.ios} target="_blank" rel="noopener noreferrer" className={pill}>
            <AppleGlyph />
            <bdi dir="ltr">App Store</bdi>
            <span className="text-sr-ink-muted">· {M.ios}</span>
            <span className="sr-only"> {newWindow}</span>
          </a>
        </li>
        <li>
          <a href={MEET_LINKS.android} target="_blank" rel="noopener noreferrer" className={pill}>
            <PlayGlyph />
            <bdi dir="ltr">Google Play</bdi>
            <span className="text-sr-ink-muted">· {M.android}</span>
            <span className="sr-only"> {newWindow}</span>
          </a>
        </li>
        <li>
          <a href={MEET_LINKS.web} target="_blank" rel="noopener noreferrer" className={pill}>
            <MeetMark className="h-[18px] w-5" />
            {M.web}
            <span className="sr-only"> {newWindow}</span>
          </a>
        </li>
      </ul>
    </div>
  );
}
