// ============================================================================
// Component: components/TeamContactLinks.tsx
// One team member's direct channels (call, text, WhatsApp, Telegram), shared
// by the team and contact pages in both locales.
// ============================================================================
import React from 'react';
import { Phone, MessageCircle, MessageSquare, Send } from 'lucide-react';
import { toE164, type TeamMember } from '@/content/team';

const LABELS = {
  en: { call: 'Call', sms: 'Text', whatsapp: 'WhatsApp', whatsappOnly: 'WhatsApp only' },
  fa: { call: 'تماس', sms: 'پیامک', whatsapp: 'واتساپ', whatsappOnly: 'فقط واتساپ' },
  ru: { call: 'Позвонить', sms: 'SMS', whatsapp: 'WhatsApp', whatsappOnly: 'Только WhatsApp' },
};

/** Website v2 (spec 19 §4): Silk colours and 44px targets; same channels and order. */
const SILK = {
  wrap: 'space-y-2 border-t border-sr-line-light pt-3',
  number: 'font-sr-num text-sm font-bold text-sr-mulberry',
  row: 'flex flex-wrap gap-x-4',
  strong:
    'inline-flex min-h-11 items-center gap-2 rounded-sm text-[13px] font-extrabold text-sr-mulberry underline decoration-sr-saffron underline-offset-4 hover:text-sr-gold-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry',
  quiet:
    'inline-flex min-h-11 items-center gap-2 rounded-sm text-[13px] font-bold text-sr-ink-muted hover:text-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry',
};

export default function TeamContactLinks({ member, locale, tone = 'ink' }: { member: TeamMember; locale: 'en' | 'fa' | 'ru'; tone?: 'ink' | 'silk' }) {
  const t = LABELS[locale];
  if (tone === 'silk') return <SilkLinks member={member} t={t} locale={locale} />;
  const strong = `inline-flex items-center gap-2 font-bold text-xs border-b border-[#1a1a1a] pb-0.5 hover:text-[#CCFF00] hover:border-[#CCFF00] transition-colors ${locale === 'en' ? 'font-sans uppercase tracking-widest' : ''}`;
  const quiet = `inline-flex items-center gap-2 font-bold text-xs text-[#1a1a1a]/60 hover:text-[#1a1a1a] transition-colors ${locale === 'en' ? 'font-sans uppercase tracking-widest' : ''}`;
  // A member with WhatsApp but no phone shows the number next to WhatsApp.
  const shownNumber = member.phone ?? member.whatsappNumber;

  return (
    <div className="pt-4 border-t border-[#1a1a1a]/10 space-y-3">
      {shownNumber && (
        <p className="text-sm font-bold">
          <span dir="ltr">{shownNumber}</span>
        </p>
      )}
      <div className="flex flex-wrap gap-4">
        {member.phone && (
          <a href={`tel:${toE164(member.phone)}`} className={strong}>
            <Phone className="w-3.5 h-3.5" />
            {t.call}
          </a>
        )}
        {member.phone && member.sms && (
          <a href={`sms:${toE164(member.phone)}`} className={quiet}>
            <MessageSquare className="w-3.5 h-3.5" />
            {t.sms}
          </a>
        )}
        {member.whatsapp && (
          <a href={member.whatsapp} target="_blank" rel="noopener noreferrer" className={member.phone ? quiet : strong}>
            <MessageCircle className="w-3.5 h-3.5" />
            {member.phone ? t.whatsapp : t.whatsappOnly}
          </a>
        )}
        {member.telegram && (
          <a href={member.telegram} target="_blank" rel="noopener noreferrer" className={quiet}>
            <Send className="w-3.5 h-3.5" />
            {member.telegramHandle}
          </a>
        )}
      </div>
    </div>
  );
}

function SilkLinks({ member, t, locale }: { member: TeamMember; t: (typeof LABELS)['fa']; locale: 'en' | 'fa' | 'ru' }) {
  const shownNumber = member.phone ?? member.whatsappNumber;
  const newTab = <span className="sr-only">{locale === 'en' ? ' (opens in a new tab)' : locale === 'ru' ? ' (откроется в новой вкладке)' : ' (در پنجره‌ی تازه)'}</span>;
  return (
    <div className={SILK.wrap}>
      {shownNumber && (
        <p className={SILK.number}>
          <bdi dir="ltr">{shownNumber}</bdi>
        </p>
      )}
      <div className={SILK.row}>
        {member.phone && (
          <a href={`tel:${toE164(member.phone)}`} className={SILK.strong}>
            <Phone aria-hidden="true" className="h-3.5 w-3.5" />
            {t.call}
          </a>
        )}
        {member.phone && member.sms && (
          <a href={`sms:${toE164(member.phone)}`} className={SILK.quiet}>
            <MessageSquare aria-hidden="true" className="h-3.5 w-3.5" />
            {t.sms}
          </a>
        )}
        {member.whatsapp && (
          <a href={member.whatsapp} target="_blank" rel="noopener noreferrer" className={member.phone ? SILK.quiet : SILK.strong}>
            <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
            {member.phone ? t.whatsapp : t.whatsappOnly}
            {newTab}
          </a>
        )}
        {member.telegram && (
          <a href={member.telegram} target="_blank" rel="noopener noreferrer" className={SILK.quiet}>
            <Send aria-hidden="true" className="h-3.5 w-3.5" />
            <bdi dir="ltr">{member.telegramHandle}</bdi>
            {newTab}
          </a>
        )}
      </div>
    </div>
  );
}
