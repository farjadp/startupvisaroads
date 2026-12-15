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
// The tone is deliberate: a miss is «نزدیک» or «هنوز نه», never a rejection,
// and every condition the calculator cannot measure is listed rather than
// quietly ignored — a reader who clears every number still has a panel to
// convince.
// ============================================================================
import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Check, Minus, ArrowLeft } from 'lucide-react';
import { Link } from '@/navigation';
import { assess, assessAll, RULES, type Applicant, type Assessment } from '@/lib/fa/programmes';
import { toPersianDigits } from '@/lib/fa/format';
import Flag from './Flag';
import { flagFor } from '@/lib/fa/flags';

const DEFAULTS: Applicant = { netWorthCad: 0, investableCad: 0, founders: 1, age: 32, clb: 5, venture: 'idea' };

const VERDICT = {
  clears: { label: 'همه‌ی آستانه‌ها را دارید', cls: 'bg-[#CCFF00] text-[#1a1a1a]' },
  close: { label: 'یک شرط مانده', cls: 'bg-[#1a1a1a] text-[#F2F0E9]' },
  'not-yet': { label: 'هنوز نه', cls: 'border border-[#1a1a1a]/30 text-[#1a1a1a]/70' },
} as const;

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="block min-w-0">
      <legend className="mb-2 block text-xs font-bold text-[#1a1a1a]/60">{label}</legend>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-[#1a1a1a]/45">{hint}</span>}
    </fieldset>
  );
}

