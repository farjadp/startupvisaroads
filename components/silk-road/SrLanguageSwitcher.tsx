'use client';
// ============================================================================
// components/silk-road/SrLanguageSwitcher.tsx
// The v2 language switcher (Farjad, 31 Dec 2026: header and footer, native
// names, no flags — languages are not countries). The list comes from
// lib/i18n/switcher.ts: only languages where this page really exists, each in
// its own script and direction.
//
//   header — the saffron pill beside the CTA (lg and up). The other languages
//            only: the reader knows which one they are reading. With one other
//            language it is the same single link the header always had.
//   drawer — the same links in the mobile drawer's bottom row.
//   footer — every language, the current one marked, in the legal row.
// ============================================================================
import React from 'react';
import { Languages } from 'lucide-react';
import { Link, usePathname } from '@/navigation';
import { trackNav } from '@/lib/analytics';
import { languageOptions, type LanguageOption } from '@/lib/i18n/switcher';

type Variant = 'header' | 'drawer' | 'footer';

const LABEL: Record<string, string> = { en: 'Language', fa: 'زبان', ru: 'Язык' };

/** Latin names take the numeral face, as the header's English pill always did; other scripts the text face. */
const face = (o: LanguageOption, variant: Variant) =>
  o.locale === 'en' ? (variant === 'header' ? 'font-sr-num tracking-[0.06em]' : variant === 'drawer' ? 'font-sans' : 'font-sr') : 'font-sr';

const headerRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold';
const drawerRing = 'focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold';

export default function SrLanguageSwitcher({
  locale,
  variant,
  onNavigate,
}: {
  locale: string;
  variant: Variant;
  /** Called with (label, href) on every click, so the caller keeps its own tracking and closing. */
  onNavigate?: (label: string, href: string) => void;
}) {
  const pathname = usePathname();
  const all = languageOptions(pathname, locale);
  const others = all.filter((o) => !o.current);
  const go = (o: LanguageOption) => (onNavigate ? onNavigate(o.label, o.href) : trackNav({ locale, area: variant, label: o.label, href: o.href }));
  const linkProps = (o: LanguageOption) => ({ href: o.href, locale: o.locale as 'en', hrefLang: o.locale, lang: o.locale, dir: o.dir, onClick: () => go(o) });

  if (variant === 'header') {
    if (others.length === 0) return null;
    if (others.length === 1) {
      const o = others[0];
      return (
        <Link
          {...linkProps(o)}
          className={`hidden min-h-11 items-center rounded-full border border-sr-saffron/45 px-[14px] ${face(o, variant)} text-xs font-semibold text-sr-saffron transition-colors duration-200 hover:border-sr-saffron lg:inline-flex ${headerRing}`}
        >
          {o.label}
        </Link>
      );
    }
    // Two or more: one face for every name, so the pill reads as one row (the
    // numeral face's tracked English was 18 px wider and crowded fa at lg),
    // and each link the full 44 px of the pill.
    return (
      <nav
        aria-label={LABEL[locale] ?? LABEL.en}
        className="hidden min-h-11 items-center rounded-full border border-sr-saffron/45 px-1 transition-colors duration-200 hover:border-sr-saffron lg:inline-flex"
      >
        {others.map((o, i) => (
          <React.Fragment key={o.locale}>
            {i > 0 && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sr-saffron/50" />}
            <Link
              {...linkProps(o)}
              className={`-my-px inline-flex min-h-11 items-center rounded-full px-1.5 font-sr text-xs font-semibold text-sr-saffron transition-colors duration-150 hover:text-white ${headerRing}`}
            >
              {o.label}
            </Link>
          </React.Fragment>
        ))}
      </nav>
    );
  }

  if (variant === 'drawer') {
    return (
      <>
        {others.map((o) => (
          <Link key={o.locale} {...linkProps(o)} className={`py-2 ${others.length > 1 && o.locale === 'en' ? 'font-sr' : face(o, variant)} text-white/80 hover:text-sr-gold ${drawerRing}`}>
            {o.label}
          </Link>
        ))}
      </>
    );
  }

  // footer
  if (all.length < 2) return null;
  return (
    <nav aria-label={LABEL[locale] ?? LABEL.en} className="flex items-center gap-3">
      <Languages size={14} aria-hidden="true" className="shrink-0 text-sr-gold" />
      <ul className="flex items-center gap-1">
        {all.map((o, i) => (
          <li key={o.locale} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden="true" className="text-white/35">·</span>}
            {o.current ? (
              <span lang={o.locale} dir={o.dir} aria-current="true" className={`inline-flex min-h-11 items-center px-1 ${face(o, variant)} text-white`}>
                {o.label}
              </span>
            ) : (
              <Link
                {...linkProps(o)}
                className={`inline-flex min-h-11 items-center px-1 ${face(o, variant)} text-white/65 transition-colors duration-150 hover:text-sr-gold ${headerRing}`}
              >
                {o.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
