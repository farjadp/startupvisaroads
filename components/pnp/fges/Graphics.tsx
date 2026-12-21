// ============================================================================
// components/pnp/fges/Graphics.tsx
// The drawn parts of the Foreign Graduate Entrepreneur guide, all from
// alberta.ca figures (pool re-checked 2026-12-21, the rest 2026-12-02) and repeated in the page's prose:
//   PoolDots       41 nominations for 2026 and the 210 files in process
//   Journey        EOI to permanent residence, and who acts at each stop
//   DeadlineClocks every clock Alberta starts, on one 12-month dial
//   UrbanRegional  Calgary/Edmonton against the rest of the province
// Server components: only the shared Reveal wrapper reaches the client, and
// it is instant under prefers-reduced-motion.
// ============================================================================
import React from 'react';
import Reveal from '@/components/fa/motion/Reveal';
import { type Lang, display, num, text } from '@/components/guide/visual/kit';
import { Bar } from './ui';

const card = 'rounded-2xl border border-[#1a1a1a]/15 bg-white';

/* ── Pool ───────────────────────────────────────────────────────────────── */

const POOL = { allocation: 41, issued: 41, left: 0, inProcess: 210 };

function Dots({ total, filled, cols, waiting = false, className = '' }: { total: number; filled: number; cols: number; waiting?: boolean; className?: string }) {
  const rows = Math.ceil(total / cols);
  return (
    <svg viewBox={`0 0 ${cols * 10} ${rows * 10}`} aria-hidden="true" className={`block w-full rtl:-scale-x-100 ${className}`}>
      {Array.from({ length: total }, (_, i) => (
        <circle
          key={i}
          cx={(i % cols) * 10 + 5}
          cy={Math.floor(i / cols) * 10 + 5}
          r="3.6"
          strokeWidth="1"
          className={waiting ? 'fill-[#8a8a8a] stroke-[#8a8a8a]' : i < filled ? 'fill-[var(--rp)] stroke-[var(--rp)]' : 'fill-white stroke-[var(--ra)]'}
        />
      ))}
    </svg>
  );
}

export function PoolDots({ lang }: { lang: Lang }) {
  const n = (x: number) => num(x, lang);
  const t = lang === 'fa'
    ? {
        a: 'سهمیه‌ی ۲۰۲۶ همه‌ی مسیرهای کارآفرینی آلبرتا', issued: 'صادر شده', left: 'مانده',
        b: 'پرونده‌های کسب‌وکار در جریان بررسی',
        note: 'در گروه اول هر دایره یک نامزدی است و در گروه دوم یک پرونده. این عددها مال همه‌ی مسیرهای کارآفرینی آلبرتا با هم است، نه فقط مسیر فارغ‌التحصیل خارجی؛ سهم جداگانه‌ای برای آن اعلام نشده. منبع: صفحه‌ی Processing information آلبرتا، به‌روزشده در ۱۶ دسامبر ۲۰۲۶.',
      }
    : {
        a: '2026 nominations, all Alberta entrepreneur streams', issued: 'issued', left: 'left',
        b: 'business applications in process',
        note: 'In the first group a circle is one nomination, in the second one application. The figures cover all of Alberta’s entrepreneur streams together; no separate share is published for the Foreign Graduate stream. Source: Alberta’s processing information page, updated 16 December 2026.',
      };
  return (
    <Reveal as="figure" className={`${card} p-5 md:p-7 ${text(lang)}`}>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          <p className="flex flex-wrap items-baseline gap-x-3"><span className={`text-5xl leading-none ${display(lang)}`}>{n(POOL.allocation)}</span><span className="text-sm">{t.a}</span></p>
          <Dots total={POOL.allocation} filled={POOL.issued} cols={20} className="mt-5" />
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <span className="flex items-center gap-2"><i aria-hidden="true" className="h-3 w-3 rounded-full bg-[var(--rp)]" /><b>{n(POOL.issued)}</b> {t.issued}</span>
            <span className="flex items-center gap-2"><i aria-hidden="true" className="h-3 w-3 rounded-full border-2 border-[var(--ra)]" /><b>{n(POOL.left)}</b> {t.left}</span>
          </p>
        </div>
        <div>
          <p className="flex flex-wrap items-baseline gap-x-3"><span className={`text-5xl leading-none ${display(lang)}`}>{n(POOL.inProcess)}</span><span className="text-sm">{t.b}</span></p>
          <Dots total={POOL.inProcess} filled={0} cols={20} waiting className="mt-5" />
        </div>
      </div>
      <figcaption className="mt-6 max-w-[80ch] text-sm leading-relaxed text-[#1a1a1a]/70">{t.note}</figcaption>
    </Reveal>
  );
}

