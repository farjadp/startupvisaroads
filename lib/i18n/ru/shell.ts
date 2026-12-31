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

/** The English menus with Russian words; links to pages with no Russian version 301 to English. */
export const NAV_RU: NavCopy = NAV_RU_FILE.en;

export function navFor(locale: string): NavCopy {
  return locale === 'ru' ? NAV_RU : locale === 'fa' ? NAV.fa : NAV.en;
}

export function footerColumnsRu(): FooterColumn[] {
  return footerColumnsRuFile('en');
}
