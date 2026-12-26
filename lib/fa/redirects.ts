// ============================================================================
// lib/fa/redirects.ts
// A /fa URL whose page exists only in English must go to English, not render
// English copy inside the Persian shell. Serving English under /fa is what made the
// old mirror worthless: the reader loses trust and Google sees a duplicate.
// A /fa URL with no page in either language stays put and gets the Persian 404.
// ============================================================================
import { EN_ONLY_PATHS } from './en-only-paths';
import { isFaPath, FA_V2_OFF_TO_EN } from './paths';

/**
 * Persian sub-trees that exist but are not in the static allowlist.
 * /opengraph-image is the locale's share card (app/[locale]/opengraph-image.tsx):
 * every Persian page points og:image at /fa/opengraph-image, so it must answer
 * 200 rather than 301 to the English card.
 */
const DYNAMIC_PREFIXES = ['/blog/', '/case-studies/', '/data-reports/', '/admin', '/opengraph-image'];

/** `/fa/<English-only page>` -> `/en/<same>`; null when the request should proceed (a Persian page, or the Persian 404). */
export function faRedirectTarget(pathname: string, v2: boolean = process.env.NEXT_PUBLIC_SITE_V2 === '1'): string | null {
  if (!pathname.startsWith('/fa')) return null;

  const rest = pathname.slice(3); // '' | '/' | '/some/path'
  if (rest === '' || rest === '/') return null;
  if (!rest.startsWith('/')) return null; // e.g. '/false-positive'

  if (DYNAMIC_PREFIXES.some((p) => rest === p.replace(/\/$/, '') || rest.startsWith(p))) {
    return null;
  }
  // A v2-only page that existed in English first goes there while v2 is off, as before.
  if (!v2 && FA_V2_OFF_TO_EN.has(rest.replace(/\/$/, ''))) return `/en${rest}`;
  if (isFaPath(rest)) return null;

  // Only when the English page exists: otherwise the reader would land on the English 404.
  return EN_ONLY_PATHS.has(rest.replace(/\/$/, '')) ? `/en${rest}` : null;
}
