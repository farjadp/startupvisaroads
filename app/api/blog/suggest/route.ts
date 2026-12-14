// ============================================================================
// GET /api/blog/suggest?q=… — the v2 magazine's search suggestions (spec 09
// §5b). Read-only. Same filter as getBlogIndexData's search (Persian,
// PUBLISHED, not withdrawn, title + excerpt, case-insensitive), newest
// first, at most six, so a suggestion is always on the results page too.
// Returns JSON only; /api/ is disallowed in robots.ts.
// ============================================================================
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { NOT_WITHDRAWN } from '@/lib/legacy-redirects';
import { JOURNAL_QUERY_MAX, matchesLiveSearch, readingMinutes } from '@/lib/silk-road/journal';
import { normaliseFa } from '@/lib/silk-road/destinations';
import { siteV2For } from '@/lib/silk-road/site-v2';

export const dynamic = 'force-dynamic';

const MAX = 6;

export async function GET(req: Request) {
  if (!siteV2For('fa')) return NextResponse.json({ items: [] }, { status: 404 });
  const q = (new URL(req.url).searchParams.get('q') ?? '').trim().slice(0, JOURNAL_QUERY_MAX);
  if (normaliseFa(q).length < 2) return NextResponse.json({ items: [] });
  try {
    const rows = await prisma.article.findMany({
      where: { status: 'PUBLISHED', locale: 'fa', AND: [NOT_WITHDRAWN] },
      orderBy: { createdAt: 'desc' },
      select: { slug: true, title: true, excerpt: true, content: true },
    });
    const items = rows
      .filter((r) => matchesLiveSearch(r, q))
      .slice(0, MAX)
      .map((r) => ({ slug: r.slug, title: r.title, minutes: readingMinutes(r.content) }));
    return NextResponse.json({ items }, { headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=60' } });
  } catch {
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}
