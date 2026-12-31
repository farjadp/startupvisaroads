// ============================================================================
// Page: app/about/page.tsx
// Style: Editorial / Art Gallery
// Concept: "The Manifesto" (Philosophy & Team)
// ============================================================================

import React from 'react';
import { Link } from '@/routing';
import {
   ArrowRight,
   Target,
   Globe2,
   ShieldCheck,
   PenTool,
   Rocket,
   Users,
   Award
} from 'lucide-react';
import type { Metadata } from 'next';

import { metaFor } from '@/lib/i18n/ru/meta';
import { buildMetadata } from '@/lib/seo';
import { setRequestLocale } from 'next-intl/server';
import FaPageLayout from '@/components/fa/FaPageLayout';
import { page as faPage } from '@/content/fa/about';
import { faMeta } from '@/lib/fa/content';
import SrPageLayout from '@/components/silk-road/SrPageLayout';
import { SrAboutBoundary, SrAboutTeam } from '@/components/silk-road/about/SrAboutExtras';
import { aboutPageV2 } from '@/lib/silk-road/about';
import { siteV2For, siteV2TemplateFor } from '@/lib/silk-road/site-v2';
import SrAboutEn from '@/components/silk-road/company-en/SrAboutEn';
import SrAboutEnRu from '@/components/silk-road/company-en/SrAboutEn.ru';
import { ABOUT_EN as A } from '@/content/about-en';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'fa') {
    return buildMetadata(faMeta(faPage, locale));
  }
  return metaFor('/about', locale);
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  // /fa/about is Persian-first copy, not a translation of the English page.
  if (locale === 'fa') {
    if (siteV2For(locale)) {
      return <SrPageLayout page={aboutPageV2(faPage)} trail={[{ name: 'درباره ما', path: faPage.path }]} afterHero={<SrAboutBoundary />} beforeFaq={<SrAboutTeam />} />;
    }
    return <FaPageLayout page={faPage} trail={[{ name: 'درباره ما', path: faPage.path }]} />;
  }

  // English v2 (template 19 in English): behind its own switch; off = the live page below.
  if (locale === 'ru') return <SrAboutEnRu />;
  if (siteV2TemplateFor(locale, 'about')) return <SrAboutEn />;

   return (
      <div className="w-full bg-[#F2F0E9] text-[#1a1a1a]">

         {/* =========================================
          1. HERO: PHILOSOPHY
      ========================================= */}
         <section className="pt-32 pb-20 px-6 border-b border-[#1a1a1a]">
            <div className="container mx-auto">
               <div className="flex items-center gap-4 mb-8">
                  <span className="w-4 h-4 bg-[#1a1a1a]"></span>
                  <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/60">The Philosophy</span>
               </div>

               <h1 className="font-serif text-[12vw] leading-[0.8] tracking-tighter mb-12">
                  MERIT <br />
                  <span className="pl-[15vw] italic text-[#1a1a1a]/40">OVER BORDERS.</span>
               </h1>

               <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-end">
                  <div>
                     <p className="font-serif text-3xl md:text-4xl leading-tight">
                        {A.heroBelief} <span className="bg-[#CCFF00] px-2">{A.heroBeliefMark}</span>.
                     </p>
                  </div>
                  <div className="flex flex-col gap-6">
                     <p className="font-sans text-sm text-[#1a1a1a]/60 leading-relaxed text-justify max-w-md ml-auto">
                        {A.heroPremise}
                     </p>
                  </div>
               </div>
            </div>
         </section>

         {/* =========================================
          2. THE ORIGIN STORY (Minimal Text)
      ========================================= */}
         <section className="py-24 px-6 border-b border-[#1a1a1a]/10">
            <div className="container mx-auto max-w-4xl">
               <h2 className="font-serif text-5xl mb-12 text-center">The Origin</h2>
               <div className="space-y-8 font-serif text-xl md:text-2xl leading-relaxed text-[#1a1a1a]/80">
                  {A.origin.map((p) => <p key={p}>{p}</p>)}
                  <p className="border-l-4 border-[#CCFF00] pl-6">{A.originCallout}</p>
               </div>
            </div>
         </section>

         {/* =========================================
          ADDED SECTION: THE ARCHITECT (Founder Profile)
          Context: Farjad Pour Mohammad's Biography
      ========================================= */}
         <section className="py-24 border-b border-[#1a1a1a]/10">
            <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">

               {/* Left: Image / Status */}
               <div className="lg:col-span-4 sticky top-24">
                  <div className="aspect-[3/4] bg-[#1a1a1a] relative overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                     {/* Placeholder for Farjad's Image - You can replace the src later */}
                     <div className="absolute inset-0 flex items-center justify-center text-[#F2F0E9]/20 text-9xl font-serif">F</div>
                     <img src="/img/farjad.png" alt="Farjad Pour Mohammad- Startup Mentor" className="object-cover w-full h-full" />
                  </div>

                  <div className="mt-6 flex justify-between items-end border-b border-[#1a1a1a] pb-2">
                     <div>
                        <h3 className="font-serif text-3xl leading-none">Farjad P.M.</h3>
                        <p className="font-sans text-xs uppercase tracking-widest text-[#1a1a1a]/50 mt-1">Founder & Lead Strategist</p>
                     </div>
                     <Users className="w-6 h-6 text-[#1a1a1a]/20" />
                  </div>

                  <div className="mt-4 flex gap-2 flex-wrap">
                     <span className="border border-[#1a1a1a]/20 px-2 py-1 text-[10px] font-bold uppercase">IT Architect (2004)</span>
                     <span className="border border-[#1a1a1a]/20 px-2 py-1 text-[10px] font-bold uppercase">Anthropologist</span>
                     <span className="bg-[#1a1a1a] text-[#F2F0E9] px-2 py-1 text-[10px] font-bold uppercase">Serial Founder</span>
                  </div>
               </div>

               {/* Right: The Narrative */}
               <div className="lg:col-span-8 space-y-10">

                  <div>
                     <span className="font-sans text-xs font-bold bg-[#CCFF00] text-[#1a1a1a] px-2 py-1 mb-6 inline-block uppercase tracking-widest">The Architect</span>
                     <h2 className="font-serif text-4xl md:text-5xl leading-tight mb-8">
                        "I built this firm because I walked this road."
                     </h2>
                  </div>

                  <div className="prose prose-lg font-sans text-[#1a1a1a]/70 leading-relaxed space-y-6">
                     {A.founderStory.map((p) => <p key={p}>{p}</p>)}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#1a1a1a]/10 pt-8">
                     <div>
                        <h4 className="font-serif text-2xl mb-2">The Failures</h4>
                        <p className="text-sm opacity-60 leading-relaxed">{A.failures}</p>
                     </div>
                     <div>
                        <h4 className="font-serif text-2xl mb-2">The Success</h4>
                        <p className="text-sm opacity-60 leading-relaxed">{A.success}</p>
                     </div>
                  </div>

                  <div className="bg-[#1a1a1a] text-[#F2F0E9] p-8 mt-4 relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-[#CCFF00] rounded-bl-full opacity-10 group-hover:opacity-20 transition-opacity"></div>
                     <p className="font-serif text-xl italic relative z-10">
                        &quot;{A.quote} <strong>{A.quoteMark}</strong>&quot;
                     </p>
                  </div>

               </div>
            </div>
         </section>

         {/* =========================================
          3. CORE VALUES (Grid)
      ========================================= */}
         <section className="py-24 px-6 bg-[#1a1a1a] text-[#F2F0E9]">
            <div className="container mx-auto">
               <h2 className="font-serif text-5xl mb-16">The Code</h2>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">

                  <div className="group border border-[#F2F0E9]/20 p-8 hover:bg-[#CCFF00] hover:text-[#1a1a1a] transition-all duration-300">
                     <Target className="w-10 h-10 mb-6" />
                     <h3 className="font-serif text-2xl mb-4">Precision</h3>
                     <p className="font-sans text-xs opacity-60 leading-relaxed">
                        {A.code[0].body}
                     </p>
                  </div>

                  <div className="group border border-[#F2F0E9]/20 p-8 hover:bg-[#CCFF00] hover:text-[#1a1a1a] transition-all duration-300">
                     <Globe2 className="w-10 h-10 mb-6" />
                     <h3 className="font-serif text-2xl mb-4">Access</h3>
                     <p className="font-sans text-xs opacity-60 leading-relaxed">
                        {A.code[1].body}
                     </p>
                  </div>

                  <div className="group border border-[#F2F0E9]/20 p-8 hover:bg-[#CCFF00] hover:text-[#1a1a1a] transition-all duration-300">
                     <ShieldCheck className="w-10 h-10 mb-6" />
                     <h3 className="font-serif text-2xl mb-4">Integrity</h3>
                     <p className="font-sans text-xs opacity-60 leading-relaxed">
                        {A.code[2].body}
                     </p>
                  </div>

                  <div className="group border border-[#F2F0E9]/20 p-8 hover:bg-[#CCFF00] hover:text-[#1a1a1a] transition-all duration-300">
                     <Award className="w-10 h-10 mb-6" />
                     <h3 className="font-serif text-2xl mb-4">Excellence</h3>
                     <p className="font-sans text-xs opacity-60 leading-relaxed">
                        {A.code[3].body}
                     </p>
                  </div>

               </div>
            </div>
         </section>

         {/* =========================================
          4. THE TEAM (Link to Mentorship)
      ========================================= */}
         <section className="py-24 px-6 border-b border-[#1a1a1a]/10">
            <div className="container mx-auto">
               <div className="flex flex-col md:flex-row gap-16 items-center">
                  <div className="md:w-1/2">
                     <span className="font-sans text-xs font-bold bg-[#1a1a1a] text-[#F2F0E9] px-2 py-1 mb-6 inline-block uppercase tracking-widest">Leadership</span>
                     <h2 className="font-serif text-5xl mb-6">Built by Builders.</h2>
                     <p className="font-sans text-lg text-[#1a1a1a]/60 mb-8 leading-relaxed">
                        {A.leadership}
                     </p>
                     <Link href="/mentorship" className="inline-flex items-center gap-2 border-b-2 border-[#1a1a1a] pb-1 font-bold uppercase tracking-widest hover:text-[#CCFF00] hover:border-[#CCFF00] transition-colors">
                        {A.leadershipLink} <ArrowRight size={16} />
                     </Link>
                  </div>
                  <div className="md:w-1/2 grid grid-cols-2 gap-4 opacity-50 hover:opacity-100 transition-opacity">
                     <div className="bg-[#1a1a1a] h-40 w-full rounded-sm"></div>
                     <div className="bg-[#CCFF00] h-40 w-full rounded-sm mt-8"></div>
                     <div className="bg-[#1a1a1a] h-40 w-full rounded-sm -mt-8"></div>
                     <div className="bg-[#1a1a1a] h-40 w-full rounded-sm"></div>
                  </div>
               </div>
            </div>
         </section>

         {/* =========================================
          5. CTA
      ========================================= */}
         <section className="py-32 px-6 text-center">
            <div className="container mx-auto">
               <h2 className="font-serif text-5xl md:text-7xl mb-8">
                  Join the ranks.
               </h2>
               <p className="font-sans text-[#1a1a1a]/60 text-lg mb-12 max-w-xl mx-auto">
                  {A.closingBody}
               </p>
               <div className="flex flex-col sm:flex-row justify-center gap-6">
                  <Link href="/contact" className="bg-[#1a1a1a] text-[#F2F0E9] px-10 py-5 font-sans font-bold uppercase tracking-widest hover:bg-[#CCFF00] hover:text-[#1a1a1a] transition-colors">
                     Submit Application
                  </Link>
               </div>
            </div>
         </section>

      </div>
   );
}