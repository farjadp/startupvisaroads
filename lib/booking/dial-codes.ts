// ============================================================================
// lib/booking/dial-codes.ts
// Country calling codes for the booking form's phone picker (15 Dec 2026,
// Farjad: Iran first and selected, then every other country with its code).
// Names come from the browser in Persian (Intl.DisplayNames), so the list
// holds only ISO codes and calling codes. Client-safe.
// ============================================================================

/** ISO 3166-1 alpha-2 → calling code (no +). Shared codes (+1, +7, +44…) are listed per country. */
export const DIAL_CODES: Record<string, string> = {
  IR: '98', AF: '93', AL: '355', DZ: '213', AD: '376', AO: '244', AG: '1', AR: '54', AM: '374', AU: '61', AT: '43', AZ: '994',
  BS: '1', BH: '973', BD: '880', BB: '1', BY: '375', BE: '32', BZ: '501', BJ: '229', BT: '975', BO: '591', BA: '387', BW: '267',
  BR: '55', BN: '673', BG: '359', BF: '226', BI: '257', KH: '855', CM: '237', CA: '1', CV: '238', CF: '236', TD: '235', CL: '56',
  CN: '86', CO: '57', KM: '269', CG: '242', CD: '243', CR: '506', CI: '225', HR: '385', CU: '53', CY: '357', CZ: '420', DK: '45',
  DJ: '253', DM: '1', DO: '1', EC: '593', EG: '20', SV: '503', GQ: '240', ER: '291', EE: '372', SZ: '268', ET: '251', FJ: '679',
  FI: '358', FR: '33', GA: '241', GM: '220', GE: '995', DE: '49', GH: '233', GR: '30', GD: '1', GT: '502', GN: '224', GW: '245',
  GY: '592', HT: '509', HN: '504', HK: '852', HU: '36', IS: '354', IN: '91', ID: '62', IQ: '964', IE: '353', IL: '972', IT: '39',
  JM: '1', JP: '81', JO: '962', KZ: '7', KE: '254', KI: '686', KW: '965', KG: '996', LA: '856', LV: '371', LB: '961', LS: '266',
  LR: '231', LY: '218', LI: '423', LT: '370', LU: '352', MO: '853', MG: '261', MW: '265', MY: '60', MV: '960', ML: '223', MT: '356',
  MH: '692', MR: '222', MU: '230', MX: '52', FM: '691', MD: '373', MC: '377', MN: '976', ME: '382', MA: '212', MZ: '258', MM: '95',
  NA: '264', NR: '674', NP: '977', NL: '31', NZ: '64', NI: '505', NE: '227', NG: '234', KP: '850', MK: '389', NO: '47', OM: '968',
  PK: '92', PW: '680', PS: '970', PA: '507', PG: '675', PY: '595', PE: '51', PH: '63', PL: '48', PT: '351', PR: '1', QA: '974',
  RO: '40', RU: '7', RW: '250', KN: '1', LC: '1', VC: '1', WS: '685', SM: '378', ST: '239', SA: '966', SN: '221', RS: '381',
  SC: '248', SL: '232', SG: '65', SK: '421', SI: '386', SB: '677', SO: '252', ZA: '27', KR: '82', SS: '211', ES: '34', LK: '94',
  SD: '249', SR: '597', SE: '46', CH: '41', SY: '963', TW: '886', TJ: '992', TZ: '255', TH: '66', TL: '670', TG: '228', TO: '676',
  TT: '1', TN: '216', TR: '90', TM: '993', TV: '688', UG: '256', UA: '380', AE: '971', GB: '44', US: '1', UY: '598', UZ: '998',
  VU: '678', VA: '39', VE: '58', VN: '84', YE: '967', ZM: '260', ZW: '263', XK: '383',
};

/** After Iran, the countries most of our readers live in or move to. */
const NEAR_TOP = ['CA', 'US', 'TR', 'AE', 'DE', 'NL', 'GB', 'FI', 'DK', 'SE', 'AU'];

export type DialOption = { iso: string; code: string; name: string };

const cached: Partial<Record<'fa' | 'en', DialOption[]>> = {};

/** English list (/en/book-meeting): Canada first, then the same common countries, Iran, then the rest by English name. */
const EN_TOP = ['CA', 'US', 'GB', 'AE', 'TR', 'DE', 'NL', 'FI', 'DK', 'SE', 'AU', 'IR'];

/** Persian: Iran, then the common countries, then the rest by Persian name. English: EN_TOP, then the rest by English name. */
export function dialOptions(locale: 'fa' | 'en' = 'fa'): DialOption[] {
  const hit = cached[locale];
  if (hit) return hit;
  let names: Intl.DisplayNames | null = null;
  try {
    names = new Intl.DisplayNames([locale], { type: 'region' });
  } catch {
    names = null;
  }
  const opt = (iso: string): DialOption => ({ iso, code: DIAL_CODES[iso], name: names?.of(iso) ?? iso });
  const first = locale === 'en' ? EN_TOP : ['IR', ...NEAR_TOP];
  const top = first.map(opt);
  const rest = Object.keys(DIAL_CODES)
    .filter((iso) => !first.includes(iso))
    .map(opt)
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  const list = [...top, ...rest];
  cached[locale] = list;
  return list;
}

/** «+989121234567» → { iso, local }; the country whose code is the longest prefix wins (Iran for +98). */
export function splitPhone(e164: string, preferIso = 'IR'): { iso: string; local: string } {
  const digits = e164.replace(/^\+/, '');
  if (!e164.startsWith('+') || !digits) return { iso: preferIso, local: e164 };
  if (digits.startsWith(DIAL_CODES[preferIso])) return { iso: preferIso, local: digits.slice(DIAL_CODES[preferIso].length) };
  const match = Object.entries(DIAL_CODES)
    .filter(([, code]) => digits.startsWith(code))
    .sort((a, b) => b[1].length - a[1].length)[0];
  return match ? { iso: match[0], local: digits.slice(match[1].length) } : { iso: preferIso, local: digits };
}

/** Country + what the reader typed → «+98…». A leading 0 of the national number (0912…) is dropped. */
export function joinPhone(iso: string, local: string): string {
  const fa = '۰۱۲۳۴۵۶۷۸۹';
  const ar = '٠١٢٣٤٥٦٧٨٩';
  const d = local
    .replace(/[۰-۹]/g, (c) => String(fa.indexOf(c)))
    .replace(/[٠-٩]/g, (c) => String(ar.indexOf(c)))
    .replace(/\D/g, '');
  if (!d) return '';
  // Someone typed the whole international number into the local box.
  if (local.trim().startsWith('+') || local.trim().startsWith('00')) return `+${d.replace(/^00/, '')}`;
  return `+${DIAL_CODES[iso] ?? ''}${d.replace(/^0+/, '')}`;
}
