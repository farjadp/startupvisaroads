'use client';

// ============================================================================
// Component: components/fa/Eligibility.tsx
// Six answers, and the reader sees which thresholds they clear today.
//
// «هزینه» is the most-searched Persian query on this subject and a paragraph
// does not answer it — a reader wants to know whether 500,000 dollars is
// their problem or not. The scoring lives in lib/fa/programmes.ts as a pure
// function, so what is on screen is testable.
//
// Since 15 Dec 2026 (Farjad: "useful tool, weak UI") every money condition is
// drawn as a gap bar — where the reader stands, where the route's line is,
// and how much is missing or spare — in the currency the reader picks
// (CAD, USD or EUR; rates and their date live in lib/fa/programmes.ts).
//
// The tone is deliberate: a miss is «نزدیک» or «هنوز نه», never a rejection,
// and every condition the calculator cannot measure is listed rather than
// quietly ignored — a reader who clears every number still has a panel to
// convince.
// ============================================================================
import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Check, Minus, ArrowLeft, ChevronDown } from 'lucide-react';
import { Link } from '@/navigation';
import {
  assess,
  assessAll,
  RULES,
  RATES_TO_CAD,
  RATES_DATE,
  INPUT_CURRENCIES,
  type Applicant,
  type Assessment,
  type Check as CheckT,
  type InputCurrency,
} from '@/lib/fa/programmes';
import { toPersianDigits, formatNumeral, faDate } from '@/lib/fa/format';
import Flag from './Flag';
import { flagFor } from '@/lib/fa/flags';

const DEFAULTS: Applicant = { netWorthCad: 0, investableCad: 0, founders: 1, age: 32, clb: 5, venture: 'idea' };

const CURRENCY: Record<InputCurrency, { name: string; code: string }> = {
  CAD: { name: 'دلار کانادا', code: 'CAD' },
  USD: { name: 'دلار آمریکا', code: 'USD' },
  EUR: { name: 'یورو', code: 'EUR' },
};

const VERDICT = {
  clears: { label: 'همه‌ی آستانه‌ها را دارید', cls: 'bg-sr-mulberry text-white' },
  close: { label: 'یک شرط مانده', cls: 'bg-sr-saffron text-sr-mulberry-ink' },
  'not-yet': { label: 'هنوز نه', cls: 'border border-sr-line-light text-sr-ink-muted' },
} as const;

/** CAD → the reader's currency, rounded for display. */
const fromCad = (cad: number, cur: InputCurrency) => Math.round(cad / RATES_TO_CAD[cur]);
/** Converted thresholds and gaps are approximate: show them to the nearest hundred. */
const approx = (cad: number, cur: InputCurrency) => (cur === 'CAD' ? Math.round(cad) : Math.round(cad / RATES_TO_CAD[cur] / 100) * 100);
const toCad = (n: number, cur: InputCurrency) => Math.round(n * RATES_TO_CAD[cur]);
const money = (n: number, cur: InputCurrency) => `${formatNumeral(n, '٬')} ${CURRENCY[cur].name}`;

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="block min-w-0">
      <legend className="mb-2 block text-sm font-bold text-sr-mulberry-ink">{label}</legend>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-sr-ink-muted">{hint}</span>}
    </fieldset>
  );
}

/**
 * One tap per answer (Farjad, 15 Dec 2026: six number boxes tired readers).
 * Each chip carries the value the scorer sees. Age and CLB bands follow the
 * only thresholds in RULES today (age 19–59; CLB 4 and 5): if a rule adds a
 * new age or CLB bar, add a chip at that bar.
 */
