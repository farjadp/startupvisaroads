// ============================================================================
// lib/fa/route-finder-data.ts
// Server side of the /fa/which-path route finder: the slim route list built
// from lib/routes-v2 (the app's data) and its extras. Import this only from
// server code (the page and the lead action); the client receives the
// result as a prop, so the full route files never reach the browser.
// ============================================================================
import { ROUTES_V2 } from '@/lib/routes-v2';
import { extrasOf } from '@/lib/routes-v2/extras';
import { toUsdExact } from '@/lib/fx';
import { findLever, runFinder, toFinderRoute, finderStats, type FinderAnswers, type FinderRoute } from './route-finder';

let cache: FinderRoute[] | null = null;

export function finderRoutes(): FinderRoute[] {
  if (!cache) cache = ROUTES_V2.map((r) => toFinderRoute(r, extrasOf(r.key)));
  return cache;
}

/** The h1's number and the stats line under it, from the same set the finder ranks. */
export const finderCountryCount = (): number => finderStats(finderRoutes()).countries;
export const finderPageStats = () => finderStats(finderRoutes());

/** The Telegram text for a v2 finder lead: answers as sent, the result recomputed on the server. */
export function finderLeadText(a: FinderAnswers, who: { name: string; email: string; telegram: string; source: string }): string {
  const routes = finderRoutes();
  const r = runFinder(a, routes, toUsdExact);
  const lever = findLever(a, routes, toUsdExact);
  const top = r.top
    .map((c, i) => `${i + 1}. ${c.key}: ${c.display.kind === 'pct' ? `${c.display.pct}% (${c.display.scored}/${c.display.of} criteria)` : `thin, ${c.display.met}/${c.display.checkable} checkable met`}`)
    .join('\n');
  const answers = Object.entries(a.answers)
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
  return `🧭 New Persian route-finder lead (/fa/which-path, v2)
----------------------------
👤 Name: ${who.name}
📧 Email: ${who.email || '-'}
✈️ Telegram: ${who.telegram || '-'}
----------------------------
Top routes:
${top || '-'}
Closed for them: ${r.closed.map((c) => `${c.key} (${c.why})`).join(', ') || '-'}
Lever: ${lever ? `${lever.question} ${lever.from} → ${lever.to} (${lever.improved.length} improved, ${lever.opened.length} opened)` : '-'}${who.source ? `\n${who.source}` : ''}
----------------------------
persona=${a.persona}
${answers}
priority=${a.priority ?? '-'}`;
}

