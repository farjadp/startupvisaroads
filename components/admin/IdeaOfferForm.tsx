'use client';
// Free idea-assessment places: counted from the bookings; only the teams that never came are entered here.
import React, { useState, useTransition } from 'react';
import { setIdeaAbsent } from '@/app/actions/ideaOfferActions';
import { OFFER, type OfferLeft } from '@/lib/idea/offer';
import { toPersianDigits as fa } from '@/lib/fa/format';

export default function IdeaOfferForm({ state }: { state: { booked: number; absent: number; left: OfferLeft } | null }) {
  const [absent, setAbsent] = useState(state?.absent ?? 0);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, start] = useTransition();
  return (
    <form
      dir="rtl"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await setIdeaAbsent(absent);
          setMsg(r.success ? 'ذخیره شد.' : (r.error ?? 'ذخیره نشد.'));
        });
      }}
      className="mb-8 border-y border-[#1a1a1a]/15 py-5"
    >
      <h2 className="text-lg font-black">پکیج‌های رایگان ارزیابی ایده</h2>
      {state ? (
        <>
          <p className="mt-1 text-sm">
            جای مانده: پریمیوم {fa(state.left.premium)} از {fa(OFFER.premium)}، معمولی {fa(state.left.standard)} از {fa(OFFER.standard)}. رزروشده تا الان: {fa(state.booked)}
          </p>
          <p className="mt-1 text-sm text-[#1a1a1a]/70">جاها به ترتیب رزرو جلسه پر می‌شوند و لغو جلسه خودش جا را آزاد می‌کند. فقط اگر تیمی به جلسه نیامد، عددش را اینجا بالا ببرید تا جایش به تیم بعدی برسد.</p>
          <div className="mt-4 flex flex-wrap items-center gap-5">
            <label className="flex items-center gap-2 text-sm font-bold">
              تیم‌هایی که نیامدند
              <select
                value={absent}
                onChange={(e) => {
                  setAbsent(Number(e.target.value));
                  setMsg(null);
                }}
                className="min-h-11 rounded-lg border border-[#1a1a1a]/30 bg-white px-3"
              >
                {Array.from({ length: Math.max(state.booked, state.absent) + 1 }, (_, i) => (
                  <option key={i} value={i}>
                    {fa(i)}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" disabled={busy} className="min-h-11 rounded-full bg-[#1a1a1a] px-6 text-sm font-bold text-white disabled:opacity-50">
              {busy ? 'در حال ذخیره…' : 'ذخیره'}
            </button>
            <span role="status" className="text-sm font-bold">
              {msg}
            </span>
          </div>
        </>
      ) : (
        <p className="mt-2 text-sm font-bold text-red-800">تعداد خوانده نشد. صفحه را دوباره باز کنید.</p>
      )}
    </form>
  );
}
