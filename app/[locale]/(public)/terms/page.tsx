// ============================================================================
// Page: /terms — Terms of Service.
// /en: this page. /fa: template 24 (components/silk-road/legal/SrLegalPage,
// text in content/fa/legal.ts). Both say the same things: the contracting
// party (VisaRoads Inc., an Ashavid company), the service limits, the
// three instalments and the refund undertaking exactly as the signed
// contracts scope it. Rewritten 17 Dec 2026; not yet reviewed by a lawyer.
// Keep the two languages in step, and move LAST_UPDATED when either changes.
// ============================================================================

import React from 'react';
import { Link } from '@/routing';
import { Scale, AlertOctagon, Gavel } from 'lucide-react';
import type { Metadata } from 'next';

import { metaFor } from '@/lib/pageMeta';
import TermsPageRu, { generateMetadata as generateMetadataRu } from './page.ru';
import { buildMetadata } from '@/lib/seo';
import { siteV2For } from '@/lib/silk-road/site-v2';
import { isPublishable } from '@/lib/silk-road/legal';
import { termsFa } from '@/content/fa/legal';
import SrLegalPage from '@/components/silk-road/legal/SrLegalPage';

/** /fa/terms renders template 24 (content/fa/legal.ts); /en keeps the page below. */
const faLegal = (locale: string) => locale === 'fa' && siteV2For('fa') && isPublishable(termsFa);

const EFFECTIVE = 'December 17, 2026';
const LAST_UPDATED = 'December 17, 2026';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'ru') return generateMetadataRu({ params });
  if (faLegal(locale)) return buildMetadata({ locale, path: termsFa.path, title: termsFa.title, description: termsFa.description });
  return metaFor('/terms', locale);
}

const CLAUSES = [
  { id: 'acceptance', label: 'Parties and Acceptance' },
  { id: 'nature', label: 'Nature of Service (Disclaimer)' },
  { id: 'scope', label: 'Scope of Services' },
  { id: 'contract', label: 'The Contract' },
  { id: 'payments', label: 'Fees and Instalments' },
  { id: 'refund', label: 'Refund Undertaking' },
  { id: 'guarantees', label: 'No Guarantee of Outcome' },
  { id: 'client', label: 'Your Obligations' },
  { id: 'free', label: 'Free Sessions, Tools and Content' },
  { id: 'ip', label: 'Intellectual Property' },
  { id: 'liability', label: 'Limitation of Liability' },
  { id: 'third-party', label: 'Third-Party Sites and Services' },
  { id: 'changes', label: 'Changes to These Terms' },
  { id: 'jurisdiction', label: 'Governing Law and Language' },
  { id: 'contact', label: 'Contact' },
] as const;

