// ============================================================================
// Component: components/silk-road/company-en/SrServicesEn.tsx
// /en/services in website v2 (English; /fa/services is its own Persian page,
// SrServicesPage). The live English page's blocks in its order, words and
// heading levels: the pale hero (eyebrow, h1, the line, the lead, "Start
// Project"), the six services, the five deliverables, the scope limits in the
// navy boundary card, the partner band, the booking call and the closing.
// Only the breadcrumb is new chrome. The live page has no JSON-LD of its own.
// ============================================================================
import React from 'react';
import { ArrowRight, FileText, Globe2, PieChart, Target, TrendingUp, Zap } from 'lucide-react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import SrIceHero from '../SrIceHero';
import SrMiniArc from '../guide/SrMiniArc';
import { goldPill, textLink } from '../buttons';
import { SR_LTR_LEADING } from '../ltr-leading';
import { companyWordsEn as w } from './words.ru';
import { SrBookingCtaEn, SrClosingEn, SrPartnerBandEn } from './SrEnBands.ru';

const BAND = 'px-4 md:px-[5.5%]';
const H2 = 'text-[26px] font-black leading-[1.35] text-sr-mulberry md:text-[32px]';

const SERVICES = [
  { label: 'Услуга 01', Icon: PieChart, title: 'Бизнес-модель', body: 'Превращаем абстрактные идеи в конкретные модели выручки. Мы проверяем ваши допущения на прочность раньше, чем это сделает визовый офицер.', items: ['Ценностное предложение', 'Источники выручки', 'Сегменты клиентов'] },
  { label: 'Услуга 02', Icon: FileText, title: 'Бизнес-план', body: 'Подробный документ на 30–40 страниц, написанный именно для иммиграционных целей, а не только для инвесторов в целом.', items: ['Анализ рынка', 'Снижение рисков', 'Операционная дорожная карта'] },
  { label: 'Услуга 03', Icon: TrendingUp, title: 'Финансы', body: 'Прогнозная отчётность на 5 лет (P&L, движение денежных средств, баланс), обосновывающая план найма и потребность в капитале.', items: ['Юнит-экономика', 'Анализ скорости расходования средств', 'Модель оценки стоимости'] },
  { label: 'Услуга 04', Icon: Zap, title: 'Питч-дек', body: 'Визуальная история, рассчитанная на получение «Letter of Support» (письма поддержки) от инкубаторов и групп бизнес-ангелов.', items: ['Сюжетная линия', 'Визуализация данных', 'Карта конкурентов'] },
  { label: 'Услуга 05', Icon: Target, title: 'Рыночная аналитика', body: 'Основанное на данных исследование, показывающее потенциал спроса на вашу концепцию в стране назначения (Канада/Великобритания/ЕС).', items: ['TAM/SAM/SOM', 'Подробный разбор конкурентов', 'Стратегия выхода на рынок'] },
];

const DELIVERABLES = [
  { title: 'Основной документ', desc: 'Бизнес-план на 40+ страниц инвесторского уровня (PDF + Word).' },
  { title: 'Финансовая модель', desc: 'Динамическая модель в Excel с изменяемыми допущениями (выручка, OpEx, CapEx).' },
  { title: 'Материалы для питча', desc: 'Презентация на 15 слайдов + краткое резюме на 1 странице.' },
  { title: 'Отчёт о рынке', desc: 'Подробный список ссылок и источники данных для проверки рынка.' },
  { title: 'Стратегическая записка', desc: 'Заметки консультации о подготовке к интервью и стратегии ответов на вопросы.' },
];

const LIMITS = [
  { title: 'Юридические консультации', body: 'Мы не юристы. Мы не даём юридических консультаций, не толкуем иммиграционное законодательство и не представляем интересы в суде.' },
  { title: 'Гарантии визы', body: 'Никто не может гарантировать решение государственного органа. Мы гарантируем качество бизнес-документов, а не решение по визе.' },
  { title: 'Заполнение форм', body: 'Мы не заполняем государственные формы (IMM 0008 и т. п.). Официальную подачу документов ведёт ваш юрист.' },
  { title: 'Поиск сооснователей', body: 'Мы не «подбираем» сооснователей только ради иммиграции. Ваша команда должна быть настоящей и сложиться естественно.' },
];

