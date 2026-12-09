// ============================================================================
// lib/admin/setting-keys.ts
// Which Setting rows /admin/settings may read and write.
//
// Kept out of the 'use server' action file, which may export only async
// functions. The settings page uses the same lists to decide what reaches the
// browser: it used to send every Setting row, tokens included, as a prop.
// LinkedIn keys are not here; they are edited in /admin/linkedin.
// ============================================================================
export const ALLOWED_SETTING_KEYS = [
  'TWITTER_CONSUMER_KEY',
  'TWITTER_CONSUMER_SECRET',
  'TWITTER_ACCESS_TOKEN',
  'TWITTER_ACCESS_SECRET',
  'FACEBOOK_PAGE_ACCESS_TOKEN',
  'FACEBOOK_PAGE_ID',
];

export const SENSITIVE_KEYS = ['TWITTER_CONSUMER_SECRET', 'TWITTER_ACCESS_SECRET', 'FACEBOOK_PAGE_ACCESS_TOKEN'];

/** What the settings form may see: plain values, and only "is set" for secrets. */
export function settingsForBrowser(rows: { key: string; value: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const { key, value } of rows) {
    if (!ALLOWED_SETTING_KEYS.includes(key)) continue;
    out[key] = SENSITIVE_KEYS.includes(key) ? (value ? 'set' : '') : value;
  }
  return out;
}
