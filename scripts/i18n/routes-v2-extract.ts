// ============================================================================
// scripts/i18n/routes-v2-extract.ts
// The /destinations comparison reads only a few fields of each route (name,
// agency, fact, processing, PR line, money labels, blocked-citizenship
// reason: lib/silk-road/route-compare.ts buildRouteRows). Those English fields
// are written to content/i18n/routes-v2.json, which is translated like any
// catalogue; the route data files themselves are never copied.
//   npx tsx scripts/i18n/routes-v2-extract.ts
// ============================================================================
import fs from 'node:fs';
import { ROUTES_V2 } from '@/lib/routes-v2';

type Row = { name: string; agency: string; fact: string; processing?: string; pr: string; money: Record<string, string>; blocked?: string };
const out: Record<string, Row> = {};
for (const r of ROUTES_V2) {
  out[r.key] = {
    name: r.name.en,
    agency: r.agency.en,
    fact: r.fact.en,
    ...(r.processing ? { processing: r.processing.text.en } : {}),
    pr: r.pr.en,
    money: Object.fromEntries(r.money.map((m) => [m.key, m.label.en])),
    ...(r.blockedCitizenships ? { blocked: r.blockedCitizenships.reason.en } : {}),
  };
}
fs.writeFileSync('content/i18n/routes-v2.json', `${JSON.stringify(out, null, 2)}\n`);
console.log(`${Object.keys(out).length} routes`);
