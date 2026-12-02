'use client';
// ============================================================================
// components/pnp/fges/FundsPicker.tsx
// Settlement funds by family size and community size. Pick a family; the five
// community sizes are drawn on one scale with the figure beside each bar. The
// full official table is in the section's fold, server-rendered.
// ============================================================================
import React, { useState } from 'react';
import { type Lang, display, eyebrow, num, text } from '@/components/guide/visual/kit';
import { COMMUNITIES, FUNDS_MAX, fundsFor } from '@/lib/fges/funds';
import { Bar, Chips, money } from './ui';

const COPY = {
  en: {
    family: 'People in the family, you included',
    where: 'Size of the community',
    sizes: ['Under 1,000 people', '1,000 to 30,000', '30,000 to 99,999', '100,000 to 499,999', '500,000 and over'],
    result: 'Settlement funds to show, for six months',
    note: 'This is living money. The business investment comes on top of it.',
  },
  fa: {
    family: 'تعداد اعضای خانواده با خودتان',
    where: 'جمعیت محل زندگی',
    sizes: ['زیر ۱٬۰۰۰ نفر', '۱٬۰۰۰ تا ۳۰٬۰۰۰', '۳۰٬۰۰۰ تا ۹۹٬۹۹۹', '۱۰۰٬۰۰۰ تا ۴۹۹٬۹۹۹', '۵۰۰٬۰۰۰ و بیشتر'],
    result: 'تمکنی که باید برای شش ماه نشان بدهید',
    note: 'این پول زندگی است. سرمایه‌ی کسب‌وکار جدا و روی آن حساب می‌شود.',
  },
};

const SIZES = ['1', '2', '3', '4', '5', '6', '7'] as const;

export default function FundsPicker({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [family, setFamily] = useState<(typeof SIZES)[number]>('1');
  const [community, setCommunity] = useState<(typeof COMMUNITIES)[number]>('over500k');
  const c = COMMUNITIES.indexOf(community);

  return (
    <div className={`grid grid-cols-1 gap-6 rounded-2xl border border-[#1a1a1a]/15 bg-white p-5 md:p-7 lg:grid-cols-2 lg:gap-10 ${text(lang)}`}>
      <div className="grid content-start gap-6">
        <Chips name="fges-family" legend={t.family} value={family} onChange={setFamily} options={SIZES.map((value) => ({ value, label: num(value, lang) }))} />
        <Chips name="fges-community" legend={t.where} value={community} onChange={setCommunity} options={COMMUNITIES.map((value, i) => ({ value, label: t.sizes[i] }))} />
      </div>
      <div>
        <p className={`text-[var(--ra-text)] ${eyebrow(lang)}`}>{t.result}</p>
        <p role="status" className={`mt-2 text-4xl leading-tight md:text-5xl ${display(lang)}`}>{money(fundsFor(Number(family), c), lang)}</p>
        <ul className="mt-6 grid gap-3">
          {COMMUNITIES.map((k, i) => (
            <li key={k} className={i === c ? '' : 'text-[#1a1a1a]/70'}>
              <p className={`mb-1 flex justify-between gap-3 text-sm lg:text-xs ${i === c ? 'font-bold' : ''}`}>
                <span>{t.sizes[i]}</span>
                <span>{money(fundsFor(Number(family), i), lang)}</span>
              </p>
              <Bar value={fundsFor(Number(family), i)} max={FUNDS_MAX} tone={i === c ? 'accent' : 'primary'} className="h-2.5" />
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm leading-relaxed text-[#1a1a1a]/70">{t.note}</p>
      </div>
    </div>
  );
}
