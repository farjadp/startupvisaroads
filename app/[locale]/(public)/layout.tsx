import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactCTA from "@/components/ContactCTA";
import PageTracker from "@/components/PageTracker";
import AppBar from "@/components/AppBar";
import { appBarCopy } from "@/content/app-card";
import { ROUTES_V2 } from "@/lib/routes-v2";
import { setRequestLocale } from 'next-intl/server';
import { siteV2ShellFor, siteV2TemplateFor } from "@/lib/silk-road/site-v2";
import SrHeader from "@/components/silk-road/SrHeader";
import SrCtaBand from "@/components/silk-road/SrCtaBand";
import SrFooter from "@/components/silk-road/SrFooter";
import { preloadSrFonts, preloadSrCyrillicFonts, srShellFontClass, SR_CYRILLIC_CSS } from "@/lib/silk-road/fonts";
import SrMourningNote from "@/components/silk-road/SrMourningNote";
import SrChristmas from "@/components/silk-road/seasonal/SrChristmas";

export default async function PublicLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Website v2 (C04 Silk Road): Persian behind NEXT_PUBLIC_SITE_V2, other
  // locales behind NEXT_PUBLIC_SITE_V2_LOCALES (lib/silk-road/site-v2.ts). The
  // old inner-page contact box (ContactCTA) is not rendered: its booking
  // link, phone, WhatsApp, Telegram and emails are in the gold band, and its
  // YouTube link and the Telegram channel in the footer — no action is lost.
  // data-sr-shell marks the v2 shell (globals.css: focus ring, selection) and
  // carries its two fonts (lib/silk-road/fonts.ts) and the 15px / 1.85 body.
  if (siteV2ShellFor(locale)) {
    // Russian (31 Dec 2026) is laid out like English, with its own words; the app bar stays off there (the app has no Russian).
    const shellLocale = locale === 'fa' ? 'fa' : locale === 'ru' ? 'ru' : 'en';
    preloadSrFonts();
    if (shellLocale === 'ru') preloadSrCyrillicFonts();
    return (
      <div data-sr-shell="" className={`flex min-h-screen flex-grow flex-col bg-sr-parchment text-sr-mulberry ${srShellFontClass}`}>
        {/* Cyrillic faces, /ru only (React hoists the link into <head>). */}
        {shellLocale === 'ru' && <link rel="stylesheet" href={SR_CYRILLIC_CSS} precedence="default" />}
        <PageTracker />
        {/* English: the bar is transparent over the home's v2 hero only when that template is on. The Persian call is unchanged. */}
        {shellLocale === 'en' ? <SrHeader locale="en" {...(siteV2TemplateFor('en', 'home') ? { enHomeHero: true } : {})} /> : shellLocale === 'ru' ? <SrHeader locale="ru" {...(siteV2TemplateFor('ru', 'home') ? { enHomeHero: true } : {})} /> : <SrHeader locale={shellLocale} />}
        <main id="main-content" tabIndex={-1} className="flex-grow pt-20 focus:outline-none">
          {/* 17–20 Dey 1405 only, Persian only (lib/mourning.ts). */}
          {shellLocale === 'fa' && <SrMourningNote />}
          {/* English only, until 14 Jan 2027 (lib/christmas.ts). */}
          {shellLocale === 'en' && <SrChristmas />}
          {children}
        </main>
        <SrCtaBand locale={shellLocale} />
        <SrFooter locale={shellLocale} />
        {shellLocale !== 'ru' && <AppBar locale={shellLocale} copy={appBarCopy(shellLocale, ROUTES_V2.length)} />}
      </div>
    );
  }

  return (
    <>
      <PageTracker />
      <Header />
      <main className="flex-grow pt-24 md:pt-32">
        {locale === 'fa' && <SrMourningNote />}
        {children}
      </main>
      <ContactCTA />
      <Footer />
      {/* Phones only, after engagement; never on articles, forms or /app (lib/app-prompt.ts). */}
      <AppBar locale={locale === 'fa' ? 'fa' : 'en'} copy={appBarCopy(locale === 'fa' ? 'fa' : 'en', ROUTES_V2.length)} />
    </>
  );
}
