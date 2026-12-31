// ============================================================================
// Page: /privacy — Privacy Policy.
// /en: this page. /fa: template 24 (components/silk-road/legal/SrLegalPage,
// text in content/fa/legal.ts). Both describe what the code actually does
// (checked 17 Dec 2026): the forms and where each one goes, the processors,
// retention, cookies and consent (lib/consent.ts), PIPEDA and GDPR rights.
// The "VisaRoads App" section is linked from the App Store and Google Play
// listings: keep it true for the shipped app. Not yet reviewed by a lawyer.
// Keep the two languages in step and move LAST_UPDATED when either changes.
// ============================================================================

import React from 'react';
import { Link } from '@/routing';
import { Shield, AlertTriangle } from 'lucide-react';
import type { Metadata } from 'next';

import { metaFor } from '@/lib/pageMeta';
import PrivacyPageRu, { generateMetadata as generateMetadataRu } from './page.ru';
import { buildMetadata } from '@/lib/seo';
import { siteV2For } from '@/lib/silk-road/site-v2';
import { isPublishable } from '@/lib/silk-road/legal';
import { privacyFa } from '@/content/fa/legal';
import SrLegalPage from '@/components/silk-road/legal/SrLegalPage';
import { ConsentSettingsButton } from '@/components/consent/SrConsentBanner';

/** /fa/privacy renders template 24 (content/fa/legal.ts); /en keeps the page below. */
const faLegal = (locale: string) => locale === 'fa' && siteV2For('fa') && isPublishable(privacyFa);

const EFFECTIVE = 'December 17, 2026';
const LAST_UPDATED = 'December 26, 2026';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'ru') return generateMetadataRu({ params });
  if (faLegal(locale)) return buildMetadata({ locale, path: privacyFa.path, title: privacyFa.title, description: privacyFa.description });
  return metaFor('/privacy', locale);
}

const SECTIONS = [
  { id: 'controller', label: 'Who Is Responsible' },
  { id: 'collection', label: 'What We Collect' },
  { id: 'usage', label: 'Why We Use It' },
  { id: 'disclosure', label: 'Who Receives It' },
  { id: 'transfers', label: 'International Transfers' },
  { id: 'cookies', label: 'Cookies and Browser Storage' },
  { id: 'retention', label: 'How Long We Keep It' },
  { id: 'security', label: 'Security' },
  { id: 'rights', label: 'Your Rights' },
  { id: 'marketing', label: 'Newsletters and SMS' },
  { id: 'mobile-app', label: 'The VisaRoads App' },
  { id: 'children', label: 'Children' },
  { id: 'changes', label: 'Changes' },
  { id: 'disclaimer', label: 'Legal Disclaimer' },
] as const;

const FORMS: [string, string, string][] = [
  ['Contact form', 'Name, company, email, phone, objective, your message, and the page of the site you came from', 'Our team chat on Telegram; not stored in the site database'],
  ['Webinar and meetup sign-up', 'Name, email, phone or Telegram handle, startup idea, country of residence, interest', 'Telegram; on the Persian form, name and email also go to Google Calendar to send the invitation'],
  ['Path quiz', 'Name, email, Telegram handle and your answers (goal, team, business, language, capital, background, time frame)', 'Telegram; the answers are also kept in your own browser so the result can be shown again'],
  ['USA routes assessment', 'Name, email, phone, startup description, nationality, O-1 criteria, degree', 'Telegram'],
  ['PNP assessment', 'Name, email, phone, net worth, liquid funds, education, English level, and the score the form calculates', 'Telegram'],
  ['Startup work permit and file recovery form', 'Name, team, phone, email, file status, supporting organization, filing and refusal dates, officer notes, and the file you upload', 'Text and file to Telegram'],
  ['Co-founder match', 'Name, contact details (email, Telegram, WhatsApp), budget, role, skills, languages, countries, time frame, nationality, notes, and a record of your consent', 'Site database; Telegram receives only your first name and a one-line summary, without contact details'],
  ['Booking a session', 'Name, email, phone, optional WhatsApp and Telegram, guests’ emails, route and stage, note, time zone, and the time and version of your consent', 'Site database; Google Calendar receives name, email and guests’ emails to create the Meet; Telegram carries everything you entered, contact details and note included, to our team chat'],
  ['RCIP employer finder', 'Email, NOC code, experience, language level, steps completed, employers you revealed, reports you send, and your newsletter choice', 'Site database; the sign-in link is sent by email'],
];

