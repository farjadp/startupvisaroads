import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './routing';
import { verifyJWT, getJwtSecret } from './lib/auth';
import { localeRedirectTarget } from './lib/i18n/paths';
import { SITE_LOCALE_PATTERN } from './lib/i18n/locales';
import { enToFaTarget, isGoneArticle, retiredArticleTarget, unprefixedTarget } from './lib/legacy-redirects';

const intlMiddleware = createMiddleware(routing);

// Admin lives under /en and /fa only. A new locale's /xx/admin is not an
// admin route: localeRedirectTarget sends it to /en/admin (31 Dec 2026).
const ADMIN_LOCALE_PATTERN = 'en|fa';
const ADMIN_PATH = new RegExp(`^/(${ADMIN_LOCALE_PATTERN})/admin(/|$)`);
const LOGIN_PATH = new RegExp(`^/(${ADMIN_LOCALE_PATTERN})/admin/login(/|$)`);
// Built from the served locales (lib/i18n/locales.ts): (en|fa|ru) since 31 Dec 2026.
const LOCALE_PREFIX = new RegExp(`^/(${SITE_LOCALE_PATTERN})`);

const CANONICAL_HOST = 'visaroads.com';
const ALIAS_HOSTS = new Set(['www.visaroads.com', 'startupvisaroads.com', 'www.startupvisaroads.com']);

// Returns the verified admin payload, or null. Fails closed: if the JWT secret
// is misconfigured we treat the request as unauthenticated rather than crashing.
async function getAdminPayload(request: NextRequest): Promise<any | null> {
  const sessionCookie = request.cookies.get('admin_session')?.value;
  if (!sessionCookie) return null;
  try {
    const payload = await verifyJWT(sessionCookie, getJwtSecret());
    return payload && payload.username ? payload : null;
  } catch {
    return null;
  }
}

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // One canonical host: www and the old startupvisaroads.com domain answer
  // with a 301 to visaroads.com. Behind Cloud Run request.url carries the
  // internal host, so read the host the visitor actually asked for. The
  // run.app URL (Cloud Scheduler) and localhost are not in the list.
  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '').toLowerCase().split(':')[0];
  if (ALIAS_HOSTS.has(host)) {
    return NextResponse.redirect(`https://${CANONICAL_HOST}${pathname}${request.nextUrl.search}`, 301);
  }

  const isAdminPath = ADMIN_PATH.test(pathname) || pathname === '/admin';
  const isLoginPage = LOGIN_PATH.test(pathname) || pathname === '/admin/login';

  if (isAdminPath && !isLoginPage) {
    const payload = await getAdminPayload(request);
    if (!payload) {
      const localeMatch = pathname.match(LOCALE_PREFIX);
      const locale = localeMatch ? localeMatch[1] : 'en';

      const loginUrl = new URL(`/${locale}/admin/login`, request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (isLoginPage) {
    const payload = await getAdminPayload(request);
    if (payload) {
      const localeMatch = pathname.match(LOCALE_PREFIX);
      const locale = localeMatch ? localeMatch[1] : 'en';
      return NextResponse.redirect(new URL(`/${locale}/admin`, request.url));
    }
  }

  // A /fa path whose page exists only in English goes there with a 301, so
  // the signal is permanent for crawlers and the reader never sees English
  // rendered inside the Persian shell. Unknown /fa paths fall through to the
  // Persian 404. A launched new locale follows the same rule
  // (lib/i18n/paths.ts); one that has not launched is not a route yet.
  const faTarget = localeRedirectTarget(pathname);
  if (faTarget) {
    return NextResponse.redirect(new URL(faTarget, request.url), 301);
  }

  // An English URL whose page is Persian-only (the meetup) moves to /fa.
  const enToFa = enToFaTarget(pathname);
  if (enToFa) {
    return NextResponse.redirect(new URL(enToFa, request.url), 301);
  }

  // An off-topic article taken down with nothing to replace it: 410, so
  // Google drops it rather than reading a redirect to the blog as a soft 404.
  if (isGoneArticle(pathname)) {
    return new NextResponse('This article has been removed.', { status: 410, headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' } });
  }

  // A withdrawn article goes to the one that corrects it.
  const retiredTarget = retiredArticleTarget(pathname);
  if (retiredTarget) {
    return NextResponse.redirect(new URL(retiredTarget, request.url), 301);
  }

  // A legacy path with no locale goes to English with a 301, not next-intl's
  // 307, so Google moves the old URL's signals to the /en page.
  const legacyTarget = unprefixedTarget(pathname);
  if (legacyTarget) {
    return NextResponse.redirect(new URL(`${legacyTarget}${request.nextUrl.search}`, request.url), 301);
  }

  return intlMiddleware(request);
}

export const config = {
    // Match all pathnames except for:
    // - /api routes
    // - /_next (Next.js internals)
    // - /_vercel (Vercel internals)
    // - static files (paths with dots)
    matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
