// ============================================================================
// components/silk-road/company-en/words.ts
// The UI chrome of the English v2 company pages (/en/about, /en/team,
// /en/mentorship, /en/services, /en/contact): breadcrumb words (the English
// nav labels in lib/nav.ts) and accessibility labels. Page copy is not here:
// it is the live English page's own words, kept in each component.
// ============================================================================
export const companyWordsEn = {
  home: 'Home',
  breadcrumb: 'Breadcrumb',
  newWindow: '(opens in a new tab)',
  /** lib/nav.ts English labels. */
  nav: {
    about: 'Our story',
    team: 'Team',
    mentorship: 'Mentorship',
    services: 'Advisory services',
    contact: 'Contact',
  },
} as const;
