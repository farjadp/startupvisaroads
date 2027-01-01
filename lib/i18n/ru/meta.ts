// ============================================================================
// lib/i18n/ru/meta.ts
// One place where the shared v2 shell and pages pick their words by locale,
// Russian included (31 Dec 2026). The English and Persian sources
// (content/silk-road/shell.ts, lib/nav.ts, lib/pageMeta.ts,
// content/silk-road/route-compare.ts) are left byte-for-byte as they were:
// each is the source of a translated copy beside it (X.ru.ts, built by
// scripts/i18n/slots.ts from its own slot positions), so adding a Russian
// branch inside them would move those positions. Russian is laid out like
// English (LTR) with the words of the .ru copies.
// ============================================================================
import type { Metadata } from 'next';
import { metaFor as metaForEnFa, pageCopy as pageCopyEnFa } from '@/lib/pageMeta';
import { metaFor as metaForRuFile, pageCopy as pageCopyRuFile } from '@/lib/pageMeta.ru';

/** The title and description a path is published with in a locale, Russian from lib/pageMeta.ru.ts. */
export function pageCopy(path: string, locale: string): { title: string; description: string } | null {
  return locale === 'ru' ? pageCopyRuFile(path, 'en') : pageCopyEnFa(path, locale);
}

/**
 * Page metadata. Russian: the translated entry, built by lib/seo.ts
 * buildMetadata with locale 'ru' (self-canonical /ru URL, hreflang to the real
 * twins, og:locale ru_RU).
 */
export function metaFor(path: string, locale: string): Metadata {
  return locale === 'ru' ? metaForRuFile(path, locale) : metaForEnFa(path, locale);
}