function Clause({ n, id, title, critical = false, children }: { n: number; id: string; title: string; critical?: boolean; children: React.ReactNode }) {
  return (
    <div id={id} className="group scroll-mt-28">
      <div className="flex items-center gap-4 mb-6 border-b border-[#1a1a1a]/10 pb-4">
        <span className={`font-sans text-xs font-bold ${critical ? 'text-[#b91c1c]' : 'text-[#1a1a1a]/60'}`}>CLAUSE {String(n).padStart(2, '0')}</span>
        <h2 className={`font-serif text-3xl ${critical ? 'text-[#b91c1c]' : ''}`}>{title}</h2>
      </div>
      <div className="font-sans text-[#1a1a1a]/80 leading-relaxed space-y-4">{children}</div>
    </div>
  );
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale === 'ru') return TermsPageRu({ params });
  if (faLegal(locale)) return <SrLegalPage doc={termsFa} />;

  return (
    <div className="w-full px-4 md:px-8 border-x border-[#1a1a1a]/10 max-w-[1400px] mx-auto bg-[#F2F0E9] text-[#1a1a1a]">
      {/* 1. HEADER */}
      <section className="pt-32 pb-20 border-b border-[#1a1a1a]">
        <div className="flex items-center gap-4 mb-8">
          <Scale className="w-4 h-4 text-[#1a1a1a]" />
          <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/60">Legal Framework</span>
        </div>
        <h1 className="font-serif text-[8vw] leading-[0.85] tracking-tighter mb-12">
          TERMS OF <br />
          <span className="pl-[5vw] italic text-[#1a1a1a]/40">ENGAGEMENT.</span>
        </h1>
        <div className="flex flex-col md:flex-row justify-between items-end gap-8">
          <p className="font-sans text-lg md:text-xl leading-relaxed max-w-2xl">
            These terms govern your use of visaroads.com, the VisaRoads app and the services of VisaRoads Inc. Please read them in full before you use the site or sign a contract.
          </p>
          <div className="font-sans text-xs font-bold uppercase tracking-widest border border-[#1a1a1a] px-4 py-2 space-y-1">
            <p>Last updated: {LAST_UPDATED}</p>
            <p>Effective: {EFFECTIVE}</p>
          </div>
        </div>
      </section>

      {/* 2. THE CLAUSES */}
      <section className="py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-4 h-fit lg:sticky lg:top-32">
            <h2 className="font-sans text-xs font-bold uppercase tracking-widest mb-6 text-[#1a1a1a]/60">Index</h2>
            <nav aria-label="Clauses" className="space-y-1 border-l-2 border-[#1a1a1a]/10">
              {CLAUSES.map((c, i) => (
                <a key={c.id} href={`#${c.id}`} className="block pl-4 py-1.5 font-serif text-lg text-[#1a1a1a]/70 hover:text-[#1a1a1a] transition-colors">
                  {i + 1}. {c.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="lg:col-span-8 space-y-20">
            <Clause n={1} id="acceptance" title="Parties and Acceptance">
              <p>
                These terms are between you and <strong>VisaRoads Inc.</strong>, a corporation registered in Ontario, Canada, and an Ashavid company (Ashavid Inc. owns VisaRoads Inc.). &ldquo;We&rdquo;, &ldquo;us&rdquo; and &ldquo;our&rdquo; mean VisaRoads Inc.; &ldquo;you&rdquo; means anyone who uses the site, the app or our services.
              </p>
              <p>
                By using the site or the app you accept these terms. If you do not agree, do not use them. Paid services are provided only under a signed written contract (clause 4).
              </p>
            </Clause>

            <Clause n={2} id="nature" title="Nature of Service (Disclaimer)" critical>
              <div className="bg-[#b91c1c]/5 border-l-4 border-[#b91c1c] p-8 space-y-4">
                <div className="flex gap-4 items-start">
                  <AlertOctagon className="w-6 h-6 text-[#b91c1c] shrink-0 mt-1" />
                  <p className="text-sm font-bold text-[#1a1a1a]">
                    VisaRoads Inc. is not a licensed immigration consultant or lawyer, is not authorized to represent anyone under section 91 of the Immigration and Refugee Protection Act, gives no immigration advice and guarantees no immigration outcome.
                  </p>
                </div>
                <p className="text-sm">
                  Our work is getting your business ready to be assessed: business plan, financial model, pitch deck, market research, company structure and mentorship. Every legal step, including preparing and filing residence or visa applications and government forms and representation before an immigration office or embassy, must be done by a licensed lawyer or a regulated immigration consultant (for example an RCIC in Canada). General information about immigration programmes on the site, in the app, in articles, tools and free sessions is for orientation only and is not legal or immigration advice.
                </p>
              </div>
            </Clause>

            <Clause n={3} id="scope" title="Scope of Services">
              <div className="grid grid-cols-1 md:grid-cols-2 border border-[#1a1a1a]/15 text-sm">
                <div className="p-6 bg-white">
                  <h3 className="font-bold uppercase text-xs tracking-widest mb-3">What we do</h3>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Write the business plan, financial model and pitch deck</li>
                    <li>Market research and company structure</li>
                    <li>Prepare the business file for the evaluating body and follow it through to approval</li>
                    <li>Mentorship and preparing the team for the evaluating body&rsquo;s interview</li>
                    <li>Introduce a lawyer or regulated immigration consultant, if you ask</li>
                  </ul>
                </div>
                <div className="p-6 bg-[#1a1a1a] text-[#F2F0E9]">
                  <h3 className="font-bold uppercase text-xs tracking-widest mb-3">What we do not do</h3>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Legal or immigration advice</li>
                    <li>Complete or file government forms, residence or visa applications</li>
                    <li>Represent you before an immigration office, embassy or court</li>
                    <li>Guarantee an approval, a visa or residence</li>
                    <li>Pay government fees on your behalf</li>
                  </ul>
                </div>
              </div>
              <p>The details of each route, including the name of its evaluating body, are set out in that route&rsquo;s contract.</p>
            </Clause>

            <Clause n={4} id="contract" title="The Contract">
              <p>
                Every paid service starts with a written contract. Its term is twelve months from signature and payment of the first instalment. These terms supplement the contract; if this page and your signed contract differ, the contract prevails.
              </p>
            </Clause>

            <Clause n={5} id="payments" title="Fees and Instalments">
              <p>
                Our fees are published on the <Link href="/pricing" className="underline underline-offset-4">Pricing</Link> page and set out in the contract. They are our professional fee only: government, embassy, biometric, translation and medical costs are paid by you directly.
              </p>
              <p>On routes where an evaluating body assesses the business, the fee is paid in three instalments:</p>
              <ol className="list-decimal pl-6 space-y-1.5">
                <li>First instalment on signing the contract;</li>
                <li>second instalment when the evaluating body issues its approval;</li>
                <li>third instalment when residence is granted.</li>
              </ol>
              <p>Routes without an evaluating body follow the payment schedule set out in their own contract.</p>
              <p>
                If you withdraw at any stage, the remaining instalments are due within seven business days. If government, embassy or biometric fees go unpaid, or the personal documents and requirements of the destination government are not provided, for more than two months, we may terminate the contract unilaterally.
              </p>
            </Clause>

            <Clause n={6} id="refund" title="Refund Undertaking: Exactly What It Covers">
              <p>
                On routes where an evaluating body assesses the business, our refund undertaking covers one specific case: <strong>if we do not obtain the evaluating body&rsquo;s approval within twelve months of your first instalment, we refund 100% of what you have paid us, at the exchange rate of the day.</strong> The evaluating body is the one named in your contract, for example the Start-up Denmark expert panel, Business Finland&rsquo;s eligibility statement or a Canadian designated organization&rsquo;s letter of support.
              </p>
              <p>
                A refusal by the evaluating body because of structural, technical or content weaknesses in the business plan or pitch deck is also covered, because that is our work.
              </p>
              <p className="font-bold text-[#1a1a1a]">There is no refund when:</p>
              <ul className="list-disc pl-6 space-y-1.5">
                <li>the immigration authority or embassy of the destination country (for example SIRI in Denmark, Migri in Finland or IRCC in Canada) refuses residence or the visa, or an officer raises an objection. That decision belongs to another body and is outside our undertaking;</li>
                <li>the refusal is caused by your own documents or circumstances: problems with your birth certificate or its translations, your passport, forged documents, a criminal record, medicals, or the lack of a proof-of-funds certificate;</li>
                <li>government, embassy or biometric fees or required documents are more than two months late and the contract is terminated under clause 5;</li>
                <li>you withdraw.</li>
              </ul>
              <p>Routes without an evaluating body, such as Australia and the US founder petition readiness programme, carry no refund undertaking.</p>
              <p>This is an undertaking to return money, not a guarantee of residence. To request a refund, write to us at the address in clause 15.</p>
            </Clause>

            <Clause n={7} id="guarantees" title="No Guarantee of Outcome">
              <p>
                Approvals, letters of support, nomination certificates, visas and residence are decided only by the evaluating body and the government concerned. We do not guarantee any of these outcomes, we have no control over processing times or changes in the law, and no figure about past files predicts the outcome of yours. Our only financial undertaking is the one in clause 6.
              </p>
            </Clause>

            <Clause n={8} id="client" title="Your Obligations">
              <ul className="list-disc pl-6 space-y-1.5">
                <li>The information and documents you give us must be true, complete and on time. You are responsible for the accuracy of your personal documents.</li>
                <li>If you provide a forged document or false information, we may terminate the contract, and that case is not covered by the refund undertaking.</li>
                <li>For the legal steps of your application, retain a lawyer or regulated immigration consultant.</li>
                <li>Do not use the site or its tools for anything unlawful, for automated bulk submissions, to harm the site, or to reach parts not meant for you.</li>
              </ul>
            </Clause>

            <Clause n={9} id="free" title="Free Sessions, Tools and Content">
              <p>
                The free consultation, questionnaires, calculators and articles are general information. We cite government figures to their official source, but laws and figures change: check them with the official source and with a lawyer or regulated immigration consultant before you decide. We may change or withdraw these at any time.
              </p>
            </Clause>

            <Clause n={10} id="ip" title="Intellectual Property">
              <p>
                Our texts, designs, tools, templates and methods belong to VisaRoads Inc. The documents we prepare for your file are yours to use in your own application, but you may not sell or publish our templates and methods. Your idea, data and business information remain yours.
              </p>
            </Clause>

            <Clause n={11} id="liability" title="Limitation of Liability">
              <p>
                To the extent the law allows, we are not liable for: the refusal of a visa or residence; delays in government processing; loss of revenue or profit during the application; or errors of lawyers, translators, accountants or any other third party you work with, whether or not we introduced them. In any case our total liability is limited to the amount you paid us for the service concerned. Nothing in this clause limits liability that the law does not allow to be limited, or rights given to you by the consumer-protection law of the place where you live.
              </p>
            </Clause>

            <Clause n={12} id="third-party" title="Third-Party Sites and Services">
              <p>
                The site links to official websites, Telegram, Google and other services. We are not responsible for their content or policies. What our site shares with such services is set out in the <Link href="/privacy" className="underline underline-offset-4">Privacy Policy</Link>.
              </p>
            </Clause>

            <Clause n={13} id="changes" title="Changes to These Terms">
              <p>
                We may update these terms. The new version is published on this page with its &ldquo;last updated&rdquo; date and applies from that date. A change to this page does not change your signed contract, which changes only by written agreement of both parties.
              </p>
            </Clause>

            <Clause n={14} id="jurisdiction" title="Governing Law and Language">
              <p>
                These terms are governed by the laws of the Province of Ontario and the federal laws of Canada applicable there. Any dispute that cannot be settled by discussion goes to the courts of Ontario sitting in Toronto, unless the law of the place where you live gives you the right to go to another court.
              </p>
              <p>
                These terms are published in English and Persian. If the two differ, the English text prevails, unless your signed contract says otherwise.
              </p>
            </Clause>

            <Clause n={15} id="contact" title="Contact">
              <p>
                Questions about these terms, a contract or a refund request: <a href="mailto:info@visaroads.com" className="underline underline-offset-4">info@visaroads.com</a>, or the <Link href="/contact" className="underline underline-offset-4">contact page</Link>.
              </p>
            </Clause>
          </div>
        </div>
      </section>

      {/* 3. FOOTER */}
      <section className="py-20 border-t border-[#1a1a1a]/10 text-center">
        <Gavel className="w-8 h-8 mx-auto mb-6 text-[#1a1a1a]/20" />
        <p className="font-serif text-2xl max-w-2xl mx-auto leading-tight mb-8">Questions about these terms?</p>
        <div className="flex flex-col sm:flex-row justify-center gap-6">
          <Link href="/contact" className="bg-[#1a1a1a] text-[#F2F0E9] px-8 py-4 font-sans font-bold uppercase tracking-widest hover:bg-[#CCFF00] hover:text-[#1a1a1a] transition-colors">
            Contact Us
          </Link>
          <Link href="/" className="border border-[#1a1a1a] text-[#1a1a1a] px-8 py-4 font-sans font-bold uppercase tracking-widest hover:bg-[#1a1a1a] hover:text-[#F2F0E9] transition-colors">
            Return Home
          </Link>
        </div>
      </section>
    </div>
  );
}
