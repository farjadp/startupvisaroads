// ============================================================================
// Page: /fa/resources/<slug> — one resource (website v2, template 18).
// Only resources whose `detail` was written from the file get a page; any
// other slug 404s. Persian only, v2 only: off, the middleware 301s these
// paths to /en as production does (FA_V2_OFF_TO_EN).
// ============================================================================
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { faImageUrl } from '@/lib/fa/content';
import { siteV2For } from '@/lib/silk-road/site-v2';
import { detailResources, metaDescription, resourceBySlug } from '@/lib/silk-road/resources';
import { resourceLabels as R } from '@/content/fa/resources';
import SrResourcePage from '@/components/silk-road/resources/SrResourcePage';

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return detailResources().map((r) => ({ slug: r.slug }));
}

function find(locale: string, slug: string) {
  if (!siteV2For(locale)) return undefined;
  const r = resourceBySlug(slug);
  return r?.detail ? r : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const r = find(locale, slug);
  if (!r) return {};
  return buildMetadata({ locale, path: r.href, title: `${r.title} — ${R.titleSuffix}`, description: metaDescription(r.description), image: faImageUrl(r.photo) });
}

export default async function ResourcePage({ params }: Props) {
  const { locale, slug } = await params;
  const r = find(locale, slug);
  if (!r) notFound();
  setRequestLocale(locale);
  return <SrResourcePage resource={r} />;
}
