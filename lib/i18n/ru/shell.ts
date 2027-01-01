// ============================================================================
// lib/i18n/ru/shell.ts
// One place where the shared v2 shell and pages pick their words by locale,
// Russian included (31 Dec 2026). The English and Persian sources
// (content/silk-road/shell.ts, lib/nav.ts, lib/pageMeta.ts,
// content/silk-road/route-compare.ts) are left byte-for-byte as they were:
// each is the source of a translated copy beside it (X.ru.ts, built by
// scripts/i18n/slots.ts from its own slot positions), so adding a Russian
// branch inside them would move those positions. Russian is laid out like
// English (LTR) with the words of the .ru copies.
// ============================================================================
import { shellCopy as shellCopyEnFa, type ShellCopy } from '@/content/silk-road/shell';
import { shellCopy as shellCopyRuFile } from '@/content/silk-road/shell.ru';
import { NAV, type FooterColumn, type NavCopy } from '@/lib/nav';
import { NAV as NAV_RU_FILE, footerColumns as footerColumnsRuFile } from '@/lib/nav.ru';

/** The shell's locales: Persian (RTL), English, and Russian laid out like English. */
export type ShellLocale = 'en' | 'fa' | 'ru';

export function shellCopy(locale: string): ShellCopy {
  if (locale === 'ru') return { ...shellCopyRuFile('en'), numberLocale: 'ru-RU' };
  return shellCopyEnFa(locale);
}

/**
 * The English menus with Russian words. Links to pages with no Russian version
 * go straight to English with an "EN" tag (components/silk-road/SrLink.tsx).
 * Two Russian-only changes on top of lib/nav.ru.ts, made here so that file
 * keeps the slot positions of lib/nav.ts:
 * - the main button opens the Russian destinations comparison, not the
 *   English seven-question quiz;
 * - the Russian USA guide (/usa/o-1a-eb-1a-niw), which has no entry in the
 *   English menu, leads the USA group.
 */
const RU_USA_GUIDE = { href: '/usa/o-1a-eb-1a-niw', label: 'O-1A, EB-1A или EB-2 NIW: что подавать первым' };

export const NAV_RU: NavCopy = {
  ...NAV_RU_FILE.en,
  cta: { ...NAV_RU_FILE.en.cta, href: '/destinations' },
  regions: NAV_RU_FILE.en.regions.map((r) =>
    r.key === 'usa' && !r.links.some((l) => l.href === RU_USA_GUIDE.href)
      ? { ...r, links: [r.links[0], RU_USA_GUIDE, ...r.links.slice(1)] }
      : r,
  ),
};

export function navFor(locale: string): NavCopy {
  return locale === 'ru' ? NAV_RU : locale === 'fa' ? NAV.fa : NAV.en;
}

export function footerColumnsRu(): FooterColumn[] {
  return footerColumnsRuFile('en');
}
