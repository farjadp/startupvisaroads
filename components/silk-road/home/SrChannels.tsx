// ============================================================================
// Component: components/silk-road/home/SrChannels.tsx
// «پنج راه برای رسیدن به ما» on the v2 home (Farjad's review, 14 Dec 2026):
// five cards, each with its own mark in a plain rounded tile (no arches),
// a plain line, and a clear action button. Cards come in one after another
// (Reveal) and lift a little on hover; reduced motion keeps them still.
// The whole card is the link, so the button is its visible label, not a
// second link. Copy: content/fa/silk-road-home.ts → channels.
// locale="en": content/silk-road/home-en.ts → channelsEn (adds an email card,
// a plain mailto: link), arrows and nudges that point right.
// ============================================================================
import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, CalendarCheck, Mail, Map, Phone, Presentation, Send, type LucideIcon } from 'lucide-react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import type { HomeChannel } from '@/content/fa/silk-road-home';
import type { EnChannel } from '@/content/silk-road/home-en';

const ICONS: Record<HomeChannel['icon'] | EnChannel['icon'], LucideIcon> = {
  email: Mail,
  telegram: Send,
  phone: Phone,
  map: Map,
  booking: CalendarCheck,
  webinar: Presentation,
};

const card =
  'group flex h-full min-h-[17rem] flex-col rounded-sr-card border border-sr-line-light bg-sr-blush-tint p-6 shadow-sr-card transition-[transform,box-shadow,border-color,background-color] duration-200 ease-out hover:border-sr-saffron hover:bg-white hover:shadow-sr-card-hover motion-safe:hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';

export default function SrChannels({ items, locale = 'fa' }: { items: (HomeChannel | EnChannel)[]; locale?: 'fa' | 'en' | 'ru' }) {
  const en = locale !== 'fa';
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((c, i) => {
        const Icon = ICONS[c.icon];
        const Arrow = en ? (c.external ? ArrowUpRight : ArrowRight) : c.external ? ArrowUpLeft : ArrowLeft;
        const mail = c.cta.href.startsWith('mailto:');
        const inner = (
          <>
            {/* The mark: a navy rounded square with a thin gold hairline, the icon in saffron. */}
            <span aria-hidden="true" className="relative mb-6 grid size-14 place-items-center rounded-2xl border border-sr-saffron/60 bg-sr-mulberry text-sr-saffron transition-colors duration-200 group-hover:bg-sr-mulberry-deep">
              <Icon className="h-6 w-6" strokeWidth={1.75} />
            </span>
            <h3 className="text-lg font-black leading-[1.6] text-sr-mulberry">{c.title}</h3>
            <p className="mt-2 text-sm leading-7 text-sr-ink-muted">{c.body}</p>
            <span className="mt-auto pt-6">
              <span className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-sr-mulberry px-4 text-sm font-extrabold text-sr-mulberry transition-colors duration-200 group-hover:border-sr-saffron group-hover:bg-sr-saffron group-hover:text-sr-mulberry-deep">
                {/* A phone number has no strong direction of its own; keep it left to right. */}
                <bdi dir={c.icon === 'phone' ? 'ltr' : undefined}>{c.cta.label}</bdi>
                <Arrow
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform duration-150 ${en ? 'motion-safe:group-hover:translate-x-1' : 'motion-safe:group-hover:-translate-x-1'}`}
                />
              </span>
            </span>
          </>
        );
        return (
          <Reveal key={c.title} as="li" delay={i * 0.08}>
            {mail ? (
              <a href={c.cta.href} className={card}>
                {inner}
              </a>
            ) : c.external ? (
              <a href={c.cta.href} target="_blank" rel="noopener noreferrer" className={card}>
                {inner}
              </a>
            ) : (
              <Link href={c.cta.href} className={card}>
                {inner}
              </Link>
            )}
          </Reveal>
        );
      })}
    </ul>
  );
}
