'use client';
// ============================================================================
// components/pnp/fges/EligibilityCheck.tsx
// Ten yes/no questions on the mandatory minimums of the Foreign Graduate
// Entrepreneur Stream (alberta.ca, eligibility page). It names the gaps; it
// never scores a person. State stays here; nothing is stored or sent.
// ============================================================================
import React, { useState } from 'react';
import { Check, Minus } from 'lucide-react';
import { Link } from '@/navigation';
import { type Lang, display, eyebrow, num, text } from '@/components/guide/visual/kit';
import { Bar, Chips } from './ui';

type A = 'yes' | 'no' | 'unsure';

/** The degree is the one answer more work cannot change, so its "no" is final. */
const DEGREE = 0;

const COPY = {
  en: {
    label: 'Eligibility check: Alberta’s mandatory minimums',
    opts: [['yes', 'Yes'], ['no', 'Not yet'], ['unsure', 'Not sure']] as [A, string][],
    items: [
      ['Degree', 'Do you have a degree from outside Canada, finished in the last 10 years?', 'Counted back from the day you submit the EOI. It needs an Educational Credential Assessment.'],
      ['Language', 'CLB or NCLC 5 in all four skills, on a test under 2 years old?', 'IELTS General Training, CELPIP General, PTE, TEF Canada or TCF Canada.'],
      ['Experience', 'At least 6 months full-time owning or managing a business?', 'Or equivalent work with an incubator or accelerator.'],
      ['Sector', 'Is the business in one of Alberta’s eight sectors?', 'Technology, aerospace, financial services, energy, agriculture, tourism, life sciences or pharmaceuticals.'],
      ['Ownership', 'Will you own 34% or more (51% or more outside the Calgary and Edmonton areas)?', 'Any partner must be a Canadian citizen or permanent resident.'],
      ['Investment', 'Can you show $100,000 for the Calgary or Edmonton area, or $50,000 elsewhere?', 'On top of settlement funds. You have to show the ability to invest before you arrive.'],
      ['Living there', 'Will you live in Alberta and run the business day to day, from premises there?', 'Home-based, remote, seasonal and project-based businesses are excluded.'],
      ['Plan and deck', 'Are your business plan and 10-minute pitch deck ready?', 'The plan needs projected financials. The deck is slides only.'],
      ['Settlement funds', 'Can you show six months of living money for your family?', 'Separate from the investment. The amount depends on family and community size; the section on settling has the table.'],
      ['Agency letter', 'Do you have a recommendation letter from a designated agency?', 'It goes in with the EOI. Most people start here with “not yet”.'],
    ],
    met: 'minimums met as you describe them',
    start: 'Answer the questions. Each “not yet” is a thing to fix, with its name.',
    gaps: 'Still to fix or check',
    no: 'No',
    closed: 'Without a degree from outside Canada finished in the last 10 years, this stream is closed to you.',
    other: 'See Alberta’s other entrepreneur streams',
    partial: (n: string) => `${n} more to answer.`,
    all: 'On your own answers you meet the mandatory minimums. That lets you enter the pool. It does not bring an invitation: Alberta ranks everyone who gets this far.',
    none: 'No gaps so far.',
  },
  fa: {
    label: 'بررسی حداقل‌های اجباری آلبرتا',
    opts: [['yes', 'بله'], ['no', 'هنوز نه'], ['unsure', 'مطمئن نیستم']] as [A, string][],
    items: [
      ['مدرک', 'مدرک دانشگاهی از خارج از کانادا دارید که در ده سال اخیر تمام شده باشد؟', 'ده سال از روز ثبت EOI به عقب حساب می‌شود. ارزیابی مدرک (ECA) هم لازم است.'],
      ['زبان', 'در هر چهار مهارت CLB 5 یا NCLC 5 دارید و از آزمونتان کمتر از دو سال گذشته؟', 'آیلتس جنرال، CELPIP General، PTE، TEF Canada یا TCF Canada.'],
      ['سابقه', 'دست‌کم ۶ ماه تمام‌وقت مالک یا مدیر کسب‌وکار بوده‌اید؟', 'کار معادل در مرکز رشد یا شتاب‌دهنده هم پذیرفته است.'],
      ['حوزه', 'کسب‌وکارتان در یکی از هشت حوزه‌ی آلبرتاست؟', 'فناوری، هوافضا، خدمات مالی، انرژی، کشاورزی، گردشگری، علوم زیستی یا داروسازی.'],
      ['مالکیت', 'دست‌کم ۳۴ درصد سهم دارید؟ (بیرون از محدوده‌ی کلگری و ادمونتون: ۵۱ درصد)', 'شریک باید شهروند یا مقیم دائم کانادا باشد.'],
      ['سرمایه', 'می‌توانید ۱۰۰ هزار دلار برای کلگری و ادمونتون، یا ۵۰ هزار دلار برای بقیه‌ی آلبرتا نشان بدهید؟', 'جدا از هزینه‌ی زندگی. توان سرمایه‌گذاری را باید پیش از ورود ثابت کنید.'],
      ['زندگی در آلبرتا', 'در آلبرتا زندگی می‌کنید و هر روز کسب‌وکار را از محلی در همان‌جا می‌گردانید؟', 'کسب‌وکار خانگی، از راه دور، فصلی و پروژه‌ای پذیرفته نیست.'],
      ['پلن و پیچ‌دک', 'بیزینس‌پلن و پیچ‌دک ده‌دقیقه‌ای‌تان آماده است؟', 'پلن باید پیش‌بینی مالی داشته باشد. پیچ‌دک فقط اسلاید است.'],
      ['تمکن مالی', 'هزینه‌ی شش ماه زندگی خانواده را می‌توانید نشان بدهید؟', 'جدا از سرمایه‌ی کسب‌وکار. مبلغش به تعداد خانواده و جمعیت محل زندگی بستگی دارد و جدولش در همین صفحه هست.'],
      ['توصیه‌نامه', 'از یکی از نهادهای تعیین‌شده توصیه‌نامه دارید؟', 'همراه EOI فرستاده می‌شود. بیشتر افراد اینجا با «هنوز نه» شروع می‌کنند.'],
    ],
    met: 'حداقل را طبق گفته‌ی خودتان دارید',
    start: 'به سؤال‌ها جواب بدهید. هر «هنوز نه» با اسمش اینجا می‌آید تا درستش کنید.',
    gaps: 'مانده برای درست کردن یا بررسی',
    no: 'نه',
    closed: 'بدون مدرکی از خارج از کانادا که در ده سال اخیر تمام شده باشد، این مسیر برای شما بسته است.',
    other: 'مسیرهای دیگر کارآفرینی آلبرتا',
    partial: (n: string) => `${n} سؤال دیگر مانده.`,
    all: 'طبق جواب‌های خودتان، حداقل‌های اجباری را دارید. این یعنی می‌توانید وارد استخر شوید، نه اینکه دعوت می‌شوید؛ آلبرتا همه‌ی کسانی را که به اینجا می‌رسند رتبه‌بندی می‌کند.',
    none: 'فعلاً کمبودی دیده نمی‌شود.',
  },
};

