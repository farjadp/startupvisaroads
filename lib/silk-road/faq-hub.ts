// ============================================================================
// lib/silk-road/faq-hub.ts
// The /fa/faq hub in v2 (spec 23): Persian-aware search normalisation, the
// token AND match, stable question ids, and the hub's own FAQPage list
// (visible items minus the six a programme page already marks up).
// Pure functions; unit-tested in __tests__/faq-hub.test.ts.
// ============================================================================
import type { FaPage } from '@/lib/fa/content';
import { FAQ_GROUP_SHORT, FAQ_GUIDE_LINKS, FAQ_IDS, FAQ_PRICING_LINK, v2Brand } from '@/content/fa/faq-v2';

/** ي→ی, ك→ک, ة→ه, أإآ→ا, ZWNJ→space, Persian/Arabic digits→Latin, no tashkeel, lower-case, one space. */
export function normalizeFa(s: string): string {
  return s
    .replace(/[ً-ْٰ]/g, '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/[أإآ]/g, 'ا')
    .replace(/‌/g, ' ')
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every query token must occur in the item's text (already normalised). */
export function matches(haystack: string, query: string): boolean {
  const tokens = normalizeFa(query).split(' ').filter(Boolean);
  return tokens.every((t) => haystack.includes(t));
}

export function faqId(groupIndex: number, k: number): string {
  return FAQ_IDS[groupIndex]?.[k] ?? `faq-g${groupIndex + 1}-q${k + 1}`;
}

export type HubItem = {
  id: string;
  /** 1-based, continuous across groups; never renumbered by a filter. */
  n: number;
  q: string;
  a: string;
  search: string;
  guide?: { href: string; label: string };
  pricing?: { href: string; label: string };
};
export type HubGroup = { key: string; anchor: string; heading: string; short: string; items: HubItem[] };

export function hubGroups(page: FaPage): HubGroup[] {
  let n = 0;
  return (page.faqGroups ?? []).map((g, gi) => ({
    key: `g${gi + 1}`,
    anchor: `faq-${gi + 1}`,
    heading: g.heading,
    short: FAQ_GROUP_SHORT[gi] ?? g.heading,
    items: g.faqs.map((f, k) => {
      const id = faqId(gi, k);
      const q = v2Brand(f.q);
      const a = v2Brand(f.a);
      n += 1;
      return {
        id,
        n,
        q,
        a,
        search: normalizeFa(`${q} ${a} ${g.heading}`),
        ...(FAQ_GUIDE_LINKS[id] ? { guide: FAQ_GUIDE_LINKS[id] } : {}),
        ...(FAQ_PRICING_LINK[id] ? { pricing: FAQ_PRICING_LINK[id] } : {}),
      };
    }),
  }));
}

/** FAQPage for the hub: what the page shows, minus the six duplicates (spec 23 Q1). */
export function hubSchemaFaqs(groups: HubGroup[]): { q: string; a: string }[] {
  return groups.flatMap((g) => g.items.filter((i) => !i.guide).map((i) => ({ q: i.q, a: i.a })));
}
