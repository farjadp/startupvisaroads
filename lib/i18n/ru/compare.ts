// ============================================================================
// lib/i18n/ru/compare.ts
// One place where the shared v2 shell and pages pick their words by locale,
// Russian included (31 Dec 2026). The English and Persian sources
// (content/silk-road/shell.ts, lib/nav.ts, lib/pageMeta.ts,
// content/silk-road/route-compare.ts) are left byte-for-byte as they were:
// each is the source of a translated copy beside it (X.ru.ts, built by
// scripts/i18n/slots.ts from its own slot positions), so adding a Russian
// branch inside them would move those positions. Russian is laid out like
// English (LTR) with the words of the .ru copies.
// ============================================================================
import { passportName as passportNameEnFa, routeCompareCopy as routeCompareCopyEnFa, type RouteCompareCopy } from '@/content/silk-road/route-compare';
import { passportName as passportNameRuFile, routeCompareCopy as routeCompareCopyRuFile } from '@/content/silk-road/route-compare.ru';

export function routeCompareCopy(locale: string): RouteCompareCopy {
  if (locale === 'ru') return { ...routeCompareCopyRuFile('en'), numberLocale: 'ru-RU' };
  return routeCompareCopyEnFa(locale === 'fa' ? 'fa' : 'en');
}

export function passportName(code: string, locale: string): string {
  return locale === 'ru' ? passportNameRuFile(code, 'en') : passportNameEnFa(code, locale === 'fa' ? 'fa' : 'en');
}
