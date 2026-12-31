// ============================================================================
// Component: components/silk-road/company-en/SrTeamEn.tsx
// /en/team in website v2 (template 19, English): the pale hero with the live
// eyebrow, h1 and both lead lines; the seven members from content/team.ts
// (names stay h2, as on the live page) with their direct lines; the live
// closing. Every visible word is the live English page's (app/[locale]/
// (public)/team/page.tsx); only the breadcrumb is new chrome.
// ============================================================================
import React from 'react';
import SrIceHero from '../SrIceHero';
import SrTeamRoster from '../SrTeamRoster';
import { SR_LTR_LEADING } from '../ltr-leading';
import { companyWordsEn as w } from './words';
import { SrClosingEn } from './SrEnBands';

export default function SrTeamEn() {
  return (
    <article className={`font-sr ${SR_LTR_LEADING}`}>
      <SrIceHero
        crumbs={[{ label: w.home, href: '/' }, { label: w.nav.team }]}
        navLabel={w.breadcrumb}
        badge={<p className="text-[12.5px] font-extrabold text-sr-gold-ink">Команда</p>}
        title={
          <>
            НАШИ <br />
            <span className="text-sr-gold-ink">ЛЮДИ.</span>
          </>
        }
        titleId="team-title"
        lead={
          <div className="space-y-3">
            <p className="text-lg font-extrabold leading-[1.5] text-sr-mulberry md:text-xl">
              Мы — <span className="rounded-sm bg-sr-saffron/40 px-1">основатели</span>, а не заполнители анкет.
            </p>
            <p>
              Каждый участник нашей команды создавал, масштабировал или оценивал реальные стартапы. Мы не юристы и не лицензированные иммиграционные консультанты — мы находимся на бизнес-стороне стола и готовим основателей к проверке уполномоченными организациями и инвестиционными комитетами.
            </p>
          </div>
        }
        wrap="wide"
      />

      <div className="bg-white px-4 py-12 md:px-[5.5%] md:py-14">
        <div className="mx-auto max-w-sr-wide">
          <SrTeamRoster variant="full" locale="en" nameLevel="h2" />
        </div>
      </div>

      <SrClosingEn
        id="team-closing"
        title="Хотите поговорить?"
        body="Свяжитесь с любым из нас напрямую или отправьте сообщение через страницу контактов."
        primary={{ href: '/contact', label: 'Связаться с нами' }}
      />
    </article>
  );
}
