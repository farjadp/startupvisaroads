// ============================================================================
// components/pnp/fges/index.tsx
// The widgets of the Foreign Graduate Entrepreneur guide, by the key a
// content section names in `widget` (see FaSection in lib/fa/content.ts).
// ============================================================================
import React from 'react';
import type { Lang } from '@/components/guide/visual/kit';
import PointsCalculator from './PointsCalculator';
import EligibilityCheck from './EligibilityCheck';
import FundsPicker from './FundsPicker';
import { DeadlineClocks, Journey, PoolDots, UrbanRegional } from './Graphics';

export const fgesWidgets = (lang: Lang): Record<string, React.ReactNode> => ({
  pool: <PoolDots lang={lang} />,
  check: <EligibilityCheck lang={lang} />,
  points: <PointsCalculator lang={lang} />,
  places: <UrbanRegional lang={lang} />,
  journey: <Journey lang={lang} />,
  deadlines: <DeadlineClocks lang={lang} />,
  funds: <FundsPicker lang={lang} />,
});
