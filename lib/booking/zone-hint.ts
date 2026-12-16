// ============================================================================
// lib/booking/zone-hint.ts
// The time-zone mismatch hint (16 Dec 2026, Farjad): some readers did not
// notice which zone the times were shown in. On the review step we compare
// the phone's country with the zone on screen; when no zone of that country
// shows the same wall clock at the meeting time, the reader gets a note and
// a way to switch. A country with one zone gets a one-tap switch; Canada,
// the US, Australia and the like send the reader back to the zone picker.
// Same-offset zones count as a match (Asia/Calcutta = Asia/Kolkata, Paris
// in Berlin's hour), so an alias never raises a false alarm.
// ============================================================================
import { DIAL_CODES, splitPhone } from './dial-codes';

/** Zones per country for the countries our readers come from or go to; the rest fall back to Intl. */
const COUNTRY_ZONES: Record<string, string[]> = {
  IR: ['Asia/Tehran'],
  TR: ['Europe/Istanbul'],
  AE: ['Asia/Dubai'],
  DE: ['Europe/Berlin'],
  NL: ['Europe/Amsterdam'],
  GB: ['Europe/London'],
  FI: ['Europe/Helsinki'],
  DK: ['Europe/Copenhagen'],
  SE: ['Europe/Stockholm'],
  NO: ['Europe/Oslo'],
  FR: ['Europe/Paris'],
  BE: ['Europe/Brussels'],
  IT: ['Europe/Rome'],
  AT: ['Europe/Vienna'],
  CH: ['Europe/Zurich'],
  IE: ['Europe/Dublin'],
  EE: ['Europe/Tallinn'],
  BG: ['Europe/Sofia'],
  ES: ['Europe/Madrid', 'Atlantic/Canary'],
  PT: ['Europe/Lisbon', 'Atlantic/Azores'],
  AM: ['Asia/Yerevan'],
  GE: ['Asia/Tbilisi'],
  AZ: ['Asia/Baku'],
  IQ: ['Asia/Baghdad'],
  AF: ['Asia/Kabul'],
  OM: ['Asia/Muscat'],
  QA: ['Asia/Qatar'],
  SA: ['Asia/Riyadh'],
  KW: ['Asia/Kuwait'],
  BH: ['Asia/Bahrain'],
  MY: ['Asia/Kuala_Lumpur'],
  IN: ['Asia/Kolkata'],
  CA: ['America/St_Johns', 'America/Halifax', 'America/Toronto', 'America/Winnipeg', 'America/Regina', 'America/Edmonton', 'America/Vancouver'],
  US: ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu'],
  AU: ['Australia/Perth', 'Australia/Darwin', 'Australia/Adelaide', 'Australia/Brisbane', 'Australia/Sydney', 'Australia/Hobart'],
};

/** Countries whose zones differ from each other: never offer a one-tap switch for these. */
const MULTI_ZONE = new Set(['CA', 'US', 'AU', 'ES', 'PT', 'RU', 'BR', 'MX', 'ID', 'KZ']);

function zonesOf(iso: string): string[] {
  const known = COUNTRY_ZONES[iso];
  if (known) return known;
  try {
    // Chrome and Safari list a region's zones; Firefox does not (then: no hint).
    const loc = new Intl.Locale(`und-${iso}`) as Intl.Locale & { getTimeZones?: () => string[]; timeZones?: string[] };
    return loc.getTimeZones?.() ?? loc.timeZones ?? [];
  } catch {
    return [];
  }
}

/** Minutes east of UTC that `tz` shows at instant `t`. */
export function offsetAt(t: number, tz: string): number | null {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(t);
    const n = (type: string) => Number(parts.find((p) => p.type === type)?.value);
    const wall = Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'));
    return Math.round((wall - Math.floor(t / 60000) * 60000) / 60000);
  } catch {
    return null;
  }
}

export type ZoneHint = {
  /** The phone's country (ISO 3166-1 alpha-2). */
  iso: string;
  /** The zone to switch to in one tap, when the country has a single one. */
  suggest: string | null;
};

/**
 * Should the reader be asked about their zone? `null` = no: no phone yet,
 * an unknown country, or a zone of that country already shows the same time.
 */
export function zoneHint(phone: string, tz: string, t: number): ZoneHint | null {
  if (!phone.startsWith('+') || !Number.isFinite(t)) return null;
  const { iso } = splitPhone(phone, 'IR');
  // +1 is Canada and the US together: the phone alone cannot tell which.
  const country = DIAL_CODES[iso] === '1' ? 'CA' : iso;
  const zones = DIAL_CODES[iso] === '1' ? [...zonesOf('CA'), ...zonesOf('US')] : zonesOf(country);
  if (zones.length === 0 || zones.includes(tz)) return null;
  const shown = offsetAt(t, tz);
  if (shown === null) return null;
  if (zones.some((z) => offsetAt(t, z) === shown)) return null;
  const single = !MULTI_ZONE.has(country) && DIAL_CODES[iso] !== '1' && new Set(zones.map((z) => offsetAt(t, z))).size === 1;
  return { iso: country, suggest: single ? zones[0] : null };
}