export default function SrServicesEn() {
  return (
    <article className={`font-sr ${SR_LTR_LEADING}`}>
      <SrIceHero
        crumbs={[{ label: w.home, href: '/' }, { label: w.nav.services }]}
        navLabel={w.breadcrumb}
        badge={<p className="text-[12.5px] font-extrabold text-sr-gold-ink">Объём работ</p>}
        title={
          <>
            АРХИТЕКТУРА <br />
            <span className="text-sr-gold-ink">БИЗНЕСА.</span>
          </>
        }
        titleId="services-title"
        lead={
          <div className="space-y-3">
            <p className="text-lg font-extrabold leading-[1.5] text-sr-mulberry md:text-xl">
              Мы превращаем <span className="rounded-sm bg-sr-mulberry px-1 text-white">видение</span> в{' '}
              <span className="underline decoration-sr-saffron decoration-2 underline-offset-4">документы</span>.
            </p>
            <p>
              Иммиграционные офицеры не визионеры, а чиновники. Мы восполняем этот разрыв: превращаем идею вашего стартапа в соответствующие требованиям документы, основанные на данных (бизнес-планы, финансовые модели, стратегии IP), которые нужны для одобрения.
            </p>
          </div>
        }
        actions={
          <Link href="/contact" className={goldPill}>
            Начать проект
          </Link>
        }
        wrap="wide"
      />

      {/* The six services (h3, as on the live page). */}
      <div className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <ul className="mx-auto grid max-w-sr-wide gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ label, Icon, title, body, items }, i) => (
            <Reveal as="li" key={title} delay={(i % 3) * 0.06} className="flex flex-col rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-6 md:p-7">
              <p className="text-[12.5px] font-extrabold text-sr-gold-ink">{label}</p>
              <Icon aria-hidden="true" className="mt-4 h-9 w-9 text-sr-mulberry" />
              <h3 className="mt-4 text-xl font-black text-sr-mulberry">{title}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-[1.9] text-sr-ink">{body}</p>
              <ul className="mt-4 space-y-1.5 border-t border-sr-line-light pt-4 text-[13.5px] font-bold text-sr-ink-muted">
                {items.map((x) => (
                  <li key={x}>— {x}</li>
                ))}
              </ul>
            </Reveal>
          ))}
          <Reveal as="li" delay={0.12} className="flex flex-col rounded-sr-panel bg-sr-mulberry p-6 text-white md:p-7">
            <p className="text-[12.5px] font-extrabold text-sr-saffron">Премиум</p>
            <Globe2 aria-hidden="true" className="mt-4 h-9 w-9 text-sr-saffron" />
            <h3 className="mt-4 text-xl font-black">Консультационный ретейнер</h3>
            <p className="mt-2 flex-1 text-[15px] leading-[1.9] text-sr-blush">
              Стратегический партнёр на всём пути. Мы становимся вашим временным «сооснователем», чтобы вместе пройти всю экосистему.
            </p>
            <Link
              href="/mentorship"
              className={`${textLink} mt-4 self-start text-sr-saffron-soft decoration-sr-saffron-soft hover:text-white focus-visible:outline-sr-saffron`}
            >
              Менторство <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </Reveal>
        </ul>
      </div>

      {/* Deliverables. */}
      <section aria-labelledby="services-deliverables" className={`border-y border-sr-line-light bg-sr-blush-tint py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-[960px]">
          <h2 id="services-deliverables" className={H2}>
            Результаты работы
          </h2>
          <ol className="mt-8 border-t border-sr-line-light">
            {DELIVERABLES.map((d, i) => (
              <li key={d.title} className="flex flex-col gap-2 border-b border-sr-line-light py-6 md:flex-row md:items-baseline md:justify-between md:gap-8">
                <div className="flex items-baseline gap-4">
                  <span className="rounded-sm bg-sr-mulberry px-2 py-0.5 font-sr-num text-xs font-bold text-sr-saffron">0{i + 1}</span>
                  <h3 className="text-xl font-black text-sr-mulberry md:text-2xl">{d.title}</h3>
                </div>
                <p className="max-w-sm text-[15px] leading-[1.8] text-sr-ink md:text-end">{d.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Scope limits. */}
      <section className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide items-start gap-8 lg:grid-cols-[minmax(0,0.38fr)_minmax(0,1fr)] lg:gap-12">
          {/* The navy boundary card's look, as a plain block: the heading labels the list beside it, so it stays in the page's main flow (an aside would take it out). */}
          <div className="relative self-start overflow-hidden rounded-sr-panel bg-sr-mulberry p-[22px] text-white shadow-sr-panel md:p-7">
            <h2 id="services-limits" className="text-[21px] font-black leading-[1.5] [text-wrap:balance]">
              Границы услуг
            </h2>
            <p className="mt-3 inline-block rounded-full border border-sr-saffron/50 bg-sr-saffron/20 px-3 py-1 text-[12.5px] font-extrabold text-sr-saffron-soft">
              Чего мы НЕ делаем
            </p>
            <div aria-hidden="true" className="pointer-events-none relative ms-auto mt-4 aspect-[46/15] w-full max-w-[300px] -scale-x-100 opacity-90">
              <SrMiniArc />
            </div>
          </div>
          <ul className="grid gap-6 md:grid-cols-2">
            {LIMITS.map((l, i) => (
              <li key={l.title}>
                <h3 className="flex items-baseline gap-2 text-xl font-black text-sr-mulberry">
                  <span className="font-sr-num text-sr-ink-muted">0{i + 1}.</span> {l.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.9] text-sr-ink">{l.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SrPartnerBandEn />
      <SrBookingCtaEn />

      <SrClosingEn
        id="services-closing"
        title="Заложите основу."
        body="Получите экспертизу, нужную, чтобы превратить вашу концепцию в бизнес-кейс, под который дают финансирование."
        primary={{ href: '/contact', label: 'Запросить предложение' }}
        secondary={{ href: '/mentorship', label: 'О менторстве' }}
      />
    </article>
  );
}
