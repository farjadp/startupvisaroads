// ============================================================================
// lib/admin/safe-redirect.ts
// Where the admin login may send the browser after sign-in. The ?redirect=
// value comes from the URL, so anyone can write it: unchecked, a crafted link
// sent a freshly signed-in admin to an outside "sign in again" page. Only a
// same-site admin path is allowed; anything else falls back to the dashboard.
// ============================================================================

const ADMIN_PATH = /^\/[a-z]{2}\/admin(?:[/?#]|$)/;

export function safeAdminRedirect(raw: unknown, locale: string): string {
  const fallback = `/${locale}/admin`;
  if (typeof raw !== 'string') return fallback;
  // No scheme, no protocol-relative //host, no backslash tricks, no control characters.
  if (!raw.startsWith('/') || raw.startsWith('//') || /[\\\s\u0000-\u001f]/.test(raw)) return fallback;
  return ADMIN_PATH.test(raw) ? raw : fallback;
}