function Chips<T extends string | number>({ value, options, onPick, label }: { value: T; options: { v: T; label: string }[]; onPick: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = o.v === value;
        return (
          <button
            key={String(o.v)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onPick(o.v)}
            className={`min-h-10 rounded-full border px-4 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron ${
              on ? 'border-sr-mulberry bg-sr-mulberry text-white' : 'border-sr-line-light bg-white text-sr-mulberry-ink hover:border-sr-mulberry'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Slider stops in the reader's currency: fine steps low, coarse steps high. */
const STOPS = [0, 10000, 25000, 50000, 75000, 100000, 150000, 200000, 250000, 300000, 400000, 500000, 600000, 750000, 1000000, 1500000, 2000000];
const nearestStop = (n: number) => STOPS.reduce((best, s, i) => (Math.abs(s - n) < Math.abs(STOPS[best] - n) ? i : best), 0);
const fromAnyDigits = (s: string) => Number(s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[^0-9]/g, '')) || 0;

/** An amount: drag the slider or type it (Persian or Latin digits). Stored in CAD. */
function Money({ id, cad, onChange, label, cur }: { id: string; cad: number; onChange: (cad: number) => void; label: string; cur: InputCurrency }) {
  const shown = fromCad(cad, cur);
  return (
    <div className="rounded-sr-card border border-sr-line-light bg-white p-4">
      <div className="flex items-baseline justify-between gap-3">
        <input
          id={id}
          aria-label={`${label} (${CURRENCY[cur].name})`}
          dir="ltr"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          className="w-full min-w-0 bg-transparent text-left font-sr-num text-2xl font-bold text-sr-mulberry-ink placeholder:text-sr-ink-muted/50 focus:outline-none"
          value={shown ? shown.toLocaleString('en-US') : ''}
          onChange={(e) => onChange(toCad(fromAnyDigits(e.target.value), cur))}
        />
        <span className="shrink-0 text-xs font-bold text-sr-ink-muted">{CURRENCY[cur].code}</span>
      </div>
      <input
        type="range"
        aria-label={`${label} — اسلایدر`}
        aria-valuetext={money(shown, cur)}
        min={0}
        max={STOPS.length - 1}
        step={1}
        value={nearestStop(shown)}
        onChange={(e) => onChange(toCad(STOPS[Number(e.target.value)], cur))}
        className="mt-3 w-full cursor-pointer accent-sr-mulberry"
        dir="ltr"
      />
      <div dir="ltr" className="mt-1 flex justify-between text-[11px] text-sr-ink-muted">
        <span>۰</span>
        <span>{toPersianDigits('2')} میلیون+</span>
      </div>
    </div>
  );
}

/**
 * One money condition as a bar: the fill is what the reader has, the tick is
 * the route's line, and the sentence under it says the gap in plain words.
 * The scale is twice the line, so every route's line sits at the same place
 * and bars read the same from route to route.
 */
function GapBar({ c, cur }: { c: CheckT; cur: InputCurrency }) {
  const { have, need } = c.money!;
  const scale = need * 2;
  const fill = Math.min(have / scale, 1) * 100;
  const ok = c.status === 'pass';
  const gap = approx(Math.abs(have - need), cur);
  const note = c.detail?.split(' — ').slice(1).join(' — ');
  return (
    <li className="py-3">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-sm font-bold text-sr-mulberry-ink">{c.label}</span>
        <span className="text-xs text-sr-ink-muted">حد لازم: {cur === 'CAD' ? '' : 'حدود '}{money(approx(need, cur), cur)}</span>
      </div>
      <div className="relative h-3 rounded-full bg-sr-blush" role="img" aria-label={`${c.label}: ${ok ? 'کافی' : 'کمتر از حد لازم'}`}>
        <div
          className={`absolute inset-y-0 right-0 rounded-full motion-safe:transition-[width] motion-safe:duration-500 ${ok ? 'bg-sr-mulberry' : 'bg-sr-saffron'}`}
          style={{ width: `${fill}%` }}
        />
        <div aria-hidden className="absolute -inset-y-1.5 right-1/2 w-0.5 rounded bg-sr-mulberry-ink" />
      </div>
      <p className={`mt-2 text-sm font-bold ${ok ? 'text-sr-mulberry' : 'text-sr-danger'}`}>
        {ok
          ? gap === 0
            ? 'درست به اندازه‌ی حد لازم'
            : `${money(gap, cur)} بیشتر از حد لازم`
          : `${money(gap, cur)} کم دارید`}
      </p>
      {note && <p className="mt-1 text-xs leading-relaxed text-sr-ink-muted">{toPersianDigits(note)}</p>}
    </li>
  );
}

function PlainCheck({ c }: { c: CheckT }) {
  const ok = c.status === 'pass';
  return (
    <li className="flex items-start gap-3 py-2.5 text-sm">
      <span aria-hidden className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${ok ? 'bg-sr-mulberry text-white' : 'bg-sr-blush text-sr-ink-muted'}`}>
        {ok ? <Check className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
      </span>
      <span className={ok ? 'text-sr-mulberry-ink' : 'text-sr-ink-muted'}>
        <span className="font-bold">{c.label}</span>
        {c.detail && <span> — {toPersianDigits(c.detail)}</span>}
      </span>
    </li>
  );
}

/** «۴ از ۶» as segments, so the count reads at a glance. */
function Meter({ a }: { a: Assessment }) {
  const pass = a.checks.filter((c) => c.status === 'pass').length;
  return (
    <span className="inline-flex items-center gap-2" aria-label={`${toPersianDigits(pass)} از ${toPersianDigits(a.checks.length)} شرط`}>
      <span aria-hidden className="flex gap-0.5">
        {a.checks.map((c, i) => (
          <span key={i} className={`h-2 w-3 rounded-sm ${c.status === 'pass' ? 'bg-sr-mulberry' : 'bg-sr-line-light'}`} />
        ))}
      </span>
      <span aria-hidden className="text-xs text-sr-ink-muted">{toPersianDigits(pass)} از {toPersianDigits(a.checks.length)}</span>
    </span>
  );
}

/** `bare`: inside the folded list row, which already shows the name and verdict — no second card. */
function Result({ a, cur, bare = false }: { a: Assessment; cur: InputCurrency; bare?: boolean }) {
  const v = VERDICT[a.verdict];
  const moneyChecks = a.checks.filter((c) => c.money);
  const otherChecks = a.checks.filter((c) => !c.money);
  return (
    <div className={bare ? '' : 'rounded-sr-card border border-sr-line-light bg-white'}>
      {!bare && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sr-line-light p-5">
        <h3 className="flex items-center gap-2 text-lg font-bold text-sr-mulberry-ink">
          {flagFor(a.rule.href) && <Flag code={flagFor(a.rule.href)!} className="h-4 w-auto shrink-0" />}
          {a.rule.name}
        </h3>
        <div className="flex items-center gap-3">
          <Meter a={a} />
          <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${v.cls}`}>{v.label}</span>
        </div>
      </div>}
      <div className="grid gap-x-8 p-5 md:grid-cols-2">
        {moneyChecks.length > 0 && <ul className="divide-y divide-sr-line-light">{moneyChecks.map((c) => <GapBar key={c.label} c={c} cur={cur} />)}</ul>}
        {otherChecks.length > 0 && <ul className={moneyChecks.length ? 'mt-3 md:mt-0' : ''}>{otherChecks.map((c) => <PlainCheck key={c.label} c={c} />)}</ul>}
      </div>
      {a.unscored.length > 0 && (
        <div className="px-5 pb-5">
          <p className="mb-2 text-xs font-bold text-sr-ink-muted">این‌ها را این ماشین‌حساب نمی‌سنجد:</p>
          <ul className="space-y-1.5 text-xs text-sr-ink-muted">
            {a.unscored.map((u) => (
              <li key={u} className="flex gap-2"><span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-sr-ink-muted/60" />{u}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="px-5 pb-5">
        <Link href={a.rule.href} className="group inline-flex items-center gap-2 text-sm font-bold text-sr-mulberry hover:text-sr-gold-ink">
          راهنمای کامل {a.rule.name}
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

/** All routes at once: one short row each, the details folded (keeps the page short). */
function ResultList({ results, cur }: { results: Assessment[]; cur: InputCurrency }) {
  const count = (v: Assessment['verdict']) => results.filter((r) => r.verdict === v).length;
  return (
    <div>
      <p className="mb-3 text-sm font-bold text-sr-mulberry-ink" aria-live="polite">
        {toPersianDigits(count('clears'))} مسیر همه‌ی آستانه‌ها را دارد، {toPersianDigits(count('close'))} مسیر یک شرط کم دارد.
      </p>
      <ul className="divide-y divide-sr-line-light overflow-hidden rounded-sr-card border border-sr-line-light bg-white">
        {results.map((r) => {
          const v = VERDICT[r.verdict];
          return (
            <li key={r.rule.key}>
              <details className="group">
                <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-2.5 hover:bg-sr-blush-tint [&::-webkit-details-marker]:hidden">
                  {flagFor(r.rule.href) && <Flag code={flagFor(r.rule.href)!} className="h-3.5 w-auto shrink-0" />}
                  <span className="flex-1 text-sm font-bold text-sr-mulberry-ink">{r.rule.name}</span>
                  <span className="hidden sm:inline-flex"><Meter a={r} /></span>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${v.cls}`}>{v.label}</span>
                  <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-sr-ink-muted transition-transform group-open:rotate-180" />
                </summary>
                <div className="border-t border-sr-line-light bg-sr-blush-tint"><Result a={r} cur={cur} bare /></div>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** `inTabs`: inside the tabbed block on /fa/which-path (v2), no top rule or outer margin. */
export default function Eligibility({ only, inTabs = false }: { only?: string; inTabs?: boolean }) {
  const [a, setA] = useState<Applicant>(DEFAULTS);
  const [cur, setCur] = useState<InputCurrency>('CAD');
  const [shown, setShown] = useState(false);
  const reduced = useReducedMotion();
  const rule = only ? RULES.find((r) => r.key === only) : undefined;

  const results = useMemo(() => (rule ? [assess(rule, a)] : assessAll(a)), [rule, a]);
  const set = <K extends keyof Applicant>(k: K, v: Applicant[K]) => { setA((p) => ({ ...p, [k]: v })); setShown(true); };

  return (
    <section className={inTabs ? 'pt-8' : 'my-16 border-t border-sr-line-light pt-10'} aria-labelledby="calc-heading">
      <h2 id="calc-heading" className="mb-2 text-2xl font-black text-sr-mulberry-ink md:text-3xl">
        {rule ? 'آستانه‌های این مسیر را دارید؟' : 'کدام مسیر آستانه‌هایش با شما می‌خواند؟'}
      </h2>
      <p className="mb-8 max-w-[60ch] text-sm leading-relaxed text-sr-ink-muted">
        چند انتخاب ساده، و همان‌جا می‌بینید کدام مسیر از نظر عدد و رقم با شما جور است. فقط عدد را می‌سنجد؛ پذیرش هیچ برنامه‌ای فقط عدد نیست.
      </p>

      <div className="mb-8 rounded-sr-panel bg-sr-blush-tint p-5 md:p-6">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <span className="text-sm font-bold text-sr-mulberry-ink">ارز:</span>
          <Chips label="ارز" value={cur} onPick={setCur} options={INPUT_CURRENCIES.map((c) => ({ v: c, label: CURRENCY[c].name }))} />
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
          <Field label="دارایی خالص" hint="همه‌ی دارایی‌ها منهای بدهی‌ها">
            <Money id="calc-networth" label="دارایی خالص" cur={cur} cad={a.netWorthCad} onChange={(n) => set('netWorthCad', n)} />
          </Field>
          <Field label="پولی که می‌توانید منتقل کنید" hint="آنچه واقعاً می‌توانید جابه‌جا و خرج کنید">
            <Money id="calc-investable" label="سرمایه‌ی قابل انتقال" cur={cur} cad={a.investableCad} onChange={(n) => set('investableCad', n)} />
          </Field>
          <Field label="چند بنیان‌گذار هستید؟">
            <Chips label="تعداد بنیان‌گذاران" value={a.founders} onPick={(v) => set('founders', v)} options={[1, 2, 3, 4, 5].map((v) => ({ v, label: v === 5 ? '۵ یا بیشتر' : toPersianDigits(v) }))} />
          </Field>
          <Field label="کسب‌وکار کجاست؟">
            <Chips label="مرحله‌ی کسب‌وکار" value={a.venture} onPick={(v) => set('venture', v)} options={[{ v: 'idea' as const, label: 'ایده' }, { v: 'mvp' as const, label: 'MVP دارد' }, { v: 'revenue' as const, label: 'درآمد دارد' }]} />
          </Field>
          <Field label="سطح زبان انگلیسی یا فرانسوی" hint="پایین‌ترین نمره‌ی شما در چهار مهارت (CLB)">
            <Chips label="سطح زبان" value={a.clb} onPick={(v) => set('clb', v)} options={[{ v: 3, label: 'هنوز ضعیف' }, { v: 4, label: 'CLB ۴' }, { v: 5, label: 'CLB ۵' }, { v: 7, label: 'CLB ۶ به بالا' }]} />
          </Field>
          <Field label="سن">
            <Chips label="سن" value={a.age} onPick={(v) => set('age', v)} options={[{ v: 18, label: 'زیر ۱۹' }, { v: 32, label: '۱۹ تا ۵۹' }, { v: 60, label: '۶۰ به بالا' }]} />
          </Field>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {shown && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={rule ? 'grid grid-cols-1 gap-5' : ''}
          >
            {rule ? results.map((r) => <Result key={r.rule.key} a={r} cur={cur} />) : <ResultList results={results} cur={cur} />}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-6 max-w-[70ch] text-xs leading-relaxed text-sr-ink-muted">
        تبدیل یورو و دلار آمریکا با میانگین نرخ روزانه‌ی بانک مرکزی کانادا در {faDate(RATES_DATE)} است و مبالغ دیگر با نرخ تقریبی. هر رقم را پیش از تصمیم‌گیری با مرجع رسمی همان برنامه بسنجید.
      </p>
    </section>
  );
}
