'use client';

// Accordion with real height animation and a rotating mark. Only one open per
// group so the reader keeps their place; the summary stays a real button.
//
// `variant="silk"` is the website v2 (C04 Silk Road) look: navy on mist, two
// columns from md up, the mark rotating + to × with its colours set by class
// (transform only). The default ("ink") renders exactly as before.
import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Plus } from 'lucide-react';
import type { FaFaq } from '@/lib/fa/content';

export default function Faq({ items, idPrefix = 'q', variant = 'ink' }: { items: FaFaq[]; idPrefix?: string; variant?: 'ink' | 'silk' }) {
  const [open, setOpen] = useState<number | null>(null);
  const reduced = useReducedMotion();
  if (variant === 'silk') return <SilkFaq items={items} idPrefix={idPrefix} open={open} setOpen={setOpen} reduced={reduced === true} />;
  return (
    <div className="border-t border-[#1a1a1a]/20">
      {items.map((f, k) => {
        const isOpen = open === k;
        const id = `${idPrefix}-${k}`;
        return (
          <div key={f.q} className="border-b border-[#1a1a1a]/20">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={id}
              onClick={() => setOpen(isOpen ? null : k)}
              className="w-full py-6 flex items-start justify-between gap-6 text-start group"
            >
              <span className={`font-estedad font-bold text-xl leading-snug transition-colors ${isOpen ? 'text-[#1a1a1a]' : 'text-[#1a1a1a]/85 group-hover:text-[#1a1a1a]'}`}>{f.q}</span>
              <motion.span
                aria-hidden
                className="shrink-0 mt-1 w-8 h-8 border border-[#1a1a1a] grid place-items-center"
                animate={{ rotate: isOpen ? 45 : 0, backgroundColor: isOpen ? '#1a1a1a' : 'rgba(0,0,0,0)', color: isOpen ? '#CCFF00' : '#1a1a1a' }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <Plus className="w-4 h-4" />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={id}
                  key="body"
                  initial={reduced ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pb-7 text-[#1a1a1a]/75 leading-[1.9] max-w-3xl">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/**
 * The answers stay in the server HTML (collapsed to zero height and
 * `visibility: hidden`), so every answer is crawlable, like the FAQPage
 * JSON-LD that carries them. Open and close animate the height over 250 ms
 * (grid rows) with a fade; reduced motion swaps instantly.
 */
function SilkFaq({
  items,
  idPrefix,
  open,
  setOpen,
  reduced,
}: {
  items: FaFaq[];
  idPrefix: string;
  open: number | null;
  setOpen: (k: number | null) => void;
  reduced: boolean;
}) {
  const ease = [0.16, 1, 0.3, 1] as const;
  return (
    <div className="grid grid-cols-1 items-start gap-x-10 md:grid-cols-2">
      {items.map((f, k) => {
        const isOpen = open === k;
        const id = `${idPrefix}-${k}`;
        return (
          <div key={f.q} className="border-b border-sr-navy/15">
            <h3>
              <button
                type="button"
                id={`${id}-q`}
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? null : k)}
                className="group flex min-h-11 w-full items-start justify-between gap-6 py-6 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-navy"
              >
                <span className="font-estedad text-lg font-bold leading-8 text-sr-navy">{f.q}</span>
                <motion.span
                  aria-hidden
                  className={`mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors duration-150 ${
                    isOpen ? 'border-sr-navy bg-sr-navy text-sr-gold' : 'border-sr-navy/40 text-sr-navy group-hover:border-sr-navy'
                  }`}
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={reduced ? { duration: 0 } : { duration: 0.25, ease }}
                >
                  <Plus className="h-4 w-4" />
                </motion.span>
              </button>
            </h3>
            {/* Height animates with grid-template-rows 0fr → 1fr (250 ms); visibility
                flips at the end of the close so a closed answer is out of the
                tab order and the accessibility tree. Instant under reduced motion. */}
            <div
              id={id}
              role="region"
              aria-labelledby={`${id}-q`}
              className={`grid transition-[grid-template-rows,visibility] duration-[250ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                isOpen ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <p className={`max-w-3xl pb-7 leading-[1.9] text-sr-navy/80 transition-opacity duration-[250ms] motion-reduce:transition-none ${isOpen ? 'opacity-100' : 'opacity-0'}`}>{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
