'use client';
// ============================================================================
// Component: components/silk-road/SrOnHome.tsx
// Renders `home` on the home page (locale-less path "/") and `children`
// everywhere else. The shell's gold band uses it so the home page closes on
// its own band (SrHomeClosing) and every other page keeps SrCtaBand as is.
// ============================================================================
import React from 'react';
import { usePathname } from '@/navigation';

export default function SrOnHome({ home, children }: { home: React.ReactNode; children: React.ReactNode }) {
  return <>{usePathname() === '/' ? home : children}</>;
}
