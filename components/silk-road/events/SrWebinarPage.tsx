// ============================================================================
// Component: components/silk-road/events/SrWebinarPage.tsx
// Template 20, /fa/webinar (spec 15-20 §20), designed without a Stitch frame
// from the shared pieces: the navy band masthead, a white ticket with the
// date and city clocks, the live links as outline pills, the agenda beside
// the registration form, the recordings as a card grid, the Telegram pair.
// Copy and data: content/fa/webinar.ts, word for word. The page route keeps
// the Event JSON-LD; this component adds none.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { webinar, LIVE_LINKS, PAST_MEETUPS, PLAYLIST_URL } from '@/content/fa/webinar';
import { toPersianDigits } from '@/lib/fa/format';
import Reveal from '@/components/fa/motion/Reveal';
import SrMasthead from '../SrMasthead';
import { goldPill, outlinePill, textLink } from '../buttons';
import { SrMeetupTicket, SrWebinarForm } from './SrWebinarLive';

const SECTION = 'px-4 py-12 md:px-[5.5%] md:py-16';
const WRAP = 'mx-auto max-w-sr-wide';
const H2 = 'text-[26px] font-black leading-[1.4] text-sr-mulberry md:text-[30px]';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
const listId = PLAYLIST_URL.split('list=')[1];

