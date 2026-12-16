// ============================================================================
// Page: app/mentorship/page.tsx
// Style: Editorial / Art Gallery
// Content: Full Team Roster (12 Members)
// ============================================================================

import React from 'react';
import Image from 'next/image';
import { Link } from '@/routing';
import { 
  ArrowRight, 
  Target, 
  TrendingUp, 
  ShieldCheck,
  Users
} from 'lucide-react';
import type { Metadata } from 'next';

import { metaFor } from '@/lib/pageMeta';
import { buildMetadata } from '@/lib/seo';
import { setRequestLocale } from 'next-intl/server';
import FaPageLayout from '@/components/fa/FaPageLayout';
import SrPageLayout from '@/components/silk-road/SrPageLayout';
import { siteV2For, siteV2TemplateFor } from '@/lib/silk-road/site-v2';
import SrMentorshipEn from '@/components/silk-road/company-en/SrMentorshipEn';
import { mentorshipStops } from '@/lib/silk-road/itinerary';
import { suvPillarStatus } from '@/content/fa/suv-status';
import { page as faPage } from '@/content/fa/mentorship';
import { faMeta } from '@/lib/fa/content';
import BookingCTA from '@/components/BookingCTA';
import PartnerBand from '@/components/partners/PartnerBand';
import { MENTORSHIP_TEAM_EN } from '@/content/mentorship-en';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'fa') {
    return buildMetadata(faMeta(faPage, locale));
  }
  return metaFor('/mentorship', locale);
}

