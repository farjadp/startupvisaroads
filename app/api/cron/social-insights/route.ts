// ============================================================================
// GET /api/cron/social-insights[?n=2&dry=1]
//
// The two-or-three-a-day insight tweets Farjad asked for: an idea taken from
// an article rather than an announcement of one, on both accounts, each in
// its own language.
//
// It runs whether or not something published today — that is the difference
// from the Telegram quiet-day post. The channel wants one voice a day; the X
// accounts want a steady few.
// ============================================================================
import { NextRequest, NextResponse } from 'next/server';
import { withCronAlert } from '@/lib/cron-guard';
import prisma from '@/lib/prisma';
import { authorisedCron } from '@/lib/cron-auth';
import { pickForShortPost, explainNoPick } from '@/lib/social/pick-article';
import { shareToX } from '@/lib/social/x';
import { sendToChannel } from '@/lib/social/telegram';
import { xMessage } from '@/lib/social/x-message';
import { insightMessage } from '@/lib/social/telegram-message';
import { DESTINATIONS } from '@/lib/social/destinations';
import { extractInsights } from '@/lib/social/insights';
import { writeInsight } from '@/lib/social/write-insight';
import { findPhoto } from '@/lib/social/photo';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

/** Locales any X destination carries, so we only fetch articles that can go out. */
const X_LOCALES = [...new Set(DESTINATIONS.filter((d) => d.platform === 'x').flatMap((d) => d.locales))];

export const GET = withCronAlert('social-insights', async (req: NextRequest) => {
  if (!(await authorisedCron(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const q = req.nextUrl.searchParams;
  const dryRun = q.get('dry') === '1';
  const count = Math.min(3, Math.max(1, Number(q.get('n') ?? 2) || 2));
  const now = new Date();

  const articles = await prisma.article.findMany({
    // Only articles this system wrote. `aiModel` is set by the autopilot and
    // by nothing else, so it is the one honest marker separating our writing
    // from the legacy G-P pieces sitting under this byline — one of which the
    // English lane duly turned into a post about a bank branch licence.
    where: { status: 'PUBLISHED', locale: { in: X_LOCALES }, aiModel: { not: null } },
    select: { id: true, slug: true, title: true, locale: true, keyTakeaway: true, excerpt: true, createdAt: true, content: true },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  const prior = await prisma.socialPost.findMany({
    // Only what actually went out. Every attempt writes a row including the
    // failures, which is right for the digest and wrong here: counting a
    // failed attempt as use meant the two English articles were burned by two
    // 403s and the lane reported "every article was used within 45 days" with
    // nothing ever published.
    // articleId is nullable now (the knowledge tweets have no article); an
    // insight always has one, and the filter keeps the type honest.
    where: { kind: 'insight', status: 'posted', articleId: { not: null } },
    select: { articleId: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
    take: 500,
  });

  // Pick per locale, not once for everything. Choosing globally and then
  // fanning out to whichever destinations match let two English picks starve
  // the Persian account entirely — which is exactly what the first dry run
  // did.
  const locales = [...new Set(DESTINATIONS.filter((d) => d.platform === 'x').flatMap((d) => d.locales))];
  const seen = prior.map((p) => ({ articleId: p.articleId!, createdAt: p.createdAt }));
  const sent: unknown[] = [];
  // A locale that produces nothing has to say so per locale. Reporting one
  // reason for the whole run is how "the autopilot is healthy" was true while
  // an entire lane was dead.
  const quiet: { locale: string; candidates: number; reason: string }[] = [];

  for (const locale of locales) {
    for (let i = 0; i < count; i++) {
      const picked = pickForShortPost(articles as never, seen, now, { locale, prefer: 'newest' });
      if (!picked) {
        const mine = articles.filter((a) => a.locale === locale);
        if (i === 0) quiet.push({ locale, candidates: mine.length, reason: explainNoPick(mine as never, seen, now) });
        break;
      }

      const source = articles.find((x) => x.id === picked.id)!;
      // The post is written from the article, not lifted out of it. Picking a
      // marked sentence at random was deterministic and free and read exactly
      // like what it was — a line torn from the middle of a page, with the
      // context that made it mean something left behind. The marked sentences
      // remain the fallback for when the model is unreachable, because a
      // rough post beats a silent account.
      const written = await writeInsight({ title: picked.title, locale, content: source.content });
      const points = written ? [] : extractInsights(source.content ?? '', locale);
      const a = {
        ...picked,
        locale,
        insight: written?.text ?? (points.length ? points[Math.floor(Math.random() * points.length)] : null),
        hashtags: written?.hashtags ?? null,
      };
      // The picture is fetched once and handed to every destination for this
      // article: two accounts, two tweets, one download.
      const found = written?.photoQuery
        ? await findPhoto(written.photoQuery)
        : { photo: null, query: '', reason: 'the writer chose no search term' };
      const photo = found.photo;

      if (dryRun) {
        const previews = DESTINATIONS.filter((d) => d.platform === 'x' && d.locales.includes(locale))
          .map((d) => ({ destination: d.id, text: xMessage(a, d, 'insight') }));
        const channel = DESTINATIONS.find((d) => d.platform === 'telegram');
        if (channel?.locales.includes(locale) && a.insight) {
          previews.push({ destination: channel.id, text: insightMessage(a.insight, locale) });
        }
        sent.push({
          locale,
          article: a.slug,
          written: Boolean(written),
          photo: photo
            ? { query: found.query, alt: photo.alt, by: photo.photographer, source: photo.sourceUrl }
            : { query: found.query, none: found.reason },
          previews,
        });
      } else {
        const results = await shareToX(a, 'insight', photo);
        // The same Persian thought goes to the channel. `sendToChannel` decides
        // whether the channel carries this language, so nothing here has to
        // know that it is Persian-only.
        const channel = await sendToChannel({ ...a, insight: a.insight }, 'insight', photo?.src);
        sent.push({ locale, article: a.slug, results, channel });
      }
      // Recorded before the next pick, so the loop cannot choose it twice.
      seen.push({ articleId: a.id, createdAt: now });
    }
  }

  if (!sent.length) {
    return NextResponse.json({ ok: true, action: 'none', reason: explainNoPick(articles as never, seen, now) });
  }

  return NextResponse.json({ ok: true, action: 'insight', requested: count, sent, quiet });
});
