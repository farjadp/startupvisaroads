// ============================================================================
// lib/fges/sources.ts
// The official pages (and the two agencies' own price pages) behind both language versions of the Foreign Graduate
// Entrepreneur guide, and the tables both print. Read on 2026-12-02.
// ============================================================================
import type { FaSource } from '@/lib/fa/content';
import { FUNDS } from './funds';

const AB = 'https://www.alberta.ca';

export const FGES_SOURCES: FaSource[] = [
  { label: 'Alberta.ca: Foreign Graduate Entrepreneur Stream, eligibility (points grid, minimums, settlement funds, agencies)', url: `${AB}/aaip-foreign-graduate-entrepreneur-stream-eligibility` },
  { label: 'Alberta.ca: Foreign Graduate Entrepreneur Stream, how to apply (fees, deadlines, work permit, reports)', url: `${AB}/aaip-foreign-graduate-entrepreneur-stream-how-to-apply` },
  { label: 'Alberta.ca: Foreign Graduate Entrepreneur Stream, after you are nominated', url: `${AB}/aaip-foreign-graduate-entrepreneur-stream-after-you-are-nominated` },
  { label: 'Alberta.ca: AAIP processing information (entrepreneur nominations for 2026, updated 18 November 2026)', url: `${AB}/aaip-processing-information` },
  { label: 'Alberta.ca: AAIP fee schedule, effective 7 April 2026 (PDF)', url: `${AB}/system/files/jeti-aaip-fee-schedule.pdf` },
  { label: 'Alberta.ca: AAIP business plan guidelines, November 2024 (PDF)', url: `${AB}/system/files/im-aaip-business-plan-guidelines.pdf` },
  { label: 'Justice Laws: Immigration and Refugee Protection Regulations, section 87 (provincial nominees, passive investment)', url: 'https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-87.html' },
  { label: 'Justice Laws: Immigration and Refugee Protection Regulations, section 205 (significant benefit work permits)', url: 'https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-205.html' },
  { label: 'IRCC: fee list (permanent residence, work permit)', url: 'https://ircc.canada.ca/english/information/fees/fees.asp' },
  { label: 'IRCC: Start-up Visa Program (status: paused)', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa.html' },
  { label: 'Elite Startup Hub (Elite Global Group): FGES program fees, the agency’s own page', url: 'https://elitestartuphub.com/foreign-graduate-entrepreneur-stream/' },
  { label: 'Platform Calgary: program fee and entry conditions, the agency’s own page', url: 'https://www.platformcalgary.com/programs/global-startup-visa' },
  { label: 'IRCC: open work permits for family members, eligibility', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/special-instructions/spouses-dependent-children/eligibility.html' },
];

/** The settlement fund table, rows formatted by the caller's language. */
export const fundsRows = (n: (x: number) => string) => FUNDS.map((row, i) => [n(i + 1), ...row.map(n)]);
