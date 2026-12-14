// ============================================================================
// Component: components/silk-road/SrFooter.tsx
// Website v2 (C04 Silk Road) footer for the Persian site. Everything the
// current components/Footer.tsx renders for fa stays — every sitemap column
// from lib/nav.ts, the social icons, both app-store badges, the contact line,
// both company names, the booking link, the disclaimer, privacy and terms —
// plus the Telegram support line and the @visaroads channel (from the old
// inner-page contact box, which v2 does not render) —
// on navy with gold accents.
//
// Heading outline fixed (spec §5): the visible brand is not a heading; an
// sr-only h2 «Visa Roads» (the old footer's h2 text) opens the footer so the
// column h3s and the disclaimer h3 (no longer an h5) sit under the footer's
// own heading, not under the CTA band's h2 outside <main>.
// ============================================================================
import React from 'react';
import { getTranslations } from 'next-intl/server';
import { ArrowUpLeft, Instagram, Linkedin, MessageCircle, Play, Youtube } from 'lucide-react';
import { CONTACT } from '@/content/fa/home';
import { ui } from '@/content/fa/silk-road';
import { MAIN_CONTACT } from '@/content/contact';
import { APP_STORE_LINKS } from '@/lib/app-links';
import { footerColumns } from '@/lib/nav';
import { destinationsLabels } from '@/content/fa/silk-road-labels';
import { SERVICES_LINK, TOOLS_LINK, withServicesLink, withToolsLink } from '@/lib/silk-road/nav';
import { Link } from '@/navigation';
import FooterLink from '@/components/nav/FooterLink';
import AppleMark from '@/components/AppleMark';

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold';

