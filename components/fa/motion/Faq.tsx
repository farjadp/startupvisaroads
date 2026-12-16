'use client';

// Accordion with real height animation and a rotating mark. Only one open per
// group so the reader keeps their place; the summary stays a real button.
//
// `variant="silk"` is the website v2 (C04 Silk Road) look (Stitch .sr-faq-list):
// one column, hairlines, a Fraunces + rotating to × (transform only). The default ("ink") renders exactly as before.
import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import { Link } from '@/navigation';
import type { FaCta, FaFaq } from '@/lib/fa/content';

/** Silk only: `more` adds one internal link under the answer (the v2 home). FAQPage JSON-LD still carries q and a. */
type Item = FaFaq & { more?: FaCta };

export default function Faq({
  items,
  idPrefix = 'q',
  variant = 'ink',
  headingLevel = 'h3',
  defaultOpen = null,
  onOpen,
  look = 'list',
  dir = 'rtl',
}: {
  items: Item[];
  idPrefix?: string;
  variant?: 'ink' | 'silk';
  /** Silk only: the programme page keeps the live h4 questions (search parity); `div`: the English article, whose live questions are not headings. */
  headingLevel?: 'h3' | 'h4' | 'div';
  /** Silk only: the question open on first paint. Every answer is in the HTML either way. */
  defaultOpen?: number | null;
  /** Silk only: called when a question opens (the programme page completes its FAQ stop). */
  onOpen?: () => void;
  /** Silk only: `cards` (article page, spec 12 §3) sizes in em so it follows the text-size control. */
  look?: 'list' | 'cards';
  /** Silk only: `ltr` (the English v2 guide) points the «more» arrow right. */
  dir?: 'rtl' | 'ltr';
}) {
  const [open, setOpen] = useState<number | null>(variant === 'silk' ? defaultOpen : null);
  const reduced = useReducedMotion();
  if (variant === 'silk')
    return (
      <SilkFaq
        items={items}
        idPrefix={idPrefix}
        open={open}
        setOpen={(k) => {
          setOpen(k);
          if (k !== null) onOpen?.();
        }}
        reduced={reduced === true}
        Heading={headingLevel}
        cards={look === 'cards'}
        ltr={dir === 'ltr'}
      />
    );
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
  Heading,
  cards,
  ltr,
}: {
  cards: boolean;
  ltr: boolean;
  items: Item[];
  idPrefix: string;
  open: number | null;
  setOpen: (k: number | null) => void;
  reduced: boolean;
  Heading: 'h3' | 'h4' | 'div';
}) {
  const ease = [0.16, 1, 0.3, 1] as const;
  // Stitch .sr-faq-list: a mulberry rule on top, hairlines between, 17px / 800
  // questions, a Fraunces + that turns to ×, 14px answers.
  return (
    <div className={cards ? 'flex flex-col gap-3' : 'flex flex-col border-t border-sr-mulberry'}>
      {items.map((f, k) => {
        const isOpen = open === k;
        const id = `${idPrefix}-${k}`;
        return (
          <div
            key={f.q}
            className={
              cards
                ? `rounded-sr-card border px-5 transition-colors duration-150 ${isOpen ? 'border-sr-saffron bg-white' : 'border-sr-line-light bg-sr-blush-tint'}`
                : 'border-b border-sr-mulberry/25'
            }
          >
            <Heading>
              <button
                type="button"
                id={`${id}-q`}
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? null : k)}
                className="group flex min-h-11 w-full items-center justify-between gap-4 py-[18px] text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
              >
                <span className={`${cards ? 'text-[1em]' : 'text-[17px]'} font-extrabold leading-[1.7] text-sr-mulberry`}>{f.q}</span>
                <motion.span
                  aria-hidden
                  // The + is CSS content, not text, so the h3's text stays the question alone (search parity).
                  className={`grid h-8 w-8 shrink-0 place-items-center font-sr-num text-2xl font-semibold leading-none before:content-['+'] ${cards ? 'text-sr-gold-ink' : 'text-sr-mulberry'}`}
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={reduced ? { duration: 0 } : { duration: 0.25, ease }}
                />
              </button>
            </Heading>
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
                <p className={`max-w-[60ch] pb-[18px] ${cards ? 'text-[0.95em] leading-[1.9]' : 'text-sm leading-[1.85]'} text-sr-mulberry-ink transition-opacity duration-[250ms] motion-reduce:transition-none ${isOpen ? 'opacity-100' : 'opacity-0'}`}>{f.a}</p>
                {f.more && (
                  <Link
                    href={f.more.href}
                    className="group mb-[18px] inline-flex min-h-11 items-center gap-2 border-b border-sr-mulberry text-sm font-bold text-sr-mulberry transition-colors duration-200 hover:border-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
                  >
                    {f.more.label}
                    {ltr ? (
                      <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-1" />
                    ) : (
                      <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
                    )}
                  </Link>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