/* ── Journey ────────────────────────────────────────────────────────────── */

type Who = 'you' | 'agency' | 'alberta' | 'ircc';
const WHO: Record<Lang, Record<Who, string>> = {
  en: { you: 'You', agency: 'Agency', alberta: 'Alberta', ircc: 'IRCC (federal)' },
  fa: { you: 'شما', agency: 'نهاد تعیین‌شده', alberta: 'آلبرتا', ircc: 'IRCC (دولت فدرال)' },
};
const WHO_CLS: Record<Who, string> = {
  you: 'bg-[var(--rp)] text-white',
  agency: 'bg-[var(--rs)] text-[var(--rp)]',
  alberta: 'bg-[var(--ra)] text-white',
  ircc: 'border border-[#1a1a1a]/40 bg-white text-[#1a1a1a]',
};
const PHASES: Record<Lang, { title: string; stops: { who: Who; what: string }[] }[]> = {
  en: [
    { title: 'Into the pool', stops: [
      { who: 'you', what: 'Business plan, pitch deck, net worth worksheet' },
      { who: 'agency', what: 'Letter of recommendation' },
      { who: 'you', what: 'Expression of Interest' },
    ] },
    { title: 'If invited', stops: [
      { who: 'alberta', what: 'Invites the highest-ranking candidates' },
      { who: 'agency', what: 'Business Plan Evaluation Report' },
      { who: 'you', what: 'Business Application, then the performance agreement' },
    ] },
    { title: 'In Alberta', stops: [
      { who: 'ircc', what: 'Decides the two-year work permit' },
      { who: 'you', what: 'Arrive, invest and run the business for 12 months or more' },
      { who: 'alberta', what: 'Checks the final report and nominates' },
    ] },
    { title: 'Permanent residence', stops: [
      { who: 'you', what: 'Apply while the nomination is valid' },
      { who: 'ircc', what: 'Decides. Only IRCC grants permanent residence' },
    ] },
  ],
  fa: [
    { title: 'ورود به استخر', stops: [
      { who: 'you', what: 'بیزینس‌پلن، پیچ‌دک و برگه‌ی دارایی خالص' },
      { who: 'agency', what: 'توصیه‌نامه' },
      { who: 'you', what: 'ثبت EOI' },
    ] },
    { title: 'اگر دعوت شوید', stops: [
      { who: 'alberta', what: 'از بالاترین امتیازها دعوت می‌کند' },
      { who: 'agency', what: 'گزارش ارزیابی بیزینس‌پلن' },
      { who: 'you', what: 'پرونده‌ی کسب‌وکار و بعد امضای توافق‌نامه' },
    ] },
    { title: 'زندگی در آلبرتا', stops: [
      { who: 'ircc', what: 'درباره‌ی مجوز کار دوساله تصمیم می‌گیرد' },
      { who: 'you', what: 'ورود، سرمایه‌گذاری و دست‌کم ۱۲ ماه اداره‌ی کسب‌وکار' },
      { who: 'alberta', what: 'گزارش نهایی را می‌سنجد و نامزد می‌کند' },
    ] },
    { title: 'اقامت دائم', stops: [
      { who: 'you', what: 'درخواست در مدت اعتبار نامزدی' },
      { who: 'ircc', what: 'تصمیم نهایی؛ اقامت دائم را فقط IRCC می‌دهد' },
    ] },
  ],
};

export function Journey({ lang }: { lang: Lang }) {
  return (
    <ol className={`grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4 ${text(lang)}`}>
      {PHASES[lang].map((p, i) => (
        <Reveal as="li" key={p.title} delay={i * 0.08} className={`${card} p-5`}>
          <p className="flex items-center gap-3">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--ra)] text-white ${display(lang)}`}>{num(i + 1, lang)}</span>
            <span className={`text-xl leading-snug ${display(lang)}`}>{p.title}</span>
          </p>
          <ol className="relative ms-[1.05rem] mt-4 grid gap-4 border-s-2 border-[var(--ra)] ps-5">
            {p.stops.map((s) => (
              <li key={s.what} className="relative">
                <span aria-hidden="true" className="absolute -start-[1.63rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--ra)] bg-white" />
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${WHO_CLS[s.who]}`}>{WHO[lang][s.who]}</span>
                <span className="mt-1 block text-sm leading-relaxed">{s.what}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      ))}
    </ol>
  );
}

