// ============================================================================
// lib/usa/travel-ban.ru.ts
// The Russian notice for the US pages (31 Dec 2026, wave 1): USA_IRAN_STATUS_EN
// in lib/usa/travel-ban.ts, translated by hand. Same proclamation number,
// date and review period; same CTA path. content/en/usa-o-1a-eb-1a-niw.ru.ts
// imports it under the English name (manifest-ru rename). Keep in step with
// the English notice when the proclamation changes.
// ============================================================================
import type { FaStatus } from '@/lib/fa/content';

export const USA_IRAN_STATUS_EN: FaStatus = {
  tone: 'closed',
  title: 'Для владельцев иранского паспорта: выдача виз США приостановлена',
  body: 'Президентская прокламация 10998, действующая с 1 января 2026 года, приостанавливает выдачу как иммиграционных, так и неиммиграционных виз гражданам Ирана — это касается всех маршрутов на этой странице. Исключения узкие: постоянные жители США (владельцы грин-карты), лица с двойным гражданством, путешествующие по паспорту страны, которой нет в списке, и визы, выданные до этой даты. Прокламация пересматривается каждые 180 дней. Если у вас есть второе гражданство, например канадское, ваша ситуация иная и требует проверки американским адвокатом.',
  cta: { label: 'Оценка готовности к США', href: '/usa/assessment' },
};
