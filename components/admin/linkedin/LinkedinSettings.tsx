'use client';

// Token and queue settings on /admin/linkedin. The token field is write-only:
// the page is told whether a token is set and when it expires, never its value.
import React, { useState, useTransition } from 'react';
import { saveLinkedinSettings } from '@/app/actions/linkedinActions';

type Props = {
  token: { set: boolean; state: string; expiresAt: string | null; daysLeft: number | null };
  orgUrn: string;
  settings: { mode: string; link: string; days: string; time: string; version: string };
};

const input =
  'w-full rounded-xl border border-[#1a1a1a]/10 bg-[#1a1a1a]/[0.02] px-4 py-3 font-sans text-sm focus:border-[#CCFF00] focus:outline-none focus:ring-1 focus:ring-[#CCFF00]';
const label = 'mb-2 block font-sans text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/60';

export default function LinkedinSettings({ token, orgUrn, settings }: Props) {
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          const r = await saveLinkedinSettings(fd);
          setMsg(r.ok ? 'Saved.' : `Error: ${r.error}`);
          if (r.ok) (e.target as HTMLFormElement).querySelector<HTMLInputElement>('input[name=token]')!.value = '';
        });
      }}
      className="max-w-4xl space-y-6 rounded-2xl border border-[#1a1a1a]/5 bg-white p-6 shadow-sm md:p-8"
    >
      <div>
        <h2 className="mb-1 font-serif text-2xl text-[#1a1a1a]">Page token and settings</h2>
        <p className="font-sans text-sm text-[#1a1a1a]/60">
          Token: {token.set ? `set · ${token.state}` : 'not set'}
          {token.expiresAt ? ` · expires ${token.expiresAt.slice(0, 10)}${token.daysLeft != null ? ` (${token.daysLeft} days)` : ''}` : ''}. A token from the
          VisaRoads LinkedIn app lasts 60 days; the daily digest warns 10 days ahead.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className={label} htmlFor="li-token">New access token</label>
          <input id="li-token" name="token" type="password" autoComplete="off" placeholder={token.set ? 'Leave empty to keep the saved token' : 'Paste the token'} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="li-minted">Minted on</label>
          <input id="li-minted" name="mintedOn" type="date" className={input} />
          <p className="mt-1 font-sans text-xs text-[#1a1a1a]/50">Empty means today. Expiry = this date + 60 days.</p>
        </div>
        <div>
          <label className={label} htmlFor="li-urn">Page URN</label>
          <input id="li-urn" name="orgUrn" defaultValue={orgUrn} placeholder="urn:li:organization:12345" className={input} />
        </div>
        <div>
          <label className={label} htmlFor="li-mode">Approval</label>
          <select id="li-mode" name="mode" defaultValue={settings.mode} className={input}>
            <option value="required">Required — nothing goes out until approved</option>
            <option value="auto">Automatic — clean drafts go out at their slot</option>
          </select>
        </div>
        <div>
          <label className={label} htmlFor="li-link">Article link</label>
          <select id="li-link" name="link" defaultValue={settings.link} className={input}>
            <option value="body">At the end of the post, with the booking link</option>
            <option value="comment">In the page&apos;s first comment (booking link stays in the post)</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label} htmlFor="li-days">Days</label>
            <input id="li-days" name="days" defaultValue={settings.days} className={input} />
          </div>
          <div>
            <label className={label} htmlFor="li-time">Times (Toronto), comma-separated</label>
            <input id="li-time" name="time" defaultValue={settings.time} className={input} />
          </div>
        </div>
        <div>
          <label className={label} htmlFor="li-version">API version</label>
          <input id="li-version" name="version" defaultValue={settings.version} className={input} />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className="rounded-xl bg-[#1a1a1a] px-6 py-3 font-sans text-sm font-bold text-[#CCFF00] disabled:opacity-50">
          {pending ? 'Saving…' : 'Save settings'}
        </button>
        {msg && <span className="font-sans text-sm text-[#1a1a1a]/70">{msg}</span>}
      </div>
    </form>
  );
}
