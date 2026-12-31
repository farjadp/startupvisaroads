// ============================================================================
// components/silk-road/company-en/words.ru.ts
// The UI chrome of the Russian v2 company pages (31 Dec 2026), translated
// from ./words.ts: breadcrumb words (the Russian menu labels, lib/nav.ru.ts)
// and accessibility labels. Same keys, so the .ru page copies import it as
// `companyWordsEn`.
// ============================================================================
export const companyWordsEn = {
  home: 'Главная',
  breadcrumb: 'Навигационная цепочка',
  newWindow: '(откроется в новой вкладке)',
  /** lib/nav.ru.ts labels. */
  nav: {
    about: 'Наша история',
    team: 'Команда',
    mentorship: 'Менторство',
    services: 'Консультационные услуги',
    contact: 'Контакты',
  },
} as const;
