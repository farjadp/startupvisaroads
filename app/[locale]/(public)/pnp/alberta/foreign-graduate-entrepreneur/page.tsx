// ============================================================================
// Page: /pnp/alberta/foreign-graduate-entrepreneur — Alberta's Foreign Graduate
// Entrepreneur Stream (FGES). /pnp/alberta stays the overview of every AAIP
// entrepreneur stream; this is the one page about FGES. /fa and /en render
// their own content module through the shared guide layouts, with the same
// interactive widgets (components/pnp/fges).
// ============================================================================
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { faMeta } from '@/lib/fa/content';
import FaPageLayout from '@/components/fa/FaPageLayout';
import EnGuideLayout from '@/components/guide/EnGuideLayout';
import ProvinceRail from '@/components/fa/pnp/ProvinceRail';
import { fgesWidgets } from '@/components/pnp/fges';
import { page as fa } from '@/content/fa/pnp-alberta-fges';
import { page as en } from '@/content/en/pnp-alberta-fges';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'fa') return buildMetadata(faMeta(fa, locale));
  if (locale === 'en') {
    return buildMetadata({
      locale,
      path: en.path,
      title: en.title,
      description: en.description,
      modifiedTime: en.updated,
      image: en.image ? `/fa/img/${en.image}.webp` : undefined,
    });
  }
  return {};
}

export default async function AlbertaForeignGraduate({ params }: Props) {
  const { locale } = await params;
  if (locale !== 'fa' && locale !== 'en') notFound();
  setRequestLocale(locale);
  if (locale === 'fa') {
    return (
      <FaPageLayout
        page={fa}
        trail={[
          { name: 'برنامه‌های استانی', path: '/pnp' },
          { name: 'آلبرتا', path: '/pnp/alberta' },
          { name: 'فارغ‌التحصیل خارجی', path: fa.path },
        ]}
        widgets={fgesWidgets('fa')}
        afterHero={<ProvinceRail current="/pnp/alberta" />}
      />
    );
  }
  return (
    <EnGuideLayout
      page={en}
      trail={[
        { name: 'Provincial Nominee Programs', path: '/pnp' },
        { name: 'Alberta', path: '/pnp/alberta' },
        { name: 'Foreign graduates', path: en.path },
      ]}
      widgets={fgesWidgets('en')}
    />
  );
}
