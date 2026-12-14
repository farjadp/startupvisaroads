// ============================================================================
// Component: components/silk-road/assessment/SrUsaAssessmentPage.tsx
// /fa/usa/assessment with website v2 on (spec 07 §3 B). The whole page in the
// Silk Road look, not only the form: the guide masthead (h1 = hero.headline,
// trail, review date, «شروع ارزیابی» → #assessment, QuizEcho), the intro
// section, the desk (SrUsaDesk via `extra`, with the cluster grid after it),
// the FAQ and the closing — composed by SrSpecialistLayout in its `simple`
// mode, which keeps the live simple layout's SEO layer (the same three
// JSON-LD blocks, faq0-… ids, h3 questions). With v2 off usaRoute renders
// FaPageLayout + UsaAssessment exactly as today.
// ============================================================================
import React from 'react';
import type { FaPage } from '@/lib/fa/content';
import SrSpecialistLayout from '@/components/silk-road/guide/SrSpecialistLayout';

export default function SrUsaAssessmentPage({ page, trail, extra }: { page: FaPage; trail: { name: string; path: string }[]; extra: React.ReactNode }) {
  return <SrSpecialistLayout page={page} trail={trail} extra={extra} simple />;
}
