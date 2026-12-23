'use client';
// The form and the list of /admin/discount-codes. Terms are fixed once made (app/actions/discountCodeActions.ts).
import React, { useState, useTransition } from 'react';
import { createDiscountCode, deleteDiscountCode, setDiscountCodeActive, type CodeActionResult } from '@/app/actions/discountCodeActions';
import { discountFa, fitsPlan, fullPriceFa, normaliseCode, priceFa, priceWith, type CodeDraft, type CodePlan, type CodeTerms } from '@/lib/idea/codes';
import { toPersianDigits as fa } from '@/lib/fa/format';

export type CodeView = {
  id: string;
  code: string;
  terms: CodeTerms;
  maxUses: number | null;
  until: string | null;
  email: string | null;
  note: string | null;
  uses: number;
  by: { ref: string; name: string }[];
  state: 'on' | 'off' | 'expired' | 'used';
  deletable: boolean;
};

const PLAN: Record<CodePlan, string> = { 'idea-premium': 'پریمیوم', 'idea-standard': 'معمولی', any: 'هر دو پکیج' };
const STATE = { on: 'فعال', off: 'غیرفعال', expired: 'تاریخش گذشته', used: 'ظرفیتش پر شده' } as const;
const EMPTY: CodeDraft = { code: '', plan: 'idea-premium', kind: 'percent', value: '100', maxUses: '1', expires: '', email: '', note: '' };
const FIELD = 'mt-1 block min-h-11 w-full rounded-lg border border-[#1a1a1a]/40 bg-white px-3 text-base font-normal';
const BUTTON = 'min-h-11 rounded-full border border-[#1a1a1a]/40 px-4 text-sm font-bold hover:bg-[#1a1a1a]/5 disabled:opacity-50';
// No 0/O, 1/I/L: a code is read aloud and typed by hand.
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const random = () => `VR-${Array.from(crypto.getRandomValues(new Uint8Array(7)), (x) => LETTERS[x % LETTERS.length]).join('')}`;

const effect = (t: CodeTerms) =>
  (['idea-premium', 'idea-standard'] as const)
    .filter((p) => fitsPlan(t, p))
    .map((p) => `${PLAN[p]}: ${fullPriceFa(p)} ← ${priceFa(priceWith(t, p))}`)
    .join('، ');