export default function SrWebinarPage() {
  const w = webinar;
  const live = LIVE_LINKS.filter((l) => l.href);
  return (
    <div className="font-sr">
      <SrMasthead
        crumbs={[{ label: 'خانه', href: '/' }, { label: w.hero.kicker }]}
        titleId="webinar-title"
        title={
          <>
            {w.hero.headline[0]} <span className="text-sr-saffron">{w.hero.headline[1]}</span>
          </>
        }
        sub={w.hero.sub}
      />

      {/* Ticket: number, eyebrow, the two buttons, then date / clocks */}
      <section aria-labelledby="webinar-when" className={`${SECTION} border-b border-sr-line-light bg-sr-blush-tint`}>
        <div className={WRAP}>
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="inline-flex rounded-full bg-sr-saffron px-3 py-1 text-[12.5px] font-black text-sr-mulberry-deep">دورهمی شماره‌ی {toPersianDigits(w.number)}</p>
              <p id="webinar-when" className="mt-2 text-[14px] font-bold text-sr-gold-ink">
                {w.hero.eyebrow}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href="#register" className={goldPill}>
                {w.hero.cta}
              </a>
              <a href="#archive" className={outlinePill}>
                {w.hero.archive}
              </a>
            </div>
          </div>
          <SrMeetupTicket />
        </div>
      </section>

      {/* Live links */}
      {live.length > 0 && (
        <section aria-labelledby="webinar-live" className={`${SECTION} bg-white`}>
          <Reveal className={`${WRAP} grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-12`}>
            <div>
              <h2 id="webinar-live" className={H2}>
                {w.live.heading}
              </h2>
              <p className="mt-3 max-w-[62ch] leading-[1.9] text-sr-ink">{w.live.body}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {live.map((l) => (
                <a key={l.key} href={l.href as string} {...ext} className={outlinePill}>
                  {l.label}
                </a>
              ))}
              <a href="#register" className={goldPill}>
                {w.live.meet}
              </a>
            </div>
          </Reveal>
        </section>
      )}

      {/* Agenda + who, beside the form */}
      <section className={`${SECTION} border-t border-sr-line-light bg-white`}>
        <div className={`${WRAP} grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-14`}>
          <div>
            <h2 className={H2}>{w.agenda.heading}</h2>
            <ol className="mt-6 border-t border-sr-line-light">
              {w.agenda.items.map((it, i) => (
                <li key={it.title} className="grid grid-cols-[auto_1fr] gap-5 border-b border-sr-line-light py-6">
                  <span aria-hidden="true" className="font-sr-num text-[30px] font-bold leading-none text-sr-saffron">
                    {toPersianDigits(String(i + 1).padStart(2, '0'))}
                  </span>
                  <div>
                    <h3 className="text-[19px] font-black text-sr-mulberry">{it.title}</h3>
                    <p className="mt-1.5 leading-[1.9] text-sr-ink">{it.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <h2 className={`${H2} mt-12`}>{w.who.heading}</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {w.who.items.map((it) => (
                <li key={it} className="flex gap-3 rounded-sr-card border border-sr-line-light bg-sr-blush-tint p-4 leading-[1.8] text-sr-ink">
                  <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sr-saffron" />
                  {it}
                </li>
              ))}
            </ul>
          </div>

          <div id="register" className="scroll-mt-28">
            <div className="rounded-sr-ticket border border-sr-line-light bg-white p-6 shadow-sr-panel md:p-8 lg:sticky lg:top-28">
              <SrWebinarForm />
            </div>
          </div>
        </div>
      </section>

      {/* Recordings */}
      <section id="archive" aria-labelledby="webinar-archive" className={`${SECTION} scroll-mt-20 border-y border-sr-line-light bg-sr-blush-tint`}>
        <div className={WRAP}>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 id="webinar-archive" className={H2}>
                {w.archive.heading}
              </h2>
              <p className="mt-2 max-w-[62ch] leading-[1.9] text-sr-ink">{w.archive.sub}</p>
            </div>
            <a href={PLAYLIST_URL} {...ext} className={textLink}>
              {w.archive.all}
            </a>
          </div>
          <ul className="mt-8 grid gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {PAST_MEETUPS.map((m) => (
              <li key={m.id}>
                <a
                  href={`https://www.youtube.com/watch?v=${m.id}&list=${listId}`}
                  {...ext}
                  className="group block h-full overflow-hidden rounded-sr-card border border-sr-line-light bg-white shadow-sr-card transition-shadow duration-150 hover:shadow-sr-card-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry"
                >
                  <span className="relative block aspect-video overflow-hidden bg-sr-mulberry-deep">
                    <Image
                      src={`https://i.ytimg.com/vi/${m.id}/hqdefault.jpg`}
                      alt=""
                      fill
                      sizes="(max-width: 480px) 92vw, (max-width: 1024px) 46vw, 300px"
                      className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-2 left-2 rounded bg-black/80 px-1.5 py-0.5 font-sr-num text-xs text-white" dir="ltr">
                      {m.length}
                    </span>
                  </span>
                  <span className="block p-4">
                    <span className="block font-black text-sr-mulberry">
                      {w.archive.item} {toPersianDigits(m.n)}
                      {m.part ? ` · ${m.part}` : ''}
                    </span>
                    {m.note && <span className="mt-1 block text-[13.5px] leading-[1.8] text-sr-ink-muted">{m.note}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Telegram */}
      <section aria-labelledby="webinar-telegram" className={`${SECTION} bg-white`}>
        <div className={WRAP}>
          <h2 id="webinar-telegram" className={H2}>
            {w.telegram.heading}
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[w.telegram.channel, w.telegram.support].map((t, i) => (
              <a
                key={t.href}
                href={t.href}
                {...ext}
                className={`block rounded-sr-ticket border p-6 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry md:p-7 ${
                  i === 0 ? 'border-sr-mulberry bg-sr-mulberry text-white hover:bg-sr-mulberry-deep' : 'border-sr-line-light bg-sr-blush text-sr-mulberry hover:border-sr-mulberry'
                }`}
              >
                <span className="block text-[20px] font-black">{t.label}</span>
                <span className={`mt-1 block text-[14px] ${i === 0 ? 'text-sr-blush' : 'text-sr-ink'}`}>{t.body}</span>
                <span className={`mt-3 block font-extrabold ${i === 0 ? 'text-sr-saffron' : 'text-sr-gold-ink'}`} dir="ltr">
                  {t.handle}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
