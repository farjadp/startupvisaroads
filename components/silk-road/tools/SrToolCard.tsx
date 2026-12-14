// ============================================================================
// Component: components/silk-road/tools/SrToolCard.tsx
// The one tool card (spec design/silk-road/specs/tools.md §6): a question,
// one line, one button. `inline` sits in a guide or an article body;
// `compact` is the hub's tile. Which tool goes where is decided only by
// lib/silk-road/tool-map. Server component; the link reports the click.
// ============================================================================
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import type { ToolPlacement } from '@/lib/analytics';
import type { ToolTarget } from '@/lib/silk-road/tool-map';
import { toolCardCopy as C, toolsCommon as T } from '@/content/fa/tools';
import SrLatin from '../guide/SrLatin';
import SrToolLink from './SrToolLink';
import { ringMul } from './SrToolParts';

export function toolCardText(target: ToolTarget, routeName?: string): { title: string; body: string; cta: string } {
  if (target.kind === 'check') return { title: C.check.title(routeName ?? ''), body: C.check.body, cta: C.check.cta };
  return C[target.kind];
}

export default function SrToolCard({ target, routeName, placement }: { target: ToolTarget; routeName?: string; placement: ToolPlacement }) {
  const t = toolCardText(target, routeName);
  return (
    <aside aria-label={C.eyebrow} className="not-prose my-8 rounded-sr-panel border-[1.5px] border-sr-saffron/60 bg-sr-blush-tint px-5 py-5 sm:px-6" data-tool-card={target.kind}>
      <p className="text-[12.5px] font-extrabold text-sr-gold-ink">
        {C.eyebrow} · {T.minutes(2)} · {T.free}
      </p>
      <p className="mt-1.5 text-[19px] font-black leading-[1.5] text-sr-mulberry">
        <SrLatin text={t.title} />
      </p>
      <p className="mt-1 text-[14.5px] leading-[1.85] text-sr-mulberry-ink">{t.body}</p>
      <SrToolLink
        href={target.href}
        tool={target.slug ?? target.kind}
        placement={placement}
        className={`mt-3.5 inline-flex min-h-11 items-center gap-2 rounded-full bg-sr-mulberry px-5 py-2.5 text-[14px] font-black text-white no-underline transition-colors duration-150 hover:bg-sr-mulberry-deep ${ringMul}`}
      >
        {t.cta}
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
      </SrToolLink>
    </aside>
  );
}
