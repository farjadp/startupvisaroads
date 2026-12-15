// ============================================================================
// Component: components/silk-road/SrHeader.tsx
// Website v2 (C04 Silk Road) header, Persian (RTL) and English (LTR). Same data and
// behaviour as components/Header.tsx — lib/nav.ts links, the Destinations
// panel with status tags, the About menu, the language switch through
// localeSwitchTarget, trackNav on every click, the mobile drawer — drawn in
// navy and gold. Rendered only when the v2 switch is on (lib/silk-road/site-v2).
//
// Menus follow the disclosure pattern: a real button with aria-expanded,
// Escape closes and returns focus, focus or a click leaving closes.
// Motion: the bar turns translucent with a shadow once scrolled; the gold
// underline of the current link slides between pages (shared layoutId).
// ============================================================================
'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Menu } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Link, usePathname } from '@/navigation';
import { localeSwitchTarget } from '@/lib/fa/paths';
import { NAV } from '@/lib/nav';
import { trackNav } from '@/lib/analytics';
import { shellCopy, type ShellLocale } from '@/content/silk-road/shell';
import SrDestinationsPanel from './SrDestinationsPanel';
import SrMobileDrawer from './SrMobileDrawer';
import { v2Nav } from '@/lib/silk-road/nav';

const HOVER_CLOSE_MS = 160;
const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold';

