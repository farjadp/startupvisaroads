// ============================================================================
// Page: app/contact/page.tsx
// Style: Modernist Editorial / "The Legal Ledger"
// Context: Ashavid Inc. Contact & Application Protocol (Expanded)
// ============================================================================

"use client";

import React, { useState } from 'react';
import { Link } from '@/routing';
import BookingCTA from '@/components/BookingCTA';
import { sendContactForm } from './actions';
import { attachLeadSource } from '@/lib/lead-source';
import { TEAM_MEMBERS, hasDirectLine } from '@/content/team';
import TeamContactLinks from '@/components/TeamContactLinks';
import { MAIN_CONTACT } from '@/content/contact';
import {
   ArrowRight,
   Mail,
   MapPin,
   Clock,
   ArrowDownLeft,
   Copy,
   Check,
   Send,
   FileSearch,
   PenTool,
   Rocket,
   Phone,
   MessageCircle,
   Users,
   Youtube,
   Handshake
} from 'lucide-react';
import { trackLead } from '@/lib/analytics';

export default function ContactPage() {
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [copied, setCopied] = useState<string | null>(null);

   const copyEmail = (email: string) => {
      navigator.clipboard.writeText(email).then(
         () => {
            setCopied(email);
            setTimeout(() => setCopied(null), 2000);
         },
         () => setCopied(null),
      );
   };

   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setIsSubmitting(true);

      const formData = new FormData(e.currentTarget);
      const source = attachLeadSource(formData);
      const result = await sendContactForm(formData);

      if (result.success) {
         trackLead('contact', 'en', result.eventId, source);
         alert("Заявка получена. ID обращения: #ASH-2025-X9");
      } else {
         alert("Error: " + result.message);
      }

      setIsSubmitting(false);
   };

   return (
      <div className="w-full bg-[#F2F0E9] text-[#1a1a1a] min-h-screen pt-32 pb-0 px-4 md:px-8 max-w-[1600px] mx-auto">

         {/* =========================================
          1. HEADER: THE DECLARATION
      ========================================= */}
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-20 border-b border-[#1a1a1a] pb-12">
            <div className="lg:col-span-8">
               <h1 className="font-serif text-[10vw] leading-[0.8] tracking-tighter mb-8">
                  СВЯЖИТЕСЬ <br />
                  <span className="italic text-[#1a1a1a]/40 ml-[8vw]">С НАМИ.</span>
               </h1>
            </div>
            <div className="lg:col-span-4 flex flex-col justify-end items-start lg:items-end text-left lg:text-right">
               <p className="font-sans text-sm md:text-base max-w-xs leading-relaxed mb-8">
                  Мы работаем только по предварительной записи. Мы сосредоточены на основателях, чьи проекты способны заметно повлиять на рынок и которые строят цифровую инфраструктуру нового поколения. Консультации проводятся на английском языке.
               </p>
               <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest bg-[#1a1a1a] text-[#F2F0E9] px-3 py-1">
                  <span className="w-2 h-2 bg-[#CCFF00] rounded-full animate-pulse"></span>
                  Принимаем на консультации · Пн–Пт
               </div>
            </div>
         </div>


         {/* =========================================
          2. THE INTERFACE (Form & Sidebar)
      ========================================= */}
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:divide-x divide-[#1a1a1a] border border-[#1a1a1a]">

            {/* LEFT COLUMN: STATIC DATA */}
            <div className="lg:col-span-4 bg-[#1a1a1a] text-[#F2F0E9] flex flex-col justify-between">

               {/* Main line */}
               <div className="p-12 border-b border-[#F2F0E9]/20">
                  <span className="font-sans text-xs font-bold text-[#CCFF00] mb-4 block uppercase tracking-widest">Основная линия · телефон и WhatsApp</span>
                  <a href={MAIN_CONTACT.tel} className="font-serif text-3xl md:text-4xl hover:text-[#CCFF00] transition-colors block mb-4" dir="ltr">
                     {MAIN_CONTACT.phone}
                  </a>
                  <div className="flex flex-wrap gap-6 font-sans text-sm uppercase tracking-widest">
                     <a href={MAIN_CONTACT.tel} className="flex items-center gap-2 hover:text-[#CCFF00] transition-colors"><Phone className="w-4 h-4" /> Позвонить</a>
                     <a href={MAIN_CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-[#CCFF00] transition-colors"><MessageCircle className="w-4 h-4" /> WhatsApp</a>
                  </div>
               </div>

               {/* Email Block */}
               <div className="p-12 border-b border-[#F2F0E9]/20">
                  <span className="font-sans text-xs font-bold text-[#CCFF00] mb-4 block uppercase tracking-widest">Эл. почта</span>
                  <div className="space-y-3">
                     {MAIN_CONTACT.emails.map((email) => (
                        <div key={email} className="flex items-center justify-between gap-4">
                           <a href={`mailto:${email}`} className="font-serif text-2xl md:text-3xl hover:text-[#CCFF00] transition-colors break-all">{email}</a>
                           <button type="button" onClick={() => copyEmail(email)} aria-label={`Скопировать ${email}`} className="text-[#F2F0E9]/40 hover:text-[#CCFF00] shrink-0">
                              {copied === email ? <Check size={20} /> : <Copy size={20} />}
                           </button>
                        </div>
                     ))}
                  </div>
                  <div className="flex flex-wrap gap-6 mt-8 font-sans text-sm uppercase tracking-widest">
                     <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-[#CCFF00] transition-colors"><Send className="w-4 h-4" /> {MAIN_CONTACT.telegramHandle}</a>
                     <a href={MAIN_CONTACT.youtube} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-[#CCFF00] transition-colors"><Youtube className="w-4 h-4" /> {MAIN_CONTACT.youtubeHandle}</a>
                  </div>
               </div>

               {/* B2B */}
               <div className="p-12 border-b border-[#F2F0E9]/20">
                  <span className="font-sans text-xs font-bold text-[#CCFF00] mb-4 block uppercase tracking-widest">Партнёрство B2B</span>
                  <p className="font-sans text-sm opacity-70 leading-relaxed mb-4">
                     Акселераторы, юридические фирмы, агентства и компании, которые хотят работать с нами: выберите в форме «Партнёрство B2B» или напишите нам напрямую.
                  </p>
                  <a href={`mailto:${MAIN_CONTACT.b2bEmail}?subject=B2B%20partnership`} className="inline-flex items-center gap-2 font-sans text-sm font-bold border-b border-[#CCFF00] pb-1 hover:text-[#CCFF00] transition-colors">
                     <Handshake className="w-4 h-4" /> {MAIN_CONTACT.b2bEmail}
                  </a>
               </div>

               {/* Address Block */}
               <div className="p-12 border-b border-[#F2F0E9]/20">
                  <span className="font-sans text-xs font-bold text-[#CCFF00] mb-4 block uppercase tracking-widest">Главный офис (HQ)</span>
                  <div className="flex gap-4 items-start">
                     <MapPin className="w-6 h-6 text-[#CCFF00] shrink-0 mt-1" />
                     <address className="not-italic font-sans text-lg opacity-80 leading-relaxed">
                        Ashavid Inc.<br />
                        567 Davis Dr, Newmarket<br />
                        Онтарио, Канада
                     </address>
                  </div>
               </div>

               {/* Hours & Socials */}
               <div className="p-12">
                  <span className="font-sans text-xs font-bold text-[#CCFF00] mb-4 block uppercase tracking-widest">Часы работы</span>
                  <div className="flex gap-4 items-center mb-8">
                     <Clock className="w-5 h-5 text-[#CCFF00]" />
                     <span className="font-sans text-sm opacity-60">Пн–Пт: 09:00–17:00 EST</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-8 border-t border-[#F2F0E9]/20">
                     <a href="https://www.linkedin.com/company/ashavid/" className="flex items-center gap-2 hover:text-[#CCFF00] transition-colors font-sans text-sm uppercase tracking-widest">
                        <ArrowDownLeft className="w-4 h-4" /> LinkedIn
                     </a>
                     <a href="https://www.instagram.com/ashavidgroup/#" className="flex items-center gap-2 hover:text-[#CCFF00] transition-colors font-sans text-sm uppercase tracking-widest">
                        <ArrowDownLeft className="w-4 h-4" /> Instagram
                     </a>
                  </div>
               </div>
            </div>


            {/* RIGHT COLUMN: THE APPLICATION FORM */}
            <div className="lg:col-span-8 bg-white p-12 lg:p-20">

               <div className="mb-16">
                  <h2 className="font-serif text-5xl mb-6">Начать работу над стратегией</h2>
                  <p className="font-sans text-[#1a1a1a]/60 text-lg">
                     Эта форма — первый шаг нашей предварительной проверки.
                     <span className="bg-[#CCFF00] text-black px-1 mx-1">Конфиденциальность гарантирована.</span>
                  </p>
               </div>

               <form onSubmit={handleSubmit} className="space-y-0">

                  {/* Identity */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-t border-l border-r border-[#1a1a1a]/10">
                     <div className="group border-b border-[#1a1a1a]/10 p-6 focus-within:bg-[#F9F9F9] transition-colors relative">
                        <label className="block font-sans text-[10px] font-bold uppercase tracking-widest text-[#1a1a1a]/40 mb-2 group-focus-within:text-[#1a1a1a]">Полное имя</label>
                        <input required name="name" type="text" className="w-full bg-transparent font-serif text-2xl focus:outline-none placeholder:text-[#1a1a1a]/10" placeholder="Ваше имя" />
                     </div>
                     <div className="group border-b border-[#1a1a1a]/10 p-6 focus-within:bg-[#F9F9F9] transition-colors relative">
                        <label className="block font-sans text-[10px] font-bold uppercase tracking-widest text-[#1a1a1a]/40 mb-2 group-focus-within:text-[#1a1a1a]">Компания / стартап</label>
                        <input name="company" type="text" className="w-full bg-transparent font-serif text-2xl focus:outline-none placeholder:text-[#1a1a1a]/10" placeholder="Ваш текущий проект" />
                     </div>
                  </div>

                  {/* Contact */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-l border-r border-[#1a1a1a]/10">
                     <div className="group border-b border-[#1a1a1a]/10 p-6 focus-within:bg-[#F9F9F9] transition-colors relative">
                        <label className="block font-sans text-[10px] font-bold uppercase tracking-widest text-[#1a1a1a]/40 mb-2 group-focus-within:text-[#1a1a1a]">Адрес эл. почты</label>
                        <input required name="email" type="email" className="w-full bg-transparent font-serif text-2xl focus:outline-none placeholder:text-[#1a1a1a]/10" placeholder="email@domain.com" />
                     </div>
                     <div className="group border-b border-[#1a1a1a]/10 p-6 focus-within:bg-[#F9F9F9] transition-colors relative">
                        <label className="block font-sans text-[10px] font-bold uppercase tracking-widest text-[#1a1a1a]/40 mb-2 group-focus-within:text-[#1a1a1a]">Телефон / WhatsApp</label>
                        <input required name="phone" type="tel" className="w-full bg-transparent font-serif text-2xl focus:outline-none placeholder:text-[#1a1a1a]/10" placeholder="+1 ..." />
                     </div>
                  </div>

                  {/* Selectors */}
                  <div className="group border-x border-b border-[#1a1a1a]/10 p-6 focus-within:bg-[#F9F9F9] transition-colors relative">
                     <label className="block font-sans text-[10px] font-bold uppercase tracking-widest text-[#1a1a1a]/40 mb-2 group-focus-within:text-[#1a1a1a]">Основная цель</label>
                     <select name="objective" className="w-full bg-transparent font-serif text-2xl focus:outline-none cursor-pointer appearance-none">
                        <option value="" disabled selected>Выберите направление…</option>
                        <option value="ca">Канада (SUV / ICT / PNP)</option>
                        <option value="au">Австралия (NIV Innovation)</option>
                        <option value="uk">Великобритания (Innovator Founder)</option>
                        <option value="eu">Европа (Дания / Финляндия)</option>
                        <option value="uae">ОАЭ (Golden Visa)</option>
                        <option value="other">Аудит общей стратегии</option>
                        <option value="b2b">Партнёрство B2B</option>
                     </select>
                     <ArrowDownLeft className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#1a1a1a]/20 pointer-events-none" />
                  </div>

                  {/* Vision */}
                  <div className="group border-x border-b border-[#1a1a1a]/10 p-6 focus-within:bg-[#F9F9F9] transition-colors relative h-64">
                     <label className="block font-sans text-[10px] font-bold uppercase tracking-widest text-[#1a1a1a]/40 mb-4 group-focus-within:text-[#1a1a1a]">Кратко о проекте</label>
                     <textarea required name="brief" className="w-full h-full bg-transparent font-serif text-xl focus:outline-none resize-none placeholder:text-[#1a1a1a]/10 leading-relaxed" placeholder="Опишите бизнес-модель, текущие результаты и доступный капитал…"></textarea>
                  </div>

                  {/* Action */}
                  <button
                     disabled={isSubmitting}
                     className="w-full bg-[#1a1a1a] text-[#F2F0E9] py-8 text-xl font-sans font-bold uppercase tracking-widest hover:bg-[#CCFF00] hover:text-[#1a1a1a] transition-all flex items-center justify-center gap-4 group mt-8 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                     {isSubmitting ? "Отправка…" : "Отправить запрос"}
                     {!isSubmitting && <Send className="w-5 h-5 group-hover:translate-x-2 transition-transform" />}
                  </button>

               </form>
            </div>
         </div>


         {/* =========================================
          3. WHAT HAPPENS NEXT (The Protocol)
      ========================================= */}
         <section className="py-32 border-b border-[#1a1a1a]/10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

               {/* Sidebar Title */}
               <div className="lg:col-span-4">
                  <h2 className="font-serif text-5xl mb-6">Наш <br /> порядок работы</h2>
                  <div className="w-12 h-1 bg-[#CCFF00] mb-6"></div>
                  <p className="font-sans text-sm text-[#1a1a1a]/60 max-w-xs">
                     Мы не продаём визы, мы выстраиваем результат. Вот как идёт работа после того, как вы отправите форму.
                  </p>
               </div>

               {/* Steps */}
               <div className="lg:col-span-8 space-y-12">

                  <div className="flex gap-8 items-start group">
                     <div className="w-16 h-16 border border-[#1a1a1a] flex items-center justify-center shrink-0 group-hover:bg-[#1a1a1a] group-hover:text-[#CCFF00] transition-colors">
                        <FileSearch className="w-6 h-6" />
                     </div>
                     <div>
                        <span className="font-sans text-xs font-bold text-[#1a1a1a]/40 mb-2 block uppercase tracking-widest">Этап 01</span>
                        <h3 className="font-serif text-3xl mb-2">Детальный аудит</h3>
                        <p className="font-sans text-lg text-[#1a1a1a]/60 leading-relaxed max-w-xl">
                           Наши стратеги сверяют ваш профиль с федеральными и провинциальными требованиями. Ещё до разговора мы отмечаем «красные флаги» (риски) и «зелёные зоны» (возможности).
                        </p>
                     </div>
                  </div>

                  <div className="flex gap-8 items-start group">
                     <div className="w-16 h-16 border border-[#1a1a1a] flex items-center justify-center shrink-0 group-hover:bg-[#1a1a1a] group-hover:text-[#CCFF00] transition-colors">
                        <PenTool className="w-6 h-6" />
                     </div>
                     <div>
                        <span className="font-sans text-xs font-bold text-[#1a1a1a]/40 mb-2 block uppercase tracking-widest">Этап 02</span>
                        <h3 className="font-serif text-3xl mb-2">Стратегическая сессия</h3>
                        <p className="font-sans text-lg text-[#1a1a1a]/60 leading-relaxed max-w-xl">
                           Бесплатный подробный разбор на 45 минут. Мы выстраиваем вашу историю. Это случай «National Interest» (национального интереса)? Или аргумент «Significant Benefit» (значительной пользы)? Мы определяем правовую аргументацию.
                        </p>
                     </div>
                  </div>

                  <div className="flex gap-8 items-start group">
                     <div className="w-16 h-16 border border-[#1a1a1a] flex items-center justify-center shrink-0 group-hover:bg-[#1a1a1a] group-hover:text-[#CCFF00] transition-colors">
                        <Rocket className="w-6 h-6" />
                     </div>
                     <div>
                        <span className="font-sans text-xs font-bold text-[#1a1a1a]/40 mb-2 block uppercase tracking-widest">Этап 03</span>
                        <h3 className="font-serif text-3xl mb-2">Реализация</h3>
                        <p className="font-sans text-lg text-[#1a1a1a]/60 leading-relaxed max-w-xl">
                           Исполнение. Подготовка бизнес-плана, финансовая модель и юридическая подача через наши партнёрские юридические фирмы. Мы ведём всю конструкцию до вашего переезда.
                        </p>
                     </div>
                  </div>

               </div>
            </div>
         </section>


         {/* =========================================
          4. TEAM CONTACT DIRECTORY
      ========================================= */}
         <section className="py-24 border-b border-[#1a1a1a]/10">
            <div className="container mx-auto max-w-[1400px]">
               <div className="flex items-center gap-4 mb-12">
                  <Users className="w-8 h-8" />
                  <div>
                     <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/60 block mb-1">Прямые контакты</span>
                     <h2 className="font-serif text-4xl md:text-5xl">Свяжитесь с командой напрямую.</h2>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[#1a1a1a]/20 border border-[#1a1a1a]/20">
                  {TEAM_MEMBERS.filter(hasDirectLine).map((member) => (
                     <div key={member.id} className="bg-[#F2F0E9] p-8 flex flex-col justify-between min-h-[280px] group hover:bg-white transition-colors duration-300">
                        <div>
                           <h3 className="font-serif text-2xl mb-1">{member.name}</h3>
                           <p className="font-sans text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/50 mb-4">{member.role}</p>
                           {member.location && (
                              <div className="flex items-center gap-2 text-sm text-[#1a1a1a]/60 mb-4">
                                 <MapPin className="w-3.5 h-3.5 shrink-0" />
                                 <span>{member.location}</span>
                              </div>
                           )}
                        </div>
                        <TeamContactLinks member={member} locale="en" />
                     </div>
                  ))}
               </div>

               <div className="mt-8 text-right">
                  <Link href="/team" className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-widest border-b-2 border-[#1a1a1a] pb-1 hover:text-[#CCFF00] hover:border-[#CCFF00] transition-colors">
                     Вся команда <ArrowRight size={14} />
                  </Link>
               </div>
            </div>
         </section>

         {/* =========================================
          5. GOOGLE MEET BOOKING CTA
      ========================================= */}
         <BookingCTA />

         {/* =========================================
          6. PRE-SUBMISSION FAQ
      ========================================= */}
         <section className="py-24 bg-[#1a1a1a] text-[#F2F0E9] -mx-4 md:-mx-8 px-4 md:px-8">
            <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">

               <div>
                  <span className="font-sans text-xs font-bold text-[#CCFF00] mb-4 block uppercase tracking-widest">Пояснения</span>
                  <h2 className="font-serif text-5xl mb-8">Прежде чем <br /> подать заявку.</h2>
                  <p className="font-sans text-lg opacity-60 leading-relaxed max-w-md">
                     Ясность для нас важнее продаж. Прочитайте это, чтобы понять, как мы работаем.
                  </p>
               </div>

               <div className="space-y-8">
                  <div className="border-b border-[#F2F0E9]/20 pb-8">
                     <h4 className="font-serif text-2xl mb-2 text-[#CCFF00]">Вы гарантируете получение визы?</h4>
                     <p className="font-sans text-sm opacity-60 leading-relaxed">
                        Нет. Тот, кто это обещает, лжёт или занимается мошенничеством. Мы гарантируем самый высокий стандарт документов и стратегии, чтобы ваши шансы на успех были как можно выше.
                     </p>
                  </div>
                  <div className="border-b border-[#F2F0E9]/20 pb-8">
                     <h4 className="font-serif text-2xl mb-2 text-[#CCFF00]">Сколько стоят услуги?</h4>
                     <p className="font-sans text-sm opacity-60 leading-relaxed">
                        Мы работаем на условиях ретейнера. Стоимость зависит от юрисдикции и сложности (например, SUV или PNP). Подробный расчёт вы получите после первой стратегической сессии, которая бесплатна.
                     </p>
                  </div>
                  <div className="border-b border-[#F2F0E9]/20 pb-8">
                     <h4 className="font-serif text-2xl mb-2 text-[#CCFF00]">Можно ли участвовать вместе с сооснователями?</h4>
                     <p className="font-sans text-sm opacity-60 leading-relaxed">
                        Да. Большинство программ стартап-визы (Канада, Великобритания, Австралия) допускают команды до 5 основателей. Мы выстраиваем структуру долей так, чтобы все оставались подходящими кандидатами.
                     </p>
                  </div>
               </div>

            </div>
         </section>


         {/* =========================================
          7. THE FOOTER MANIFESTO
      ========================================= */}
         <section className="py-32 text-center">
            <p className="font-serif text-3xl md:text-5xl max-w-4xl mx-auto leading-tight">
               «Мы строим мосты, по которым пройдут <span className="underline decoration-[#CCFF00] underline-offset-8">целеустремлённые</span> люди.»
            </p>
            <div className="mt-12 flex justify-center">
               <span className="font-sans text-xs font-bold uppercase tracking-[0.3em] opacity-40">
                  Ashavid Inc. • Основана в 2024 г.
               </span>
            </div>
         </section>

      </div>
   );
}