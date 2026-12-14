'use client';

// ============================================================================
// Component: components/silk-road/home/SrRule.tsx
// The gold line under the numbered steps. Draws once from the reading edge
// (right, in RTL) when it scrolls into view; scaleX only. Same markup on the
// server and the client, reduced motion makes the draw instant.
// ============================================================================
import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export default function SrRule({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      className={`block origin-right bg-sr-gold ${className ?? ''}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={reduced ? { duration: 0 } : { duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    />
  );
}
