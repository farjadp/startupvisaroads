'use client';
// ============================================================================
// Component: components/silk-road/tools/SrRouteChecker.tsx
// «آیا برای ‹مسیر› واجد شرایطم؟» (spec design/silk-road/specs/tools.md §3).
// Questions on the start side, the result on the end side (stacked on
// phones); every answer updates the result at once. The checking is
// lib/fa/route-check over the route copy the server passed in; nothing here
// writes a figure. Answers never leave the page: the booking link carries
// only the route and the share link only the summary.
// ============================================================================
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { convert, toUsdExact, type FxCurrency } from '@/lib/fx';
import { OPTIONS, bookingHrefFromFinder } from '@/lib/fa/route-finder';
import { UNKNOWN, answeredCount, answersFromHash, checkHash, moneyCurrencies, parseAmount, runCheck, type CheckAnswers, type CheckAsk, type CheckRoute, type CheckRow } from '@/lib/fa/route-check';
import { finderQuestion } from '@/content/fa/which-path';
import { checkerCopy as C, toolsCommon as T } from '@/content/fa/tools';
import { trackToolResult } from '@/lib/analytics';
import SrLatin from '../guide/SrLatin';
import SrToolLink from './SrToolLink';
import { SrMoney, SrSegment, SrSelect, SrStatusChip, ringMul, type ChipTone } from './SrToolParts';

const yesNo = [
  { id: UNKNOWN, label: T.unknown },
  { id: 'yes', label: T.yes },
  { id: 'no', label: T.no },
];

function askCopy(a: CheckAsk, routeKey: string, labelOf: (key: string) => string): { title: string; hint?: string; unit?: string } {
  switch (a.kind) {
    case 'passport':
      return C.asks.citizenship;
    case 'household':
      return C.asks.household;
    case 'number':
      if (a.id === 'founders' && routeKey === 'dk-startup') return C.asks.foundersNonEu;
      return C.asks[a.id];
    case 'money':
      return C.asks[a.id];
    case 'choice': {
      const q = finderQuestion(a.question);
      return { title: q.title, hint: q.hint };
    }
    case 'yesno':
      // A yes/no question is the criterion itself, in the data's words.
      return { title: labelOf(a.criteria[0]) };
  }
}

const INPUT =
  'block w-full min-h-11 rounded-sr-card border-[1.5px] border-sr-ink-muted/70 bg-white px-3.5 py-2 text-[15px] font-bold text-sr-mulberry-ink transition-colors duration-150 placeholder:font-medium placeholder:text-sr-ink-muted hover:border-sr-mulberry focus-visible:border-sr-mulberry aria-[invalid=true]:border-sr-danger ' +
  ringMul;