const inputCls =
  'w-full bg-transparent border border-[#1a1a1a]/30 px-3 py-2.5 text-base focus:outline-none focus:border-[#1a1a1a] focus:ring-2 focus:ring-[#CCFF00]';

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
            className={`min-h-10 rounded-full border px-3.5 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a1a1a] ${
              on ? 'border-[#1a1a1a] bg-[#1a1a1a] text-[#F2F0E9]' : 'border-[#1a1a1a]/25 hover:border-[#1a1a1a]'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

const MONEY_QUICK = [50000, 100000, 250000, 500000, 1000000];
const moneyLabel = (n: number) => (n >= 1000000 ? `${toPersianDigits(n / 1000000)} میلیون` : `${toPersianDigits(n / 1000)} هزار`);
const fromAnyDigits = (s: string) => Number(s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[^0-9]/g, '')) || 0;

/** A dollar amount: a quick pick, or type it (Persian or Latin digits, separators shown as you type). */
function Money({ id, value, onChange, label }: { id: string; value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="space-y-2">
      <div className="relative">
        <input
          id={id}
          aria-label={label}
          dir="ltr"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          className={`${inputCls} !pr-14 text-left font-bold`}
          value={value ? value.toLocaleString('en-US') : ''}
          onChange={(e) => onChange(fromAnyDigits(e.target.value))}
        />
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-xs font-bold text-[#1a1a1a]/50">CAD</span>
      </div>
      <Chips label={label} value={value} onPick={onChange} options={MONEY_QUICK.map((v) => ({ v, label: moneyLabel(v) }))} />
    </div>
  );
}

function Result({ a }: { a: Assessment }) {
  const v = VERDICT[a.verdict];
  return (
    <div className="border border-[#1a1a1a] bg-[#F2F0E9]">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-[#1a1a1a]/20">
        <h3 className="font-estedad font-bold text-lg flex items-center gap-2">
          {flagFor(a.rule.href) && <Flag code={flagFor(a.rule.href)!} className="h-4 w-auto shrink-0 text-[#1a1a1a]" />}
          {a.rule.name}
        </h3>
        <span className={`text-xs font-bold px-3 py-1.5 ${v.cls}`}>{v.label}</span>
      </div>
      <ul className="p-5 space-y-2.5">
        {a.checks.map((c) => (
          <li key={c.label} className="flex items-start gap-3 text-sm">
            <span
              aria-hidden
              className={`mt-0.5 w-4 h-4 shrink-0 grid place-items-center ${c.status === 'pass' ? 'bg-[#CCFF00]' : 'bg-[#1a1a1a]/10'}`}
            >
              {c.status === 'pass' ? <Check className="w-3 h-3" /> : <Minus className="w-3 h-3 opacity-50" />}
            </span>
            <span className={c.status === 'pass' ? '' : 'text-[#1a1a1a]/60'}>
              <span className="font-bold">{c.label}</span>
              {c.detail && <span className="text-[#1a1a1a]/55"> — <span dir="ltr" className="inline-block">{toPersianDigits(c.detail)}</span></span>}
            </span>
          </li>
        ))}
      </ul>
      {a.unscored.length > 0 && (
        <div className="px-5 pb-5">
          <p className="text-xs font-bold text-[#1a1a1a]/60 mb-2">این‌ها را این ماشین‌حساب نمی‌سنجد:</p>
          <ul className="space-y-1.5 text-xs text-[#1a1a1a]/60">
            {a.unscored.map((u) => (
              <li key={u} className="flex gap-2"><span aria-hidden className="mt-[0.7em] h-px w-3 bg-[#1a1a1a]/40 shrink-0" />{u}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="px-5 pb-5">
        <Link href={a.rule.href} className="group inline-flex items-center gap-2 text-sm font-bold hover:text-[#1a1a1a]/70">
          راهنمای کامل {a.rule.name}
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}

/** All routes at once: one short row each, the details folded (keeps the page short). */
function ResultList({ results }: { results: Assessment[] }) {
  const count = (v: Assessment['verdict']) => results.filter((r) => r.verdict === v).length;
  return (
    <div>
      <p className="mb-3 text-sm font-bold" aria-live="polite">
        {toPersianDigits(count('clears'))} مسیر همه‌ی آستانه‌ها را دارد، {toPersianDigits(count('close'))} مسیر یک شرط کم دارد.
      </p>
      <ul className="divide-y divide-[#1a1a1a]/10 border border-[#1a1a1a]/20">
        {results.map((r) => {
          const v = VERDICT[r.verdict];
          const pass = r.checks.filter((c) => c.status === 'pass').length;
          return (
            <li key={r.rule.key}>
              <details className="group">
                <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-2.5 hover:bg-[#1a1a1a]/[0.03] [&::-webkit-details-marker]:hidden">
                  {flagFor(r.rule.href) && <Flag code={flagFor(r.rule.href)!} className="h-3.5 w-auto shrink-0 text-[#1a1a1a]" />}
                  <span className="flex-1 text-sm font-bold">{r.rule.name}</span>
                  <span className="hidden text-xs text-[#1a1a1a]/55 sm:inline">{toPersianDigits(pass)} از {toPersianDigits(r.checks.length)} شرط</span>
                  <span className={`shrink-0 px-2.5 py-1 text-[11px] font-bold ${v.cls}`}>{v.label}</span>
                  <Minus aria-hidden className="h-3 w-3 shrink-0 opacity-50 transition-transform group-open:rotate-90" />
                </summary>
                <div className="px-4 pb-4"><Result a={r} /></div>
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
  const [shown, setShown] = useState(false);
  const reduced = useReducedMotion();
  const rule = only ? RULES.find((r) => r.key === only) : undefined;

  const results = useMemo(() => (rule ? [assess(rule, a)] : assessAll(a)), [rule, a]);
  const set = <K extends keyof Applicant>(k: K, v: Applicant[K]) => { setA((p) => ({ ...p, [k]: v })); setShown(true); };

  return (
    <section className={inTabs ? 'pt-8' : 'my-16 border-t-2 border-[#1a1a1a] pt-10'} aria-labelledby="calc-heading">
      <h2 id="calc-heading" className="font-estedad font-black text-2xl md:text-3xl mb-2">
        {rule ? 'آستانه‌های این مسیر را دارید؟' : 'کدام مسیر آستانه‌هایش با شما می‌خواند؟'}
      </h2>
      <p className="text-sm text-[#1a1a1a]/60 mb-8 max-w-[60ch] leading-relaxed">
        چند انتخاب ساده، و همان‌جا می‌بینید کدام مسیر از نظر عدد و رقم با شما جور است. فقط عدد را می‌سنجد؛ پذیرش هیچ برنامه‌ای فقط عدد نیست.
      </p>

      <div className="mb-8 grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
        <Field label="دارایی خالص (دلار کانادا)" hint="همه‌ی دارایی‌ها منهای بدهی‌ها">
          <Money id="calc-networth" label="دارایی خالص" value={a.netWorthCad} onChange={(n) => set('netWorthCad', n)} />
        </Field>
        <Field label="پولی که می‌توانید منتقل کنید (دلار کانادا)" hint="آنچه واقعاً می‌توانید جابه‌جا و خرج کنید">
          <Money id="calc-investable" label="سرمایه‌ی قابل انتقال" value={a.investableCad} onChange={(n) => set('investableCad', n)} />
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

      <AnimatePresence initial={false}>
        {shown && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={rule ? 'grid grid-cols-1 gap-5' : ''}
          >
            {rule ? results.map((r) => <Result key={r.rule.key} a={r} />) : <ResultList results={results} />}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-6 text-xs text-[#1a1a1a]/50 leading-relaxed max-w-[70ch]">
        مبالغی که به ارز دیگری اعلام شده‌اند با نرخ تقریبی بازبینی‌شده در ۱۵ شهریور ۱۴۰۵ به دلار کانادا تبدیل شده‌اند. هر رقم را پیش از تصمیم‌گیری با مرجع رسمی همان برنامه بسنجید.
      </p>
    </section>
  );
}
