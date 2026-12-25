// ============================================================================
// GET  /api/agent-articles/patch?slug=…  — the stored fields of one article
// POST /api/agent-articles/patch         — exact-text corrections to one article
//
// Body: { slug, edits: [{ field, old, new }], dryRun?: boolean } — dryRun is
// the default; send dryRun: false to write. Each edit must match exactly once
// (lib/article-patch.ts) or nothing changes. The response carries the fields
// as they were before, so the caller keeps a backup. Never reposts to the
// socials, never touches status, dates, slug or cover.
//
// Auth: Bearer AGENT_REPORTS_TOKEN, or anything authorisedCron accepts.
// ============================================================================
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { safeCompare } from '@/lib/auth';
import { authorisedCron } from '@/lib/cron-auth';
import { applyArticleEdits, parseEdits } from '@/lib/article-patch';

export const dynamic = 'force-dynamic';

const MAX_BODY = 200_000;
const SELECT = { id: true, slug: true, locale: true, title: true, excerpt: true, content: true, faq: true, updatedAt: true } as const;

async function authorised(req: NextRequest): Promise<boolean> {
  const token = process.env.AGENT_REPORTS_TOKEN;
  const header = req.headers.get('authorization') ?? '';
  if (token && header.startsWith('Bearer ') && safeCompare(header.slice(7), token)) return true;
  return authorisedCron(req);
}

export async function GET(req: NextRequest) {
  if (!(await authorised(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const slug = req.nextUrl.searchParams.get('slug') ?? '';
  const row = slug ? await prisma.article.findUnique({ where: { slug }, select: SELECT }) : null;
  if (!row) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json({ ok: true, article: row });
}

export async function POST(req: NextRequest) {
  if (!(await authorised(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const raw = await req.text();
  if (raw.length > MAX_BODY) return NextResponse.json({ error: `body over ${MAX_BODY} bytes` }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'body is not JSON' }, { status: 400 });
  }
  const parsed = parseEdits(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const before = await prisma.article.findUnique({ where: { slug: parsed.slug }, select: SELECT });
  if (!before) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const applied = applyArticleEdits(before, parsed.edits);
  if (!applied.ok) return NextResponse.json({ ok: false, error: applied.error, results: applied.results }, { status: 409 });
  if (parsed.dryRun) return NextResponse.json({ ok: true, dryRun: true, results: applied.results });

  // Write only if nobody changed the article since it was read.
  const { count } = await prisma.article.updateMany({
    where: { id: before.id, updatedAt: before.updatedAt },
    data: { content: applied.next.content, title: applied.next.title, excerpt: applied.next.excerpt, faq: applied.next.faq },
  });
  if (count !== 1) return NextResponse.json({ ok: false, error: 'article changed while patching; read it again' }, { status: 409 });

  revalidatePath(`/${before.locale}/blog/${before.slug}`);
  revalidatePath(`/${before.locale}/blog`);
  return NextResponse.json({ ok: true, dryRun: false, results: applied.results, before });
}
