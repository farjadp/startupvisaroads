// ============================================================================
// Component: components/silk-road/SrFooter.tsx
// Website v2 (C04 Silk Road) footer for the Persian site. Everything the
// current components/Footer.tsx renders for fa stays — every sitemap column
// from lib/nav.ts, the social icons, both app-store badges, the contact line,
// both company names, the booking link, the disclaimer, privacy and terms —
// plus the Telegram support line and the @visaroads channel (from the old
// inner-page contact box, which v2 does not render) — on navy with gold.
//
// Layout (14 Dec 2026, Farjad: «فوتر رو مرتب کن»), four bands instead of one
// tall brand column beside five short ones:
//   1. brand + tagline | apps + socials
//   2. the five sitemap columns, one row at lg
//   3. contact row: phone/WhatsApp, Telegram, email, office, booking CTA
//   4. disclaimer, then one legal line: copyright | privacy · terms
// The copyright is a plain, true sentence: VisaRoads Inc. (one word) is an
// Ashavid Inc. company, both registered in Ontario (memory: company-entities).
// Its strings live in content/fa/silk-road.ts, so the old footer and
// messages/fa.json are untouched (v2-off parity).
//
// Heading outline (spec §5): an sr-only h2 «VisaRoads» opens the footer; the
// column h3s, the contact h3 and the disclaimer h3 sit under it.
// ============================================================================
import React from 'react';
import { getTranslations } from 'next-intl/server';
import { ConsentSettingsButton } from '@/components/consent/SrConsentBanner';
import { ArrowUpLeft, ArrowUpRight, Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone, Play, Send, Twitter, Youtube } from 'lucide-react';
import { CONTACT } from '@/content/fa/home';
import { shellCopy, type ShellLocale } from '@/lib/i18n/ru/shell';
import { MAIN_CONTACT } from '@/content/contact';
import { APP_STORE_LINKS } from '@/lib/app-links';
import { footerColumns } from '@/lib/nav';
import { footerColumnsRu } from '@/lib/i18n/ru/shell';
import { IDEA_LINK, SERVICES_LINK, TOOLS_LINK, withIdeaLink, withServicesLink, withToolsLink, withoutFooterHidden } from '@/lib/silk-road/nav';
import { toPersianDigits } from '@/lib/fa/format';
import { Link } from '@/navigation';
import FooterLink from '@/components/nav/FooterLink';
import AppleMark from '@/components/AppleMark';
import SrLanguageSwitcher from './SrLanguageSwitcher';

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold';
const quietLink = `transition-colors duration-150 hover:text-sr-gold ${focusRing}`;

