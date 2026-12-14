'use client';
// ============================================================================
// Component: components/silk-road/tools/SrToolClicks.tsx
// Reports clicks on the article's inline tool card (HTML inside the
// sanitised body, data-tool-link) as tool_card_click, placement "article".
// One delegated listener; renders nothing.
// ============================================================================
import { useEffect } from 'react';
import { trackToolCard } from '@/lib/analytics';

export default function SrToolClicks({ bodyId }: { bodyId: string }) {
  useEffect(() => {
    const body = document.getElementById(bodyId);
    if (!body) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[data-tool-link]');
      if (!a) return;
      trackToolCard({ tool: a.getAttribute('data-tool-link') ?? '', placement: 'article', href: a.getAttribute('href') ?? '' });
    };
    body.addEventListener('click', onClick);
    return () => body.removeEventListener('click', onClick);
  }, [bodyId]);
  return null;
}
