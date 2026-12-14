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
import { findMapLever, runMap, type MapFilters, type MapStatus } from './route-map';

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


/** The Telegram text for a lead sent from the v2 route map (finder=map): the filters and the groups, recomputed here. */
export function mapLeadText(f: MapFilters, who: { name: string; email: string; telegram: string; source: string }): string {
  const routes = finderRoutes();
  const r = runMap(f, routes, toUsdExact);
  const lever = findMapLever(f, routes, toUsdExact);
  const keys = (s: MapStatus) => r.rows.filter((x) => x.status === s).map((x) => x.key).join(', ') || '-';
  const filters = Object.entries(f.answers)
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
  return `🧭 New Persian route-map lead (/fa/which-path, v2 map)
----------------------------
👤 Name: ${who.name}
📧 Email: ${who.email || '-'}
✈️ Telegram: ${who.telegram || '-'}
----------------------------
Fits (all checked criteria met): ${keys('fits')}
Near: ${keys('near')}
Partly checked: ${keys('partial')}
Not now: ${keys('notNow')}
Closed for them: ${r.rows.filter((x) => x.closed?.why === 'blocked' || x.closed?.why === 'not-needed').map((x) => `${x.key} (${x.closed!.why})`).join(', ') || '-'}
Lever: ${lever ? `${lever.filter} ${lever.from} → ${lever.to} (${lever.improved.length} improved, ${lever.opened.length} opened)` : '-'}${who.source ? `\n${who.source}` : ''}
----------------------------
persona=${f.persona ?? '-'}
${filters || '(no filters set)'}`;
}
