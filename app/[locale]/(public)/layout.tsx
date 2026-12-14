import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactCTA from "@/components/ContactCTA";
import PageTracker from "@/components/PageTracker";
import AppBar from "@/components/AppBar";
import { appBarCopy } from "@/content/app-card";
import { ROUTES_V2 } from "@/lib/routes-v2";
import { setRequestLocale } from 'next-intl/server';
import { siteV2For } from "@/lib/silk-road/site-v2";
import SrHeader from "@/components/silk-road/SrHeader";
import SrCtaBand from "@/components/silk-road/SrCtaBand";
import SrFooter from "@/components/silk-road/SrFooter";

export default async function PublicLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Website v2 (C04 Silk Road): Persian only, behind NEXT_PUBLIC_SITE_V2. The
  // inner-page contact box stays — no action is dropped — and the gold band
  // sits between it and the footer.
  if (siteV2For(locale)) {
    return (
      <>
        <PageTracker />
        <SrHeader />
        <main className="flex-grow pt-20">
          {children}
        </main>
        <ContactCTA />
        <SrCtaBand />
        <SrFooter />
        <AppBar locale="fa" copy={appBarCopy('fa', ROUTES_V2.length)} />
      </>
    );
  }

  return (
    <>
      <PageTracker />
      <Header />
      <main className="flex-grow pt-24 md:pt-32">
        {children}
      </main>
      <ContactCTA />
      <Footer />
      {/* Phones only, after engagement; never on articles, forms or /app (lib/app-prompt.ts). */}
      <AppBar locale={locale === 'fa' ? 'fa' : 'en'} copy={appBarCopy(locale === 'fa' ? 'fa' : 'en', ROUTES_V2.length)} />
    </>
  );
}
