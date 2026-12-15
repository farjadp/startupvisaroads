// ============================================================================
// Component: components/silk-road/SrMobileDrawer.tsx
// The Silk Road (website v2) phone and tablet menu for the Persian site. Same
// behaviour as components/nav/MobileDrawer.tsx — modal dialog, focus trap,
// Escape, page behind made inert, CTA pinned at the bottom, Destinations and
// About as accordions, status tags, trackNav — in navy and gold. A copy rather
// than a prop on the old drawer, so the live site cannot change while v2 is off.
// ============================================================================
'use client';

import { shellCopy, type ShellLocale } from '@/content/silk-road/shell';
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { Link } from '@/navigation';
import Flag from '@/components/fa/Flag';
import { flagForLocale, sharedFlagForLocale } from '@/lib/fa/flags';
import { trackNav } from '@/lib/analytics';
import type { NavCopy } from '@/lib/nav';
import { SrStatusTag } from './SrDestinationsPanel';

type Props = {
  id: string;
  open: boolean;
  onClose: () => void;
  nav: NavCopy;
  pathname: string;
  langHref: string;
  locale?: ShellLocale;
};

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function SrMobileDrawer({ id, open, onClose, nav, pathname, langHref, locale = 'fa' }: Props) {
  const otherLocale: ShellLocale = locale === 'fa' ? 'en' : 'fa';
  const copy = shellCopy(locale);
  const all = copy.allDestinations;
  // Flag names are Persian («پرچم کانادا»); beside an English label the flag is decoration only.
  const flagWrap = (el: React.ReactNode) => (copy.dir === 'rtl' ? el : <span aria-hidden="true" className="flex shrink-0">{el}</span>);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [section, setSection] = useState<string | null>(null);
  const [region, setRegion] = useState<string | null>(null);

  const display = 'font-sr font-bold text-2xl';
  const subLink = 'font-sr text-base';
  const action = 'font-sr text-sm font-bold';

  // Reset the accordions each time the drawer opens.
  useEffect(() => {
    if (open) {
      setSection(null);
      setRegion(null);
    }
  }, [open]);

  // Modal behaviour: focus in, trap Tab, Escape out, page behind inert,
  // no background scroll. Focus goes back to the menu button via onClose.
  // The inert set is taken when the drawer opens; a portal mounted while it
  // is open stays live, but the focus trap still keeps Tab inside.
  useEffect(() => {
    if (!open) return;
    const behind = Array.from(document.querySelectorAll<HTMLElement>('body > *:not(script)')).filter(
      (el) => !el.contains(panelRef.current),
    );
    const main = document.querySelector('main');
    const footer = document.querySelector('footer');
    const targets = [...behind, main, footer].filter((el): el is HTMLElement => !!el && !el.contains(panelRef.current));
    targets.forEach((el) => el.setAttribute('inert', ''));
    document.body.classList.add('overflow-hidden');
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    // The drawer is lg:hidden: widening the window past the breakpoint must
    // close it, or the page stays inert behind an invisible dialog.
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = (e: MediaQueryListEvent) => {
      if (e.matches) onClose();
    };
    wide.addEventListener('change', onWide);
    return () => {
      wide.removeEventListener('change', onWide);
      document.removeEventListener('keydown', onKey);
      targets.forEach((el) => el.removeAttribute('inert'));
      document.body.classList.remove('overflow-hidden');
    };
  }, [open, onClose]);

  const go = (label: string, href: string, area: 'drawer' | 'cta' = 'drawer') => {
    trackNav({ locale, area, label, href });
    onClose();
  };

  const toggle = (key: string) => setSection((s) => (s === key ? null : key));

  return (
    <div
      id={id}
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={nav.ui.primaryNav}
      hidden={!open}
      // `hidden` alone loses to Tailwind's display utilities, so the class
      // carries the state too.
      className={`fixed inset-0 z-[60] flex-col bg-sr-navy text-white lg:hidden ${open ? 'flex' : 'hidden'}`}
    >
      <div className="flex items-center justify-between px-6 py-5">
        <Link href="/" onClick={() => go('VisaRoads', '/')} aria-label="VisaRoads" className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold">
          {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG, fixed size */}
          <img src="/brand/visaroads-horizontal-reverse.svg" alt="VisaRoads" width={236} height={50} className="h-9 w-auto" />
        </Link>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={nav.ui.close}
          className="flex h-11 w-11 items-center justify-center text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-gold"
        >
          <X className="h-7 w-7" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label={nav.ui.primaryNav} className="flex-1 overflow-y-auto px-6 pb-6">
        <ul className="flex flex-col">
          {nav.top.map((item) => {
            if (item.kind === 'link') {
              return (
                <li key={item.href} className="border-b border-white/10">
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    onClick={() => go(item.label, item.href)}
                    className={`${display} block py-3.5 transition-colors hover:text-sr-gold focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold ${
                      pathname === item.href ? 'text-sr-gold' : ''
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            }
            const key = item.kind === 'destinations' ? 'destinations' : item.key;
            const expanded = section === key;
            const subId = `${id}-${key}`;
            return (
              <li key={key} className="border-b border-white/10">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={subId}
                  onClick={() => toggle(key)}
                  className={`${display} flex w-full items-center justify-between py-3.5 text-start transition-colors focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold ${
                    expanded ? 'text-sr-gold' : ''
                  }`}
                >
                  {item.label}
                  <ChevronDown className={`h-6 w-6 shrink-0 transition-transform motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                <div id={subId} hidden={!expanded} className="pb-4">
                  {item.kind === 'destinations' ? (
                    <ul className="flex flex-col">
                      {nav.regions.map((r) => {
                        const rOpen = region === r.key;
                        const rId = `${subId}-${r.key}`;
                        const flag = sharedFlagForLocale(r.links, locale);
                        return (
                          <li key={r.key}>
                            <button
                              type="button"
                              aria-expanded={rOpen}
                              aria-controls={rId}
                              onClick={() => setRegion((x) => (x === r.key ? null : r.key))}
                              className={`${subLink} flex min-h-[44px] w-full items-center justify-between ps-3 text-start focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold ${rOpen ? 'text-sr-gold' : 'text-white/90'}`}
                            >
                              <span className="flex items-center gap-2">
                                {flag && flagWrap(<Flag code={flag} className="h-3 w-auto shrink-0 text-white" />)}
                                {r.title}
                              </span>
                              <span className="flex items-center gap-2 text-white/60">
                                <span aria-hidden="true">{r.links.length.toLocaleString(copy.numberLocale)}</span>
                                <ChevronDown className={`h-4 w-4 transition-transform motion-reduce:transition-none ${rOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                              </span>
                            </button>
                            <ul id={rId} hidden={!rOpen} className={`mb-2 ms-3 flex-col border-s border-white/15 ps-4 ${rOpen ? 'flex' : 'hidden'}`}>
                              {r.links.map((l) => {
                                const own = !flag ? flagForLocale(l.href, locale) : null;
                                return (
                                  <li key={l.href}>
                                    <Link
                                      href={l.href}
                                      aria-current={pathname === l.href ? 'page' : undefined}
                                      onClick={() => go(l.label, l.href)}
                                      className={`${subLink} flex min-h-[44px] items-center gap-2 transition-colors hover:text-sr-gold focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold ${
                                        l.isNew || pathname === l.href ? 'text-sr-gold' : 'text-white/85'
                                      }`}
                                    >
                                      {own && flagWrap(<Flag code={own} className="h-4 w-auto shrink-0 text-white" />)}
                                      <span>
                                        {l.label}
                                        {l.status && <SrStatusTag status={l.status} />}
                                      </span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </li>
                        );
                      })}
                      {all && (
                        <li>
                          <Link
                            href={all.href}
                            onClick={() => go(all.menuLabel, all.href)}
                            className={`${subLink} flex min-h-[44px] items-center ps-3 font-bold text-white transition-colors hover:text-sr-gold focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold`}
                          >
                            {all.menuLabel}
                          </Link>
                        </li>
                      )}
                      {nav.start.links.map((l) => (
                        <li key={l.href}>
                          <Link
                            href={l.href}
                            onClick={() => go(l.label, l.href)}
                            className={`${subLink} flex min-h-[44px] items-center ps-3 text-white/90 transition-colors hover:text-sr-gold focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold`}
                          >
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className="flex flex-col">
                      {item.links.map((l) => (
                        <li key={l.href}>
                          <Link
                            href={l.href}
                            aria-current={pathname === l.href ? 'page' : undefined}
                            onClick={() => go(l.label, l.href)}
                            className={`${subLink} flex min-h-[44px] items-center ps-3 text-white/90 transition-colors hover:text-sr-gold focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold`}
                          >
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex flex-col gap-3 border-t border-white/10 px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
        <Link
          href={nav.cta.href}
          onClick={() => go(nav.cta.label, nav.cta.href, 'cta')}
          className={`${action} rounded-full bg-sr-gold px-6 py-4 text-center text-sr-navy transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold`}
        >
          {nav.cta.label}
        </Link>
        <div className="flex items-center justify-between gap-4 font-sr text-sm">
          {nav.secondary && (
            <Link
              href={nav.secondary.href}
              onClick={() => go(nav.secondary!.label, nav.secondary!.href)}
              className="py-2 text-white underline decoration-sr-gold underline-offset-4 hover:text-sr-gold focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold"
            >
              {nav.secondary.label}
            </Link>
          )}
          <span className="flex items-center gap-4">
            <Link
              href={langHref}
              locale={otherLocale}
              hrefLang={otherLocale}
              lang={otherLocale}
              onClick={() => go(nav.ui.otherLanguage, langHref)}
              className={`py-2 ${otherLocale === 'en' ? 'font-sans' : 'font-sr'} text-white/80 hover:text-sr-gold focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold`}
            >
              {nav.ui.otherLanguage}
            </Link>
            {nav.login && (
              <Link
                href={nav.login.href}
                onClick={() => go(nav.login!.label, nav.login!.href)}
                className="py-2 text-white/80 hover:text-sr-gold focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold"
              >
                {nav.login.label}
              </Link>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
