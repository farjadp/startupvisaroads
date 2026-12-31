// ============================================================================
// lib/silk-road/contact-ru.ts
// The Russian contact form on /ru/contact (31 Dec 2026): the English form's
// options with Russian labels and the same values (so the Telegram lead reads
// as before), and the same required fields and checks (./contact-en.ts).
// Same export names, so the .ru form copy imports it unchanged.
// ============================================================================
export { CONTACT_FIELDS_EN, contactErrorsEn, type ContactErrorsEn, type ContactFieldEn } from './contact-en';

export const CONTACT_OBJECTIVES_EN = [
  { value: 'ca', label: 'Канада (SUV / ICT / PNP)' },
  { value: 'au', label: 'Австралия (NIV Innovation)' },
  { value: 'uk', label: 'Великобритания (Innovator Founder)' },
  { value: 'eu', label: 'Европа (Дания / Финляндия)' },
  { value: 'uae', label: 'ОАЭ (Golden Visa)' },
  { value: 'other', label: 'Аудит глобальной стратегии' },
  { value: 'b2b', label: 'B2B-партнёрство' },
] as const;

/** `?topic=b2b` preselects the B2B option; nothing else does. */
export function contactTopicEn(param: string | null | undefined): string {
  const key = (param ?? '').trim().toLowerCase();
  return CONTACT_OBJECTIVES_EN.some((o) => o.value === key) ? key : '';
}
