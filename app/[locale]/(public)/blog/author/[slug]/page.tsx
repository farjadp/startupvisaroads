// ============================================================================
// Page: /fa/blog/author/[slug] — template 15, the author/reviewer profile
// (design/silk-road/specs/15-20-author-and-events.md). Persian, website v2
// only: with the switch off, or in any other locale, the route is a 404.
// ============================================================================
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { siteV2For } from '@/lib/silk-road/site-v2';
import { AUTHOR_LIST_SIZE, authorPath, authorWords, faAuthor } from '@/content/fa/authors';
import { reviewedBefore } from '@/lib/silk-road/authors';
import { journalReviewed } from '@/lib/silk-road/journal-data';
import SrAuthorPage from '@/components/silk-road/journal/SrAuthorPage';

export const revalidate = 600;

// Without generateStaticParams a dynamic segment renders per request
// (cache-control: no-store) despite `revalidate`; empty = render on first visit, then cache.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const a = faAuthor(slug);
  if (!a || !siteV2For(locale)) return { title: 'Not Found', robots: { index: false, follow: false } };
  return buildMetadata({ locale, path: authorPath(a.slug), title: authorWords.metaTitle(a), description: authorWords.metaDescription(a) });
}

export default async function AuthorPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const a = faAuthor(slug);
  if (!a || !siteV2For(locale)) notFound();
  const { total, rows } = await journalReviewed(reviewedBefore(), AUTHOR_LIST_SIZE);
  return <SrAuthorPage author={a} total={total} articles={rows} />;
}
