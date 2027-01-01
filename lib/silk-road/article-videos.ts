// ============================================================================
// lib/silk-road/article-videos.ts
// A paragraph that holds nothing but one YouTube watch link (optionally in
// <strong>) becomes a click-to-play video card in the article body
// (components/fa/VideoCard: thumbnail first, nocookie iframe only on click).
// Runs on the normalised, sanitized body; the link's own text becomes the card title.
// Every other link, including YouTube links inside running text, stays a link.
// ============================================================================
export type BodySegment = { kind: 'html'; html: string } | { kind: 'video'; id: string; title: string };

const VIDEO_PARAGRAPH =
  /<p>\s*(?:<strong>\s*)?<a\b[^>]*\bhref="https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})[^"]*"[^>]*>((?:(?!<\/a>)[\s\S]){1,800})<\/a>\s*(?:<\/strong>\s*)?<\/p>/g;

const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

/** Link text without the page's own additions (external-link arrow, screen-reader note) and tags. */
const textOf = (inner: string) => decode(inner.replace(/<span data-sr-added[^>]*>[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, ''));

export function splitVideos(html: string): BodySegment[] {
  const out: BodySegment[] = [];
  let last = 0;
  for (const m of html.matchAll(VIDEO_PARAGRAPH)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ kind: 'html', html: html.slice(last, at) });
    out.push({ kind: 'video', id: m[1], title: textOf(m[2]) });
    last = at + m[0].length;
  }
  if (last < html.length) out.push({ kind: 'html', html: html.slice(last) });
  return out.length ? out : [{ kind: 'html', html }];
}
