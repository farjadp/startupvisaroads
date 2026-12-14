// ============================================================================
// lib/silk-road/about.ts
// v2-only copy fix for /fa/about (decision for template 19): the route quiz
// has seven questions, the live copy says six. The live page is unchanged.
// ============================================================================
import type { FaPage } from '@/lib/fa/content';

export function aboutPageV2(page: FaPage): FaPage {
  return {
    ...page,
    sections: page.sections.map((s) => ({
      ...s,
      body: s.body.map((b) => b.replace('رایگان، شش سؤال', 'رایگان، هفت سؤال')),
    })),
  };
}