export default function EligibilityCheck({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const total = t.items.length;
  const [answers, setAnswers] = useState<Record<number, A>>({});
  const given = Object.keys(answers).length;
  const yes = Object.values(answers).filter((v) => v === 'yes').length;
  const gaps = t.items.filter((_, i) => answers[i] && answers[i] !== 'yes' && !(i === DEGREE && answers[i] === 'no'));
  const closed = answers[DEGREE] === 'no';

  return (
    <div role="group" aria-label={t.label} className={`grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] ${text(lang)}`}>
      <ol className="rounded-2xl border border-[#1a1a1a]/15 bg-white px-5 md:px-7">
        {t.items.map(([name, q, help], i) => (
          <li key={name} className="border-t border-[#1a1a1a]/15 py-5 first:border-t-0">
            <Chips name={`fges-gate-${i}`} legend={q} help={help} value={answers[i] ?? null} onChange={(v) => setAnswers((p) => ({ ...p, [i]: v }))}
              options={t.opts.map(([value, label]) => ({ value, label: i === DEGREE && value === 'no' ? t.no : label }))} />
          </li>
        ))}
      </ol>
      <div className={`self-start rounded-2xl bg-[var(--rd)] p-6 text-white lg:sticky ${lang === 'fa' ? 'lg:top-44' : 'lg:top-28'}`} role="status">
        <p className={`text-5xl leading-none ${display(lang)}`}>{num(yes, lang)}<span className="text-2xl text-white/60"> / {num(total, lang)}</span></p>
        <p className="mt-2 text-sm text-white/75">{t.met}</p>
        <div className="mt-4 rounded-full bg-white/15"><Bar value={yes} max={total} tone="accent" /></div>
        {given === 0 && <p className="mt-5 text-sm leading-relaxed text-white/75">{t.start}</p>}
        {given > 0 && (
          <div className="mt-5">
            {closed && (
              <div className="mb-5 rounded-xl bg-white p-4 text-sm leading-relaxed text-[#1a1a1a]">
                <p className="font-bold">{t.closed}</p>
                <Link href="/pnp/alberta" className="mt-1 inline-flex min-h-11 items-center underline underline-offset-4">{t.other}</Link>
              </div>
            )}
            {yes === total ? (
              <p className="flex items-start gap-3 text-sm leading-relaxed"><Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />{t.all}</p>
            ) : (
              <>
                {(gaps.length > 0 || !closed) && <p className={`text-white/65 ${eyebrow(lang)}`}>{t.gaps}</p>}
                {gaps.length === 0 ? !closed && <p className="mt-2 text-sm">{t.none}</p> : (
                  <ul className="mt-3 grid gap-2">
                    {gaps.map(([name]) => <li key={name} className="flex items-center gap-3 text-sm font-bold"><Minus aria-hidden="true" className="h-4 w-4 text-[var(--ra-dark)]" />{name}</li>)}
                  </ul>
                )}
                {given < total && <p className="mt-4 text-xs text-white/65">{t.partial(num(total - given, lang))}</p>}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
