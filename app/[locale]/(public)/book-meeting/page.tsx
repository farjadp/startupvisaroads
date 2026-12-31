import React from 'react';
import type { Metadata } from 'next';
import { Clock, Video, ShieldCheck, BadgeCheck, Handshake, Info, Mail, Phone, MessageSquare, Send, Youtube, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { MAIN_CONTACT } from '@/content/contact';
import { Link } from '@/navigation';
import { metaFor, pageCopy } from '@/lib/i18n/ru/meta';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { faImageUrl } from '@/lib/fa/content';
import { bookMeetingAvailable, siteV2TemplateFor } from '@/lib/silk-road/site-v2';
import SrBookMeeting from '@/components/silk-road/booking/SrBookMeeting';
import { getMoments, getTeamWithPhotos } from '@/lib/team-photos';
import { toAttendee } from '@/lib/booking/attendance';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
   const { locale } = await params;
   // /fa/book-meeting is website v2 only (template 08). With the switch off the middleware 301s it to
   // /en/book-meeting (FA_V2_OFF_TO_EN, production's response); reaching the page anyway gives no metadata and a 404.
   if (locale === 'fa') {
     const copy = pageCopy('/book-meeting', 'fa');
     return bookMeetingAvailable(locale) && copy
       ? buildMetadata({ locale, path: '/book-meeting', title: copy.title, description: copy.description, image: faImageUrl('contact') })
       : {};
   }
   return metaFor('/book-meeting', locale);
}

export default async function BookMeetingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale === 'fa') {
    if (!bookMeetingAvailable(locale)) notFound();
    // Own booking (spec 19-1) is switched by runtime env (Cloud Run), not build
    // env: render /fa/book-meeting per request. /en is static only while its v2 template is off.
    await connection();
    setRequestLocale(locale);
    const copy = pageCopy('/book-meeting', 'fa');
    if (!copy) notFound();
    return <SrBookMeeting title={copy.title} description={copy.description} image={faImageUrl('contact') ?? ''} photos={await getMoments(6)} crew={(await getTeamWithPhotos()).map(toAttendee)} />;
  }
  // English v2 (template 08 in English): the same own-booking flow in English, behind
  // its own template switch; off = the live English page below, unchanged.
  if (locale === 'en' && siteV2TemplateFor('en', 'bookMeeting')) {
    await connection();
    setRequestLocale(locale);
    const copy = pageCopy('/book-meeting', 'en');
    if (!copy) notFound();
    return <SrBookMeeting locale="en" title={copy.title} description={copy.description} image={faImageUrl('contact') ?? ''} photos={await getMoments(6)} crew={(await getTeamWithPhotos()).map(toAttendee)} />;
  }
  // Russian (31 Dec 2026): the English own-booking flow with Russian words; the session is in English.
  if (locale === 'ru') {
    await connection();
    setRequestLocale(locale);
    const copy = pageCopy('/book-meeting', 'ru');
    if (!copy) notFound();
    return <SrBookMeeting locale="ru" title={copy.title} description={copy.description} image={faImageUrl('contact') ?? ''} photos={await getMoments(6)} crew={(await getTeamWithPhotos()).map(toAttendee)} />;
  }
  return <BookMeetingEn />;
}

