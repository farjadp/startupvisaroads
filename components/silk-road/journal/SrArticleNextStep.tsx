// ============================================================================
// Component: components/silk-road/journal/SrArticleNextStep.tsx
// The single closing block of a Persian article (Farjad, 1 Jan 2027: the
// navy contact card and the gold band did the same job; keep one, make it
// actionable). Three step cards — free route assessment, a consultation,
// talk to the team — on a dashed route a gold dot travels along, the contact
// row, and the recommended service / route guide as a quiet last row (their
// h3 and links stay, so no internal link is lost).
//
// It carries data-sr-no-band: SrCtaBand hides itself on a page that has it,
// so the page closes once. CSS-only motion, off under reduced motion.
// ============================================================================
import React from 'react';
import { CalendarDays, Compass, MessageCircle, Phone, Send, Users } from 'lucide-react';
import { Link } from '@/navigation';
import SrTrackedLink from '@/components/silk-road/SrTrackedLink';
import { MAIN_CONTACT } from '@/content/contact';
import { nextStep } from '@/content/fa/article-next-step';
import { focusGold } from './ui';

type Props = {
  service: { title: string; desc: string; path: string };
  serviceBadge: string;
  guide?: { href: string; label: string } | null;
};

const ICONS = [Compass, CalendarDays, Users] as const;

export default function SrArticleNextStep({ service, serviceBadge, guide }: Props) {
  return (
    <section
      data-sr-no-band=""
      aria-labelledby="sr-next-step-title"
      className="group/next relative overflow-hidden rounded-sr-panel bg-sr-navy p-6 text-white md:p-10"
    >
      {/* Soft gold glow, drifting slowly */}
      <span aria-hidden="true" className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-sr-saffron/20 blur-3xl motion-safe:animate-sr-drift" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-32 -start-16 h-72 w-72 rounded-full bg-sr-saffron/10 blur-3xl" />

      <div className="relative">
        <p className="text-[12.5px] font-extrabold text-sr-saffron-soft motion-safe:animate-fade-up">{nextStep.eyebrow}</p>
        <h2 id="sr-next-step-title" className="mt-1 text-[clamp(26px,3.2vw,38px)] font-black leading-[1.35] motion-safe:animate-fade-up">
          {nextStep.title}
        </h2>
        <p className="mt-2 max-w-[60ch] text-[15px] leading-[1.9] text-white/80">{nextStep.body}</p>

        {/* The route: three stations, a dashed line, a travelling dot (md and up) */}
        <div className="relative mt-8">
          <div aria-hidden="true" className="relative mb-4 hidden h-4 md:block">
            <span className="absolute inset-x-[16.6%] top-1/2 block h-0 origin-right border-t-2 border-dashed border-sr-saffron/60 motion-safe:animate-sr-route-x" />
            {['start-[16.6%]', 'start-1/2', 'start-[83.4%]'].map((at) => (
              <span key={at} className={`absolute ${at} top-1/2 h-3 w-3 -translate-y-1/2 translate-x-1/2 rounded-full border-2 border-sr-saffron bg-sr-navy`} />
            ))}
            <span className="absolute inset-x-[16.6%] top-1/2 h-0">
              <span className="absolute inset-0 motion-safe:animate-sr-travel">
                <span className="absolute start-0 top-0 h-[14px] w-[14px] -translate-y-1/2 translate-x-1/2 rounded-full bg-sr-saffron shadow-[0_0_0_6px_rgba(201,161,91,0.25)]" />
              </span>
            </span>
          </div>

          <ol className="relative grid gap-4 md:grid-cols-3">
            {nextStep.steps.map((s, i) => {
              const Icon = ICONS[i];
              const primary = i === 0;
              return (
                <li key={s.href} className="motion-safe:animate-fade-up">
                  <SrTrackedLink
                    href={s.href}
                    area="cta"
                    locale="fa"
                    label={s.label}
                    className={`group/step flex h-full flex-col items-start gap-3 rounded-sr-panel border p-5 transition-all duration-200 motion-safe:hover:-translate-y-1 ${
                      primary
                        ? 'border-sr-saffron bg-sr-saffron text-sr-deep hover:bg-sr-saffron-soft'
                        : 'border-white/20 bg-white/[0.06] text-white hover:border-sr-saffron hover:bg-white/10'
                    } ${focusGold}`}
                  >
                    <span className="flex w-full items-center justify-between">
                      <span
                        className={`grid h-11 w-11 place-items-center rounded-full ${primary ? 'bg-sr-deep text-sr-saffron' : 'bg-sr-saffron/15 text-sr-saffron-soft'}`}
                      >
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <span aria-hidden="true" className={`text-xs font-black ${primary ? 'text-sr-deep/60' : 'text-white/40'}`}>
                        {s.n}
                      </span>
                    </span>
                    <span className="text-[17px] font-black leading-[1.5]">{s.label}</span>
                    <span className={`text-[13px] leading-[1.8] ${primary ? 'text-sr-deep/80' : 'text-white/70'}`}>{s.sub}</span>
                    <span className={`mt-auto inline-flex items-center gap-1.5 text-[13px] font-black ${primary ? 'text-sr-deep' : 'text-sr-saffron-soft'}`}>
                      {s.cta}
                      <span aria-hidden="true" className="transition-transform duration-150 motion-safe:group-hover/step:-translate-x-1">←</span>
                    </span>
                  </SrTrackedLink>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Contact row */}
        <ul aria-label={nextStep.contactLabel} className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-white/75">
          <li>
            <a href={MAIN_CONTACT.tel} className={`inline-flex min-h-11 items-center gap-2 hover:text-sr-saffron-soft ${focusGold}`}>
              <Phone aria-hidden="true" className="h-4 w-4" />
              <bdi dir="ltr">{MAIN_CONTACT.phone}</bdi>
            </a>
          </li>
          <li>
            <a href={MAIN_CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 hover:text-sr-saffron-soft ${focusGold}`}>
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              واتساپ
            </a>
          </li>
          <li>
            <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 hover:text-sr-saffron-soft ${focusGold}`}>
              <Send aria-hidden="true" className="h-4 w-4" />
              <bdi dir="ltr">{MAIN_CONTACT.telegramHandle}</bdi>
            </a>
          </li>
        </ul>

        {/* Recommended service and route guide */}
        <div className="mt-4 flex flex-col gap-3 border-t border-white/15 pt-4 text-sm md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <p className="text-[12.5px] font-extrabold text-sr-saffron-soft">{serviceBadge}</p>
            <h3 className="mt-0.5 text-base font-black">
              <Link href={service.path} className={`inline-flex min-h-11 items-center gap-2 rounded-sm underline decoration-sr-saffron underline-offset-4 hover:text-sr-saffron-soft ${focusGold}`}>
                {service.title} <span aria-hidden="true">←</span>
              </Link>
            </h3>
            <p className="max-w-[60ch] leading-[1.9] text-white/75">{service.desc}</p>
          </div>
          {guide && (
            <Link href={guide.href} className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm font-extrabold text-sr-saffron-soft underline underline-offset-4 hover:text-white ${focusGold}`}>
              {guide.label} <span aria-hidden="true">←</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
