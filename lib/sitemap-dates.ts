// ============================================================================
// lib/sitemap-dates.ts
// <lastmod> for the sitemap's static routes. A page's date is the review date
// its own content file already carries (`updated`, shown on the page and
// emitted as dateModified), so the sitemap and the page never disagree.
// Pages with no such date get one fixed date, never "now": a lastmod that
// moves on every request (or every deploy) teaches Google to ignore it.
// ============================================================================
import type { FaPage } from '@/lib/fa/content';
import { page as faAbout } from '@/content/fa/about';
import { page as faAustralia } from '@/content/fa/australia';
import { page as faCanadaStartupVisaCost } from '@/content/fa/canada-startup-visa-cost';
import { page as faCanadaStartupVisaDesignatedOrganizations } from '@/content/fa/canada-startup-visa-designated-organizations';
import { page as faCanadaStartupVisaRequirements } from '@/content/fa/canada-startup-visa-requirements';
import { page as faCanadaStartupVisa } from '@/content/fa/canada-startup-visa';
import { page as faEuropeBelgium } from '@/content/fa/europe-belgium';
import { page as faEuropeBulgaria } from '@/content/fa/europe-bulgaria';
import { page as faEuropeDenmark } from '@/content/fa/europe-denmark';
import { page as faEuropeEstonia } from '@/content/fa/europe-estonia';
import { page as faEuropeFinland } from '@/content/fa/europe-finland';
import { page as faEuropeItaly } from '@/content/fa/europe-italy';
import { page as faEuropeNetherlands } from '@/content/fa/europe-netherlands';
import { page as faEuropeSpain } from '@/content/fa/europe-spain';
import { page as faFaq } from '@/content/fa/faq';
import { page as faHighImpactStartupPilot } from '@/content/fa/high-impact-startup-pilot';
import { page as faIsrael } from '@/content/fa/israel';
import { page as faMentorship } from '@/content/fa/mentorship';
import { page as faPnpAlbertaFges } from '@/content/fa/pnp-alberta-fges';
import { page as faPnpAlberta } from '@/content/fa/pnp-alberta';
import { page as faPnpBc } from '@/content/fa/pnp-bc';
import { page as faPnpManitoba } from '@/content/fa/pnp-manitoba';
import { page as faPnpNewBrunswick } from '@/content/fa/pnp-new-brunswick';
import { page as faPnpNovaScotia } from '@/content/fa/pnp-nova-scotia';
import { page as faPnpPei } from '@/content/fa/pnp-pei';
import { page as faPnp } from '@/content/fa/pnp';
import { page as faServices } from '@/content/fa/services';
import { page as faStartUpChile } from '@/content/fa/start-up-chile';
import { page as faTeam } from '@/content/fa/team';
import { page as faTurkeyTechVisa } from '@/content/fa/turkey-tech-visa';
import { page as faUkInnovatorFounder } from '@/content/fa/uk-innovator-founder';
import { page as faUsaAssessment } from '@/content/fa/usa-assessment';
import { page as faUsaE2 } from '@/content/fa/usa-e-2';
import { page as faUsaEb2Niw } from '@/content/fa/usa-eb2-niw';
import { page as faUsaFounderReadiness } from '@/content/fa/usa-founder-readiness';
import { page as faUsaO1aEb1aNiw } from '@/content/fa/usa-o-1a-eb-1a-niw';
import { page as faUsaO1a } from '@/content/fa/usa-o-1a';
import { page as faUsaWhyPetitionsFail } from '@/content/fa/usa-why-petitions-fail';
import { page as faUsa } from '@/content/fa/usa';
import { page as enC10WorkPermit } from '@/content/en/c10-work-permit';
import { page as enEuropeBelgium } from '@/content/en/europe-belgium';
import { page as enPnpAlbertaFges } from '@/content/en/pnp-alberta-fges';
import { page as enPnpAlberta } from '@/content/en/pnp-alberta';
import { page as enPnpBc } from '@/content/en/pnp-bc';
import { page as enPnpManitoba } from '@/content/en/pnp-manitoba';
import { page as enPnpNewBrunswick } from '@/content/en/pnp-new-brunswick';
import { page as enPnpNewfoundland } from '@/content/en/pnp-newfoundland';
import { page as enPnpNovaScotia } from '@/content/en/pnp-nova-scotia';
import { page as enPnpOntario } from '@/content/en/pnp-ontario';
import { page as enPnpPei } from '@/content/en/pnp-pei';
import { page as enPnpSaskatchewan } from '@/content/en/pnp-saskatchewan';
import { page as enStartUpChile } from '@/content/en/start-up-chile';
import { page as enUkInnovatorFounder } from '@/content/en/uk-innovator-founder';
import { page as enUsaAssessment } from '@/content/en/usa-assessment';
import { page as enUsaE2 } from '@/content/en/usa-e-2';
import { page as enUsaFounderReadiness } from '@/content/en/usa-founder-readiness';
import { page as enUsaO1aEb1aNiw } from '@/content/en/usa-o-1a-eb-1a-niw';
import { page as enUsaO1a } from '@/content/en/usa-o-1a';
import { page as enUsaWhyPetitionsFail } from '@/content/en/usa-why-petitions-fail';
import { page as enUsa } from '@/content/en/usa';
import { privacyFa, termsFa } from '@/content/fa/legal';

