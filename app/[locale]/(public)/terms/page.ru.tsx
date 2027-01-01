// ============================================================================
// Page: /terms — Terms of Service.
// /en: this page. /fa: template 24 (components/silk-road/legal/SrLegalPage,
// text in content/fa/legal.ts). Both say the same things: the contracting
// party (VisaRoads Inc., an Ashavid company), the service limits, the
// three instalments and the refund undertaking exactly as the signed
// contracts scope it. Rewritten 17 Dec 2026; not yet reviewed by a lawyer.
// Keep the two languages in step, and move LAST_UPDATED when either changes.
// ============================================================================

import React from 'react';
import { Link } from '@/routing';
import { Scale, AlertOctagon, Gavel } from 'lucide-react';
import type { Metadata } from 'next';

import { metaFor } from '@/lib/pageMeta.ru';
import { buildMetadata } from '@/lib/seo';
import { siteV2For } from '@/lib/silk-road/site-v2';
import { isPublishable } from '@/lib/silk-road/legal';
import { termsFa } from '@/content/fa/legal';
import SrLegalPage from '@/components/silk-road/legal/SrLegalPage';

/** /fa/terms renders template 24 (content/fa/legal.ts); /en keeps the page below. */
const faLegal = (locale: string) => locale === 'fa' && siteV2For('fa') && isPublishable(termsFa);

const EFFECTIVE = '17 декабря 2026 г.';
const LAST_UPDATED = '17 декабря 2026 г.';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (faLegal(locale)) return buildMetadata({ locale, path: termsFa.path, title: termsFa.title, description: termsFa.description });
  return metaFor('/terms', locale);
}

const CLAUSES = [
  { id: 'acceptance', label: 'Стороны и принятие условий' },
  { id: 'nature', label: 'Характер услуг (оговорка)' },
  { id: 'scope', label: 'Объём услуг' },
  { id: 'contract', label: 'Договор' },
  { id: 'payments', label: 'Оплата и платежи' },
  { id: 'refund', label: 'Обязательство о возврате средств' },
  { id: 'guarantees', label: 'Отсутствие гарантии результата' },
  { id: 'client', label: 'Ваши обязанности' },
  { id: 'free', label: 'Бесплатные сессии, инструменты и материалы' },
  { id: 'ip', label: 'Интеллектуальная собственность' },
  { id: 'liability', label: 'Ограничение ответственности' },
  { id: 'third-party', label: 'Сторонние сайты и сервисы' },
  { id: 'changes', label: 'Изменение настоящих условий' },
  { id: 'jurisdiction', label: 'Применимое право и язык' },
  { id: 'contact', label: 'Контакты' },
] as const;