/* ── Deadlines ──────────────────────────────────────────────────────────── */

/** `days` sizes the slice; 365 is the whole dial. */
const CLOCKS: { days: number; value: Record<Lang, string>; label: Record<Lang, string> }[] = [
  { days: 1, value: { en: '24 hours', fa: '۲۴ ساعت' }, label: { en: 'to pay each fee: the EOI, then the Business Application', fa: 'برای پرداخت هر هزینه: اول EOI، بعد پرونده‌ی کسب‌وکار' } },
  { days: 365, value: { en: '12 months', fa: '۱۲ ماه' }, label: { en: 'your EOI stays in the pool', fa: 'ماندن EOI در استخر' } },
  { days: 90, value: { en: '90 days', fa: '۹۰ روز' }, label: { en: 'from the invitation to the full Business Application', fa: 'از دعوت تا فرستادن پرونده‌ی کامل کسب‌وکار' } },
  { days: 14, value: { en: '14 days', fa: '۱۴ روز' }, label: { en: 'to sign the Business Performance Agreement', fa: 'برای امضای توافق‌نامه‌ی عملکرد کسب‌وکار' } },
  { days: 91, value: { en: '3 months', fa: '۳ ماه' }, label: { en: 'to apply for the work permit after Alberta’s letter', fa: 'برای درخواست مجوز کار بعد از نامه‌ی آلبرتا' } },
  { days: 30, value: { en: '30 days', fa: '۳۰ روز' }, label: { en: 'to send the arrival report once the permit is issued', fa: 'برای گزارش ورود بعد از صدور مجوز کار' } },
  { days: 182, value: { en: 'Every 6 months', fa: 'هر ۶ ماه' }, label: { en: 'a progress report', fa: 'یک گزارش پیشرفت' } },
  { days: 182, value: { en: '6 months', fa: '۶ ماه' }, label: { en: 'the nomination is valid for the federal application', fa: 'اعتبار نامزدی برای درخواست فدرال' } },
];

function Dial({ days }: { days: number }) {
  const r = 12;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" className="h-14 w-14 shrink-0 -rotate-90">
      <circle cx="28" cy="28" r="26" strokeWidth="1.5" className="fill-white stroke-[#1a1a1a]/30" />
      {/* A slice: a stroke as wide as the radius. One day is drawn slightly wider than true so it can be seen. */}
      <circle cx="28" cy="28" r={r} fill="none" strokeWidth="24" strokeDasharray={`${Math.max(days / 365, 0.008) * c} ${c}`} className="stroke-[var(--ra)]" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="51" y1="28" x2="54" y2="28" strokeWidth="1.5" transform={`rotate(${i * 30} 28 28)`} className="stroke-[#1a1a1a]/50" />
      ))}
    </svg>
  );
}

export function DeadlineClocks({ lang }: { lang: Lang }) {
  return (
    <figure className={text(lang)}>
      <ul className={`${card} grid grid-cols-1 gap-x-8 px-5 py-2 sm:grid-cols-2 md:px-7`}>
        {CLOCKS.map((k, i) => (
          <Reveal as="li" key={k.label.en} delay={(i % 4) * 0.05} className="flex items-center gap-4 py-3.5">
            <Dial days={k.days} />
            <p>
              <span className={`block text-xl leading-tight ${display(lang)}`}>{k.value[lang]}</span>
              <span className="mt-1 block text-sm leading-snug text-[#1a1a1a]/75">{k.label[lang]}</span>
            </p>
          </Reveal>
        ))}
      </ul>
      <figcaption className="mt-3 text-sm text-[#1a1a1a]/70">
        {lang === 'fa' ? 'هر صفحه‌ی ساعت یک سال است و هر خط روی لبه یک ماه. بخش رنگی، مهلت شماست.' : 'Each dial is one year, each mark a month. The coloured slice is the time you get.'}
      </figcaption>
    </figure>
  );
}

/* ── Urban and regional ─────────────────────────────────────────────────── */

