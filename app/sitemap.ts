import type { MetadataRoute } from 'next';
import prisma from '@/lib/prisma';
import { SITE_URL } from '@/lib/seo';
import { FA_PATHS, FA_PAIRED, FA_NOINDEX, faTwinOf, isFaListed, type FaPath } from '@/lib/fa/paths';
import { isSiteV2 } from '@/lib/silk-road/site-v2';
import { EN_INDEXABLE_PATHS } from '@/lib/pageMeta';
import { NOT_WITHDRAWN } from '@/lib/legacy-redirects';
import { MIN_INDEXABLE_CATEGORY_ARTICLES } from '@/lib/blog';
import { listForSitemap } from '@/lib/case-studies/public';
import { countDataReports, dataReportsUrl } from '@/lib/data-reports';
import { FA_AUTHORS, authorPath } from '@/content/fa/authors';
import { staticLastModified } from '@/lib/sitemap-dates';
import { NEW_LOCALE_PAGES, newLocalesIndexedFor } from '@/lib/i18n/paths';
import { isSiteLocale, localeMeta } from '@/lib/i18n/locales';

// Rendered per request. With ISR the build-time version (no database in the
// Docker build, so no articles) was served to the first visitor after every
// deploy; if that visitor was Googlebot, it saw a sitemap with no blog.
export const dynamic = 'force-dynamic';

/**
 * hreflang alternates for one sitemap entry. /fa is not a mirror of /en, so
 * a language is listed only when that page genuinely exists in it.
 */
