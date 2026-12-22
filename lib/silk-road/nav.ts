// ============================================================================
// lib/silk-road/nav.ts
// v2-only additions to the shared nav data (lib/nav.ts stays as the old
// shell reads it): «خدمات و نحوه‌ی همکاری» → /services follows «درباره‌ی ما»
// in the header's about menu and in the footer's «ما» column (spec 05 §1.2).
// ============================================================================
import type { NavLink } from '@/lib/nav';
import type { NAV } from '@/lib/nav';
import { servicesLabels } from '@/content/fa/silk-road-labels';

export const SERVICES_LINK: NavLink = { href: '/services', label: servicesLabels.crumb };

/** The list with the services link after /about; unchanged when /about is absent or the link is there. */
export function withServicesLink<T extends { href: string }>(links: T[], link: T): T[] {
  const i = links.findIndex((l) => l.href === '/about');
  if (i < 0 || links.some((l) => l.href === link.href)) return links;
  return [...links.slice(0, i + 1), link, ...links.slice(i + 1)];
}

/**
 * Links the v2 footer leaves out. «اسرائیل (باز نیست)»: a closed route has no
 * place in a sitemap column; the guide stays reachable from /fa/destinations.
 * lib/nav.ts keeps it for the live footer.
 */
export const V2_FOOTER_HIDDEN: readonly string[] = ['/israel'];

/** The list without the links the v2 footer leaves out. */
export function withoutFooterHidden<T extends { href: string }>(links: T[]): T[] {
  return links.filter((l) => !V2_FOOTER_HIDDEN.includes(l.href));
}

/** «ابزارها» → /tools (spec tools.md §1): v2 only, so added here and not in lib/nav.ts. */
export const TOOLS_LINK: NavLink = { href: '/tools', label: 'ابزارها' };

/** «ارزیابی ایده» → /idea-assessment: v2 only, Persian only. In the header's start panel and the footer's start column. */
export const IDEA_LINK: NavLink = { href: '/idea-assessment', label: 'ارزیابی ایده‌ی استارتاپ' };

/** A footer list with the idea assessment after /mentorship; unchanged when /mentorship is absent or the link is there. */
export function withIdeaLink<T extends { href: string }>(links: T[], link: T): T[] {
  const i = links.findIndex((l) => l.href === '/mentorship');
  if (i < 0 || links.some((l) => l.href === link.href)) return links;
  return [...links.slice(0, i + 1), link, ...links.slice(i + 1)];
}

/** The header's top items with «ابزارها» after the destinations menu; unchanged if it is there. */
export function withToolsTop<T extends { kind: string; href?: string }>(top: T[], item: T): T[] {
  if (top.some((t) => t.href === item.href)) return top;
  const i = top.findIndex((t) => t.kind === 'destinations');
  return [...top.slice(0, i + 1), item, ...top.slice(i + 1)];
}

/** A footer list with «ابزارها» after /which-path; unchanged when /which-path is absent or the link is there. */
export function withToolsLink<T extends { href: string }>(links: T[], link: T): T[] {
  const i = links.findIndex((l) => l.href === '/which-path');
  if (i < 0 || links.some((l) => l.href === link.href)) return links;
  return [...links.slice(0, i + 1), link, ...links.slice(i + 1)];
}

/** The v2 header's top items: /services in the about menu, «ابزارها» after the destinations menu. */
export function v2Top(top: (typeof NAV)['fa']['top']): (typeof NAV)['fa']['top'] {
  return withToolsTop(
    top.map((t) => (t.kind === 'menu' ? { ...t, links: withServicesLink(t.links, SERVICES_LINK) } : t)),
    { kind: 'link' as const, ...TOOLS_LINK },
  );
}

/** The v2 header's nav: v2Top, and the start panel's line describes the route map, not the seven-question quiz. */
export function v2Nav<T extends (typeof NAV)['fa']>(nav: T): T {
  const quiz = nav.start?.quiz;
  return {
    ...nav,
    top: v2Top(nav.top),
    ...(quiz ? { start: { ...nav.start, links: [IDEA_LINK, ...nav.start.links.filter((l) => l.href !== IDEA_LINK.href)], quiz: { ...quiz, body: 'همه‌ی مسیرها در یک نقشه: پاسپورت، زبان و پولتان را تنظیم کنید و ببینید کدام باز است و چرا.' } } } : {}),
  };
}