export default function DiscountCodes({ codes, link }: { codes: CodeView[]; link: string }) {
  const [d, setD] = useState<CodeDraft>(EMPTY);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState('');
  const [confirming, setConfirming] = useState('');
  const [busy, start] = useTransition();
  const set = (patch: Partial<CodeDraft>) => {
    setD((x) => ({ ...x, ...patch }));
    setMsg(null);
  };
  const run = (fn: () => Promise<CodeActionResult>, done: string, after?: () => void) =>
    start(async () => {
      const r = await fn();
      setMsg(r.ok ? { ok: true, text: done } : { ok: false, text: r.error });
      if (r.ok) after?.();
    });
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
    } catch {
      setMsg({ ok: false, text: 'کپی نشد. متن را خودتان انتخاب و کپی کنید.' });
    }
  };
  const value = Number(normaliseCode(d.value));
  const terms: CodeTerms = { plan: d.plan as CodePlan, kind: d.kind as CodeTerms['kind'], value };
  const text = (k: keyof CodeDraft, label: string, hint?: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-bold">
      {label}
      <input className={FIELD} value={d[k]} onChange={(e) => set({ [k]: e.target.value })} {...extra} />
      {hint && <span className="mt-1 block text-xs font-normal text-[#1a1a1a]/70">{hint}</span>}
    </label>
  );

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const code = normaliseCode(d.code);
          run(() => createDiscountCode(d), `کد ${code} ساخته شد.`, () => setD({ ...EMPTY, plan: d.plan }));
        }}
        className="mt-8 border-y border-[#1a1a1a]/15 py-6"
      >
        <h2 className="text-xl font-black">ساخت کد</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            {text('code', 'کد', 'مثل ⁦YALDA50⁩', { dir: 'ltr', required: true, maxLength: 30, autoComplete: 'off' })}
            <button type="button" onClick={() => set({ code: random() })} className="mt-1 min-h-11 text-sm font-bold underline underline-offset-4">
              ساخت کد تصادفی
            </button>
          </div>
          <label className="block text-sm font-bold">
            پکیج
            <select className={FIELD} value={d.plan} onChange={(e) => set({ plan: e.target.value })}>
              {Object.entries(PLAN).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-bold">
            نوع تخفیف
            <select className={FIELD} value={d.kind} onChange={(e) => set({ kind: e.target.value, value: e.target.value === 'percent' ? '100' : '' })}>
              <option value="percent">درصد</option>
              <option value="amount">مبلغ (دلار)</option>
            </select>
          </label>
          {text('value', d.kind === 'percent' ? 'چند درصد؟' : 'چند دلار؟', undefined, { inputMode: 'numeric', required: true, dir: 'ltr' })}
          {text('maxUses', 'چند تیم می‌توانند استفاده کنند؟', 'برای بی‌نهایت خالی بگذارید.', { inputMode: 'numeric', dir: 'ltr' })}
          {text('expires', 'تا چه تاریخی؟ (اختیاری)', 'تا آخر همان روز به وقت تورنتو.', { type: 'date', dir: 'ltr' })}
          {text('email', 'فقط برای این ایمیل (اختیاری)', 'برای کد اختصاصی یک نفر.', { type: 'email', dir: 'ltr' })}
          {text('note', 'یادداشت برای خودتان (اختیاری)', 'مثلاً نام کمپین.', { maxLength: 200 })}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button type="submit" disabled={busy} className="min-h-11 rounded-full bg-[#1a1a1a] px-7 text-sm font-bold text-white disabled:opacity-50">
            {busy ? 'در حال ذخیره…' : 'ساخت کد'}
          </button>
          {value > 0 && <p className="text-sm font-bold">{effect(terms)}</p>}
        </div>
        <p role="status" className={`mt-3 min-h-6 text-sm font-bold ${msg?.ok ? 'text-green-800' : 'text-red-800'}`}>
          {msg?.text}
        </p>
      </form>

      <h2 className="mt-8 text-xl font-black">کدها</h2>
      {codes.length === 0 && <p className="mt-2 text-[#1a1a1a]/70">هنوز کدی نساخته‌اید. اولین کد را از فرم بالا بسازید.</p>}
      <ul className="mt-2">
        {codes.map((c) => (
          <li key={c.id} className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1a1a1a]/15 py-5">
            <div className={`min-w-0 max-w-[60ch] ${c.state === 'on' ? '' : 'text-[#1a1a1a]/70'}`}>
              <p className="flex flex-wrap items-center gap-3">
                <bdi className="font-mono text-lg font-bold">{c.code}</bdi>
                <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${c.state === 'on' ? 'bg-green-100 text-green-900' : 'bg-[#1a1a1a]/10'}`}>{STATE[c.state]}</span>
              </p>
              <p className="mt-1 text-sm">
                <strong>{discountFa(c.terms)}</strong>، {effect(c.terms)}
              </p>
              <p className="mt-1 text-sm">
                استفاده: {fa(c.uses)} از {c.maxUses === null ? 'بی‌نهایت' : fa(c.maxUses)}
                {c.until && `، تا ${c.until}`}
                {c.email && (
                  <>
                    ، فقط برای <bdi>{c.email}</bdi>
                  </>
                )}
              </p>
              {c.note && <p className="mt-1 text-sm">یادداشت: {c.note}</p>}
              {c.by.length > 0 && (
                <p className="mt-1 text-sm">
                  استفاده‌کننده‌ها:{' '}
                  {c.by.map((b, i) => (
                    <React.Fragment key={b.ref}>
                      {i > 0 && '، '}
                      <a href={`/en/admin/bookings#${b.ref}`} className="underline underline-offset-4">
                        {b.name}
                      </a>
                    </React.Fragment>
                  ))}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => void copy(`${c.id}c`, c.code)} className={BUTTON}>
                {copied === `${c.id}c` ? 'کپی شد' : 'کپی کد'}
              </button>
              <button type="button" onClick={() => void copy(`${c.id}l`, link + c.code)} className={BUTTON}>
                {copied === `${c.id}l` ? 'کپی شد' : 'کپی لینک رزرو با کد'}
              </button>
              <button type="button" disabled={busy} onClick={() => run(() => setDiscountCodeActive(c.id, c.state === 'off'), c.state === 'off' ? `کد ${c.code} فعال شد.` : `کد ${c.code} غیرفعال شد.`)} className={BUTTON}>
                {c.state === 'off' ? 'فعال کردن' : 'غیرفعال کردن'}
              </button>
              {c.deletable && (
                <button
                  type="button"
                  disabled={busy}
                  onBlur={() => setConfirming('')}
                  onClick={() => (confirming === c.id ? run(() => deleteDiscountCode(c.id), `کد ${c.code} حذف شد.`) : setConfirming(c.id))}
                  className={`${BUTTON} text-red-800`}
                >
                  {confirming === c.id ? 'مطمئنید؟ حذف شود' : 'حذف'}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
