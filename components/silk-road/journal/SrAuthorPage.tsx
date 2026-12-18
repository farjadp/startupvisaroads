// ============================================================================
// Component: components/silk-road/journal/SrAuthorPage.tsx
// Template 15, /fa/blog/author/[slug] (spec 15-20 §15): the pale hero of 19
// with the boundary card explaining the review, the reviewed articles as
// archive cards (10, 12 related reading), and the closing band of 19.
// JSON-LD: ProfilePage → Person (REVIEWER_ID) and the breadcrumb.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import { breadcrumbJsonLd } from '@/lib/fa/content';
import { authorPath, authorWords as w, type FaAuthor } from '@/content/fa/authors';
import { authorProfileJsonLd } from '@/lib/silk-road/authors';
import type { JournalArticle } from '@/lib/silk-road/journal';
import Reveal from '@/components/fa/motion/Reveal';
import SrIceHero from '../SrIceHero';
import SrBoundaryCard from '../SrBoundaryCard';
import SrEmptyState from '../SrEmptyState';
import { goldPill, outlinePill, textLink } from '../buttons';
import SrArticleCard from './SrArticleCard';

export default function SrAuthorPage({ author: a, total, articles }: { author: FaAuthor; total: number; articles: JournalArticle[] }) {
  return (
    <article className="font-sr">
      <JsonLd
        data={[
          authorProfileJsonLd(a),
          breadcrumbJsonLd(SITE_URL, [
            { name: w.home, path: '' },
            { name: w.blog, path: '/blog' },
            { name: a.name, path: authorPath(a.slug) },
          ]),
        ]}
      />

      <SrIceHero
        crumbs={[{ label: w.home, href: '/' }, { label: w.blog, href: '/blog' }, { label: a.name }]}
        badge={<p className="text-[12.5px] font-extrabold text-sr-gold-ink">{w.roleBadge}</p>}
        title={a.name}
        titleId="author-title"
        lead={
          <>
            <span className="block font-extrabold text-sr-mulberry">{a.role}</span>
            <span className="mt-1 block">{a.bio}</span>
          </>
        }
        actions={
          <>
            <Link href="/blog" className={goldPill}>
              {w.allArticles}
            </Link>
            <Link href="/team" className={outlinePill}>
              {w.team}
            </Link>
          </>
        }
        aside={<SrBoundaryCard id="author-boundary" kicker={w.boundaryKicker} title={w.boundaryTitle} body={w.boundaryBody} />}
      />

      <section aria-labelledby="author-articles" className="bg-white px-4 py-12 md:px-[5.5%] md:py-14">
        <div className="mx-auto max-w-sr-page">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 id="author-articles" className="text-[26px] font-black leading-[1.4] text-sr-mulberry">
              {w.listTitle}
            </h2>
            {total > 0 && (
              <p className="text-[13.5px] font-bold text-sr-ink-muted">
                {w.count(total)}
                {total > articles.length && <> · {w.latest(articles.length)}</>}
              </p>
            )}
          </div>

          {articles.length > 0 ? (
            <>
              <ul className="mt-7 grid gap-x-6 gap-y-7 min-[480px]:grid-cols-2 lg:grid-cols-3">
                {articles.map((r, i) => (
                  <li key={r.id} className="contents">
                    <SrArticleCard article={r} variant="grid" headingLevel={3} eager={i < 3} />
                  </li>
                ))}
              </ul>
              {total > articles.length && (
                <p className="mt-8">
                  <Link href="/blog" className={textLink}>
                    {w.allArticles}
                  </Link>
                </p>
              )}
            </>
          ) : (
            <div className="mt-7">
              <SrEmptyState title={w.emptyTitle} body={w.emptyBody} action={{ label: w.allArticles, href: '/blog' }} />
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="author-closing" className="bg-white px-4 pb-14 md:px-[5.5%]">
        <Reveal className="mx-auto flex max-w-sr-page flex-wrap items-center justify-between gap-[18px] rounded-sr-ticket border border-sr-line-light bg-sr-blush px-6 py-7 md:px-9">
          <h2 id="author-closing" className="text-[22px] font-black leading-[1.5] text-sr-mulberry">
            {w.closing}
          </h2>
          <Link href="/book-meeting" className={goldPill}>
            {w.book}
          </Link>
        </Reveal>
      </section>
    </article>
  );
}