const PROCESSORS: [string, string, string][] = [
  ['Google Cloud (Cloud Run and Cloud SQL, region europe-west1, Belgium)', 'Everything stored in the site database, and server request logs', 'Hosting the site and database'],
  ['Cloudflare', 'Your browser’s requests to the site, including IP address', 'Delivering the site, security, cookieless visit statistics'],
  ['Telegram', 'Form messages and the work-permit form’s file; the full booking; the co-founder summary without contact details; meeting reminders if you connect the bot yourself', 'Getting your request to the team; reminders'],
  ['Google (Calendar, Meet, Apps Script)', 'Name, email and guests’ emails for bookings; name and email for the Persian meetup sign-up', 'Creating meetings and sending invitations'],
  ['Google Analytics', 'Pages viewed, events such as a form being sent (no name or contact details), a cookie identifier and browser details', 'Visit statistics, only with your consent'],
  ['OpenAI (OpenAI Ads)', 'When a form is sent: SHA-256 hashes of email, phone and name, plus IP address, browser, the page and the advertising cookie identifier', 'Measuring our ads, only with your consent'],
  ['Resend', 'Name and email', 'Booking confirmations, RCIP finder sign-in links, newsletters'],
  ['Twilio', 'Phone number', 'SMS newsletters, if we send any'],
  ['Expo', 'The app’s random install identifier and version, plus IP address', 'Delivering app updates'],
];

const COOKIES: [string, string, string][] = [
  ['NEXT_LOCALE', 'Essential: the site language', 'Until the browser closes'],
  ['vr_consent', 'Essential: your choice about analytics and advertising cookies', '180 days'],
  ['finder_session', 'Essential: staying signed in to the RCIP employer finder', '90 days'],
  ['sr_journal_view', 'Preference: the blog list view', '1 year'],
  ['vr_app_prompt, vr_pages, fa:which-path:v1, checklist state', 'Preference, in browser storage, not cookies: the app suggestion, the path-quiz result and ticked items. They never leave your device', 'Until you clear them; the quiz result is set aside after 60 days'],
  ['_ga, _ga_SZ34QLY2ZV', 'Analytics (Google Analytics), only with consent', 'Up to 2 years, as set by Google'],
  ['__obref, __oppref', 'Advertising (OpenAI pixel), only with consent', 'As set by OpenAI'],
];

