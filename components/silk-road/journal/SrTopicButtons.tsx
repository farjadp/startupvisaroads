// ============================================================================
// Component: components/silk-road/journal/SrTopicButtons.tsx
// «موضوعات سریع» (spec 16 §5f): a GET form with one button per computed
// country (name="q"), never links, so no crawlable search URL is created.
// Category and sort are kept. The count is the number of live articles.
// ============================================================================
import React from 'react';
import { toPersianDigits } from '@/lib/fa/format';
import type { QuickTopic } from '@/lib/silk-road/journal';
import { journalWords as w, focusNavy } from './ui';

export default function SrTopicButtons({ topics, hidden, center = false }: { topics: QuickTopic[]; hidden: Record<string, string>; center?: boolean }) {
  if (topics.length === 0) return null;
  return (
    <form action="/fa/blog" method="get" aria-label={w.quickTopics} className={`flex flex-wrap gap-2 ${center ? 'justify-center' : ''}`}>
      {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      {topics.map((t) => (
        <button
          key={t.key}
          type="submit"
          name="q"
          value={t.name}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border border-sr-line-light bg-white px-3 py-[5px] text-[12.5px] font-extrabold text-sr-navy transition-colors duration-150 hover:border-sr-gold-dark md:min-h-[34px] ${focusNavy}`}
        >
          {t.name}
          <span className="font-sr-num text-[11px] text-sr-gold-ink">{toPersianDigits(t.count)}</span>
        </button>
      ))}
    </form>
  );
}