function Question({
  a,
  route,
  answers,
  set,
  labelOf,
}: {
  a: CheckAsk;
  route: CheckRoute;
  answers: CheckAnswers;
  set: (k: string, v: string) => void;
  labelOf: (key: string) => string;
}) {
  const copy = askCopy(a, route.key, labelOf);
  const id = `chk-${a.id}`;
  const v = answers[a.id] ?? UNKNOWN;
  const hint = copy.hint ? <SrLatin text={copy.hint} /> : undefined;

  if (a.kind === 'passport' || a.kind === 'household' || a.kind === 'choice') {
    const qid = a.kind === 'passport' ? 'citizenship' : a.kind === 'household' ? 'household' : a.question;
    const q = finderQuestion(qid);
    const opts = [{ id: UNKNOWN, label: T.unknown }, ...OPTIONS[qid].map((o) => ({ id: o.id, label: (q.options as Record<string, { label: string }>)[o.id]?.label ?? o.id }))];
    // A passport-blocked route opens with the closure and its official reason (fa only, from routes-v2).
    const blocked = a.kind === 'passport' && route.finder.blocked;
    const control =
      opts.length <= 4 ? (
        <SrSegment name={id} legend={<SrLatin text={copy.title} />} hint={hint} options={opts.map((o) => ({ id: o.id, label: <SrLatin text={o.label} /> }))} value={v} onChange={(x) => set(a.id, x)} />
      ) : (
        <SrSelect id={id} label={<SrLatin text={copy.title} />} hint={hint} options={opts} value={v} onChange={(x) => set(a.id, x)} set={v !== UNKNOWN} />
      );
    if (blocked)
      return (
        <div className="grid gap-3">
          <div className="rounded-sr-card border-s-4 border-sr-mulberry bg-sr-blush px-4 py-3">
            <p className="text-[14px] font-black text-sr-mulberry">{C.blockedFor(blocked.codes)}</p>
            <p className="mt-1 text-[13.5px] leading-[1.85] text-sr-mulberry-ink">
              <SrLatin text={blocked.reason} />
            </p>
          </div>
          {control}
        </div>
      );
    if (opts.length <= 4) return control;
    return <SrSelect id={id} label={<SrLatin text={copy.title} />} hint={hint} options={opts} value={v} onChange={(x) => set(a.id, x)} set={v !== UNKNOWN} />;
  }
  if (a.kind === 'yesno') return <SrSegment name={id} legend={<SrLatin text={copy.title} />} options={yesNo} value={v} onChange={(x) => set(a.id, x)} />;

  const raw = answers[a.id] && answers[a.id] !== UNKNOWN ? answers[a.id]! : '';
  const invalid = raw !== '' && parseAmount(raw) === null;
  const errId = `${id}-err`;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[14px] font-extrabold leading-[1.7] text-sr-mulberry">
        <SrLatin text={copy.title} />
      </label>
      {hint && (
        <p id={`${id}-hint`} className="-mt-0.5 text-[12.5px] leading-[1.75] text-sr-ink-muted">
          {hint}
        </p>
      )}
      <div className="flex gap-2">
        <input
          id={id}
          inputMode={a.kind === 'money' ? 'decimal' : 'numeric'}
          dir="ltr"
          autoComplete="off"
          value={raw}
          placeholder={T.unknown}
          onChange={(e) => set(a.id, e.target.value.slice(0, 16))}
          aria-invalid={invalid || undefined}
          aria-describedby={[copy.hint ? `${id}-hint` : '', invalid ? errId : ''].filter(Boolean).join(' ') || undefined}
          className={`${INPUT} min-w-0 flex-1 text-end`}
        />
        {a.kind === 'money' ? (
          <select
            aria-label={C.asks.currency}
            value={answers[`${a.id}:cur`] ?? a.currency}
            onChange={(e) => set(`${a.id}:cur`, e.target.value)}
            dir="ltr"
            className={`${INPUT.replace('w-full ', '')} w-[104px] shrink-0`}
          >
            {moneyCurrencies(a.currency).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        ) : (
          copy.unit && <span className="inline-flex shrink-0 items-center px-1 text-[13.5px] font-bold text-sr-ink-muted">{copy.unit}</span>
        )}
      </div>
      {invalid && (
        <p id={errId} className="text-[13px] font-bold leading-[1.7] text-sr-danger">
          {C.invalid}
        </p>
      )}
    </div>
  );
}

