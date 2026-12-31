// ============================================================================
// content/en/pricing-board.ts
// The /en/pricing instalment board and refund slips: the English twin of the
// /fa/pricing board (lib/silk-road/instalments). The Persian board quotes the
// Denmark and Netherlands guides' «هزینه، اقساط و مدت قرارداد» and «تعهد
// بازگشت وجه» sections; the English guides for those two routes have no such
// section, so this file is their translation, word for word in meaning, in the
// wording the English Spain guide already publishes for the same structure
// ("Four phases, three instalments", "The refund undertaking, exactly").
// Approved by Farjad on 25 Dec 2026 ("Enter them"). No amount anywhere.
//
// Keep in step with the Persian guides: a change to either section there must
// be made here too (lib/silk-road/__tests__/pricing-board-en.test.ts checks
// the structure matches the Persian parse).
// ============================================================================
import type { InstalmentRoute, RouteKey } from '@/lib/silk-road/instalments';

export type BoardLabels = {
  boardEyebrow: string;
  both: string;
  viewGroup: string;
  viewing: (option: string) => string;
  noPayment: string;
  instalment: (n: string) => string;
  guideOf: (route: string) => string;
  fullText: (route: string) => string;
  sameStructure: (route: string) => string;
  sameStructureLead: string;
  deliverables: (route: string) => string;
  otherDestinations: string;
  askTeam: string;
};

export const pricingLabelsEn: BoardLabels = {
  boardEyebrow: 'Как распределена оплата',
  both: 'Оба маршрута',
  viewGroup: 'Показать маршрут',
  viewing: (option) => `Показано: ${option}`,
  noPayment: 'На этом этапе оплаты нет',
  instalment: (n) => `Платёж ${n}`,
  guideOf: (route) => `${route} — путеводитель по маршруту`,
  fullText: (route) => `Читать путеводитель: ${route} — полный текст`,
  sameStructure: (route) => `Та же структура: ${route} — в путеводителе по маршруту`,
  sameStructureLead: 'Те же четыре этапа и три платежа в других путеводителях по маршрутам:',
  deliverables: (route) => `Результаты этапа 1 — ${route}`,
  otherDestinations: 'По другим направлениям узнайте условия оплаты у команды.',
  askTeam: 'Связаться с VisaRoads',
};

const CAPTION = 'Четыре этапа, три платежа, договор на двенадцать месяцев';
const RULE = 'Каждый платёж привязан к реальному событию в деле, а не к течению времени';
const TERM = 'Договор действует двенадцать месяцев с момента подписания и оплаты первого платежа.';
const REFUND_HEADING = 'Обязательство о возврате средств: где именно оно действует, а где нет';

/** One route's English board column (same shape as the Persian parse). */
function route(r: {
  key: RouteKey;
  guidePath: string;
  phase1: string;
  phase2: string;
  phase3: string;
  approvalLabel: string;
  deliverables: string[];
  approval: string;
  body: string;
  bodies: string;
  country: string;
}): InstalmentRoute {
  return {
    key: r.key,
    group: 'eu-nordic',
    guidePath: r.guidePath,
    anchor: '',
    phases: [
      { name: 'Этап 1', text: r.phase1, instalment: 'Первый платёж — при подписании.' },
      { name: 'Этап 2', text: r.phase2, instalment: 'Второй платёж — когда это одобрение выдано.' },
      { name: 'Этап 3', text: r.phase3 },
      { name: 'Этап 4', text: 'Вам и вашей семье выдаётся вид на жительство.', instalment: 'Третий платёж — когда выдан вид на жительство.' },
    ],
    approvalLabel: r.approvalLabel,
    term: TERM,
    deliverables: r.deliverables,
    caption: CAPTION,
    rule: RULE,
    refund: {
      heading: REFUND_HEADING,
      why: {
        heading: 'Что мы берём на себя',
        items: [
          `${r.approvalLabel} в течение двенадцати месяцев`,
          "Иначе — 100% уплаченного, по курсу евро на день возврата",
          `Включая отказ из-за слабого бизнес-плана или питч-дека`,
        ],
      },
      watch: {
        heading: 'Вне обязательства',
        items: [
          `Отказ в ВНЖ со стороны органа: ${r.bodies}`,
          'Личные проблемы или проблемы с удостоверением личности, судимость или отсутствие подтверждения средств',
          'Задержка более чем на два месяца с оплатой сборов или документами',
          'Выход из договора: оставшиеся платежи подлежат оплате в течение семи рабочих дней',
        ],
      },
      undertaking: `Мы берём на себя обязательство: ${r.approval}, и только это. Если мы не получим его в течение двенадцати месяцев с первого платежа, вам возвращается 100% уплаченного по курсу евро на день возврата. Сюда входит и отказ (решение принимает: ${r.body}), вызванный структурными, техническими или содержательными недостатками бизнес-плана или питч-дека: это наша работа и наша ответственность.`,
      bullets: [
        `Возврата нет, если ${r.bodies} отказывает в ВНЖ или сотрудник, ведущий дело, выдвигает возражение. Это решение принадлежит другому органу и находится вне нашего обязательства.`,
        'Возврата нет, если отказ вызван вашими собственными личными проблемами или проблемами с удостоверением личности: проблемы с документами о гражданском состоянии и переводами или с паспортом, поддельные документы, судимость или невозможность подтвердить средства.',
        `Возврата нет, если вы не оплатите вовремя государственные, консульские и биометрические сборы или не предоставите личные документы, которых требует страна назначения (${r.country}), и задержка превысит два месяца; в этом случае договор расторгается в пользу VisaRoads.`,
        'Если вы выходите из договора на любом этапе, оставшиеся платежи подлежат оплате в течение семи рабочих дней.',
      ],
      callout: `Одно предупреждение — в ваших же интересах: не путайте это обязательство о возврате средств с гарантией ВНЖ. Никто, кроме органов, принимающих решение (${r.body} и ${r.bodies.split(' или ')[0]}), не может гарантировать их решение, и если кто-то продаёт вам гарантированный ВНЖ, уходите. Наш договор предусматривает возврат средств в одном чётко определённом случае, а не положительное решение.`,
      anchor: '',
    },
  };
}

