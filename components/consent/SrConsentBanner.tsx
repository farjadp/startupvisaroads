'use client';
// ============================================================================
// Component: components/consent/SrConsentBanner.tsx
// The cookie choice, in the Silk Road style: a small white sheet pinned to
// the bottom of the viewport, two buttons of equal weight («اجازه می‌دهم» /
// «فقط ضروری»), a link to the privacy policy's cookie section. Not a modal:
// it traps nothing and the page stays usable behind it.
//
// Shows when there is no choice yet, or when CONSENT_OPEN_EVENT fires (the
// footer's «تنظیمات کوکی»). Withdrawing consent deletes the analytics and
// pixel cookies and reloads, so the already-loaded scripts go away too.
// ============================================================================
import { useEffect, useRef, useState } from 'react';
import { Link } from '@/navigation';
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_OPEN_EVENT,
  consentCookieString,
  consentFromCookieString,
  isNonEssentialCookie,
  type ConsentValue,
} from '@/lib/consent';
import { CONSENT_WORDS } from './consent-words';

const btn =
  'inline-flex min-h-11 flex-1 items-center justify-center rounded-full px-5 py-2 text-[13.5px] font-black transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry sm:flex-none';

function clearNonEssential() {
  const host = window.location.hostname;
  const domains = ['', host, `.${host}`, `.${host.replace(/^www\./, '')}`];
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0]?.trim();
    if (!name || !isNonEssentialCookie(name)) continue;
    for (const d of domains) document.cookie = `${name}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ''}`;
  }
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith('oaiq')) sessionStorage.removeItem(k);
  } catch {
    /* storage blocked: nothing to clear */
  }
}

export default function SrConsentBanner({ locale }: { locale: string }) {
  const w = CONSENT_WORDS[locale === 'fa' ? 'fa' : locale === 'ru' ? 'ru' : 'en'];
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<ConsentValue | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const reopened = useRef(false);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const c = consentFromCookieString(document.cookie);
    setCurrent(c);
    if (!c) setOpen(true);
    const onOpen = () => {
      reopened.current = true;
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
  }, []);

  // Opened from "cookie settings": move focus into the sheet so keyboard and screen-reader users land on it.
  useEffect(() => {
    if (open && reopened.current) title.current?.focus();
  }, [open]);

  const choose = (value: ConsentValue) => {
    const withdrawing = current === 'granted' && value === 'denied';
    document.cookie = consentCookieString(value, window.location.protocol === 'https:');
    setCurrent(value);
    setOpen(false);
    reopened.current = false;
    if (value === 'denied') clearNonEssential();
    // Reopened from "cookie settings": give focus back to that button once the sheet closes.
    opener.current?.focus();
    opener.current = null;
    window.dispatchEvent(new CustomEvent<ConsentValue>(CONSENT_CHANGE_EVENT, { detail: value }));
    if (withdrawing) window.location.reload();
  };

  if (!open) return null;

  return (
    <section
      aria-labelledby="vr-consent-title"
      dir={locale === 'fa' ? 'rtl' : 'ltr'}
      className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-[680px] rounded-sr-panel border border-sr-line-light bg-white p-4 text-sr-ink shadow-sr-popover print:hidden sm:inset-x-6 sm:bottom-6 sm:p-5"
    >
      <h2 id="vr-consent-title" ref={title} tabIndex={-1} className="text-[15.5px] font-black leading-[1.6] text-sr-mulberry focus:outline-none">
        {w.title}
      </h2>
      <p className="mt-1.5 text-[13.5px] leading-[1.85]">{w.body}</p>
      {/* DOM order = visual order at every width (buttons, then the link), so the tab order never jumps. */}
      <div className="mt-3 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          <button type="button" onClick={() => choose('denied')} className={`${btn} border-[1.5px] border-sr-mulberry bg-white text-sr-mulberry hover:bg-sr-blush-tint`}>
            {w.reject}
          </button>
          <button type="button" onClick={() => choose('granted')} className={`${btn} border-[1.5px] border-sr-mulberry bg-sr-mulberry text-white hover:bg-sr-mulberry-deep`}>
            {w.accept}
          </button>
        </div>
        <Link
          href="/privacy#cookies"
          className="inline-flex min-h-11 items-center text-[13px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry sm:ms-auto"
        >
          {w.more}
        </Link>
      </div>
    </section>
  );
}

/** «تنظیمات کوکی» / "Cookie settings": reopens the banner. */
export function ConsentSettingsButton({ locale, className = '' }: { locale: string; className?: string }) {
  const w = CONSENT_WORDS[locale === 'fa' ? 'fa' : locale === 'ru' ? 'ru' : 'en'];
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))} className={className}>
      {w.settings}
    </button>
  );
}
