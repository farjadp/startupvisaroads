// ============================================================================
// lib/pricing/chrome.ts
// The fixed parts of the pricing page: interface labels and the lines the
// brief makes mandatory. These are deliberately NOT editable from admin, so
// the exact-price line and the Canada lawyer line cannot be deleted by an
// edit. Plus each route group's colours (the guides' palettes) and guide link.
// ============================================================================
import { themeFor } from '@/components/fa/faThemes';
import type { RouteTheme } from '@/components/route/RouteProgress';
import type { FlagCode } from '@/components/route/flags';
import type { PricingLocale } from './types';

/** Canada's cards carry the lawyer line and the deliverable-only milestones note. */
export const CANADA_KEYS: readonly string[] = ['ca-pnp', 'ca-alberta-fges', 'ca-high-impact'];
export const US_KEY = 'us-founder';

export const CHROME = {
  en: {
    priceLater: 'Цена определяется после бесплатной оценки маршрута',
    /** Under every price: the assessment comes before any payment. */
    assessmentFirst: 'Сначала — бесплатная оценка маршрута. Вы платите, только когда маршрут подходит вашей команде.',
    feeOnly: 'Только наш гонорар. Государственные сборы и расходы третьих сторон оплачиваются отдельно.',
    /** Mandatory on the Canada card (brief §5). */
    canadaLawyer: 'Иммиграционную часть дела ведёт лицензированный юрист. Гонорар юриста оплачивается отдельно.',
    canadaMilestones: 'Каждый платёж привязан к выполненной нами бизнес-работе и никогда — к решению IRCC.',
    usAttorney: 'Петицию готовит и подаёт лицензированный иммиграционный адвокат в США. Гонорар адвоката оплачивается отдельно.',
    included: 'Входит в стоимость',
    excluded: 'Оплачивается отдельно',
    milestones: 'Этапы оплаты',
    /** The price list's row toggle (website v2). */
    details: 'Подробнее',
    hideDetails: 'Скрыть подробности',
    duration: 'Примерная продолжительность',
    showMilestones: 'Показать этапы оплаты',
    hideMilestones: 'Скрыть этапы оплаты',
    soon: 'Скоро',
    soonNote: 'Цена пока не опубликована',
    contact: 'Связаться с нами',
    guide: 'Путеводитель по маршруту',
    seeRoutes: 'Посмотреть маршруты',
    layers: { title: 'Три отдельных вида расходов', ours: 'Наш гонорар', gov: 'Государственные сборы', third: 'Юрист, перевод, регистрация' },
    tbdBanner: 'Только для разработки: текст [[TBD]] отмечен здесь и скрыт в рабочей версии.',
    awaitingReview: 'Не опубликовано: скрыто в рабочей версии, пока лицензированный юрист не одобрит этот текст.',
    partnerArrow: '→',
  },
  fa: {
    priceLater: 'قیمت بعد از ارزیابی رایگان مسیر',
    assessmentFirst: 'اول ارزیابی رایگان مسیر است. فقط وقتی پرداخت می‌کنید که مسیر به تیم شما بخورد.',
    feeOnly: 'فقط هزینه‌ی ما. هزینه‌های دولتی و هزینه‌ی دیگران جداست.',
    canadaLawyer: 'بخش مهاجرتی پرونده را وکیل دارای مجوز انجام می‌دهد. هزینه‌ی وکیل جداست.',
    canadaMilestones: 'هر پرداخت به کار بیزنسی‌ای که تحویل می‌دهیم بسته است، نه به تصمیم IRCC.',
    usAttorney: 'پتیشن را وکیل مهاجرت دارای مجوز در آمریکا آماده و ثبت می‌کند. هزینه‌ی وکیل جداست.',
    included: 'شامل',
    excluded: 'جدا پرداخت می‌شود',
    milestones: 'مراحل پرداخت',
    details: 'جزئیات',
    hideDetails: 'بستن جزئیات',
    duration: 'مدت تقریبی',
    showMilestones: 'دیدن مراحل پرداخت',
    hideMilestones: 'بستن مراحل پرداخت',
    soon: 'به‌زودی',
    soonNote: 'هنوز قیمتی منتشر نشده',
    contact: 'با ما تماس بگیرید',
    guide: 'راهنما',
    seeRoutes: 'دیدن مسیرها',
    layers: { title: 'سه هزینه‌ی جدا', ours: 'هزینه‌ی ما', gov: 'هزینه‌های دولتی', third: 'وکیل، ترجمه، ثبت شرکت' },
    tbdBanner: 'فقط در محیط توسعه: متن‌های [[TBD]] اینجا علامت خورده‌اند و در سایت اصلی نمایش داده نمی‌شوند.',
    awaitingReview: 'منتشر نشده: تا تأیید وکیل دارای مجوز در سایت اصلی پنهان است.',
    partnerArrow: '←',
  },
} satisfies Record<PricingLocale, Record<string, unknown>>;