/** «مبلغ لازم برای ۴ نفر: ۳۵۶٬۹۰۴ DKK (حدود … EUR)»: the published amount, then the reader's currency. */
function Required({ r, size, answers }: { r: CheckRow; size: number; answers: CheckAnswers }) {
  if (!r.required?.length) return null;
  return (
    <span className="mt-0.5 block text-[13px] font-bold text-sr-mulberry">
      {r.required.map((q, i) => {
        const cur = (answers[`${q.field}:cur`] ?? q.currency) as FxCurrency;
        return (
          <span key={i} className="me-3 inline-block">
            {q.op === 'lte' ? C.requiredMax : C.required(size)} <SrMoney amount={q.amount} currency={q.currency} />
            {cur !== q.currency && (
              <span className="font-medium text-sr-ink-muted">
                {' '}
                ({C.approxIn} <SrMoney amount={Math.round(convert(q.amount, q.currency as FxCurrency, cur))} currency={cur} />)
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

function Row({ r, tone, chip, size, answers }: { r: CheckRow; tone: ChipTone; chip: string; size: number; answers: CheckAnswers }) {
  return (
    <li className="flex items-start gap-2.5 text-[14px] leading-[1.8]">
      <SrStatusChip tone={tone}>{chip}</SrStatusChip>
      <span className="min-w-0">
        <SrLatin text={r.label} />
        {r.perGuideline && <span className="text-sr-ink-muted"> ({C.perGuideline})</span>}{' '}
        <a href={r.source} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-6 items-center rounded-sm text-[12.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
          {T.source}
        </a>
        <Required r={r} size={size} answers={answers} />
      </span>
    </li>
  );
}

export default function SrRouteChecker({ route, pageUrl }: { route: CheckRoute; /** The page's absolute URL, for the share link. */ pageUrl: string }) {
  const [answers, setAnswers] = useState<CheckAnswers>({});
  const set = (k: string, v: string) => setAnswers((s) => ({ ...s, [k]: v }));
  // Answers live in the URL hash, as on the route map: Back and reload keep them; no crawlable URL.
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    const fromHash = answersFromHash(route, window.location.hash);
    if (Object.keys(fromHash).length) setAnswers(fromHash);
    setRestored(true);
  }, [route]);
  useEffect(() => {
    if (!restored) return;
    const h = checkHash(route, answers);
    if (h !== window.location.hash) window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${h}`);
  }, [route, answers, restored]);
  const labelOf = (key: string) => route.criteria.find((c) => c.key === key)?.label ?? key;
  const answered = answeredCount(route, answers);
  const result = useMemo(() => runCheck(route, answers, toUsdExact), [route, answers]);

  // One polite announcement, after the reader pauses (counts only).
  const [said, setSaid] = useState('');
  const tracked = useRef(false);
  useEffect(() => {
    if (answered === 0) return;
    const t = setTimeout(() => {
      if (result.kind === 'checked') setSaid(C.result.summary(result.counts.have, result.counts.checkable, result.counts.missing));
      else setSaid(result.kind === 'blocked' ? C.result.blocked : C.result.paused);
      if (!tracked.current) {
        tracked.current = true;
        trackToolResult(`check:${route.slug}`);
      }
    }, 700);
    return () => clearTimeout(t);
  }, [answered, result, route.slug]);

  const booking = bookingHrefFromFinder({ answers: {} }, route.country);
  const share =
    result.kind === 'checked'
      ? `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(C.result.shareText(route.name, result.counts.have, result.counts.checkable, result.counts.missing))}`
      : `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      <noscript>
        <p className="rounded-sr-card bg-white px-4 py-3 text-[14px] leading-[1.8]">{T.noscript}</p>
      </noscript>
      <section aria-labelledby="chk-form" className="rounded-sr-panel border border-sr-line-light bg-white px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sr-line-light pb-3">
          <h2 id="chk-form" className="text-[19px] font-black text-sr-mulberry">
            {C.formHeading}
          </h2>
          <p className="rounded-full bg-sr-blush px-3 py-1 text-[12.5px] font-extrabold text-sr-mulberry">{C.progress(answered, route.asks.length)}</p>
        </div>
        <form onSubmit={(e) => e.preventDefault()} className="mt-5 grid gap-6">
          {route.asks.map((a) => (
            <Question key={a.id} a={a} route={route} answers={answers} set={set} labelOf={labelOf} />
          ))}
        </form>
      </section>

      <section aria-labelledby="chk-result" className="rounded-sr-panel bg-sr-mulberry-deep px-5 py-5 text-white sm:px-7 sm:py-6 lg:sticky lg:top-24">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="chk-result" className="text-[19px] font-black">
            {C.result.heading}
          </h2>
          <span className="rounded-full border border-sr-saffron/55 px-3 py-1 text-[12px] font-extrabold text-sr-saffron-soft">
            {C.result.statusLabel}: {C.result.status[route.status]}
          </span>
        </div>
        <p role="status" className="sr-only">
          {said}
        </p>

        <div className="mt-4 rounded-sr-card bg-white px-4 py-4 text-sr-mulberry-ink sm:px-5">
          {result.kind !== 'checked' ? (
            <>
              <p className="text-[17px] font-black text-sr-mulberry">{result.kind === 'blocked' ? C.result.blocked : C.result.paused}</p>
              <p className="mt-2 text-[14px] leading-[1.85]">
                <SrLatin text={result.reason} />
              </p>
            </>
          ) : answered === 0 ? (
            <p className="text-[14px] leading-[1.85] text-sr-ink-muted">{C.result.empty}</p>
          ) : (
            <>
              <p className="text-[20px] font-black leading-[1.5] text-sr-mulberry">{C.result.summary(result.counts.have, result.counts.checkable, result.counts.missing)}</p>
              <p className="mt-1 text-[12.5px] font-bold text-sr-ink-muted">{T.matchLine}</p>
              {result.counts.unanswered > 0 && <p className="mt-1 text-[13px] text-sr-ink-muted">{C.result.unanswered(result.counts.unanswered)}</p>}
              {result.means === 'household' && <p className="mt-2 text-[13px] text-sr-ink-muted">{C.result.household(result.householdSize)}</p>}
              {result.means === 'single-only' && <p className="mt-2 text-[13px] text-sr-ink-muted">{C.result.singleOnly}</p>}

              {result.missing.length > 0 && (
                <>
                  <h3 className="mt-4 text-[15px] font-black text-sr-mulberry">{C.result.missingHeading}</h3>
                  <ul className="m-0 mt-2 grid list-none gap-2 p-0">
                    {result.missing.map((r) => (
                      <Row key={r.key} r={r} tone={r.state === 'close' ? 'near' : 'miss'} chip={r.state === 'close' ? C.result.close : C.result.notYet} size={result.householdSize} answers={answers} />
                    ))}
                  </ul>
                </>
              )}
              {result.met.length > 0 && (
                <>
                  <h3 className="mt-4 text-[15px] font-black text-sr-mulberry">{C.result.metHeading}</h3>
                  <ul className="m-0 mt-2 grid list-none gap-2 p-0">
                    {result.met.map((r) => (
                      <Row key={r.key} r={r} tone="met" chip={T.yes} size={result.householdSize} answers={answers} />
                    ))}
                  </ul>
                </>
              )}
              {result.judged.length > 0 && (
                <>
                  <h3 className="mt-4 text-[15px] font-black text-sr-mulberry">
                    <SrLatin text={C.result.judgedHeading(route.agency)} />
                  </h3>
                  <p className="mt-1 text-[12.5px] text-sr-ink-muted">{C.result.judgedNote}</p>
                  <ul className="m-0 mt-2 grid list-none gap-1.5 p-0 text-[13.5px] leading-[1.8]">
                    {result.judged.map((r) => (
                      <li key={r.key} className="flex gap-2">
                        <span aria-hidden="true" className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-sr-ink-muted" />
                        <SrLatin text={r.label} />
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </div>

        {result.kind === 'checked' && answered > 0 && result.steps.length > 0 && (
          <div className="mt-4">
            <h3 className="text-[15px] font-black text-sr-saffron-soft">{C.result.steps}</h3>
            <ol className="m-0 mt-2 grid list-none gap-2 p-0">
              {result.steps.map((s, i) => (
                <li key={s.key} className="flex gap-3 text-[13.5px] leading-[1.8]">
                  <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-sr-saffron text-[12px] font-black text-sr-mulberry-deep">
                    {['۱', '۲', '۳'][i]}
                  </span>
                  <span className="min-w-0">
                    {s.key.startsWith('gap-') && <span className="font-extrabold text-sr-saffron-soft">{C.result.stepGap}: </span>}
                    <SrLatin text={s.title} />
                    {s.detail && (
                      <span className="block text-white/80">
                        <SrLatin text={s.detail} />
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <SrToolLink href={booking} tool={`check:${route.slug}`} placement="checker" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-sr-saffron px-5 py-2.5 text-[14px] font-black text-sr-mulberry-deep hover:bg-sr-saffron-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron`}>
            {T.book}
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </SrToolLink>
          {/* Nothing to share before the first answer: a disabled control, not a link. */}
          {answered > 0 ? (
            <a href={share} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-[13.5px] font-extrabold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron">
              <Send aria-hidden="true" className="h-4 w-4" />
              {T.telegram}
            </a>
          ) : (
            <button type="button" disabled aria-describedby="chk-share-off" className="inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-[13.5px] font-extrabold text-white/60">
              <Send aria-hidden="true" className="h-4 w-4" />
              {T.telegram}
            </button>
          )}
        </div>
        <p id="chk-share-off" className="mt-2 text-[12px] leading-[1.7] text-white/75">{answered > 0 ? T.telegramNote : C.result.shareDisabled}</p>
      </section>
    </div>
  );
}