function pairFor(locale: 'en' | 'fa', path: string) {
  const fa = locale === 'fa' ? path : faTwinOf(path, isSiteV2());
  const en = locale === 'fa' ? FA_PAIRED[path as FaPath] : path;
  const languages: Record<string, string> = {};
  if (en != null) languages.en = `${SITE_URL}/en${en}`;
  if (fa != null) languages.fa = `${SITE_URL}/fa${fa}`;
  // A launched new locale (ru since 31 Dec 2026) joins where its page is indexed, at the English path.
  if (en != null) for (const l of newLocalesIndexedFor(en)) languages[localeMeta(l).hreflang] = `${SITE_URL}/${l}${en}`;
  return { languages };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // Static marketing pages, per locale. The two lists are different sites.
  // v2-only Persian pages (/destinations) 404 while the switch is off.
  const faListed = FA_PATHS.filter((p) => isFaListed(p, isSiteV2()) && !FA_NOINDEX.has(p));
  for (const [locale, paths] of [['en', EN_INDEXABLE_PATHS], ['fa', faListed]] as const) {
    for (const path of paths) {
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        // The page's own review date, or a fixed fallback; never the clock.
        lastModified: staticLastModified(locale, path),
        changeFrequency: path === '' || path === '/blog' ? 'daily' : 'weekly',
        priority: path === '' ? 1 : 0.7,
        alternates: pairFor(locale, path),
      });
    }
  }

  // New locales (ru): only their indexed wave-1 pages, each with its real en/fa twins.
  for (const [locale, pages] of Object.entries(NEW_LOCALE_PAGES)) {
    if (!isSiteLocale(locale)) continue;
    for (const [path, state] of pages) {
      if (state !== 'indexed') continue;
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: staticLastModified('en', path),
        changeFrequency: path === '' ? 'daily' : 'weekly',
        priority: path === '' ? 0.9 : 0.6,
        alternates: pairFor('en', path),
      });
    }
  }

  // Published blog articles (each in its own locale)
  try {
    const articles = await prisma.article.findMany({
      where: { status: 'PUBLISHED', AND: [NOT_WITHDRAWN] },
      select: { slug: true, updatedAt: true, locale: true },
      orderBy: { updatedAt: 'desc' },
    });
    for (const a of articles) {
      const locale = a.locale === 'fa' ? 'fa' : 'en';
      entries.push({
        url: `${SITE_URL}/${locale}/blog/${a.slug}`,
        lastModified: a.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }

    // The blog index changes when an article in its locale does.
    for (const locale of ['en', 'fa'] as const) {
      const newest = articles.find((a) => (a.locale === 'fa' ? 'fa' : 'en') === locale);
      const index = entries.find((e) => e.url === `${SITE_URL}/${locale}/blog`);
      if (newest && index) index.lastModified = newest.updatedAt;
    }

    // Category archives
    const categories = await prisma.category.findMany({
      where: { articles: { some: { status: 'PUBLISHED', AND: [NOT_WITHDRAWN] } } },
      select: {
        slug: true,
        articles: {
          where: { status: 'PUBLISHED', AND: [NOT_WITHDRAWN] },
          select: { locale: true, updatedAt: true },
        },
      },
    });
    for (const category of categories) {
      // Only locales where the archive is substantial enough to index.
      const countIn = (l: string) => category.articles.filter((a) => (a.locale === 'fa' ? 'fa' : 'en') === l).length;
      const locales = (['en', 'fa'] as const).filter((l) => countIn(l) >= MIN_INDEXABLE_CATEGORY_ARTICLES);
      const languages = Object.fromEntries(
        locales.map((locale) => [locale, `${SITE_URL}/${locale}/blog/category/${category.slug}`]),
      );
      for (const locale of locales) {
        const lastModified = category.articles
          .filter((article) => (article.locale === 'fa' ? 'fa' : 'en') === locale)
          .reduce((latest, article) => article.updatedAt > latest ? article.updatedAt : latest, new Date(0));
        entries.push({
          url: `${SITE_URL}/${locale}/blog/category/${category.slug}`,
          lastModified,
          changeFrequency: 'weekly',
          priority: 0.6,
          alternates: { languages },
        });
      }
    }
  } catch (e) {
    console.error('Sitemap DB error:', e);
  }

  // Author profiles (template 15): Persian, v2 only.
  if (isSiteV2()) {
    for (const a of FA_AUTHORS) {
      entries.push({ url: `${SITE_URL}/fa${authorPath(a.slug)}`, lastModified: staticLastModified('fa', authorPath(a.slug)), changeFrequency: 'weekly', priority: 0.5, alternates: { languages: { fa: `${SITE_URL}/fa${authorPath(a.slug)}` } } });
    }
  }

  // Case studies. listForSitemap() only returns published rows (never samples
  // in production) and returns [] on a DB error. hreflang only for a complete
  // en/fa pair; the index is listed per locale that has at least one case.
  const cases = await listForSitemap();
  const byGroup = new Map<string, Partial<Record<'en' | 'fa', string>>>();
  for (const c of cases) {
    const g = byGroup.get(c.groupKey) ?? {};
    g[c.locale] = `${SITE_URL}/${c.locale}/case-studies/${c.slug}`;
    byGroup.set(c.groupKey, g);
  }
  for (const locale of ['en', 'fa'] as const) {
    const mine = cases.filter((c) => c.locale === locale);
    if (mine.length === 0) continue;
    const bothIndexes = cases.some((c) => c.locale === 'en') && cases.some((c) => c.locale === 'fa');
    entries.push({
      url: `${SITE_URL}/${locale}/case-studies`,
      lastModified: mine[0].updatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
      ...(bothIndexes
        ? { alternates: { languages: { en: `${SITE_URL}/en/case-studies`, fa: `${SITE_URL}/fa/case-studies` } } }
        : {}),
    });
  }
  for (const c of cases) {
    const g = byGroup.get(c.groupKey) ?? {};
    entries.push({
      url: `${SITE_URL}/${c.locale}/case-studies/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.7,
      ...(g.en && g.fa ? { alternates: { languages: { en: g.en, fa: g.fa } } } : {}),
    });
  }

  // Data reports index: listed per locale once it has a report (the reports
  // themselves are articles, already listed above). hreflang only when both
  // locales have one.
  const reports = await countDataReports();
  const bothReportIndexes = reports.en.count > 0 && reports.fa.count > 0;
  for (const locale of ['en', 'fa'] as const) {
    if (reports[locale].count === 0) continue;
    entries.push({
      url: dataReportsUrl(locale),
      lastModified: reports[locale].lastModified ?? undefined,
      changeFrequency: 'monthly',
      priority: 0.7,
      ...(bothReportIndexes ? { alternates: { languages: { en: dataReportsUrl('en'), fa: dataReportsUrl('fa') } } } : {}),
    });
  }

  // The RCIP employer finder: a static page in both languages.
  for (const locale of ['en', 'fa'] as const) {
    entries.push({
      url: `${SITE_URL}/${locale}/data-reports/rcip-employers`,
      lastModified: staticLastModified(locale, '/data-reports/rcip-employers'),
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: { languages: { en: `${SITE_URL}/en/data-reports/rcip-employers`, fa: `${SITE_URL}/fa/data-reports/rcip-employers` } },
    });
  }

  return entries;
}
