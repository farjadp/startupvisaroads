// ============================================================================
// app/[locale]/[...rest]/page.tsx
// Any /fa/… or /en/… address no route claims ends here and renders the
// localized 404 board (app/[locale]/not-found.tsx) instead of the bare global
// one. Every real route is more specific than a catch-all, so none is shadowed.
// ============================================================================
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function CatchAllNotFound(): never {
  notFound();
}