export type Chrome = (typeof CHROME)['en'];
/** What a card needs; the dev banner stays on the server. */
export type CardChrome = Omit<Chrome, 'tbdBanner'>;

type Guide = { label: string; href: string };

const META: Record<string, { theme: RouteTheme; guides: Record<PricingLocale, Guide[]>; flag?: FlagCode }> = {
  'eu-nordic': {
    theme: themeFor('/europe/finland'),
    guides: {
      en: [{ label: 'Финляндия', href: '/country/finland' }, { label: 'Дания', href: '/country/denmark' }, { label: 'Нидерланды', href: '/europe/netherlands' }],
      fa: [{ label: 'فنلاند', href: '/europe/finland' }, { label: 'دانمارک', href: '/europe/denmark' }, { label: 'هلند', href: '/europe/netherlands' }],
    },
  },
  'eu-spain-italy': {
    theme: themeFor('/europe/spain'),
    guides: {
      en: [{ label: 'Испания', href: '/europe/spain' }, { label: 'Италия', href: '/country/italy' }],
      fa: [{ label: 'اسپانیا', href: '/europe/spain' }, { label: 'ایتالیا', href: '/europe/italy' }],
    },
  },
  'eu-belgium-bulgaria': {
    theme: themeFor('/europe/belgium'),
    guides: {
      en: [{ label: 'Бельгия', href: '/europe/belgium' }, { label: 'Болгария', href: '/europe/bulgaria' }],
      fa: [{ label: 'بلژیک', href: '/europe/belgium' }, { label: 'بلغارستان', href: '/europe/bulgaria' }],
    },
  },
  'tr-tech-visa': { theme: themeFor('/turkey-tech-visa'), guides: { en: [{ label: 'Турция', href: '/country/turkey' }], fa: [{ label: 'ترکیه', href: '/turkey-tech-visa' }] } },
  'ca-pnp': { theme: themeFor('/pnp'), guides: { en: [{ label: 'PNP', href: '/pnp' }], fa: [{ label: 'PNP', href: '/pnp' }] } },
  'ca-alberta-fges': {
    theme: themeFor('/pnp'),
    guides: {
      en: [{ label: 'Альберта — FGES', href: '/pnp/alberta/foreign-graduate-entrepreneur' }],
      fa: [{ label: 'مسیر FGES آلبرتا', href: '/pnp/alberta/foreign-graduate-entrepreneur' }],
    },
  },
  'ca-high-impact': {
    theme: themeFor('/canada-startup-visa'),
    guides: { en: [{ label: 'Пилотная программа', href: '/high-impact-startup-pilot' }], fa: [{ label: 'پایلوت', href: '/high-impact-startup-pilot' }] },
  },
  'us-founder': { theme: themeFor('/usa'), flag: 'us', guides: { en: [{ label: 'USA', href: '/country/usa' }], fa: [{ label: 'آمریکا', href: '/usa' }] } },
  'other-routes': { theme: themeFor('/europe/estonia'), guides: { en: [{ label: 'Какой маршрут мне подходит?', href: '/which-path' }], fa: [{ label: 'کدام مسیر برای من؟', href: '/which-path' }] } },
};

export function groupMeta(key: string, locale: PricingLocale): { theme: RouteTheme; guides: Guide[]; flag?: FlagCode } {
  const m = META[key];
  return m ? { theme: m.theme, guides: m.guides[locale], flag: m.flag } : { theme: themeFor(''), guides: [] };
}

/** The fixed legal line a card must carry, if any. */
export function legalLine(key: string, c: { canadaLawyer: string; usAttorney: string }): string | null {
  if (CANADA_KEYS.includes(key)) return c.canadaLawyer;
  if (key === US_KEY) return c.usAttorney;
  return null;
}
