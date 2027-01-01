// ============================================================================
// components/silk-road/SrLink.tsx
// The shell's Link (header, destinations panel, drawer, footer). In a new
// locale (Russian today) a menu item whose page has no translation would go to
// /ru/<path> and 301 to /en/<path>: a wasted hop, a redirect in every internal
// link, and a reader who lands in English without warning. This Link sends such
// an item straight to the English page and marks it with a small "EN" tag.
// English and Persian pass through unchanged.
// ============================================================================
import React from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/navigation';
import { goesToEnglish } from '@/lib/i18n/paths';

/** Words for the screen-reader note beside the "EN" tag, per new locale. */
const IN_ENGLISH: Record<string, string> = { ru: 'на английском' };

type Props = Omit<React.ComponentProps<typeof Link>, 'href'> & {
  href: string;
  /** Leave out the "EN" tag (a button, or a place with no room). */
  noTag?: boolean;
};

export function EnTag({ locale }: { locale: string }) {
  return (
    <>
      {' '}
      <span aria-hidden="true" className="ms-auto inline-block shrink-0 ps-1.5 align-middle">
        <span className="inline-block rounded-sm border border-current px-1 text-[10px] font-bold leading-[1.4] tracking-wide opacity-60">
          EN
        </span>
      </span>
      <span className="sr-only"> ({IN_ENGLISH[locale] ?? 'English'})</span>
    </>
  );
}

export default function SrLink({ href, noTag, children, ...rest }: Props) {
  const locale = useLocale();
  if (!goesToEnglish(locale, href)) {
    return (
      <Link href={href as any} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <Link href={href as any} locale="en" hrefLang="en" {...rest}>
      {children}
      {!noTag && <EnTag locale={locale} />}
    </Link>
  );
}
