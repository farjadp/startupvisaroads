// ============================================================================
// components/silk-road/guide/route-labels.ts
// The route-progress labels and the header-status lookup every v2 guide
// template shares (03 programme, 02 country overview, 04 specialist guide).
// ============================================================================
import type { RouteLabels } from '@/components/route/RouteProgress';
import { NAV } from '@/lib/nav';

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

/** The header's status tag for this route (lib/nav.ts), the stamp's first choice. */
export function navStatusFor(path: string): string | undefined {
  for (const r of NAV.fa.regions) for (const l of r.links) if (l.href === path && l.status) return l.status;
  return undefined;
}
