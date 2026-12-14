'use client';
// ============================================================================
// Component: components/silk-road/tools/SrToolLink.tsx
// An internal link to a tool that reports tool_card_click (lib/analytics
// trackToolCard): which tool, where the card sat. No personal data.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import { trackToolCard, type ToolPlacement } from '@/lib/analytics';
import { localeless } from '@/lib/silk-road/links';

export default function SrToolLink({
  href,
  tool,
  placement,
  className,
  children,
}: {
  href: string;
  tool: string;
  placement: ToolPlacement;
  className?: string;
  children: React.ReactNode;
}) {
  const path = localeless(href);
  return (
    <Link href={path} className={className} onClick={() => trackToolCard({ tool, placement, href: path })}>
      {children}
    </Link>
  );
}
