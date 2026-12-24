'use client';
// ============================================================================
// components/admin/colleagues/TeamProfilesEditor.tsx
// «مشخصات همکاران» in admin «همکاران»: per member, name, role, LinkedIn and
// how they show on the booking page («حضور قطعی» inside their hours, «ممکن
// است بپیوندد», or not listed). Empty fields keep the value in
// content/team.ts, shown as the placeholder.
// ============================================================================
import React, { useState, useTransition } from 'react';
import { saveTeamProfile, resetTeamProfile } from '@/app/actions/teamProfileActions';
import type { ProfileRow } from '@/lib/team-profiles';

export type ProfileMember = {
  id: string;
  /** content/team.ts values, shown as placeholders. */
  base: { name: string; nameFa: string; role: string; roleFa: string; linkedin: string; meeting: string };
  saved: ProfileRow | null;
};

const ZONES: [string, string][] = [
  ['America/Toronto', 'تورنتو (کانادا)'],
  ['America/Vancouver', 'ونکوور (کانادا)'],
  ['Europe/Helsinki', 'هلسینکی (فنلاند)'],
  ['Europe/Copenhagen', 'کپنهاگ (دانمارک)'],
  ['Europe/Madrid', 'مادرید (اسپانیا)'],
  ['Europe/Amsterdam', 'آمستردام (هلند)'],
  ['Europe/Berlin', 'برلین (آلمان)'],
  ['Europe/London', 'لندن (بریتانیا)'],
  ['Europe/Istanbul', 'استانبول (ترکیه)'],
  ['Asia/Tehran', 'تهران (ایران)'],
  ['Asia/Dubai', 'دبی (امارات)'],
];

const KIND: [string, string][] = [
  ['', 'مثل فایل سایت'],
  ['sure', 'حضور قطعی، در ساعت‌های زیر'],
  ['maybe', 'ممکن است بپیوندد (هر ساعتی)'],
  ['none', 'در صفحه‌ی رزرو نشان داده نشود'],
];

const INPUT = 'mt-1 w-full rounded-lg border border-[#1a1a1a]/20 p-2.5 font-normal';

