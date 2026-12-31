// ============================================================================
// lib/silk-road/atlas-ru.ts
// The Russian home's atlas (31 Dec 2026): the English atlas of
// lib/silk-road/atlas-en.ts with Russian words. Names and image captions come
// from content/silk-road/home-en.ru.ts; bodies and link heads from each
// guide's Russian metadata (lib/pageMeta.ru.ts, a translated copy of
// lib/pageMeta.ts). Six guides keep their metadata in their own page files,
// so their Russian title and description are here, translated from those
// files with every figure unchanged. Links to guides that have no Russian
// version 301 to English (lib/i18n/paths.ts).
// ============================================================================
import { pageCopy as ruPageCopy } from '@/lib/pageMeta.ru';
import { NAV_RU } from '@/lib/i18n/ru/shell';
import { flagForLocale, type FlagCode } from '@/lib/fa/flags';
import { atlasDestinationsEn as atlasDestinationsRu } from '@/content/silk-road/home-en.ru';
import { SPAIN_EN as SPAIN_RU } from '@/app/[locale]/(public)/europe/spain/meta.ru';
import type { AtlasEntry } from '@/lib/silk-road/atlas';
import { guideHeadEn, statusForEn } from './atlas-en';

/** Translated from each page's own English metadata (see atlas-en.ts OWN_META). */
const RU_OWN_META: Record<string, { title: string; description: string }> = {
  '/europe/estonia': {
    title: 'Startup Visa в Эстонии 2026: комитет, MVP, расходы, шаги',
    description:
      'Стартап-комитет Эстонии решает за 10 рабочих дней. €880 в месяц на проживание, виза D — €120, разрешение — €350–€380, нужен MVP, двойное гражданство не допускается.',
  },
  '/europe/spain': { title: SPAIN_RU.title, description: SPAIN_RU.description },
  '/europe/bulgaria': {
    title: 'Startup Visa в Болгарии 2026: 8 из 14 баллов, €1 860 средств',
    description:
      'Startup Visa в Болгарии 2026: шесть критериев, нужно 8 из 14 баллов, €1 860,60 средств, бесплатная проверка за 30 дней, затем виза D и правило 50% в компании.',
  },
  '/europe/belgium': {
    title: 'Startup Visa в Бельгии 2026: Innovation & Startup Permit Фландрии',
    description:
      'Innovation & Startup Permit Фландрии с 1 сентября 2026 г.: профессиональная карта за 30 дней с письмом Access Point, без фиксированного капитала, средства €2 408,79 в месяц.',
  },
  '/uk/innovator-founder': {
    title: 'Виза UK Innovator Founder 2026: одобрение, сборы и ПМЖ',
    description:
      'Виза UK Innovator Founder в 2026 году: три одобряющие организации, критерии «инновационно, жизнеспособно, масштабируемо», визовый сбор £1 357 и сбор за одобрение £1 000, английский B2 и ПМЖ через три года.',
  },
  '/start-up-chile': {
    title: 'Start-Up Chile 2026: гранты BIG 13, виза и отбор',
    description:
      'Start-Up Chile BIG 13 по правилам CORFO: гранты без доли в компании — CLP 15M, 30M или 75M, софинансирование, оценка, виза и вид на жительство через 2 года.',
  },
};

const EXTRA_FLAGS: Record<string, FlagCode> = { '/uk/innovator-founder': 'gb', '/country/usa': 'us' };

function regionOf(href: string): string | null {
  return NAV_RU.regions.find((r) => r.links.some((l) => l.href === href))?.title ?? null;
}

/** The Russian home's atlas: the English home's destinations, in the same order. */
export function homeAtlasRu(): AtlasEntry[] {
  const links = NAV_RU.regions.flatMap((r) => r.links);
  return atlasDestinationsRu.map((d) => {
    const meta = RU_OWN_META[d.href] ?? ruPageCopy(d.href, 'en');
    const region = regionOf(d.href);
    if (!meta || !region) throw new Error(`atlas-ru: no Russian guide copy or menu entry for ${d.href}`);
    return {
      ...d,
      eyebrow: region,
      title: d.name,
      body: meta.description,
      linkText: `Гид: ${guideHeadEn(meta.title)}`,
      status: statusForEn(d, links),
      flag: flagForLocale(d.href, 'en') ?? EXTRA_FLAGS[d.href] ?? null,
      fromHomeCard: false,
    };
  });
}