export default async function SrFooter({ locale = 'fa' }: { locale?: ShellLocale }) {
  const fa = locale === 'fa';
  const copy = shellCopy(locale);
  const { ui } = copy;
  const t = await getTranslations({ locale, namespace: 'Footer' });
  const all = copy.allDestinations;
  // Persian: «همه‌ی مقصدها» heads the start column (the column with /which-path),
  // plus /services and «ابزارها»; v2 only, so added here and not in lib/nav.ts,
  // which the old footer shares. English: the live English footer's columns, unchanged.
  const columns = fa
    ? footerColumns('fa').map((c) =>
        all && c.groups[0]?.links.some((l) => l.href === '/which-path')
          ? { ...c, groups: [{ ...c.groups[0], links: [{ href: all.href, label: all.footerLabel }, ...c.groups[0].links] }, ...c.groups.slice(1)] }
          : c,
      ).map((c) => ({
        ...c,
        // A group left empty by withoutFooterHidden would print a bare heading, so it goes too.
        groups: c.groups
          .map((g) => ({ ...g, links: withoutFooterHidden(withIdeaLink(withToolsLink(withServicesLink(g.links, SERVICES_LINK), TOOLS_LINK), IDEA_LINK)) }))
          .filter((g) => g.links.length > 0),
      }))
    : locale === 'ru'
      ? footerColumnsRu()
      : footerColumns('en');
  const year = fa ? toPersianDigits(new Date().getFullYear()) : String(new Date().getFullYear());
  const OutArrow = fa ? ArrowUpLeft : ArrowUpRight;

  // The same profiles each live footer links to (components/Footer.tsx).
  const socials = fa
    ? [
        { Icon: Send, href: MAIN_CONTACT.telegramChannel, label: 'Telegram' },
        { Icon: Youtube, href: MAIN_CONTACT.youtube, label: 'YouTube' },
        { Icon: Instagram, href: CONTACT.instagram, label: 'Instagram' },
        { Icon: Linkedin, href: CONTACT.linkedin, label: 'LinkedIn' },
        { Icon: MessageCircle, href: MAIN_CONTACT.whatsapp, label: 'WhatsApp' },
      ]
    : [
        { Icon: Send, href: MAIN_CONTACT.telegramChannel, label: 'Telegram' },
        { Icon: Linkedin, href: 'https://www.linkedin.com/company/ashavid/', label: 'LinkedIn' },
        { Icon: Twitter, href: 'https://x.com/ashavidgroup', label: 'X (Twitter)' },
        { Icon: Instagram, href: 'https://www.instagram.com/ashavidgroup/', label: 'Instagram' },
        { Icon: Youtube, href: MAIN_CONTACT.youtube, label: 'YouTube' },
        { Icon: MessageCircle, href: MAIN_CONTACT.whatsapp, label: 'WhatsApp' },
      ];
  const badge = `inline-flex min-h-12 items-center gap-3 rounded-sr-card border border-white/20 px-5 py-2.5 transition-colors duration-150 hover:border-sr-gold hover:bg-sr-gold hover:text-sr-navy ${focusRing}`;
  const contactLabel = 'mb-2 flex items-center gap-2 text-xs font-bold text-sr-gold';

  return (
    <footer className="relative overflow-hidden border-t border-sr-mulberry-deep/20 bg-sr-mulberry px-[5.5%] font-sr text-[15px] leading-[1.85] text-sr-parchment">
      <h2 className="sr-only">VisaRoads</h2>
      <div className="relative z-10 mx-auto max-w-[1180px] pb-8 pt-16 md:pt-20">
        {/* 1. Brand | apps + socials */}
        <div className="flex flex-col gap-8 border-b border-white/10 pb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md">
            <Link href="/" className={`group mb-4 inline-block ${focusRing}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG, fixed size */}
              <img src={copy.logo.footer} alt={copy.logo.alt} className="h-12 w-auto opacity-95 transition-opacity duration-200 group-hover:opacity-100" />
            </Link>
            <p className="text-sm leading-7 text-white/75">
              {t('tagline_1')} {t('tagline_2')}
            </p>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center lg:gap-8">
            <ul className="flex flex-wrap gap-3" aria-label={ui.socialLabel}>
              {socials.map(({ Icon, href, label }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`flex h-12 w-12 items-center justify-center rounded-full border border-sr-gold/60 bg-white/5 text-sr-gold transition-colors duration-150 hover:border-sr-gold hover:bg-sr-gold hover:text-sr-navy ${focusRing}`}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3" role="group" aria-label={ui.footerAppsLabel}>
              {APP_STORE_LINKS.appStore ? (
                <a href={APP_STORE_LINKS.appStore} target="_blank" rel="noopener noreferrer" aria-label={ui.appStore.aria} className={badge}>
                  <AppleMark className="h-[18px] w-[18px]" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-[11px] opacity-75">{ui.appStore.small}</span>
                    <span className="text-sm font-bold">{ui.appStore.big}</span>
                  </span>
                </a>
              ) : null}
              {APP_STORE_LINKS.googlePlay ? (
                <a href={APP_STORE_LINKS.googlePlay} target="_blank" rel="noopener noreferrer" aria-label={ui.googlePlay.aria} className={badge}>
                  <Play size={18} className="fill-current" aria-hidden="true" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-[11px] opacity-75">{ui.googlePlay.small}</span>
                    <span className="text-sm font-bold">{ui.googlePlay.big}</span>
                  </span>
                </a>
              ) : null}
            </div>
          </div>
        </div>

        {/* 2. Sitemap columns (lib/nav.ts) */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 border-b border-white/10 py-12 md:grid-cols-3 lg:grid-cols-5">
          {columns.map((col, ci) => (
            <nav key={col.title} aria-labelledby={`sr-footer-col-${ci}`} className="min-w-0">
              <h3 id={`sr-footer-col-${ci}`} className="mb-4 text-sm font-bold text-sr-gold">
                {col.title}
              </h3>
              {col.groups.map((g, gi) => (
                <div key={gi} className={gi > 0 ? 'mt-6' : ''}>
                  {g.title && <p className="mb-2 text-xs text-white/65">{g.title}</p>}
                  <ul className="flex flex-col gap-1">
                    {g.links.map((l) => (
                      <li key={l.href}>
                        <FooterLink
                          href={l.href}
                          locale={locale}
                          className={`inline-flex min-h-8 min-w-6 items-center text-[15px] leading-snug text-white/80 ${quietLink}`}
                        >
                          {l.status ? `${l.label} (${l.status})` : l.label}
                        </FooterLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          ))}
        </div>

        {/* 3. Contact row */}
        <section aria-labelledby="sr-footer-contact" className="border-b border-white/10 py-10">
          <h3 id="sr-footer-contact" className="sr-only">
            {ui.footerContactLabel}
          </h3>
          <div className="grid grid-cols-1 gap-8 text-sm leading-7 text-white/80 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:items-start">
            <div>
              <p className={contactLabel}>
                <Phone size={14} aria-hidden="true" /> {ui.footerPhoneLabel}
              </p>
              <a href={MAIN_CONTACT.tel} className={`inline-flex min-h-8 items-center ${quietLink}`} dir="ltr">
                {MAIN_CONTACT.phone}
              </a>
              <br />
              <a href={MAIN_CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-8 items-center ${quietLink}`}>
                {ui.whatsapp}
              </a>
            </div>
            <div>
              <p className={contactLabel}>
                <Send size={14} aria-hidden="true" /> {ui.telegram}
              </p>
              <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-8 items-center gap-1.5 whitespace-nowrap ${quietLink}`}>
                <span className="sr-only">{ui.telegramSupport}</span>
                <span aria-hidden="true">{ui.footerTelegramSupportShort}</span> <bdi dir="ltr">{MAIN_CONTACT.telegramHandle}</bdi>
              </a>
              <br />
              <a href={MAIN_CONTACT.telegramChannel} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-8 items-center gap-1.5 whitespace-nowrap ${quietLink}`}>
                <span className="sr-only">{ui.telegramChannel}</span>
                <span aria-hidden="true">{ui.footerTelegramChannelShort}</span> <bdi dir="ltr">{MAIN_CONTACT.telegramChannelHandle}</bdi>
              </a>
            </div>
            <div className="min-w-0">
              <p className={contactLabel}>
                <Mail size={14} aria-hidden="true" /> {ui.footerEmailLabel}
              </p>
              {MAIN_CONTACT.emails.map((email) => (
                <React.Fragment key={email}>
                  <a href={`mailto:${email}`} className={`inline-flex min-h-8 items-center break-all ${quietLink}`} dir="ltr">
                    {email}
                  </a>
                  <br />
                </React.Fragment>
              ))}
            </div>
            <address className="not-italic">
              <p className={contactLabel}>
                <MapPin size={14} aria-hidden="true" /> {ui.footerOfficeLabel}
              </p>
              {ui.footerOffice}
            </address>
            <FooterLink
              href="/book-meeting"
              locale={locale}
              label={t('schedule_audit')}
              className={`inline-flex min-h-12 items-center justify-center gap-2 self-start whitespace-nowrap rounded-full bg-sr-gold px-6 text-sm font-bold text-sr-navy transition-colors duration-150 hover:bg-sr-saffron ${focusRing}`}
            >
              {t('schedule_audit')} <OutArrow size={16} aria-hidden="true" />
            </FooterLink>
          </div>
        </section>

        {/* 4. Disclaimer, then the legal line */}
        <section aria-labelledby="sr-footer-legal" className="pb-16 pt-10">
          <div className="mb-3 flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sr-gold" />
            <h3 id="sr-footer-legal" className="text-xs font-bold text-white">
              {t('disclaimer_heading')}
            </h3>
          </div>
          <p className="max-w-4xl text-xs leading-6 text-white/65">{ui.footerDisclaimer}</p>

          <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/65 lg:flex-row lg:items-center lg:justify-between">
            <p className="leading-6">
              <span className="text-white/85">
                © {year} <bdi dir="ltr">VisaRoads Inc.</bdi>
              </span>
              <span aria-hidden="true" className="mx-2 text-white/35">·</span>
              {ownership(ui.footerOwnership)}
            </p>
            <SrLanguageSwitcher locale={locale} variant="footer" />
            <nav aria-label={ui.footerLegalLabel} className={`flex items-center ${locale === 'ru' ? 'flex-wrap gap-x-6 gap-y-0' : 'gap-6'}`}>
              <Link href="/privacy" className={`inline-flex min-h-11 items-center whitespace-nowrap hover:text-white ${quietLink}`}>
                {t('privacy')}
              </Link>
              <Link href="/terms" className={`inline-flex min-h-11 items-center whitespace-nowrap hover:text-white ${quietLink}`}>
                {t('terms')}
              </Link>
              <ConsentSettingsButton
                locale={locale}
                className={`inline-flex min-h-11 items-center whitespace-nowrap hover:text-white ${quietLink}`}
              />
            </nav>
          </div>
        </section>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-[5vw] select-none overflow-hidden text-center opacity-[0.04]">
        <span className="whitespace-nowrap font-sr-num text-[25vw] leading-none text-white">BORDERLESS</span>
      </div>
    </footer>
  );
}

/** «از شرکت‌های ‹Ashavid Inc.› است و …» with the Latin name isolated. */
function ownership(line: string) {
  const [before, after] = line.split('Ashavid Inc.');
  return (
    <>
      {before}
      <bdi dir="ltr">Ashavid Inc.</bdi>
      {after}
    </>
  );
}