function Row({ m }: { m: ProfileMember }) {
  const s = m.saved;
  const [f, setF] = useState({
    nameFa: s?.nameFa ?? '',
    name: s?.name ?? '',
    roleFa: s?.roleFa ?? '',
    role: s?.role ?? '',
    linkedin: s?.linkedin ?? '',
    meetingKind: s?.meetingKind ?? '',
    meetingZone: s?.meetingZone ?? 'America/Toronto',
    meetingFrom: s?.meetingFrom?.toString() ?? '9',
    meetingTo: s?.meetingTo?.toString() ?? '22',
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const id = (k: string) => `${m.id}-${k}`;

  const save = () =>
    start(async () => {
      const r = await saveTeamProfile(m.id, { ...f, meetingKind: f.meetingKind || null, meetingFrom: Number(f.meetingFrom), meetingTo: Number(f.meetingTo) });
      setMsg(r.success ? { ok: true, text: 'ذخیره شد. صفحه‌های سایت به‌روز شدند.' } : { ok: false, text: r.error });
    });
  const reset = () =>
    confirm('مشخصات این همکار به مقدار فایل سایت برگردد؟') &&
    start(async () => {
      const r = await resetTeamProfile(m.id);
      if (r.success) {
        setF({ nameFa: '', name: '', roleFa: '', role: '', linkedin: '', meetingKind: '', meetingZone: 'America/Toronto', meetingFrom: '9', meetingTo: '22' });
        setMsg({ ok: true, text: 'به مقدار فایل سایت برگشت.' });
      } else setMsg({ ok: false, text: r.error });
    });

  return (
    <details className="rounded-2xl border border-[#1a1a1a]/10 bg-white">
      <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 p-4 font-bold">
        <span>{f.nameFa || m.base.nameFa}</span>
        <span className="text-sm font-normal text-[#1a1a1a]/60">{f.roleFa || m.base.roleFa}</span>
        <span className="ms-auto text-xs font-normal text-[#1a1a1a]/60">{s ? 'ویرایش‌شده در ادمین' : 'مقدار فایل سایت'}</span>
      </summary>
      <div className="grid gap-4 border-t border-[#1a1a1a]/10 p-4 md:grid-cols-2">
        <label htmlFor={id('nameFa')} className="block text-sm font-bold">نام (فارسی)<input id={id('nameFa')} value={f.nameFa} placeholder={m.base.nameFa} onChange={set('nameFa')} maxLength={80} className={INPUT} /></label>
        <label htmlFor={id('name')} className="block text-sm font-bold">نام (انگلیسی)<input id={id('name')} dir="ltr" value={f.name} placeholder={m.base.name} onChange={set('name')} maxLength={80} className={INPUT} /></label>
        <label htmlFor={id('roleFa')} className="block text-sm font-bold">سمت (فارسی)<input id={id('roleFa')} value={f.roleFa} placeholder={m.base.roleFa} onChange={set('roleFa')} maxLength={120} className={INPUT} /></label>
        <label htmlFor={id('role')} className="block text-sm font-bold">سمت (انگلیسی)<input id={id('role')} dir="ltr" value={f.role} placeholder={m.base.role} onChange={set('role')} maxLength={120} className={INPUT} /></label>
        <label htmlFor={id('linkedin')} className="block text-sm font-bold md:col-span-2">لینک لینکدین<input id={id('linkedin')} dir="ltr" type="url" value={f.linkedin} placeholder={m.base.linkedin || 'https://www.linkedin.com/in/…'} onChange={set('linkedin')} maxLength={300} className={INPUT} /></label>
        <label htmlFor={id('kind')} className="block text-sm font-bold md:col-span-2">
          حضور در جلسه‌های رزروشده
          <select id={id('kind')} value={f.meetingKind} onChange={set('meetingKind')} className={INPUT}>
            {KIND.map(([v, l]) => <option key={v} value={v}>{v === '' ? `${l}: ${m.base.meeting}` : l}</option>)}
          </select>
        </label>
        {f.meetingKind === 'sure' && (
          <div className="grid gap-4 rounded-xl bg-[#1a1a1a]/[0.03] p-3 sm:grid-cols-3 md:col-span-2">
            <label htmlFor={id('zone')} className="block text-sm font-bold">منطقه‌ی زمانی خودش
              <select id={id('zone')} value={f.meetingZone} onChange={set('meetingZone')} className={INPUT}>
                {ZONES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <label htmlFor={id('from')} className="block text-sm font-bold">از ساعت (۰ تا ۲۴)<input id={id('from')} type="number" min={0} max={24} step={1} dir="ltr" value={f.meetingFrom} onChange={set('meetingFrom')} className={INPUT} /></label>
            <label htmlFor={id('to')} className="block text-sm font-bold">تا ساعت (۰ تا ۲۴)<input id={id('to')} type="number" min={0} max={24} step={1} dir="ltr" value={f.meetingTo} onChange={set('meetingTo')} className={INPUT} /></label>
            <p className="text-xs font-normal leading-6 text-[#1a1a1a]/60 sm:col-span-3">به وقت محلی خود همکار. اگر «تا» از «از» کوچک‌تر باشد، یعنی بازه از نیمه‌شب می‌گذرد (مثلاً ۲۰ تا ۲).</p>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <button type="button" disabled={pending} onClick={save} className="rounded-full bg-[#1a1a1a] px-5 py-2.5 font-bold text-white disabled:opacity-50">ذخیره</button>
          {s && <button type="button" disabled={pending} onClick={reset} className="rounded-full border border-[#1a1a1a]/20 px-4 py-2.5 text-sm font-bold disabled:opacity-50">برگشت به مقدار فایل سایت</button>}
          <p role="status" className={`text-sm font-bold ${msg?.ok === false ? 'text-red-700' : 'text-[#1a1a1a]/70'}`}>{msg?.text ?? ''}</p>
        </div>
      </div>
    </details>
  );
}

export default function TeamProfilesEditor({ members }: { members: ProfileMember[] }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">مشخصات همکاران</h2>
      <p className="max-w-3xl text-sm text-[#1a1a1a]/60">نام، سمت، لینکدین و حضور در جلسه‌ها. هر خانه‌ای که خالی بماند، مقدار فعلی سایت (کم‌رنگ داخل خانه) سر جایش می‌ماند. «حضور قطعی» یعنی در هر جلسه‌ای که در ساعت‌های او باشد، در صفحه‌ی رزرو با عکس و لینکدین نشان داده می‌شود.</p>
      <div className="space-y-3">{members.map((m) => <Row key={m.id} m={m} />)}</div>
    </section>
  );
}
