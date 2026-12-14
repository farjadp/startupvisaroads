// ============================================================================
// lib/fa/tool-guides.ts
// The Persian guide behind each route checker (server only): the checker
// page shows up to three of the guide's own FAQs and links to it. Keyed by
// guide path (lib/fa/route-finder GUIDE_FOR); a test keeps it complete.
// ============================================================================
import type { FaPage } from './content';
import { page as alberta } from '@/content/fa/pnp-alberta';
import { page as manitoba } from '@/content/fa/pnp-manitoba';
import { page as newBrunswick } from '@/content/fa/pnp-new-brunswick';
import { page as novaScotia } from '@/content/fa/pnp-nova-scotia';
import { page as pei } from '@/content/fa/pnp-pei';
import { page as eb2niw } from '@/content/fa/usa-eb2-niw';
import { page as eb1a } from '@/content/fa/usa-o-1a-eb-1a-niw';
import { page as o1a } from '@/content/fa/usa-o-1a';
import { page as denmark } from '@/content/fa/europe-denmark';
import { page as finland } from '@/content/fa/europe-finland';
import { page as estonia } from '@/content/fa/europe-estonia';
import { page as netherlands } from '@/content/fa/europe-netherlands';
import { page as italy } from '@/content/fa/europe-italy';
import { page as turkey } from '@/content/fa/turkey-tech-visa';
import { page as australia } from '@/content/fa/australia';
import { page as spain } from '@/content/fa/europe-spain';
import { page as bulgaria } from '@/content/fa/europe-bulgaria';

const PAGES: readonly FaPage[] = [alberta, manitoba, newBrunswick, novaScotia, pei, eb2niw, eb1a, o1a, denmark, finland, estonia, netherlands, italy, turkey, australia, spain, bulgaria];

const BY_PATH: ReadonlyMap<string, FaPage> = new Map(PAGES.map((p) => [p.path, p]));

export const guidePage = (path: string | undefined): FaPage | undefined => (path ? BY_PATH.get(path) : undefined);