function Skyline() {
  // Calgary-like skyline: tower, bow-fronted block, river.
  return (
    <svg viewBox="0 0 320 110" aria-hidden="true" className="block h-auto w-full bg-[var(--rs)]">
      <circle cx="278" cy="28" r="14" className="fill-[var(--ra)]" />
      {/* Blocks, then the curved-front tower, then the tower with a pod and mast. */}
      <path d="M14 98V62h24v36zM46 98V44h26v54zM80 98V70h20v28zM152 98V56h22v42zM226 98V50h24v48zM258 98V68h26v30zM290 98V58h18v40z" className="fill-[var(--rp)]" />
      <path d="M110 98V32q16-12 32 0v66z" className="fill-[var(--rp)]" />
      <path d="M196 98V40h-9l5-10h6V14h4v16h6l5 10h-9v58z" className="fill-[var(--rp)]" />
      <path d="M0 98h320v12H0z" className="fill-[var(--rp)]" />
      <path d="M0 104q40-5 80 0t80 0 80 0 80 0" fill="none" strokeWidth="2" className="stroke-white/60" />
    </svg>
  );
}

function Prairie() {
  // Grain elevator, field rows, the Rockies far behind.
  return (
    <svg viewBox="0 0 320 110" aria-hidden="true" className="block h-auto w-full bg-[var(--rs)]">
      <circle cx="58" cy="30" r="14" className="fill-[var(--ra)]" />
      <path d="M90 78l34-38 18 18 26-32 30 36 20-20 40 36z" className="fill-[#1a1a1a]/20" />
      <path d="M0 76h320v34H0z" className="fill-[#1a1a1a]/10" />
      <path d="M232 78V44l8-12h18l8 12v34zM266 78V58h22v20z" className="fill-[var(--rp)]" />
      <g strokeWidth="2" className="stroke-[var(--rp)]"><path d="M0 110L150 76M60 110L156 76M130 110L162 76M210 110L170 76M290 110L180 76" /></g>
    </svg>
  );
}

function Share({ pct }: { pct: number }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-16 w-16 shrink-0 -rotate-90 rtl:-scale-y-100">
      <circle cx="32" cy="32" r="25" fill="none" strokeWidth="11" className="stroke-[#1a1a1a]/15" />
      <circle cx="32" cy="32" r="25" fill="none" strokeWidth="11" pathLength="100" strokeDasharray={`${pct} 100`} className="stroke-[var(--ra)]" />
    </svg>
  );
}

export function UrbanRegional({ lang }: { lang: Lang }) {
  const fa = lang === 'fa';
  const t = fa
    ? { own: 'حداقل سهم شما', invest: 'حداقل سرمایه‌گذاری', top: 'برای سقف امتیاز سرمایه‌ی اولیه' }
    : { own: 'minimum share you own', invest: 'minimum investment', top: 'for full initial-investment points' };
  const cols = [
    { scene: <Skyline />, name: fa ? 'کلگری و ادمونتون' : 'Calgary and Edmonton', sub: fa ? 'داخل محدوده‌ی کلان‌شهری این دو شهر' : 'Inside the two census metropolitan areas', pct: 34, min: 100, top: 200 },
    { scene: <Prairie />, name: fa ? 'بقیه‌ی آلبرتا' : 'The rest of Alberta', sub: fa ? 'هر جای استان، بیرون از آن دو محدوده' : 'Anywhere outside those two areas', pct: 51, min: 50, top: 150 },
  ];
  const k = (x: number) => (fa ? `${num(x, 'fa')} هزار دلار` : `$${x},000`);
  return (
    <div className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${text(lang)}`}>
      {cols.map((c, i) => (
        <Reveal key={c.name} delay={i * 0.1} className={`${card} overflow-hidden`}>
          {c.scene}
          <div className="p-5 md:p-6">
            <h3 className={`text-2xl leading-snug ${display(lang)}`}>{c.name}</h3>
            <p className="mt-1 text-sm text-[#1a1a1a]/70">{c.sub}</p>
            <div className="mt-5 flex items-center gap-4">
              <Share pct={c.pct} />
              <p><span className={`block text-3xl leading-none ${display(lang)}`}>{fa ? `${num(c.pct, 'fa')}٪` : `${c.pct}%`}</span><span className="mt-1 block text-sm text-[#1a1a1a]/75">{t.own}</span></p>
            </div>
            <dl className="mt-5 grid gap-4">
              {([[t.invest, c.min, k(c.min)], [t.top, c.top, fa ? `بیش از ${k(c.top)}` : `over ${k(c.top)}`]] as const).map(([label, v, shown], j) => (
                <div key={label}>
                  <dt className="text-sm text-[#1a1a1a]/75">{label}</dt>
                  <dd className="mt-1"><b className="text-lg">{shown}</b><span className="mt-1.5 block"><Bar value={v} max={200} tone={j === 0 ? 'accent' : 'primary'} className="h-2.5" /></span></dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

