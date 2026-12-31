// English <title> and meta description for /en/europe/spain. Kept here (not in
// lib/pageMeta.ts) until the lead wires the page into pageMeta; page.tsx and
// SpainEn.tsx both read these so the metadata and the WebPage node agree.
// Title is brandless (buildMetadata appends the brand only when it fits).
export const SPAIN_EN = {
  path: '/europe/spain',
  title: 'Startup Visa в Испании 2026: ENISA, UGE и средства',
  description:
    "Разрешение предпринимателя в Испании на 3 года по Ley 14/2013: заключение ENISA, решение UGE за 20 дней или одобрение по умолчанию, без минимальных инвестиций, с семьёй.",
  image: '/fa/img/spain.webp',
} as const;
