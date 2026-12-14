import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

describe('/fa/blog/category/[slug] with v2 off renders the live page', () => {
  const src = readFileSync('app/[locale]/(public)/blog/category/[slug]/page.tsx', 'utf8');
  it('branches after the data load and notFound, only on siteV2For', () => {
    const branch = src.indexOf('if (siteV2For(locale)) return renderCategoryV2(locale, data);');
    expect(branch).toBeGreaterThan(src.indexOf('return notFound();'));
    expect(src).toContain('collectionPageJsonLd({ title: categoryName, description: categoryDescription, url: categoryUrl, locale })');
  });
  it('v2 builds the same JSON-LD (collection page + the «مجله خبری» breadcrumb)', () => {
    const v2 = readFileSync('components/silk-road/journal/SrCategoryArchive.tsx', 'utf8');
    expect(v2).toContain('collectionPageJsonLd({ title: label, description, url, locale })');
    expect(v2).toContain("{ name: w.journalCrumb, url: `${SITE_URL}/${locale}/blog` }");
    expect(v2).toContain('`جدیدترین راهنماها و تحلیل‌های دسته‌ی «${label}» در راه‌های ویزای استارتاپ.`');
  });
});
