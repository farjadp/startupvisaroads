// ============================================================================
// lib/booking/email-check.ts
// Client-safe checks that a booking email is a real, lasting mailbox
// (15 Dec 2026, Farjad: no fake emails): throwaway-inbox domains are refused,
// and common typos of the big providers get a «did you mean» hint. The server
// also asks DNS whether the domain receives mail (lib/booking/email-mx.ts).
// No check proves the reader owns the inbox; Google's invitation goes there.
// ============================================================================

/** Throwaway-inbox services (the common ones; matched on the domain and its parents). */
const DISPOSABLE = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org', 'guerrillamailblock.com', 'sharklasers.com', 'grr.la', 'pokemail.net', 'spam4.me',
  '10minutemail.com', '10minutemail.net', '10minemail.com', 'tempmail.com', 'temp-mail.org', 'temp-mail.io', 'tempmail.net', 'tempmailo.com', 'tempail.com', 'tempr.email',
  'yopmail.com', 'yopmail.net', 'yopmail.fr', 'trashmail.com', 'trashmail.de', 'trashmail.net', 'getnada.com', 'nada.email', 'maildrop.cc', 'dispostable.com',
  'throwawaymail.com', 'fakeinbox.com', 'fakemail.net', 'mohmal.com', 'emailondeck.com', 'mintemail.com', 'burnermail.io', 'mailnesia.com', 'mailcatch.com',
  'getairmail.com', 'moakt.com', 'mail.tm', 'mail.gw', 'emailfake.com', 'emailtemporanea.net', 'spambox.us', 'spamgourmet.com', 'mytemp.email', 'tmpmail.org',
  'tmpmail.net', 'tmail.ws', 'inboxkitten.com', 'mailpoof.com', 'linshiyouxiang.net', 'dropmail.me', '1secmail.com', '1secmail.net', '1secmail.org', 'harakirimail.com',
  'discard.email', 'discardmail.com', 'mailsac.com', 'jetable.org', 'mvrht.com',
]);

export function emailDomain(email: string): string {
  return email.trim().toLowerCase().split('@')[1] ?? '';
}

/** A throwaway or placeholder domain (or a subdomain of one). */
export function isDisposableEmail(email: string): boolean {
  const parts = emailDomain(email).split('.');
  for (let i = 0; i < parts.length - 1; i++) if (DISPOSABLE.has(parts.slice(i).join('.'))) return true;
  return false;
}

const PROVIDERS = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'live.com', 'protonmail.com', 'proton.me', 'ymail.com', 'aol.com'];

function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** «name@gmial.com» → «name@gmail.com»; null when the domain looks right. */
export function emailTypoSuggestion(email: string): string | null {
  const [local, domain] = email.trim().toLowerCase().split('@');
  if (!local || !domain || PROVIDERS.includes(domain)) return null;
  const best = PROVIDERS.map((p) => [p, distance(domain, p)] as const).sort((x, y) => x[1] - y[1])[0];
  return best && best[1] > 0 && best[1] <= 2 ? `${local}@${best[0]}` : null;
}
