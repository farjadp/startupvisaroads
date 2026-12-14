'use client';

// ============================================================================
// Component: components/silk-road/guide/SrInView.tsx
// Marks its element data-inview="true" the first time a third of it is on
// screen, once. Children animate with CSS keyed on the group
// (group-data-[inview=true]/inview:…), so the content is in the HTML and in
// its final place before hydration; only the entry motion waits for the
// scroll. Under reduced motion the children carry motion-reduce:animate-none.
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';

export default function SrInView({ as: Tag = 'div', className, children }: { as?: 'div' | 'ol' | 'figure'; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return React.createElement(Tag, { ref, 'data-inview': seen ? 'true' : 'false', className: `group/inview ${className ?? ''}` }, children);
}
