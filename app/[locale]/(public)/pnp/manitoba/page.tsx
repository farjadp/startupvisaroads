// /pnp/manitoba — Entrepreneur PNP guide; see components/pnp/pnpRoute.tsx.
import { pnpRoute } from '@/components/pnp/pnpRoute';
import { page as en } from '@/content/en/pnp-manitoba';
import { page as fa } from '@/content/fa/pnp-manitoba';
import { page as ru } from '@/content/en/pnp-manitoba.ru';

const route = pnpRoute({ en, fa, ru, name: { fa: 'منیتوبا', en: 'Manitoba', ru: 'Манитоба' } });
export const generateMetadata = route.generateMetadata;
export default route.Page;
