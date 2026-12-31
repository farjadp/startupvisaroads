// ============================================================================
// app/[locale]/(public)/faq/faq-search-words.ts
// The FAQ search's words, outside the client component so a server page can
// keep the Russian set beside the English one (31 Dec 2026).
// ============================================================================

/** The search's words; English when none are given. `{shown}` and `{total}` are filled in. */
export type FaqSearchLabels = { label: string; placeholder: string; clear: string; match: string; all: string };

export const EN_LABELS: FaqSearchLabels = {
  label: 'Search the questions',
  placeholder: 'e.g. proof of funds, Estonia, work permit',
  clear: 'Clear search',
  match: '{shown} of {total} questions match',
  all: '{total} questions',
};

/** Russian (31 Dec 2026): counts read «Вопросов: 39», so no plural forms are needed. */
export const FAQ_SEARCH_RU: FaqSearchLabels = {
  label: 'Поиск по вопросам',
  placeholder: 'например: подтверждение средств, Эстония, разрешение на работу',
  clear: 'Очистить поиск',
  match: 'Совпадений: {shown} из {total}',
  all: 'Вопросов: {total}',
};