export default async function SrFooter() {
  const t = await getTranslations({ locale: 'fa', namespace: 'Footer' });
  // «همه‌ی مقصدها» heads the start column (the column with /which-path). It is
  // v2 only, so it is added here and not in lib/nav.ts, which the old footer shares.
  const columns = footerColumns('fa').map((c) =>
    c.groups[0]?.links.some((l) => l.href === '/which-path')
      ? { ...c, groups: [{ ...c.groups[0], links: [{ href: '/destinations', label: destinationsLabels.footerAll }, ...c.groups[0].links] }, ...c.groups.slice(1)] }
      : c,
  ).map((c) => ({ ...c, groups: c.groups.map((g) => ({ ...g, links: withToolsLink(withServicesLink(g.links, SERVICES_LINK), TOOLS_LINK) })) }));
  const year = new Date().getFullYear();

  const socials = [
    { Icon: Youtube, href: MAIN_CONTACT.youtube, label: 'YouTube' },
    { Icon: Instagram, href: CONTACT.instagram, label: 'Instagram' },
    { Icon: Linkedin, href: CONTACT.linkedin, label: 'LinkedIn' },
    { Icon: MessageCircle, href: MAIN_CONTACT.whatsapp, label: 'WhatsApp' },
  ];
  const badge = `inline-flex min-h-12 items-center gap-3 rounded-sr-card border border-white/20 px-5 py-2.5 transition-colors duration-150 hover:border-sr-gold hover:bg-sr-gold hover:text-sr-navy ${focusRing}`;

  return (
    <footer className="relative overflow-hidden border-t border-sr-mulberry-deep/20 bg-sr-mulberry px-[5.5%] font-sr text-[15px] leading-[1.85] text-sr-parchment">
      <h2 className="sr-only">Visa Roads</h2>
      <div className="relative z-10 mx-auto max-w-[1180px] pb-8 pt-20">
        <div className="mb-16 grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-3 lg:grid-cols-6">
          {/* Brand, contact, apps */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link href="/" className={`group mb-6 inline-block ${focusRing}`}>
              <span className="block font-sr-num text-[28px] font-extrabold leading-none tracking-[-0.03em] transition-colors duration-200 group-hover:text-sr-saffron">Visa Roads</span>
            </Link>
            <p className="max-w-sm text-sm leading-7 text-white/75">
              {t('tagline_1')} {t('tagline_2')}
            </p>

            <ul className="mt-8 flex flex-wrap gap-3" aria-label={ui.socialLabel}>
              {socials.map(({ Icon, href, label }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`flex h-12 w-12 items-center justify-center rounded-full border border-white/20 transition-colors duration-150 hover:border-sr-gold hover:bg-sr-gold hover:text-sr-navy ${focusRing}`}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              {APP_STORE_LINKS.appStore ? (
                <a href={APP_STORE_LINKS.appStore} target="_blank" rel="noopener noreferrer" aria-label="دانلود اپ VisaRoads از اپ استور" className={badge}>
                  <AppleMark className="h-[18px] w-[18px]" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-[11px] opacity-75">دانلود از</span>
                    <span className="text-sm font-bold">اپ استور</span>
                  </span>
                </a>
              ) : null}
              {APP_STORE_LINKS.googlePlay ? (
                <a href={APP_STORE_LINKS.googlePlay} target="_blank" rel="noopener noreferrer" aria-label="دانلود اپ VisaRoads از گوگل پلی" className={badge}>
                  <Play size={18} className="fill-current" aria-hidden="true" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-[11px] opacity-75">دانلود از</span>
                    <span className="text-sm font-bold">گوگل پلی</span>
                  </span>
                </a>
              ) : null}
            </div>

            <address className="mt-8 text-sm not-italic leading-7 text-white/75">
              <strong className="text-white">{t('entity')}</strong>
              <br />
              <span className="text-xs">{t('subsidiary')}</span>
              <br />
              {t('address_1')}, {t('address_2')}
              <br />
              <a href={MAIN_CONTACT.tel} className="transition-colors duration-150 hover:text-sr-gold" dir="ltr">
                {MAIN_CONTACT.phone}
              </a>
              {' · '}
              <a href={MAIN_CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="transition-colors duration-150 hover:text-sr-gold">
                واتساپ
              </a>
              <br />
              <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className="transition-colors duration-150 hover:text-sr-gold">
                <span className="sr-only">{ui.telegramSupport}</span>
                <span aria-hidden="true">{ui.telegram}</span> <bdi dir="ltr">{MAIN_CONTACT.telegramHandle}</bdi>
              </a>
              <br />
              <a href={MAIN_CONTACT.telegramChannel} target="_blank" rel="noopener noreferrer" className="transition-colors duration-150 hover:text-sr-gold">
                {ui.telegramChannel} <bdi dir="ltr">{MAIN_CONTACT.telegramChannelHandle}</bdi>
              </a>
              <br />
              {MAIN_CONTACT.emails.map((email) => (
                <React.Fragment key={email}>
                  <a href={`mailto:${email}`} className="break-all transition-colors duration-150 hover:text-sr-gold" dir="ltr">
                    {email}
                  </a>
                  <br />
                </React.Fragment>
              ))}
            </address>
            <FooterLink
              href="/book-meeting"
              locale="fa"
              label={t('schedule_audit')}
              className={`mt-6 inline-flex min-h-11 items-center gap-2 border-b border-sr-gold pb-1 text-sm font-bold transition-colors duration-150 hover:text-sr-gold ${focusRing}`}
            >
              {t('schedule_audit')} <ArrowUpLeft size={14} aria-hidden="true" />
            </FooterLink>
          </div>

          {/* Sitemap columns (lib/nav.ts) */}
          {columns.map((col, ci) => (
            <nav key={col.title} aria-labelledby={`sr-footer-col-${ci}`} className="min-w-0">
              <h3 id={`sr-footer-col-${ci}`} className="mb-5 text-sm font-bold text-sr-gold">
                {col.title}
              </h3>
              {col.groups.map((g, gi) => (
                <div key={gi} className={gi > 0 ? 'mt-6' : ''}>
                  {g.title && <p className="mb-3 text-xs text-white/65">{g.title}</p>}
                  <ul className="flex flex-col gap-1">
                    {g.links.map((l) => (
                      <li key={l.href}>
                        <FooterLink
                          href={l.href}
                          locale="fa"
                          className={`inline-flex min-h-8 items-center text-[15px] leading-snug text-white/80 transition-colors duration-150 hover:text-sr-gold ${focusRing}`}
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

        {/* Disclaimer */}
        <div className="border-t border-white/10 pb-16 pt-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="mb-4 flex items-center gap-2">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sr-gold" />
                <h3 className="text-xs font-bold text-white">{t('disclaimer_heading')}</h3>
              </div>
              <p className="max-w-3xl text-xs leading-6 text-white/60">{t('disclaimer_body')}</p>
            </div>
            <div className="flex flex-col items-start justify-end gap-4 text-xs text-white/60 md:flex-row md:items-end lg:col-span-4 lg:justify-end">
              <Link href="/privacy" className={`inline-flex min-h-11 items-center whitespace-nowrap transition-colors duration-150 hover:text-white ${focusRing}`}>
                {t('privacy')}
              </Link>
              <Link href="/terms" className={`inline-flex min-h-11 items-center whitespace-nowrap transition-colors duration-150 hover:text-white ${focusRing}`}>
                {t('terms')}
              </Link>
              <span className="inline-flex min-h-11 items-center">
                © {year} {t('rights')}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-[5vw] select-none overflow-hidden text-center opacity-[0.04]">
        <span className="whitespace-nowrap font-sr-num text-[25vw] leading-none text-white">BORDERLESS</span>
      </div>
    </footer>
  );
}