function Clause({ n, id, title, critical = false, children }: { n: number; id: string; title: string; critical?: boolean; children: React.ReactNode }) {
  return (
    <div id={id} className="group scroll-mt-28">
      <div className="flex items-center gap-4 mb-6 border-b border-[#1a1a1a]/10 pb-4">
        <span className={`font-sans text-xs font-bold ${critical ? 'text-[#b91c1c]' : 'text-[#1a1a1a]/60'}`}>ПУНКТ {String(n).padStart(2, '0')}</span>
        <h2 className={`font-serif text-3xl ${critical ? 'text-[#b91c1c]' : ''}`}>{title}</h2>
      </div>
      <div className="font-sans text-[#1a1a1a]/80 leading-relaxed space-y-4">{children}</div>
    </div>
  );
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (faLegal(locale)) return <SrLegalPage doc={termsFa} />;

  return (
    <div className="w-full px-4 md:px-8 border-x border-[#1a1a1a]/10 max-w-[1400px] mx-auto bg-[#F2F0E9] text-[#1a1a1a]">
      {/* 1. HEADER */}
      <section className="pt-32 pb-20 border-b border-[#1a1a1a]">
        <div className="flex items-center gap-4 mb-8">
          <Scale className="w-4 h-4 text-[#1a1a1a]" />
          <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/60">Правовая основа</span>
        </div>
        <h1 className="font-serif text-[length:min(8vw,7.5rem)] leading-[0.85] tracking-tighter mb-12">
          УСЛОВИЯ <br />
          <span className="pl-[5vw] italic text-[#1a1a1a]/40">СОТРУДНИЧЕСТВА.</span>
        </h1>
        <div className="flex flex-col md:flex-row justify-between items-end gap-8">
          <p className="font-sans text-lg md:text-xl leading-relaxed max-w-2xl">
            Настоящие условия регулируют использование вами сайта visaroads.com, приложения VisaRoads и услуг VisaRoads Inc. Пожалуйста, прочитайте их полностью, прежде чем пользоваться сайтом или подписывать договор. Этот текст — перевод для удобства читателя; при любом расхождении действует английская версия.
          </p>
          <div className="font-sans text-xs font-bold uppercase tracking-widest border border-[#1a1a1a] px-4 py-2 space-y-1">
            <p>Последнее обновление: {LAST_UPDATED}</p>
            <p>Вступает в силу: {EFFECTIVE}</p>
          </div>
        </div>
      </section>

      {/* 2. THE CLAUSES */}
      <section className="py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-4 h-fit lg:sticky lg:top-32">
            <h2 className="font-sans text-xs font-bold uppercase tracking-widest mb-6 text-[#1a1a1a]/60">Оглавление</h2>
            <nav aria-label="Пункты" className="space-y-1 border-l-2 border-[#1a1a1a]/10">
              {CLAUSES.map((c, i) => (
                <a key={c.id} href={`#${c.id}`} className="block pl-4 py-1.5 font-serif text-lg text-[#1a1a1a]/70 hover:text-[#1a1a1a] transition-colors">
                  {i + 1}. {c.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="lg:col-span-8 space-y-20">
            <Clause n={1} id="acceptance" title="Стороны и принятие условий">
              <p>
                Настоящие условия заключаются между вами и <strong>VisaRoads Inc.</strong>, корпорацией, зарегистрированной в провинции Онтарио, Канада, и компанией Ashavid (Ashavid Inc. владеет VisaRoads Inc.). «Мы», «нас» и «наш» означают VisaRoads Inc.; «вы» означает любое лицо, которое пользуется сайтом, приложением или нашими услугами.
              </p>
              <p>
                Пользуясь сайтом или приложением, вы принимаете настоящие условия. Если вы с ними не согласны, не пользуйтесь ими. Платные услуги оказываются только на основании подписанного письменного договора (пункт 4).
              </p>
            </Clause>

            <Clause n={2} id="nature" title="Характер услуг (оговорка)" critical>
              <div className="bg-[#b91c1c]/5 border-l-4 border-[#b91c1c] p-8 space-y-4">
                <div className="flex gap-4 items-start">
                  <AlertOctagon className="w-6 h-6 text-[#b91c1c] shrink-0 mt-1" />
                  <p className="text-sm font-bold text-[#1a1a1a]">
                    VisaRoads Inc. не является лицензированным иммиграционным консультантом или юристом, не уполномочена представлять кого-либо в соответствии со статьёй 91 Закона об иммиграции и защите беженцев (Immigration and Refugee Protection Act), не даёт иммиграционных консультаций и не гарантирует никакого иммиграционного результата.
                  </p>
                </div>
                <p className="text-sm">
                  Наша работа — подготовить ваш бизнес к оценке: бизнес-план, финансовая модель, питч-дек, исследование рынка, структура компании и менторство. Каждый юридический шаг, включая подготовку и подачу заявлений на право проживания или визу и государственных форм, а также представительство в иммиграционном ведомстве или посольстве, должен выполнять лицензированный юрист или регулируемый иммиграционный консультант (например, RCIC в Канаде). Общая информация об иммиграционных программах на сайте, в приложении, в статьях, инструментах и на бесплатных сессиях предназначена только для ориентира и не является юридической или иммиграционной консультацией.
                </p>
              </div>
            </Clause>

            <Clause n={3} id="scope" title="Объём услуг">
              <div className="grid grid-cols-1 md:grid-cols-2 border border-[#1a1a1a]/15 text-sm">
                <div className="p-6 bg-white">
                  <h3 className="font-bold uppercase text-xs tracking-widest mb-3">Что мы делаем</h3>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Пишем бизнес-план, финансовую модель и питч-дек</li>
                    <li>Исследование рынка и структура компании</li>
                    <li>Готовим бизнес-дело для оценивающей организации и сопровождаем его до одобрения</li>
                    <li>Менторство и подготовка команды к собеседованию в оценивающей организации</li>
                    <li>Знакомим с юристом или регулируемым иммиграционным консультантом, если вы попросите</li>
                  </ul>
                </div>
                <div className="p-6 bg-[#1a1a1a] text-[#F2F0E9]">
                  <h3 className="font-bold uppercase text-xs tracking-widest mb-3">Чего мы не делаем</h3>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Юридические или иммиграционные консультации</li>
                    <li>Заполнение или подача государственных форм, заявлений на право проживания или визу</li>
                    <li>Представительство ваших интересов в иммиграционном ведомстве, посольстве или суде</li>
                    <li>Гарантия одобрения, визы или права на проживание</li>
                    <li>Оплата государственных сборов за вас</li>
                  </ul>
                </div>
              </div>
              <p>Подробности каждого маршрута, включая название его оценивающей организации, указаны в договоре по этому маршруту.</p>
            </Clause>

            <Clause n={4} id="contract" title="Договор">
              <p>
                Каждая платная услуга начинается с письменного договора. Срок его действия — двенадцать месяцев с даты подписания и оплаты первого платежа. Настоящие условия дополняют договор; если эта страница и подписанный вами договор расходятся, преимущественную силу имеет договор.
              </p>
            </Clause>

            <Clause n={5} id="payments" title="Оплата и платежи">
              <p>
                Стоимость наших услуг опубликована на странице <Link href="/pricing" className="underline underline-offset-4">Цены</Link> и указана в договоре. Это только наше профессиональное вознаграждение: государственные, консульские и биометрические сборы, расходы на перевод и медицинское освидетельствование вы оплачиваете напрямую.
              </p>
              <p>На маршрутах, где бизнес оценивает оценивающая организация, вознаграждение выплачивается тремя платежами:</p>
              <ol className="list-decimal pl-6 space-y-1.5">
                <li>первый платёж — при подписании договора;</li>
                <li>второй платёж — когда оценивающая организация выдаёт своё одобрение;</li>
                <li>третий платёж — когда предоставляется право на проживание.</li>
              </ol>
              <p>На маршрутах без оценивающей организации действует график платежей, установленный в их собственном договоре.</p>
              <p>
                Если вы откажетесь от услуг на любом этапе, оставшиеся платежи подлежат оплате в течение семи рабочих дней. Если более двух месяцев не оплачены государственные, консульские или биометрические сборы либо не предоставлены личные документы и то, что требует правительство страны назначения, мы вправе расторгнуть договор в одностороннем порядке.
              </p>
            </Clause>

            <Clause n={6} id="refund" title="Обязательство о возврате средств: что именно оно покрывает">
              <p>
                На маршрутах, где бизнес оценивает оценивающая организация, наше обязательство о возврате средств покрывает один конкретный случай: <strong>если мы не получим одобрение оценивающей организации в течение двенадцати месяцев с даты вашего первого платежа, мы вернём 100% уплаченной вами нам суммы по обменному курсу дня.</strong> Оценивающая организация — та, что указана в вашем договоре, например экспертная комиссия Start-up Denmark, заключение о соответствии требованиям Business Finland или письмо о поддержке канадской уполномоченной организации.
              </p>
              <p>
                Отказ оценивающей организации из-за структурных, технических или содержательных недостатков бизнес-плана или питч-дека также покрывается, поскольку это наша работа.
              </p>
              <p className="font-bold text-[#1a1a1a]">Возврат средств не производится, если:</p>
              <ul className="list-disc pl-6 space-y-1.5">
                <li>иммиграционный орган или посольство страны назначения (например, SIRI в Дании, Migri в Финляндии или IRCC в Канаде) отказывает в праве на проживание или в визе либо сотрудник выдвигает возражение. Это решение принимает другой орган, и оно выходит за рамки нашего обязательства;</li>
                <li>отказ вызван вашими собственными документами или обстоятельствами: проблемами со свидетельством о рождении или его переводами, вашим паспортом, поддельными документами, судимостью, медицинским освидетельствованием или отсутствием справки о подтверждении средств;</li>
                <li>государственные, консульские или биометрические сборы либо необходимые документы задержаны более чем на два месяца и договор расторгнут в соответствии с пунктом 5;</li>
                <li>вы отказываетесь от услуг.</li>
              </ul>
              <p>Маршруты без оценивающей организации, например Австралия и программа подготовки основателей к петиции в США, не предусматривают обязательства о возврате средств.</p>
              <p>Это обязательство вернуть деньги, а не гарантия получения права на проживание. Чтобы запросить возврат средств, напишите нам по адресу, указанному в пункте 15.</p>
            </Clause>

            <Clause n={7} id="guarantees" title="Отсутствие гарантии результата">
              <p>
                Одобрения, письма о поддержке, сертификаты о номинации, визы и право на проживание решаются исключительно оценивающей организацией и соответствующим государством. Мы не гарантируем ни один из этих результатов, не контролируем сроки рассмотрения или изменения законодательства, и никакие цифры по прошлым делам не предсказывают исход вашего дела. Наше единственное финансовое обязательство — указанное в пункте 6.
              </p>
            </Clause>

            <Clause n={8} id="client" title="Ваши обязанности">
              <ul className="list-disc pl-6 space-y-1.5">
                <li>Информация и документы, которые вы нам предоставляете, должны быть достоверными, полными и предоставленными вовремя. Вы отвечаете за точность своих личных документов.</li>
                <li>Если вы предоставите поддельный документ или ложную информацию, мы вправе расторгнуть договор, и этот случай не покрывается обязательством о возврате средств.</li>
                <li>Для юридических шагов по вашему заявлению привлеките юриста или регулируемого иммиграционного консультанта.</li>
                <li>Не используйте сайт или его инструменты для чего-либо незаконного, для автоматизированной массовой отправки данных, для нанесения вреда сайту или для доступа к разделам, не предназначенным для вас.</li>
              </ul>
            </Clause>

            <Clause n={9} id="free" title="Бесплатные сессии, инструменты и материалы">
              <p>
                Бесплатная консультация, анкеты, калькуляторы и статьи содержат общую информацию. Государственные цифры мы приводим со ссылкой на официальный источник, но законы и цифры меняются: прежде чем принимать решение, проверьте их по официальному источнику и у юриста или регулируемого иммиграционного консультанта. Мы можем изменить или отозвать эти материалы в любое время.
              </p>
            </Clause>

            <Clause n={10} id="ip" title="Интеллектуальная собственность">
              <p>
                Наши тексты, дизайн, инструменты, шаблоны и методы принадлежат VisaRoads Inc. Документы, которые мы готовим для вашего дела, вы можете использовать в своём собственном заявлении, но не вправе продавать или публиковать наши шаблоны и методы. Ваша идея, данные и деловая информация остаются вашими.
              </p>
            </Clause>

            <Clause n={11} id="liability" title="Ограничение ответственности">
              <p>
                В пределах, допускаемых законом, мы не несём ответственности за: отказ в визе или праве на проживание; задержки рассмотрения государственными органами; потерю выручки или прибыли в период рассмотрения заявления; ошибки юристов, переводчиков, бухгалтеров или любых других третьих лиц, с которыми вы работаете, независимо от того, познакомили ли вас с ними мы. В любом случае наша совокупная ответственность ограничена суммой, которую вы заплатили нам за соответствующую услугу. Ничто в этом пункте не ограничивает ответственность, ограничение которой не допускается законом, или права, предоставленные вам законодательством о защите прав потребителей по месту вашего проживания.
              </p>
            </Clause>

            <Clause n={12} id="third-party" title="Сторонние сайты и сервисы">
              <p>
                Сайт содержит ссылки на официальные сайты, Telegram, Google и другие сервисы. Мы не отвечаем за их содержание или политики. То, что наш сайт передаёт таким сервисам, описано в <Link href="/privacy" className="underline underline-offset-4">Политике конфиденциальности</Link>.
              </p>
            </Clause>

            <Clause n={13} id="changes" title="Изменение настоящих условий">
              <p>
                Мы можем обновлять настоящие условия. Новая редакция публикуется на этой странице с датой последнего обновления и применяется с этой даты. Изменение этой страницы не изменяет подписанный вами договор, который изменяется только по письменному соглашению обеих сторон.
              </p>
            </Clause>

            <Clause n={14} id="jurisdiction" title="Применимое право и язык">
              <p>
                Настоящие условия регулируются законодательством провинции Онтарио и применимыми в ней федеральными законами Канады. Любой спор, который не удаётся урегулировать путём переговоров, передаётся в суды Онтарио, заседающие в Торонто, если только законодательство по месту вашего проживания не даёт вам права обратиться в другой суд.
              </p>
              <p>
                Настоящие условия опубликованы на английском и персидском языках. Если тексты расходятся, преимущественную силу имеет английский текст, если только подписанный вами договор не предусматривает иное.
              </p>
            </Clause>

            <Clause n={15} id="contact" title="Контакты">
              <p>
                Вопросы об этих условиях, договоре или запрос на возврат средств: <a href="mailto:info@visaroads.com" className="underline underline-offset-4">info@visaroads.com</a>, или через <Link href="/contact" className="underline underline-offset-4">страницу контактов</Link>.
              </p>
            </Clause>
          </div>
        </div>
      </section>

      {/* 3. FOOTER */}
      <section className="py-20 border-t border-[#1a1a1a]/10 text-center">
        <Gavel className="w-8 h-8 mx-auto mb-6 text-[#1a1a1a]/20" />
        <p className="font-serif text-2xl max-w-2xl mx-auto leading-tight mb-8">Вопросы об этих условиях?</p>
        <div className="flex flex-col sm:flex-row justify-center gap-6">
          <Link href="/contact" className="bg-[#1a1a1a] text-[#F2F0E9] px-8 py-4 font-sans font-bold uppercase tracking-widest hover:bg-[#CCFF00] hover:text-[#1a1a1a] transition-colors">
            Связаться с нами
          </Link>
          <Link href="/" className="border border-[#1a1a1a] text-[#1a1a1a] px-8 py-4 font-sans font-bold uppercase tracking-widest hover:bg-[#1a1a1a] hover:text-[#F2F0E9] transition-colors">
            На главную
          </Link>
        </div>
      </section>
    </div>
  );
}