function Table({ caption, head, rows }: { caption: string; head: [string, string, string]; rows: [string, string, string][] }) {
  return (
    <div className="overflow-x-auto border border-[#1a1a1a]/15 bg-white">
      <table className="w-full min-w-[560px] text-left text-sm leading-relaxed">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-[#1a1a1a]">
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-bold uppercase text-xs tracking-widest">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-b border-[#1a1a1a]/10 last:border-b-0 align-top">
              <th scope="row" className="px-4 py-3 font-bold">{r[0]}</th>
              <td className="px-4 py-3">{r[1]}</td>
              <td className="px-4 py-3">{r[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Section({ n, id, title, children }: { n: number; id: string; title: string; children: React.ReactNode }) {
  return (
    <div id={id} className="group scroll-mt-28">
      <div className="flex items-center gap-4 mb-6">
        <span className="font-sans text-xs font-bold bg-[#CCFF00] text-[#1a1a1a] px-2 py-1">{String(n).padStart(2, '0')}</span>
        <h2 className="font-serif text-3xl">{title}</h2>
      </div>
      <div className="font-sans text-[#1a1a1a]/80 leading-relaxed space-y-4">{children}</div>
    </div>
  );
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale === 'ru') return PrivacyPageRu({ params });
  if (faLegal(locale)) return <SrLegalPage doc={privacyFa} />;

  return (
    <div className="w-full px-4 md:px-8 border-x border-[#1a1a1a]/10 max-w-[1400px] mx-auto bg-[#F2F0E9] text-[#1a1a1a]">
      {/* 1. HEADER */}
      <section className="pt-32 pb-20 border-b border-[#1a1a1a]">
        <div className="flex items-center gap-4 mb-8">
          <Shield className="w-4 h-4 text-[#1a1a1a]" />
          <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/60">Data Governance</span>
        </div>
        <h1 className="font-serif text-[8vw] leading-[0.85] tracking-tighter mb-12">
          PRIVACY <br />
          <span className="pl-[5vw] italic text-[#1a1a1a]/40">POLICY.</span>
        </h1>
        <div className="flex flex-col md:flex-row justify-between items-end gap-8">
          <p className="font-sans text-lg md:text-xl leading-relaxed max-w-2xl">
            What we receive when you use visaroads.com, the VisaRoads app, our forms, booking and services; what we do with it; and the control you have over it. &ldquo;We&rdquo; means VisaRoads Inc.
          </p>
          <div className="font-sans text-xs font-bold uppercase tracking-widest border border-[#1a1a1a] px-4 py-2 space-y-1">
            <p>Last updated: {LAST_UPDATED}</p>
            <p>Effective: {EFFECTIVE}</p>
          </div>
        </div>
      </section>

      {/* 2. CONTENT */}
      <section className="py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-4 space-y-12 h-fit lg:sticky lg:top-32">
            <div>
              <h2 className="font-sans text-xs font-bold uppercase tracking-widest mb-6 text-[#1a1a1a]/60">Table of Contents</h2>
              <ul className="space-y-2 font-serif text-lg">
                {SECTIONS.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="hover:text-[#CCFF00] hover:bg-[#1a1a1a] px-2 -ml-2 transition-all">
                      {i + 1}. {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[#1a1a1a] text-[#F2F0E9] p-8">
              <h2 className="font-serif text-2xl mb-4">Privacy Officer</h2>
              <p className="font-sans text-sm opacity-80 mb-6 leading-relaxed">For access, correction or deletion requests, or a complaint about your personal information.</p>
              <a href="mailto:privacy@visaroads.com" className="inline-block border-b border-[#CCFF00] pb-1 text-[#CCFF00] font-bold text-xs uppercase tracking-widest">
                privacy@visaroads.com
              </a>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-20">
            <Section n={1} id="controller" title="Who Is Responsible">
              <p>
                The organization responsible for the personal information described here is <strong>VisaRoads Inc.</strong>, a corporation registered in Ontario, Canada (Ontario Corporation Number 1000734864) and an Ashavid company. Under Canada&rsquo;s Personal Information Protection and Electronic Documents Act (PIPEDA) and the EU General Data Protection Regulation (GDPR), we are the controller of this information.
              </p>
              <p>
                One person in the company is accountable for this policy. Send any question, request or complaint about your personal information to <a href="mailto:privacy@visaroads.com" className="underline underline-offset-4">privacy@visaroads.com</a>.
              </p>
            </Section>

            <Section n={2} id="collection" title="What We Collect">
              <p>Your information reaches us in two ways only: what you give us in forms, messages and sessions, and a few technical details recorded when you visit. The table shows each form with the fields it actually sends.</p>
              <Table caption="Site forms, what they collect and where it goes" head={['Form', 'What you give', 'Where it goes']} rows={FORMS} />
              <p>
                If you become a client, we also keep the documents you send for your file, such as your passport and identity documents, education and work history, financial information, business plan and pitch deck, through the channels agreed in the contract and with you.
              </p>
              <p>
                Consultation sessions are recorded so that we can come back to them; the booking form says so before you book. We do not publish or share a recording without the permission of everyone in it.
              </p>
              <p>
                When you visit, our own statistics record only the page address and the time: no IP address, browser or identifier is stored with it. Your IP address is held in server memory for a few minutes to stop bulk form submissions and is not written anywhere. For co-founder match and bookings we keep only a salted cryptographic hash of it. Like any server, our hosting and network infrastructure keeps technical request logs.
              </p>
              <p>We make no automated decisions about you, and we do not send the text of your forms to any AI service. The only data that reaches OpenAI is the hashed advertising measurement in section 4, and only with your consent.</p>
            </Section>

            <Section n={3} id="usage" title="Why We Use It">
              <ul className="list-disc pl-6 space-y-2">
                <li>To answer your request, arrange a session and send reminders. Legal basis: your request and steps before a contract.</li>
                <li>To deliver contracted services, including the business plan, financial model and pitch deck, and submitting the file to the evaluating body. Legal basis: performance of the contract.</li>
                <li>To introduce you to a team looking for a co-founder, only when you consented in the co-founder form. Legal basis: consent.</li>
                <li>Visit statistics with Google Analytics and ad measurement with OpenAI, only if you accepted analytics and advertising cookies (section 6). Legal basis: consent.</li>
                <li>Newsletters by email or SMS, with your consent or as Canada&rsquo;s Anti-Spam Legislation (CASL) allows (section 10). Legal basis: consent.</li>
                <li>Keeping financial and contract records and answering lawful requests from authorities. Legal basis: legal obligation.</li>
                <li>Keeping the site secure and preventing abuse. Legal basis: our legitimate interests, where they do not override your rights.</li>
              </ul>
              <p><strong>We do not sell your information</strong>, and we do not use it for any other purpose without asking you first.</p>
            </Section>

            <Section n={4} id="disclosure" title="Who Receives It">
              <p>We use the following services to run the site and our work. Each receives only what the table lists and processes it on our behalf.</p>
              <Table caption="Services that process part of your information" head={['Service', 'What it receives', 'Why']} rows={PROCESSORS} />
              <p>
                If you are a client, we give your business file only on your instruction, and only for the work in the contract, to the evaluating body (for example a Canadian designated organization, the Start-up Denmark panel or Business Finland) or to the lawyer or regulated immigration consultant you have chosen.
              </p>
              <p>
                Otherwise we disclose your information only where a law, a court order or a lawful request from an authority requires it, or if the company or part of its business is transferred, in which case the recipient is bound by this policy.
              </p>
            </Section>

            <Section n={5} id="transfers" title="International Transfers">
              <p>
                The site database is in the European Union (Belgium). We operate from Canada, and several services in section 4, including Google, Cloudflare, OpenAI, Resend and Twilio, also process information in the United States or other countries. Your information may therefore be held in a country other than yours, where the law may let authorities access it.
              </p>
              <p>
                The European Union recognizes Canadian law as adequate for commercial organizations subject to PIPEDA. For transfers to other countries we rely on the mechanisms these services provide for lawful transfers, such as the EU standard contractual clauses. Ask us at the address in section 1 for a copy of these safeguards.
              </p>
            </Section>

            <Section n={6} id="cookies" title="Cookies and Browser Storage">
              <p>
                Essential cookies are always on, because the site does not work without them. Analytics and advertising cookies load only if you choose &ldquo;Allow&rdquo; in the notice at the bottom of the page. If you choose &ldquo;Essential only&rdquo;, or make no choice, Google Analytics and the OpenAI pixel do not load at all, and nothing is sent to OpenAI when you submit a form.
              </p>
              <Table caption="Cookies and browser storage" head={['Name', 'Type and purpose', 'Duration']} rows={COOKIES} />
              <p>Cloudflare, the network that delivers the site, records overall visit statistics without cookies and without creating an identifier for you.</p>
              <p>
                You can change your choice at any time with &ldquo;Cookie settings&rdquo; at the bottom of every page, or here:{' '}
                <ConsentSettingsButton locale="en" className="underline underline-offset-4 font-bold" />. If you withdraw consent, the analytics and advertising cookies are deleted from your browser and the page reloads. After 180 days we ask again.
              </p>
            </Section>

            <Section n={7} id="retention" title="How Long We Keep It">
              <ul className="list-disc pl-6 space-y-2">
                <li>Bookings: until 12 months after the session, then the record and its Google Calendar event are deleted automatically. An incomplete booking is deleted after one day.</li>
                <li>Co-founder match requests: 12 months after sending, then deleted automatically with their consent record.</li>
                <li>RCIP employer finder accounts: until you delete yours inside the tool or ask us. Sign-in links last 30 minutes and sessions 90 days.</li>
                <li>Messages from other forms stay in the team&rsquo;s Telegram chat until your request has been followed up. They are not deleted automatically; we delete them whenever you ask.</li>
                <li>Client files and documents: for the term of the contract, then for as long as Canadian tax and accounting laws require records to be kept or as needed to defend a legal claim.</li>
                <li>Newsletter list: until you unsubscribe. Then your contact details are deleted and only a hash of your email and phone is kept so that we never message you again. An unsubscribe link in some older emails marks the contact as never to be messaged instead of deleting it; ask us and we delete it.</li>
                <li>Our own visit statistics hold only page addresses and times and no personal information.</li>
              </ul>
              <p>Copies held by the services in section 4, such as Telegram messages and calendar events, follow those services&rsquo; settings; when you ask us to delete your information we delete our share of those too.</p>
            </Section>

            <Section n={8} id="security" title="Security">
              <p>
                The site works only over encrypted connections (HTTPS), the database runs on Google Cloud infrastructure, and access to your information is limited to team members who need it for their work. In stored forms we keep IP addresses only as hashes. No system is perfectly secure: if a breach creates a real risk of significant harm to you, we will report it to the Office of the Privacy Commissioner of Canada and notify you as PIPEDA requires, and where the GDPR applies we will report it to the competent supervisory authority within 72 hours.
              </p>
            </Section>

            <Section n={9} id="rights" title="Your Rights">
              <p>At any time you can:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>ask what information we hold about you and get a copy;</li>
                <li>correct information that is wrong or incomplete;</li>
                <li>withdraw consent you have given (this does not affect earlier processing; if we need the information to perform a contract we will tell you the consequences);</li>
                <li>ask us to delete your information, except what the law requires us to keep;</li>
                <li>where the GDPR applies, also ask us to restrict processing, object to processing based on legitimate interests, and receive your information in a portable format.</li>
              </ul>
              <p>
                Send requests to <a href="mailto:privacy@visaroads.com" className="underline underline-offset-4">privacy@visaroads.com</a>. We may ask for information to confirm that the request comes from you. We reply within 30 days; if it takes longer we will tell you why and when. There is no charge.
              </p>
              <p>
                If you are not satisfied with our answer, you can complain to the Office of the Privacy Commissioner of Canada (priv.gc.ca), and if you live in the European Union, to your country&rsquo;s data protection authority.
              </p>
            </Section>

            <Section n={10} id="marketing" title="Newsletters and SMS">
              <p>
                We send promotional email or SMS only to people who have consented or whom Canada&rsquo;s Anti-Spam Legislation (CASL) otherwise allows us to message. Every email has an unsubscribe link, and an unsubscribe takes effect within 10 business days at the latest, usually at once. To measure our emails we record whether a message was opened and which links were clicked, without IP address or browser details.
              </p>
            </Section>

            {/* Linked from the App Store and Google Play listings. Keep it true for the shipped app. */}
            <Section n={11} id="mobile-app" title="The VisaRoads App">
              <p>This section applies to the VisaRoads app for iPhone and Android.</p>
              <p>
                <strong>What the app collects:</strong> only the random install identifier described under &ldquo;App updates&rdquo; below. The app has no account, sign-up or sign-in, and it does not include analytics, advertising or crash-reporting software. What you enter (your pathfinder answers, the steps you mark done, your language and appearance settings) is stored only on your phone and is never sent to us or to anyone else.
              </p>
              <p>
                <strong>What the app downloads:</strong> to show the News tab, the app requests the public article feeds of visaroads.com. The request carries no personal information. Like any web server, ours may record the technical details of a request, such as an IP address, in standard server logs; these are not linked to you and are not used to identify you.
              </p>
              <p>
                <strong>App updates:</strong> when it opens, the app asks Expo, the service we use to deliver app updates, whether a newer version of its content is available. The request carries the app&rsquo;s version details and a random identifier created when the app is installed. That identifier is not linked to you, your answers or any advertising identifier, and uninstalling the app deletes it from your phone. Like any server, Expo receives the request&rsquo;s IP address; Expo&rsquo;s own privacy policy covers what it does with it.
              </p>
              <p>
                <strong>Links that leave the app:</strong> official sources, articles, photo credits and &ldquo;Book a call&rdquo; open web pages in your phone&rsquo;s browser view, and &ldquo;Message on Telegram&rdquo; opens Telegram. Those pages and services have their own privacy policies. If you contact us through them, the rest of this policy covers what you send.
              </p>
              <p>
                <strong>Deleting your data:</strong> in the app, go to Me &rsaquo; Settings &rsaquo; Delete my data to erase your answers, steps and progress (your language and appearance choices are kept). Uninstalling the app removes everything it stored.
              </p>
              <p>
                <strong>Changes:</strong> if a future version of the app starts collecting any other data, we will update this section, and the store listings, before that version is released.
              </p>
            </Section>

            <Section n={12} id="children" title="Children">
              <p>
                The site, the app and our services are meant for adults planning work and business immigration. We do not knowingly collect information from anyone under 16; if we learn that we have, we delete it.
              </p>
            </Section>

            <Section n={13} id="changes" title="Changes">
              <p>
                If what we collect, or where it goes, changes, we update this page and its &ldquo;last updated&rdquo; date the same day. We ask for your permission again before using information you gave earlier for a new purpose. This policy is also published in Persian; if the two differ, tell us so that we can correct it, and until then the version more protective of you applies.
              </p>
            </Section>

            <Section n={14} id="disclaimer" title="Legal Disclaimer">
              <div className="border border-[#b91c1c]/20 bg-[#b91c1c]/5 p-8 text-[#1a1a1a]">
                <div className="flex gap-4 items-start">
                  <AlertTriangle className="w-6 h-6 text-[#b91c1c] shrink-0" />
                  <p className="text-sm leading-relaxed">
                    VisaRoads Inc. is not a licensed immigration consultant or lawyer, is not authorized to represent anyone under section 91 of the Immigration and Refugee Protection Act, gives no immigration advice and guarantees no immigration outcome. Our services and their limits are set out in the <Link href="/terms" className="underline underline-offset-4">Terms of Service</Link>.
                  </p>
                </div>
              </div>
            </Section>
          </div>
        </div>
      </section>

      {/* 3. FOOTER NOTE */}
      <section className="py-20 border-t border-[#1a1a1a]/10 text-center">
        <p className="font-serif text-2xl md:text-3xl max-w-3xl mx-auto leading-tight mb-8">Questions about your information?</p>
        <Link href="/contact" className="inline-block bg-[#1a1a1a] text-[#F2F0E9] px-8 py-4 font-sans font-bold uppercase tracking-widest hover:bg-[#CCFF00] hover:text-[#1a1a1a] transition-colors">
          Contact Us
        </Link>
      </section>
    </div>
  );
}