/** The English page, unchanged. */
function BookMeetingEn() {
   return (
      <div className="w-full bg-[#F2F0E9] text-[#1a1a1a] min-h-screen pt-32 pb-32 px-4 md:px-8 max-w-[1600px] mx-auto">
         
         {/* HEADER */}
         <div className="border-b border-[#1a1a1a] pb-12 mb-16">
            <h1 className="font-serif text-[8vw] leading-[0.8] tracking-tighter mb-8">
               BOOK A <br />
               <span className="italic text-[#1a1a1a]/40 ml-[8vw]">MEETING.</span>
            </h1>
            <div className="flex flex-wrap gap-4 font-sans text-sm font-bold uppercase tracking-widest">
               <span className="flex items-center gap-2 bg-[#CCFF00] px-4 py-2 rounded-full border border-[#1a1a1a]">
                  <Video size={16} /> Online Meeting
               </span>
               <span className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-[#1a1a1a]">
                  <Clock size={16} /> Free 60 Min Appointments
               </span>
               <span className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-[#1a1a1a]">
                  <Info size={16} /> Google Meet info added after booking
               </span>
            </div>
         </div>

         {/* MAIN CONTENT GRID */}
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 relative">
            
            {/* LEFT COLUMN: Rules & Information */}
            <div className="lg:col-span-6 xl:col-span-5 space-y-12 font-sans">
               
               {/* Welcome Note */}
               <section className="space-y-4">
                  <h2 className="font-serif text-4xl mb-6">Hello, my dear friend.</h2>
                  <p className="text-[#1a1a1a]/80 leading-relaxed text-lg">
                     Thank you for trusting us. We will do our best to provide the right answer to your needs. 
                     The information collected from you will be used strictly for your purposes and no one will disturb you.
                  </p>
                  <div className="bg-[#1a1a1a] text-white p-6 rounded-2xl flex gap-4 mt-6">
                     <ShieldCheck className="text-[#CCFF00] flex-shrink-0" size={28} />
                     <p className="text-sm leading-relaxed opacity-90">
                        We assure you that your privacy is your most valuable asset and a red line for us. 
                        Even many of our colleagues at <strong>Data Processors</strong> (the parent company) will not have access to this information.
                     </p>
                  </div>
               </section>

               {/* Free consultation */}
               <section className="border border-[#1a1a1a]/20 p-8 rounded-3xl relative overflow-hidden bg-white">
                  <h3 className="font-bold text-xl mb-6 flex items-center gap-3">
                     <BadgeCheck className="text-[#1a1a1a]" /> Consultation sessions are free
                  </h3>
                  <p className="text-[#1a1a1a]/80 mb-6 leading-relaxed">
                     There is no charge for a consultation session. Pick a time in the calendar, come prepared, and we will give you an honest read on your situation and the route that fits it.
                  </p>
                  <ul className="space-y-4">
                     <li className="flex items-center gap-3 font-medium bg-[#F2F0E9] p-3 rounded-xl">
                        <Clock size={20} className="text-[#1a1a1a]/60" />
                        One-hour online session, no fee
                     </li>
                     <li className="flex items-center gap-3 font-medium bg-[#F2F0E9] p-3 rounded-xl">
                        <Handshake size={20} className="text-[#1a1a1a]/60" />
                        <span>Immigration firms and partners: book on the <Link href="/partners" className="underline underline-offset-4">partner page</Link>, or email {MAIN_CONTACT.b2bEmail}</span>
                     </li>
                  </ul>
               </section>

               {/* Guidelines & Disclaimer */}
               <section className="space-y-6">
                  <h3 className="font-serif text-3xl">Important Reminders</h3>
                  
                  <div className="space-y-4 text-[#1a1a1a]/80">
                     <div className="flex gap-3">
                        <AlertTriangle className="flex-shrink-0 mt-1" size={18} />
                        <p><strong>Mentorship only:</strong> We are startup mentors. We have never claimed to be lawyers or immigration agencies.</p>
                     </div>
                     <div className="flex gap-3">
                        <Video className="flex-shrink-0 mt-1" size={18} />
                        <p><strong>Platform:</strong> All meetings are held on the Google Meet platform.</p>
                     </div>
                     <div className="flex gap-3">
                        <ShieldCheck className="flex-shrink-0 mt-1 text-red-600" size={18} />
                        <p><strong>Privacy & Recording:</strong> Meetings are recorded. Neither we nor you are allowed to publish these meetings. Publishing without permission will definitely result in legal action. The privacy of all participants is strictly respected.</p>
                     </div>
                  </div>

                  <div className="mt-8 pt-8 border-t border-[#1a1a1a]/20">
                     <h4 className="font-bold mb-4 flex items-center gap-2">
                        <CheckCircle2 className="text-[#CCFF00] bg-black rounded-full" size={20} /> 
                        Your checklist for a successful meeting
                     </h4>
                     <ul className="list-disc list-inside space-y-2 text-[#1a1a1a]/80 ml-2">
                        <li>Always check your email and ensure emails are from us.</li>
                        <li>The meeting link will be sent automatically by Google.</li>
                        <li>Be present exactly at the time you book.</li>
                        <li>Provide us with correct and accurate information.</li>
                     </ul>
                  </div>
               </section>

               {/* Contact Info */}
               <section className="bg-black text-[#F2F0E9] p-8 rounded-3xl">
                  <h3 className="font-serif text-2xl mb-6">Need assistance?</h3>
                  <div className="space-y-4">
                     <a href={MAIN_CONTACT.tel} className="flex items-center gap-4 hover:text-[#CCFF00] transition-colors">
                        <Phone size={20} /> <span dir="ltr">{MAIN_CONTACT.phone}</span>
                     </a>
                     <a href={MAIN_CONTACT.whatsapp} target="_blank" rel="noreferrer" className="flex items-center gap-4 hover:text-[#CCFF00] transition-colors text-[#CCFF00]">
                        <MessageSquare size={20} /> <span className="font-bold underline decoration-1 underline-offset-4">Chat with us on WhatsApp</span>
                     </a>
                     {MAIN_CONTACT.emails.map((email) => (
                        <a key={email} href={`mailto:${email}`} className="flex items-center gap-4 hover:text-[#CCFF00] transition-colors">
                           <Mail size={20} /> <span>{email}</span>
                        </a>
                     ))}
                     <a href={MAIN_CONTACT.telegram} target="_blank" rel="noreferrer" className="flex items-center gap-4 hover:text-[#CCFF00] transition-colors">
                        <Send size={20} /> <span>t.me/startupvisamentor (Telegram)</span>
                     </a>
                     <a href={MAIN_CONTACT.youtube} target="_blank" rel="noreferrer" className="flex items-center gap-4 hover:text-[#CCFF00] transition-colors">
                        <Youtube size={20} /> <span>YouTube {MAIN_CONTACT.youtubeHandle}</span>
                     </a>
                  </div>
               </section>

            </div>

            {/* RIGHT COLUMN: Calendar iframe */}
            <div className="lg:col-span-6 xl:col-span-7">
               <div className="sticky top-24 w-full bg-white border border-[#1a1a1a] overflow-hidden rounded-3xl shadow-2xl shadow-black/5">
                  {/* Decorative header for calendar */}
                  <div className="bg-[#1a1a1a] text-white p-4 flex justify-between items-center">
                     <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#CCFF00]">Schedule your session</span>
                     <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-white/20"></div>
                        <div className="w-3 h-3 rounded-full bg-white/20"></div>
                        <div className="w-3 h-3 rounded-full bg-white/20"></div>
                     </div>
                  </div>
                  <iframe 
                      src="https://calendar.google.com/calendar/appointments/schedules/AcZssZ0c9kl9WXgD2feLxqByk8S1fPcngsfXdvOISc-dWrbhXnhNx7uVuM1RyLJfWKkT2l5XX7I3wNLf?gv=true" 
                      style={{ border: 0 }} 
                      width="100%" 
                      height="800" 
                      frameBorder="0"
                      className="w-full bg-white"
                  ></iframe>
               </div>
            </div>

         </div>
      </div>
   );
}