/** Denmark and the Netherlands: the board's two columns, in the Persian board's order. */
export const EN_BOARD_ROUTES: InstalmentRoute[] = [
  route({
    key: 'denmark',
    guidePath: '/europe/denmark',
    phase1: 'Договор, анализ идеи, исследование рынка, бизнес-план, резюме команды, питч-дек и видео.',
    phase2: 'Одобрение комиссии Start-up Denmark.',
    phase3: 'Помощь в подготовке документов и подаче заявления на ВНЖ в SIRI.',
    approvalLabel: 'Одобрение комиссии',
    deliverables: ['Анализ идеи', 'Исследование рынка', 'Бизнес-план', 'Резюме команды', 'Питч-дек и видео'],
    approval: 'получение одобрения комиссии Start-up Denmark',
    body: 'panel',
    bodies: 'SIRI или посольство',
    country: 'Denmark',
  }),
  route({
    key: 'netherlands',
    guidePath: '/europe/netherlands',
    phase1: 'Договор, анализ идеи, исследование рынка, бизнес-план и питч-дек, а также дорожная карта.',
    phase2: 'Презентация фасилитатору и получение его одобрения.',
    phase3: 'Помощь в подготовке документов, подача в IND и этап в посольстве.',
    approvalLabel: 'Одобрение фасилитатора',
    deliverables: ['Анализ идеи', 'Исследование рынка', 'Бизнес-план и питч-дек', 'Дорожная карта'],
    approval: "получение одобрения фасилитатора",
    body: 'facilitator',
    bodies: 'IND или посольство',
    country: 'the Netherlands',
  }),
];

/** Route guides that publish the same structure in English, with their admin group (the active gate). */
export const EN_SAME_STRUCTURE: { name: string; href: string; group: string }[] = [
  { name: 'Испания', href: '/europe/spain', group: 'eu-spain-italy' },
  { name: 'Болгария', href: '/europe/bulgaria', group: 'eu-belgium-bulgaria' },
  { name: 'Эстония', href: '/europe/estonia', group: 'other-routes' },
];

/** Column names (the English navigation has no Denmark entry to read them from). */
export const EN_ROUTE_NAME: Record<string, string> = { denmark: 'Дания', netherlands: 'Нидерланды' };

/** The English columns' photos (the payment heading already shows denmark-2 and netherlands-2). */
export const EN_COLUMN_IMAGE: Record<string, { src: string; alt: string }> = {
  denmark: { src: '/fa/img/denmark.webp', alt: 'Гавань Нюхавн в Копенгагене' },
  netherlands: { src: '/fa/img/netherlands.webp', alt: 'Дома вдоль канала в Амстердаме' },
};