export default function SrHeader({
  locale = 'fa',
  enHomeHero = false,
}: {
  locale?: ShellLocale;
  /** The English home renders the v2 hero (siteV2TemplateFor('en', 'home'), decided by the layout on the server). */
  enHomeHero?: boolean;
}) {
  // Persian: v2 adds /services and «ابزارها» (lib/silk-road/nav.ts); NAV.fa stays as the old header reads it.
  // English: NAV.en exactly as the live English header has it, so no link is lost or added.
  const nav = useMemo(() => (locale === 'fa' ? v2Nav(NAV.fa) : NAV.en), [locale]);
  const copy = shellCopy(locale);
  const otherLocale: ShellLocale = locale === 'fa' ? 'en' : 'fa';
  const rtl = copy.dir === 'rtl';
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const nudge = rtl ? 'motion-safe:group-hover:-translate-x-0.5' : 'motion-safe:group-hover:translate-x-0.5';
  const pathname = usePathname();
  const reduced = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHover = useRef<string | null>(null);
  const barRef = useRef<HTMLElement>(null);

  // /fa and /en are different sites: the paired page, or the other home.
  const langHref = localeSwitchTarget(pathname, otherLocale) || '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setDrawerOpen(false);
  }, [pathname]);

  // Inner pages whose v2 hero sits under the bar (the programme page, spec 03
  // open question 2) mark it with data-sr-overhero; the bar is transparent
  // over it, like on the home page, until the reader scrolls.
  const [heroPage, setHeroPage] = useState(false);
  useEffect(() => {
    setHeroPage(!!document.querySelector('[data-sr-overhero]'));
  }, [pathname]);

  useEffect(() => {
    if (!openMenu) {
      openedByHover.current = null;
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const key = openMenu;
      setOpenMenu(null);
      triggers.current[key]?.focus();
    };
    const onDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [openMenu]);

  const cancelHoverClose = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  };
  const hoverOpen = (key: string) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    cancelHoverClose();
    setOpenMenu((m) => {
      if (m !== key) openedByHover.current = key;
      return key;
    });
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    cancelHoverClose();
    hoverTimer.current = setTimeout(() => setOpenMenu(null), HOVER_CLOSE_MS);
  };
  const blurClose = (key: string) => (e: React.FocusEvent<HTMLElement>) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) {
      setOpenMenu((m) => (m === key ? null : m));
    }
  };

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    setTimeout(() => menuButtonRef.current?.focus(), 0);
  }, []);

  const click = (label: string, href: string, area: 'header' | 'cta' = 'header') => trackNav({ locale, area, label, href });

  // Stitch .sr-nav-links: 13px / 700, colour to saffron on hover (200 ms).
  const navText = 'text-[13px] font-bold text-white transition-colors duration-200 hover:text-sr-saffron';
  // On the home page (and programme pages) the bar sits on the hero photograph,
  // transparent with a hairline (Stitch .sr-nav), until the reader scrolls or opens a menu.
  // Only a home with the v2 hero has that photograph: Persian, and English once its
  // v2 home is on; otherwise the home is its light v1 page, where a transparent
  // bar would leave white links on parchment.
  const homeHero = pathname === '/' && (locale === 'fa' || (locale === 'en' && enHomeHero));
  const overHero = (homeHero || heroPage) && !scrolled && !drawerOpen && openMenu === null;

  return (
    <>
      {/* First focusable element of the v2 shell: jumps to <main id="main-content"> (layout). */}
      <a
        href="#main-content"
        className="fixed start-4 top-3 z-[60] -translate-y-[200%] rounded-full bg-sr-gold px-5 py-3 font-sr text-sm font-bold text-sr-navy shadow-lg transition-transform duration-150 focus:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
      >
        {copy.ui.skipToContent}
      </a>
      <header
        ref={barRef}
        className={`fixed inset-x-0 top-0 z-50 h-20 border-b transition-[background-color,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          overHero
            ? 'border-white/[0.16] bg-transparent'
            : scrolled
              ? 'border-sr-gold/20 bg-sr-mulberry/95 shadow-xl backdrop-blur-md'
              : 'border-transparent bg-sr-mulberry'
        }`}
      >
        <div className="relative mx-auto flex h-full max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8">
          <Link href="/" onClick={() => click('VisaRoads', '/')} aria-label="VisaRoads" className={`relative z-10 shrink-0 ${focusRing}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG, fixed size */}
            <img src="/brand/visaroads-horizontal-reverse.svg" alt="VisaRoads" width={236} height={50} className="h-9 w-auto sm:h-10" />
          </Link>

          <nav aria-label={nav.ui.primaryNav} className="hidden lg:block">
            <ul className="flex items-center gap-5 xl:gap-7">
              {nav.top.map((item) => {
                if (item.kind === 'link') {
                  const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={pathname === item.href ? 'page' : undefined}
                        onClick={() => click(item.label, item.href)}
                        className={`relative inline-flex min-h-11 items-center ${navText} ${focusRing}`}
                      >
                        {item.label}
                        {current && (
                          <motion.span
                            layoutId="sr-nav-underline"
                            transition={reduced ? { duration: 0 } : { duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute inset-x-0 bottom-1 h-[2px] rounded-full bg-sr-gold"
                            aria-hidden="true"
                          />
                        )}
                      </Link>
                    </li>
                  );
                }
                const key = item.kind === 'destinations' ? 'destinations' : item.key;
                const panelId = `sr-nav-panel-${key}`;
                const expanded = openMenu === key;
                const wide = item.kind === 'destinations';
                return (
                  <li key={key} className={wide ? '' : 'relative'} onPointerEnter={hoverOpen(key)} onPointerLeave={hoverClose} onBlur={blurClose(key)}>
                    <button
                      ref={(el) => {
                        triggers.current[key] = el;
                      }}
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => {
                        if (openedByHover.current === key) {
                          openedByHover.current = null;
                          return;
                        }
                        setOpenMenu(expanded ? null : key);
                      }}
                      className={`relative flex min-h-11 items-center gap-1 ${navText} ${expanded ? 'text-sr-gold' : ''} ${focusRing}`}
                    >
                      {item.label}
                      {/* On /destinations the destinations menu is the current section (spec 01 §8‌ج). */}
                      {wide && pathname === '/destinations' && (
                        <motion.span
                          layoutId="sr-nav-underline"
                          transition={reduced ? { duration: 0 } : { duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute inset-x-0 bottom-1 h-[2px] rounded-full bg-sr-gold"
                          aria-hidden="true"
                        />
                      )}
                      <ChevronDown className={`h-3.5 w-3.5 opacity-70 transition-transform duration-150 motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                    <div className={`absolute top-full z-20 pt-3 ${expanded ? 'block' : 'hidden'} ${wide ? 'inset-x-5 sm:inset-x-8' : 'end-0 w-max min-w-[240px]'}`}>
                      {item.kind === 'destinations' ? (
                        <SrDestinationsPanel id={panelId} nav={nav} pathname={pathname} onNavigate={() => setOpenMenu(null)} locale={locale} />
                      ) : (
                        <ul id={panelId} className="flex flex-col gap-1 rounded-sr-card border-t-2 border-sr-gold bg-sr-navy p-5 shadow-2xl">
                          {item.links.map((l) => (
                            <li key={l.href}>
                              <Link
                                href={l.href}
                                aria-current={pathname === l.href ? 'page' : undefined}
                                onClick={() => {
                                  trackNav({ locale, area: 'header', label: l.label, href: l.href });
                                  setOpenMenu(null);
                                }}
                                className={`block py-1.5 text-[15px] transition-colors duration-150 hover:text-sr-gold focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold ${
                                  pathname === l.href ? 'text-sr-gold' : 'text-white/85'
                                }`}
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

          <div className="flex items-center gap-3">
            <Link
              href={langHref}
              locale={otherLocale}
              hrefLang={otherLocale}
              lang={otherLocale}
              onClick={() => click(nav.ui.otherLanguage, langHref)}
              className={`hidden min-h-11 items-center rounded-full border border-sr-saffron/45 px-[14px] ${otherLocale === 'en' ? 'font-sr-num tracking-[0.06em]' : 'font-sr'} text-xs font-semibold text-sr-saffron transition-colors duration-200 hover:border-sr-saffron lg:inline-flex ${focusRing}`}
            >
              {nav.ui.otherLanguage}
            </Link>
            {nav.secondary && (
              <Link
                href={nav.secondary.href}
                onClick={() => click(nav.secondary!.label, nav.secondary!.href)}
                className={`hidden min-h-11 items-center rounded-full px-3 text-[13px] font-bold text-white underline-offset-8 transition-colors duration-150 hover:text-sr-gold hover:underline xl:inline-flex ${focusRing}`}
              >
                {nav.secondary.label}
              </Link>
            )}
            <Link
              href={nav.cta.href}
              onClick={() => click(nav.cta.label, nav.cta.href, 'cta')}
              className={`group hidden min-h-11 items-center gap-2 rounded-full bg-sr-saffron px-6 text-[13px] font-black text-sr-mulberry-deep transition-colors duration-200 hover:bg-sr-saffron-soft lg:inline-flex ${focusRing}`}
            >
              {nav.cta.label}
              <Arrow className={`h-4 w-4 transition-transform duration-150 ${nudge}`} aria-hidden="true" />
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="sr-mobile-drawer"
              aria-label={nav.ui.menu}
              className={`flex h-11 w-11 items-center justify-center text-white lg:hidden ${focusRing}`}
            >
              <Menu className="h-7 w-7" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <SrMobileDrawer id="sr-mobile-drawer" open={drawerOpen} onClose={closeDrawer} nav={nav} pathname={pathname} langHref={langHref} locale={locale} />
    </>
  );
}
