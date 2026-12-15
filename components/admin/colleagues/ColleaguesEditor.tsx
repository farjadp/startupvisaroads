'use client';
// ============================================================================
// components/admin/colleagues/ColleaguesEditor.tsx
// The «همکاران» admin screen: upload a photo (through /api/upload), tag it
// with a team member and a kind, then show/hide, reorder or delete it.
// ============================================================================
import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Trash2, Upload, ArrowUp, ArrowDown } from 'lucide-react';
import { addTeamPhoto, deleteTeamPhoto, setTeamPhotoActive, setTeamPhotoOrder } from '@/app/actions/teamPhotoActions';

type Photo = { id: string; memberId: string; kind: string; url: string; caption: string | null; sortOrder: number; active: boolean };
type Member = { id: string; name: string; photo: string | null };

const KIND_LABEL: Record<string, string> = { portrait: 'پرتره (عکس یک نفر)', moment: 'لحظه (جلسه، رویداد)' };

export default function ColleaguesEditor({ photos, members, defaults }: { photos: Photo[]; members: Member[]; defaults: { url: string; caption: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [memberId, setMemberId] = useState(members[0]?.id ?? 'team');
  const [kind, setKind] = useState('portrait');
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? id;

  const run = (fn: () => Promise<{ success: boolean; error?: string }>) =>
    start(async () => {
      const r = await fn();
      setMsg(r.success ? 'ذخیره شد.' : r.error ?? 'خطا');
      if (r.success) router.refresh();
    });

  const upload = () =>
    start(async () => {
      if (!file) return setMsg('اول یک عکس انتخاب کنید.');
      setMsg('در حال بارگذاری…');
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = (await res.json().catch(() => null)) as { success?: boolean; url?: string; error?: string } | null;
      if (!json?.success || !json.url) return setMsg(json?.error ?? 'بارگذاری نشد.');
      const r = await addTeamPhoto({ memberId, kind, url: json.url, caption });
      if (!r.success) return setMsg(r.error);
      setMsg('اضافه شد.');
      setFile(null);
      setCaption('');
      router.refresh();
    });

  const groups: [string, Photo[]][] = [
    ['portrait', photos.filter((p) => p.kind === 'portrait')],
    ['moment', photos.filter((p) => p.kind === 'moment')],
  ];

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-[#1a1a1a]/10 bg-white p-6">
        <h2 className="mb-4 text-xl font-bold">افزودن عکس</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-bold">
            همکار
            <select value={memberId} onChange={(e) => setMemberId(e.target.value)} className="mt-1 w-full rounded-lg border border-[#1a1a1a]/20 p-2.5">
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-bold">
            نوع
            <select value={kind} onChange={(e) => setKind(e.target.value)} className="mt-1 w-full rounded-lg border border-[#1a1a1a]/20 p-2.5">
              {Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
          <label className="block text-sm font-bold md:col-span-2">
            توضیح کوتاه (زیر عکس نمایش داده می‌شود، اختیاری)
            <input value={caption} maxLength={140} onChange={(e) => setCaption(e.target.value)} className="mt-1 w-full rounded-lg border border-[#1a1a1a]/20 p-2.5" />
          </label>
          <label className="block text-sm font-bold md:col-span-2">
            فایل عکس (JPG، PNG یا WebP، حداکثر ۵ مگابایت)
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm" />
          </label>
        </div>
        <div className="mt-5 flex items-center gap-4">
          <button type="button" disabled={pending} onClick={upload} className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-5 py-2.5 font-bold text-white disabled:opacity-50">
            <Upload className="h-4 w-4" /> بارگذاری و افزودن
          </button>
          {msg && <p className="text-sm font-bold text-[#1a1a1a]/70" role="status">{msg}</p>}
        </div>
      </section>

      {groups.map(([k, list]) => (
        <section key={k}>
          <h2 className="mb-4 text-xl font-bold">{KIND_LABEL[k]} <span className="text-sm font-normal text-[#1a1a1a]/50">({list.length})</span></h2>
          {list.length === 0 ? (
            <p className="text-sm text-[#1a1a1a]/60">هنوز عکسی اضافه نشده.</p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((p) => (
                <li key={p.id} className={`overflow-hidden rounded-xl border bg-white ${p.active ? 'border-[#1a1a1a]/10' : 'border-dashed border-[#1a1a1a]/30 opacity-60'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={p.caption ?? nameOf(p.memberId)} className="aspect-[4/3] w-full object-cover" />
                  <div className="space-y-2 p-3 text-sm">
                    <p className="font-bold">{nameOf(p.memberId)}</p>
                    {p.caption && <p className="text-[#1a1a1a]/60">{p.caption}</p>}
                    <div className="flex items-center gap-1.5">
                      <button type="button" title={p.active ? 'پنهان کن' : 'نمایش بده'} onClick={() => run(() => setTeamPhotoActive(p.id, !p.active))} className="rounded-md border p-1.5">
                        {p.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                      <button type="button" title="جلوتر" onClick={() => run(() => setTeamPhotoOrder(p.id, p.sortOrder - 1))} className="rounded-md border p-1.5"><ArrowUp className="h-4 w-4" /></button>
                      <button type="button" title="عقب‌تر" onClick={() => run(() => setTeamPhotoOrder(p.id, p.sortOrder + 1))} className="rounded-md border p-1.5"><ArrowDown className="h-4 w-4" /></button>
                      <button type="button" title="حذف" onClick={() => confirm('این عکس حذف شود؟') && run(() => deleteTeamPhoto(p.id))} className="ms-auto rounded-md border border-red-200 p-1.5 text-red-700"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <section>
        <h2 className="mb-2 text-xl font-bold">عکس‌های پیش‌فرض</h2>
        <p className="mb-4 text-sm text-[#1a1a1a]/60">این‌ها همراه سایت هستند و بعد از عکس‌های «لحظه»ی شما نمایش داده می‌شوند. پرتره‌های فعلی هم از همین‌جا می‌آیند تا وقتی پرتره‌ی تازه بگذارید.</p>
        <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {defaults.map((d) => (
            <li key={d.url} className="overflow-hidden rounded-lg border border-[#1a1a1a]/10 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.url} alt={d.caption} className="aspect-[4/3] w-full object-cover" />
              <p className="p-2 text-xs text-[#1a1a1a]/60">{d.caption}</p>
            </li>
          ))}
          {members.filter((m) => m.photo).map((m) => (
            <li key={m.id} className="overflow-hidden rounded-lg border border-[#1a1a1a]/10 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.photo!} alt={m.name} className="aspect-[4/3] w-full object-cover" />
              <p className="p-2 text-xs text-[#1a1a1a]/60">پرتره‌ی فعلی: {m.name}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
