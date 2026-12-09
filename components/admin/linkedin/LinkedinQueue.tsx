'use client';

// The queue editor on /admin/linkedin. Shape rules are checked live as you
// type (lib/linkedin/validate.ts, pure); the figure check needs the source
// page and runs on the server when you save or approve.
import React, { useState, useTransition } from 'react';
import { approvePost, savePost, setPostStatus, draftNextPost, type ActionResult } from '@/app/actions/linkedinActions';
import { shapeIssues, LIMITS } from '@/lib/linkedin/validate';

export type QueueItem = {
  id: string;
  status: string;
  sourceTitle: string;
  sourceUrl: string;
  sourceType: string;
  body: string;
  comment: string;
  imageUrl: string;
  imagePreview: string | null;
  imageError: string | null;
  footer: string[];
  issues: string[];
  scheduledFor: string | null;
  publishedAt: string | null;
  postUrn: string | null;
  error: string | null;
  commentError: string | null;
  approvedBy: string | null;
  stats: { impressions: number | null; clicks: number | null; reactions: number | null; comments: number | null } | null;
};

const toronto = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString('en-CA', { timeZone: 'America/Toronto', weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' Toronto'
    : 'no slot';

const BADGE: Record<string, string> = {
  DRAFT: 'bg-[#1a1a1a]/5 text-[#1a1a1a]/70',
  APPROVED: 'bg-emerald-100 text-emerald-800',
  FAILED: 'bg-red-100 text-red-800',
  PUBLISHED: 'bg-sky-100 text-sky-800',
  REJECTED: 'bg-[#1a1a1a]/5 text-[#1a1a1a]/40',
};

function Card({ item }: { item: QueueItem }) {
  const [body, setBody] = useState(item.body);
  const [comment, setComment] = useState(item.comment);
  const [imageUrl, setImageUrl] = useState(item.imageUrl);
  const linkInComment = item.footer.length < 2;
  const [serverIssues, setServerIssues] = useState(item.issues);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const editable = ['DRAFT', 'APPROVED', 'FAILED'].includes(item.status);
  const live = shapeIssues(body);
  const hook = body.trim().split('\n')[0] ?? '';
  const figureIssues = serverIssues.filter((i) => i.startsWith('Figures'));
  const issues = [...live, ...figureIssues];

  const run = (fn: () => Promise<ActionResult>, ok: string) =>
    start(async () => {
      const r = await fn();
      if (r.ok) {
        if (r.issues) setServerIssues(r.issues);
        setMsg(ok);
      } else setMsg(`Error: ${r.error}`);
    });

  return (
    <article className="rounded-2xl border border-[#1a1a1a]/10 bg-white p-6 shadow-sm">
      <header className="mb-4 flex flex-wrap items-center gap-3 font-sans text-sm">
        <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${BADGE[item.status] ?? ''}`}>{item.status}</span>
        <span className="text-[#1a1a1a]/70">{item.publishedAt ? `Posted ${toronto(item.publishedAt)}` : toronto(item.scheduledFor)}</span>
        <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="ml-auto max-w-md truncate text-[#1a1a1a]/60 underline">
          {item.sourceType === 'case-study' ? 'Case study: ' : ''}
          {item.sourceTitle}
        </a>
      </header>

      {item.error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 font-sans text-sm text-red-800">{item.error}</p>}
      {item.imageError && <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 font-sans text-sm text-amber-900">Went out without its picture: {item.imageError}</p>}
      {item.commentError && <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 font-sans text-sm text-amber-900">Link comment failed: {item.commentError}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={!editable}
            rows={18}
            className="w-full rounded-xl border border-[#1a1a1a]/10 bg-[#1a1a1a]/[0.02] p-4 font-sans text-sm leading-relaxed focus:border-[#CCFF00] focus:outline-none focus:ring-1 focus:ring-[#CCFF00]"
          />
          <p className="mt-1 font-sans text-xs text-[#1a1a1a]/50">
            {body.trim().length} characters ({LIMITS.min}–{LIMITS.max}) · hook {hook.length}/{LIMITS.hook}
          </p>
          <p className="mt-4 font-sans text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/60">Added under the post when it goes out</p>
          <div className="mt-2 space-y-1 rounded-xl border border-dashed border-[#1a1a1a]/15 px-4 py-3 font-sans text-sm text-[#1a1a1a]/70">
            {item.footer.map((l) => (
              <p key={l} className="break-all">{l}</p>
            ))}
            <p className="text-xs text-[#1a1a1a]/45">…then the hashtags, as the last line.</p>
          </div>
          {linkInComment && (
            <>
              <label className="mt-4 block font-sans text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/60">First comment (the article link)</label>
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={!editable}
                className="mt-2 w-full rounded-xl border border-[#1a1a1a]/10 bg-[#1a1a1a]/[0.02] px-4 py-3 font-sans text-sm focus:border-[#CCFF00] focus:outline-none focus:ring-1 focus:ring-[#CCFF00]"
              />
            </>
          )}
        </div>

        <aside className="space-y-4 font-sans text-sm">
          <div className="rounded-xl border border-[#1a1a1a]/10 p-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/50">Picture</p>
            {item.imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.imagePreview} alt="" className="w-full rounded-lg" />
            ) : (
              <p className="text-amber-900">The picture could not be read; it will be tried again when posting.</p>
            )}
            {editable && (
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Other picture: https://… (empty = the article's cover)"
                className="mt-2 w-full rounded-lg border border-[#1a1a1a]/10 px-3 py-2 text-xs focus:border-[#CCFF00] focus:outline-none focus:ring-1 focus:ring-[#CCFF00]"
              />
            )}
          </div>
          <div className="rounded-xl border border-[#1a1a1a]/10 p-4">
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[#1a1a1a]/50">Before &quot;see more&quot;</p>
            <p className="text-[#1a1a1a]">{body.trim().slice(0, LIMITS.hook)}{body.trim().length > LIMITS.hook ? '…' : ''}</p>
          </div>
          {issues.length ? (
            <ul className="space-y-1 rounded-xl bg-amber-50 p-4 text-amber-900">
              {issues.map((i) => (
                <li key={i}>• {i}</li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-emerald-50 p-4 text-emerald-800">Meets every rule.</p>
          )}
          {item.stats && (
            <p className="text-[#1a1a1a]/70">
              {item.stats.impressions ?? '–'} impressions · {item.stats.clicks ?? '–'} clicks · {item.stats.reactions ?? '–'} reactions · {item.stats.comments ?? '–'} comments
            </p>
          )}
          {item.postUrn && (
            <a href={`https://www.linkedin.com/feed/update/${item.postUrn}/`} target="_blank" rel="noreferrer" className="block underline">
              Open on LinkedIn
            </a>
          )}
          {editable && (
            <div className="flex flex-wrap gap-2">
              {item.status !== 'APPROVED' && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => run(() => approvePost(item.id, body, comment, imageUrl), item.status === 'FAILED' ? 'Approved for a retry at the next free slot.' : 'Approved. It goes out at its slot.')}
                  className="rounded-xl bg-[#1a1a1a] px-4 py-2 font-bold text-[#CCFF00] disabled:opacity-50"
                >
                  {item.status === 'FAILED' ? 'Approve retry' : 'Approve'}
                </button>
              )}
              <button type="button" disabled={pending} onClick={() => run(() => savePost(item.id, body, comment, imageUrl), 'Saved.')} className="rounded-xl border border-[#1a1a1a]/20 px-4 py-2 disabled:opacity-50">
                Save
              </button>
              {item.status === 'APPROVED' && (
                <button type="button" disabled={pending} onClick={() => run(() => setPostStatus(item.id, 'DRAFT'), 'Back to draft.')} className="rounded-xl border border-[#1a1a1a]/20 px-4 py-2 disabled:opacity-50">
                  Unapprove
                </button>
              )}
              <button type="button" disabled={pending} onClick={() => run(() => setPostStatus(item.id, 'REJECTED'), 'Rejected.')} className="rounded-xl px-4 py-2 text-red-700 disabled:opacity-50">
                Reject
              </button>
            </div>
          )}
          {item.approvedBy && item.status === 'APPROVED' && <p className="text-xs text-[#1a1a1a]/50">Approved by {item.approvedBy}</p>}
          {msg && <p className="text-xs text-[#1a1a1a]/70">{msg}</p>}
        </aside>
      </div>
    </article>
  );
}

export default function LinkedinQueue({ open, recent }: { open: QueueItem[]; recent: QueueItem[] }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <h2 className="font-serif text-2xl text-[#1a1a1a]">Upcoming</h2>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await draftNextPost();
              setMsg(r.ok ? 'Drafted. Reload if it does not appear.' : r.error);
            })
          }
          className="rounded-xl border border-[#1a1a1a]/20 px-4 py-2 font-sans text-sm disabled:opacity-50"
        >
          {pending ? 'Drafting…' : 'Draft the next post now'}
        </button>
        {msg && <span className="font-sans text-sm text-[#1a1a1a]/60">{msg}</span>}
      </div>
      {open.length ? open.map((i) => <Card key={i.id} item={i} />) : <p className="font-sans text-[#1a1a1a]/60">Nothing queued. New drafts appear within 15 minutes of a free slot.</p>}
      {recent.length > 0 && (
        <>
          <h2 className="pt-6 font-serif text-2xl text-[#1a1a1a]">Recent</h2>
          {recent.map((i) => (
            <Card key={i.id} item={i} />
          ))}
        </>
      )}
    </section>
  );
}
