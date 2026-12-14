// ============================================================================
// Component: components/silk-road/about/SrTeamPage.tsx
// Template 19, /fa/team (spec 19 §3.2): pale hero with the live eyebrow, h1
// and lead beside the boundary card; the live «تیم ما» intro; the seven
// members under one h2 (names are h3); the FAQ; the live closing. Same three
// JSON-LD blocks as FaTeam, built by the same functions.
// ============================================================================
import React from "react";
import { Link } from "@/navigation";
import JsonLd from "@/components/JsonLd";
import { faWebPageJsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/fa/content";
import { SITE_URL } from "@/lib/seo";
import { page } from "@/content/fa/team";
import { page as about } from "@/content/fa/about";
import SrIceHero from "../SrIceHero";
import SrBoundaryCard from "../SrBoundaryCard";
import SrTeamRoster from "../SrTeamRoster";
import SrFaqList from "../guide/SrFaqList";
import SrLatin from "../guide/SrLatin";
import Reveal from "@/components/fa/motion/Reveal";
import { goldPill, outlinePill } from "../buttons";
import { aboutWords } from "./words";
import { RouteProvider } from "@/components/route/RouteProgress";
import { SR_ROUTE_THEME } from "@/lib/silk-road/guide";
import { SR_ROUTE_LABELS } from "../guide/route-labels";

// SrFaqList reports opened questions to the page's route progress, as on guides.
const STOPS = [
  { id: "s1", label: "تیم ما" },
  { id: "faq", label: "سؤالات متداول" },
];

export default function SrTeamPage() {
  const p = page;
  const intro = p.sections[0];
  return (
    <article className="font-sr">
      <JsonLd
        data={[
          faWebPageJsonLd(p),
          faqJsonLd(p.faqs),
          breadcrumbJsonLd(SITE_URL, [
            { name: "خانه", path: "" },
            { name: "تیم ما", path: "/team" },
          ]),
        ]}
      />

      <RouteProvider
        stops={STOPS}
        theme={SR_ROUTE_THEME}
        labels={SR_ROUTE_LABELS}
      >
        <SrIceHero
          crumbs={[{ label: "خانه", href: "/" }, { label: "تیم ما" }]}
          badge={
            <p className="text-[12.5px] font-extrabold text-sr-gold-ink">
              {p.hero.eyebrow}
            </p>
          }
          title={p.hero.headline}
          titleId="team-title"
          lead={p.hero.sub}
          wrap="wide"
          actions={
            <>
              <Link href={p.hero.cta?.href ?? "/contact"} className={goldPill}>
                {p.hero.cta?.label}
              </Link>
              <Link href="/book-meeting" className={outlinePill}>
                {aboutWords.book}
              </Link>
            </>
          }
          aside={
            <SrBoundaryCard
              id="team-boundary"
              kicker={aboutWords.boundaryKicker}
              title={aboutWords.boundaryTitle}
              body={about.sections[1].callout}
            />
          }
        />

        {intro && (
          <section
            aria-labelledby="s1"
            className="bg-white px-4 py-12 md:px-[5.5%] md:py-14"
          >
            <div className="mx-auto grid max-w-sr-wide gap-4 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,1fr)] lg:gap-12">
              <h2
                id="s1"
                className="scroll-mt-28 text-[26px] font-black leading-[1.4] text-sr-mulberry"
              >
                {intro.heading}
              </h2>
              <div className="max-w-[68ch] space-y-3 text-base leading-[1.95] text-sr-ink md:text-[17px]">
                {intro.body.map((b, i) => (
                  <p key={i}>
                    <SrLatin text={b} />
                  </p>
                ))}
              </div>
            </div>
          </section>
        )}

        <section
          aria-labelledby="team-roster"
          className="bg-white px-4 pb-14 md:px-[5.5%]"
        >
          <div className="mx-auto max-w-sr-wide">
            <h2
              id="team-roster"
              className="mb-5 text-[22px] font-black text-sr-mulberry"
            >
              {aboutWords.rosterTitle}
            </h2>
            <SrTeamRoster variant="full" />
          </div>
        </section>

        {p.faqs.length > 0 && (
          <section
            aria-labelledby="faq"
            className="border-y border-sr-line-light bg-sr-blush-tint px-4 py-12 md:px-[5.5%] md:py-14"
          >
            <div className="mx-auto max-w-[860px]">
              <h2
                id="faq"
                className="mb-5 scroll-mt-28 text-[26px] font-black text-sr-mulberry"
              >
                سؤالات متداول
              </h2>
              <SrFaqList items={p.faqs} idPrefix="team" headingLevel="h3" />
            </div>
          </section>
        )}

        <section
          aria-labelledby="team-closing"
          className="bg-white px-4 py-12 md:px-[5.5%] md:py-14"
        >
          <Reveal className="mx-auto flex max-w-sr-wide flex-wrap items-center justify-between gap-[18px] rounded-sr-ticket border border-sr-line-light bg-sr-blush px-6 py-7 md:px-9">
            <h2
              id="team-closing"
              className="text-[22px] font-black leading-[1.5] text-sr-mulberry"
            >
              {aboutWords.teamClosing}
            </h2>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="/contact" className={goldPill}>
                صفحه‌ی تماس
              </Link>
              <Link href="/which-path" className={outlinePill}>
                ارزیابی رایگان مسیر
              </Link>
            </div>
          </Reveal>
        </section>
      </RouteProvider>
    </article>
  );
}
