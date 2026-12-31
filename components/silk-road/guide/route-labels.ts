// ============================================================================
// components/silk-road/guide/route-labels.ts
// The route-progress labels and the header-status lookup every v2 guide
// template shares (03 programme, 02 country overview, 04 specialist guide).
// ============================================================================
import type { RouteLabels } from '@/components/route/RouteProgress';
import { NAV } from '@/lib/nav';
import { NAV_RU } from '@/lib/i18n/ru/shell';

export const SR_ROUTE_LABELS: Partial<RouteLabels> = {
  rail: 'پیشرفت شما در این راهنما',
  railTitle: 'با خواندن هر بخش، پرچم بالاتر می‌رود',
  routeComplete: 'مسیر کامل شد',
  flagRaised: 'پرچم بالا رفت؛ همه‌ی بخش‌ها را دیدید.',
  checkpoints: '{n} از {total} بخش',
  count: '{n} از {total}',
  digits: 'persian',
  font: 'font-sr',
};

/**
 * The English v2 guide: the live English route labels (RouteProgress's
 * defaults) in the Silk font. Only the font is set; the words are the defaults.
 */
export const SR_ROUTE_LABELS_EN: Partial<RouteLabels> = { font: 'font-sr' };

/** The header's status tag for this route (lib/nav.ts), the stamp's first choice. */
export function navStatusFor(path: string, locale: 'fa' | 'en' | 'ru' = 'fa'): string | undefined {
  for (const r of (locale === 'ru' ? NAV_RU : NAV[locale]).regions) for (const l of r.links) if (l.href === path && l.status) return l.status;
  return undefined;
}