/**
 * Fallback for a static route whose content has no review date (home, tools,
 * contact, the English pages without a content file…). Move it forward by
 * hand when those pages change substantively; do not derive it from the clock.
 */
export const STATIC_FALLBACK_LASTMOD = '2026-12-24';

type Dated = Pick<FaPage, 'path' | 'updated'>;

const FA_DATED: Dated[] = [
  faAbout,
  faAustralia,
  faCanadaStartupVisaCost,
  faCanadaStartupVisaDesignatedOrganizations,
  faCanadaStartupVisaRequirements,
  faCanadaStartupVisa,
  faEuropeBelgium,
  faEuropeBulgaria,
  faEuropeDenmark,
  faEuropeEstonia,
  faEuropeFinland,
  faEuropeItaly,
  faEuropeNetherlands,
  faEuropeSpain,
  faFaq,
  faHighImpactStartupPilot,
  faIsrael,
  faMentorship,
  faPnpAlbertaFges,
  faPnpAlberta,
  faPnpBc,
  faPnpManitoba,
  faPnpNewBrunswick,
  faPnpNovaScotia,
  faPnpPei,
  faPnp,
  faServices,
  faStartUpChile,
  faTeam,
  faTurkeyTechVisa,
  faUkInnovatorFounder,
  faUsaAssessment,
  faUsaE2,
  faUsaEb2Niw,
  faUsaFounderReadiness,
  faUsaO1aEb1aNiw,
  faUsaO1a,
  faUsaWhyPetitionsFail,
  faUsa,
  { path: privacyFa.path, updated: privacyFa.updated },
  { path: termsFa.path, updated: termsFa.updated },
];

const EN_DATED: Dated[] = [
  // The English privacy and terms pages move with the Persian ones the same
  // day (rule in content/fa/legal.ts); their page files hold only a display string.
  { path: privacyFa.path, updated: privacyFa.updated },
  { path: termsFa.path, updated: termsFa.updated },
  enC10WorkPermit,
  enEuropeBelgium,
  enPnpAlbertaFges,
  enPnpAlberta,
  enPnpBc,
  enPnpManitoba,
  enPnpNewBrunswick,
  enPnpNewfoundland,
  enPnpNovaScotia,
  enPnpOntario,
  enPnpPei,
  enPnpSaskatchewan,
  enStartUpChile,
  enUkInnovatorFounder,
  enUsaAssessment,
  enUsaE2,
  enUsaFounderReadiness,
  enUsaO1aEb1aNiw,
  enUsaO1a,
  enUsaWhyPetitionsFail,
  enUsa,
];

function index(pages: Dated[]): ReadonlyMap<string, string> {
  const map = new Map<string, string>();
  for (const p of pages) {
    // Two files for one path: the later review wins.
    const prev = map.get(p.path);
    if (!prev || p.updated > prev) map.set(p.path, p.updated);
  }
  return map;
}

export const CONTENT_DATES: Record<'en' | 'fa', ReadonlyMap<string, string>> = {
  en: index(EN_DATED),
  fa: index(FA_DATED),
};

/** ISO date (YYYY-MM-DD) of the last review of a static route, or null when its content has none. */
export function contentDateFor(locale: 'en' | 'fa', path: string): string | null {
  return CONTENT_DATES[locale].get(path) ?? null;
}

/** lastmod for a static sitemap route: its content date, else the fixed fallback. */
export function staticLastModified(locale: 'en' | 'fa', path: string): Date {
  return new Date(`${contentDateFor(locale, path) ?? STATIC_FALLBACK_LASTMOD}T00:00:00Z`);
}
