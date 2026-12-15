'use client';

// ============================================================================
// Component: components/silk-road/guide/SrFaqList.tsx
// One FAQ group on the programme page: the shared Silk accordion
// (components/fa/motion/Faq, variant "silk") with the questions at the
// level the live page uses (h4 under a group's h3, h3 when ungrouped).
// Opening a question completes the FAQ stop on the route, as opening a
// <details> does on the live page. Answers stay in the HTML when closed.
// ============================================================================
import React from 'react';
import type { FaFaq } from '@/lib/fa/content';
import Faq from '@/components/fa/motion/Faq';
import { useRoute } from '@/components/route/RouteProgress';

export default function SrFaqList({
  items,
  idPrefix,
  headingLevel,
  defaultOpen,
  done = 'خواندید: سؤالات متداول',
  dir = 'rtl',
}: {
  items: FaFaq[];
  idPrefix: string;
  headingLevel: 'h3' | 'h4';
  defaultOpen?: number | null;
  /** The toast when the FAQ stop completes (content/silk-road/guide.ts faq.done). */
  done?: string;
  dir?: 'rtl' | 'ltr';
}) {
  const { complete } = useRoute();
  return (
    <Faq
      variant="silk"
      items={items}
      idPrefix={idPrefix}
      headingLevel={headingLevel}
      defaultOpen={defaultOpen ?? null}
      onOpen={() => complete('faq', done)}
      dir={dir}
    />
  );
}
