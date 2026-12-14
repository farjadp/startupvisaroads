'use client';
// ============================================================================
// components/admin/team-match/TeamMatchControls.tsx
// Client controls on /admin/team-match: the status switch and notes on one
// request, and the settings form (teams count, countries, reply time) that
// drives the public card on /fa/which-path.
// ============================================================================
import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { saveTeamMatchNotes, saveTeamMatchSettings, setTeamMatchStatus } from '@/app/actions/teamMatchActions';

const BTN = 'rounded-lg bg-[#1a1a1a] px-4 py-2 text-sm font-semibold text-[#CCFF00] disabled:opacity-40';

export function StatusSwitch({ id, current, statuses }: { id: string; current: string; statuses: { id: string; label: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {statuses.map((s) => (
        <button
          key={s.id}
          type="button"
          disabled={pending || s.id === current}
          onClick={() =>
            start(async () => {
              setError(null);
              const r = await setTeamMatchStatus(id, s.id);
              if (!r.success) setError(r.error);
              else router.refresh();
            })
          }
          className={`min-h-9 rounded-full px-3 py-1 text-sm ${s.id === current ? 'bg-[#1a1a1a] text-[#CCFF00]' : 'bg-white text-[#1a1a1a]/70 ring-1 ring-[#1a1a1a]/10 hover:text-[#1a1a1a]'} disabled:cursor-default`}
        >
          {s.label}
        </button>
      ))}
      {error && <span className="text-sm text-red-700">{error}</span>}
    </div>
  );
}

export function NotesEditor({ id, initial }: { id: string; initial: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div>
      <label htmlFor={`notes-${id}`} className="mb-1 block text-xs uppercase tracking-wider text-[#1a1a1a]/50">
        Admin notes (never shown to the reader or a team)
      </label>
      <textarea id={`notes-${id}`} value={value} onChange={(e) => setValue(e.target.value)} rows={4} maxLength={4000} className="w-full rounded-lg border border-[#1a1a1a]/15 bg-white p-3 text-sm" />
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          disabled={pending || value === initial}
          onClick={() =>
            start(async () => {
              const r = await saveTeamMatchNotes(id, value);
              setMsg(r.success ? 'Saved.' : r.error);
              if (r.success) router.refresh();
            })
          }
          className={BTN}
        >
          {pending ? 'Saving…' : 'Save notes'}
        </button>
        {msg && <span className="text-sm text-[#1a1a1a]/60">{msg}</span>}
      </div>
    </div>
  );
}

export function SettingsForm({ teams, countries, replyTime, options }: { teams: number | null; countries: string[]; replyTime: string | null; options: { code: string; name: string }[] }) {
  const router = useRouter();
  const [t, setT] = useState(teams ? String(teams) : '');
  const [c, setC] = useState<string[]>(countries);
  const [r, setR] = useState(replyTime ?? '');
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await saveTeamMatchSettings({ teams: t, countries: c, replyTime: r });
          setMsg(res.success ? 'Saved. The card on /fa/which-path reads it on its next load.' : res.error);
          if (res.success) router.refresh();
        });
      }}
      className="grid gap-5 rounded-2xl border border-[#1a1a1a]/5 bg-white p-6 shadow-sm"
    >
      <div>
        <label htmlFor="tm-teams" className="block font-semibold text-[#1a1a1a]">
          Teams looking for an investor co-founder now
        </label>
        <p className="mb-2 text-xs text-[#1a1a1a]/60">Empty or 0 → the card shows the general line, with no number.</p>
        <input id="tm-teams" inputMode="numeric" pattern="[0-9]*" value={t} onChange={(e) => setT(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))} className="w-32 rounded-lg border border-[#1a1a1a]/15 px-3 py-2 text-sm" />
      </div>
      <fieldset>
        <legend className="font-semibold text-[#1a1a1a]">Their target countries</legend>
        <p className="mb-2 text-xs text-[#1a1a1a]/60">Only countries with an open startup route in lib/routes-v2. Shown after the number; ignored when the number is empty.</p>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => (
            <label key={o.code} className={`flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-sm ring-1 ${c.includes(o.code) ? 'bg-[#1a1a1a] text-[#CCFF00] ring-[#1a1a1a]' : 'bg-white text-[#1a1a1a]/70 ring-[#1a1a1a]/10'}`}>
              <input type="checkbox" checked={c.includes(o.code)} onChange={() => setC((x) => (x.includes(o.code) ? x.filter((y) => y !== o.code) : [...x, o.code]))} className="accent-[#1a1a1a]" />
              {o.code} · <span dir="rtl">{o.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="tm-reply" className="block font-semibold text-[#1a1a1a]">
          Reply time (Persian, optional)
        </label>
        <p className="mb-2 text-xs text-[#1a1a1a]/60">
          Fills «یکی از ما ظرف … با شما تماس می‌گیرد», e.g. «دو روز کاری». Empty → no timeframe is promised.
        </p>
        <input id="tm-reply" dir="rtl" maxLength={40} value={r} onChange={(e) => setR(e.target.value)} className="w-72 rounded-lg border border-[#1a1a1a]/15 px-3 py-2 text-sm" />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={BTN}>
          {pending ? 'Saving…' : 'Save settings'}
        </button>
        {msg && <span className="text-sm text-[#1a1a1a]/60">{msg}</span>}
      </div>
    </form>
  );
}
