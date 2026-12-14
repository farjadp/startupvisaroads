// ============================================================================
// lib/silk-road/nav.ts
// v2-only additions to the shared nav data (lib/nav.ts stays as the old
// shell reads it): «خدمات و نحوه‌ی همکاری» → /services follows «درباره‌ی ما»
// in the header's about menu and in the footer's «ما» column (spec 05 §1.2).
// ============================================================================
import type { NavLink } from '@/lib/nav';
import { servicesLabels } from '@/content/fa/silk-road-labels';

export const SERVICES_LINK: NavLink = { href: '/services', label: servicesLabels.crumb };

/** The list with the services link after /about; unchanged when /about is absent or the link is there. */
export function withServicesLink<T extends { href: string }>(links: T[], link: T): T[] {
  const i = links.findIndex((l) => l.href === '/about');
  if (i < 0 || links.some((l) => l.href === link.href)) return links;
  return [...links.slice(0, i + 1), link, ...links.slice(i + 1)];
}
