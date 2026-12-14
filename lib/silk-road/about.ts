// ============================================================================
// lib/silk-road/about.ts
// v2-only copy fix for /fa/about (decision for template 19): the live copy
// counts the quiz questions («شش سؤال»); v2's /which-path is a route map, so
// the line describes the map, in the v2 nav's words. The live page is unchanged.
// // در انتظار تأیید فرشاد
// ============================================================================
import type { FaPage } from '@/lib/fa/content';

/** Replaces «رایگان، شش سؤال» in the «how we work» paragraph. */
export const ABOUT_MAP_LINE = 'رایگان، روی نقشه‌ای که همه‌ی مسیرها را کنار هم نشان می‌دهد';

export function aboutPageV2(page: FaPage): FaPage {
  return {
    ...page,
    sections: page.sections.map((s) => ({
      ...s,
      body: s.body.map((b) => b.replace('رایگان، شش سؤال', ABOUT_MAP_LINE)),
    })),
  };
}