export default async function MentorshipPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  // /fa/mentorship is Persian-first copy, not a translation of the English page.
  if (locale === 'fa') {
    const trail = [{ name: 'منتورشیپ', path: faPage.path }];
    // Website v2 (template 05, variant B): behind the switch; off = the live page.
    if (siteV2For('fa')) {
      return (
        <SrPageLayout
          page={faPage}
          trail={trail}
          status={suvPillarStatus}
          itinerary={{ section: 1, sheet: 2, kind: 'mentorship', stops: mentorshipStops(faPage.sections[1].bullets ?? [], faPage.sections[2].bullets?.length ?? 0) }}
          split={4}
        />
      );
    }
    return <FaPageLayout page={faPage} trail={trail} />;
  }

  // English v2 (template 05 in English): behind its own switch; off = the live page below.
  if (siteV2TemplateFor(locale, 'mentorship')) return <SrMentorshipEn />;

  
  // Data: The Full Team Roster (content/mentorship-en.ts)
  const team = MENTORSHIP_TEAM_EN;

  return (
    <div className="w-full bg-[#F2F0E9] text-[#1a1a1a]">

      {/* =========================================
          1. HERO: THE COLLECTIVE
      ========================================= */}
      <section className="pt-32 pb-20 px-6 border-b border-[#1a1a1a]">
        <div className="container mx-auto">
          <div className="flex items-center gap-4 mb-8">
             <span className="w-4 h-4 bg-[#1a1a1a]"></span>
             <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/60">The Committee</span>
          </div>

          <h1 className="font-serif text-[12vw] leading-[0.8] tracking-tighter mb-12">
            THE <br/>
            <span className="pl-[10vw] italic text-[#1a1a1a]/40">MASTHEAD.</span>
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-end">
             <div>
                <p className="font-serif text-3xl md:text-4xl leading-tight">
                   A multidisciplinary council of <span className="bg-[#CCFF00] px-2">12 specialists</span> architecting your global entry.
                </p>
             </div>
             <div className="flex flex-col gap-6">
                <p className="font-sans text-sm text-[#1a1a1a]/60 leading-relaxed text-justify max-w-md ml-auto">
                   We don't rely on generalists. Each aspect of your startup—from Technical Feasibility to Financial Modeling—is scrutinized by a dedicated domain expert before it ever reaches a Designated Organization.
                </p>
             </div>
          </div>
        </div>
      </section>

      {/* =========================================
          2. THE ROSTER (Grid Layout)
      ========================================= */}
      <section className="py-24 px-6 bg-[#1a1a1a] text-[#F2F0E9]">
         <div className="container mx-auto">
            <div className="mb-20">
               <h2 className="font-serif text-5xl md:text-6xl mb-6">Executive Team</h2>
               <p className="font-sans text-xs uppercase tracking-widest opacity-60">
                  Leadership & Advisory Board
               </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-20">
               {team.map((member, i) => (
                  <div key={i} className="group">
                     {/* Image (Grayscale to Color interaction) */}
                     <div className="relative aspect-[4/5] overflow-hidden mb-6 grayscale group-hover:grayscale-0 transition-all duration-700 ease-out border-b-4 border-[#CCFF00]/0 group-hover:border-[#CCFF00] group-hover:-translate-y-2">
                        <Image 
                           src={member.image} 
                           alt={member.name}
                           fill
                           className="object-cover"
                        />
                     </div>
                     
                     {/* Text Info */}
                     <div className="pr-4">
                        <h3 className="font-serif text-2xl mb-2 text-[#F2F0E9]">{member.name}</h3>
                        <p className="font-sans text-xs font-bold text-[#CCFF00] uppercase tracking-widest mb-4 border-b border-[#F2F0E9]/10 pb-4 inline-block">
                           {member.role}
                        </p>
                        <p className="font-serif text-sm opacity-60 leading-relaxed">
                           {member.bio}
                        </p>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </section>

      {/* =========================================
          3. EXPERTISE BREAKDOWN (Why this team matters)
      ========================================= */}
      <section className="py-24 px-6 border-b border-[#1a1a1a]/10">
         <div className="container mx-auto">
            <h2 className="font-serif text-4xl mb-16 text-center">Comprehensive Coverage</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
               
               <div className="bg-white p-8 border border-[#1a1a1a]/5 hover:border-[#1a1a1a] transition-colors">
                  <Target className="w-8 h-8 text-[#CCFF00] mb-6 bg-[#1a1a1a] p-1 rounded-full" />
                  <h3 className="font-serif text-xl mb-3">Evaluation</h3>
                  <p className="font-sans text-xs text-[#1a1a1a]/60 leading-relaxed">
                     Led by Arash Raeitian. Ensuring your business concept passes the stringent "Innovation" & "Scalability" tests.
                  </p>
               </div>

               <div className="bg-white p-8 border border-[#1a1a1a]/5 hover:border-[#1a1a1a] transition-colors">
                  <TrendingUp className="w-8 h-8 text-[#CCFF00] mb-6 bg-[#1a1a1a] p-1 rounded-full" />
                  <h3 className="font-serif text-xl mb-3">Strategy</h3>
                  <p className="font-sans text-xs text-[#1a1a1a]/60 leading-relaxed">
                     Led by Farjad & Yazdan. Aligning product roadmap with North American market demands.
                  </p>
               </div>

               <div className="bg-white p-8 border border-[#1a1a1a]/5 hover:border-[#1a1a1a] transition-colors">
                  <ShieldCheck className="w-8 h-8 text-[#CCFF00] mb-6 bg-[#1a1a1a] p-1 rounded-full" />
                  <h3 className="font-serif text-xl mb-3">Compliance</h3>
                  <p className="font-sans text-xs text-[#1a1a1a]/60 leading-relaxed">
                     Led by Mohsen & Erfan. Structuring deals to minimize risk and ensure regulatory adherence.
                  </p>
               </div>

               <div className="bg-white p-8 border border-[#1a1a1a]/5 hover:border-[#1a1a1a] transition-colors">
                  <Users className="w-8 h-8 text-[#CCFF00] mb-6 bg-[#1a1a1a] p-1 rounded-full" />
                  <h3 className="font-serif text-xl mb-3">Execution</h3>
                  <p className="font-sans text-xs text-[#1a1a1a]/60 leading-relaxed">
                     Led by Pouria & Iman. Operational excellence and connecting you with the right VC partners.
                  </p>
               </div>

            </div>
         </div>
      </section>

      <PartnerBand />
      <BookingCTA />

      {/* =========================================
          4. CTA
      ========================================= */}
      <section className="py-32 px-6 text-center">
         <div className="container mx-auto">
            <h2 className="font-serif text-5xl md:text-6xl mb-8">
               Work with the best.
            </h2>
            <p className="font-sans text-[#1a1a1a]/60 text-lg mb-12 max-w-xl mx-auto">
               Our committee reviews applications on a rolling basis. Slots are limited.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-6">
               <Link href="/contact" className="bg-[#1a1a1a] text-[#F2F0E9] px-10 py-5 font-sans font-bold uppercase tracking-widest hover:bg-[#CCFF00] hover:text-[#1a1a1a] transition-colors">
                  Schedule Evaluation
               </Link>
               <Link href="/services" className="border border-[#1a1a1a] text-[#1a1a1a] px-10 py-5 font-sans font-bold uppercase tracking-widest hover:bg-[#1a1a1a] hover:text-[#F2F0E9] transition-colors">
                  View Services
               </Link>
            </div>
         </div>
      </section>

    </div>
  );
}