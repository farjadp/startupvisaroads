'use client';
// The count of free idea-assessment places already given; the page /fa/idea-assessment shows what is left.
import React, { useState, useTransition } from 'react';
import { setIdeaOfferGiven } from '@/app/actions/ideaOfferActions';
import { OFFER } from '@/lib/idea/offer';

export default function IdeaOfferForm({ given }: { given: { premium: number; standard: number } | null }) {
  const [v, setV] = useState(given ?? { premium: 0, standard: 0 });
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const field = (k: 'premium' | 'standard', label: string) => (
    <label className="flex items-center gap-2 text-sm font-bold">
      {label}
      <select
        value={v[k]}
        onChange={(e) => {
          setV({ ...v, [k]: Number(e.target.value) });
          setMsg(null);
        }}
        className="min-h-11 rounded-lg border border-[#1a1a1a]/30 bg-white px-3"
      >
        {Array.from({ length: OFFER[k] + 1 }, (_, i) => (
          <option key={i} value={i}>{`${i} از ${OFFER[k]}`}</option>
        ))}
      </select>
    </label>
  );
  return (
    <form
      dir="rtl"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await setIdeaOfferGiven(v);
          setMsg(r.success ? 'ذخیره شد.' : (r.error ?? 'ذخیره نشد.'));
        });
      }}
      className="mb-8 border-y border-[#1a1a1a]/15 py-5"
    >
      <h2 className="text-lg font-black">پکیج‌های رایگان ارزیابی ایده</h2>
      <p className="mt-1 text-sm text-[#1a1a1a]/70">هر بار که پکیج رایگان به تیمی دادید، عددش را اینجا بالا ببرید. جای خالی در صفحه‌ی ارزیابی ایده از همین حساب می‌شود.</p>
      {given === null && <p className="mt-2 text-sm font-bold text-red-800">عدد فعلی خوانده نشد. پیش از ذخیره، صفحه را دوباره باز کنید.</p>}
      <div className="mt-4 flex flex-wrap items-center gap-5">
        {field('premium', 'پریمیوم داده‌شده')}
        {field('standard', 'معمولی داده‌شده')}
        <button type="submit" disabled={busy || given === null} className="min-h-11 rounded-full bg-[#1a1a1a] px-6 text-sm font-bold text-white disabled:opacity-50">
          {busy ? 'در حال ذخیره…' : 'ذخیره'}
        </button>
        <span role="status" className="text-sm font-bold">{msg}</span>
      </div>
    </form>
  );
}
