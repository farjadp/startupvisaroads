// ============================================================================
// Exact-text corrections to a stored article (content HTML, title, excerpt,
// and the text of its FAQ entries). Every edit must match exactly once in its
// field, or nothing in the article changes. Used by /api/agent-articles/patch
// so a fact correction never reposts to the socials or rewrites other fields.
// ============================================================================

export type PatchField = 'content' | 'title' | 'excerpt' | 'faq';
export type ArticleEdit = { field: PatchField; old: string; new: string };
export type PatchableArticle = { content: string; title: string; excerpt: string | null; faq: string | null };
export type EditResult = { index: number; field: PatchField; matches: number };

const FIELDS: PatchField[] = ['content', 'title', 'excerpt', 'faq'];

export function parseEdits(body: unknown): { ok: true; slug: string; edits: ArticleEdit[]; dryRun: boolean } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') return { ok: false, error: 'body must be an object' };
  const b = body as Record<string, unknown>;
  if (typeof b.slug !== 'string' || !b.slug.trim()) return { ok: false, error: 'slug is required' };
  if (!Array.isArray(b.edits) || b.edits.length === 0 || b.edits.length > 50) return { ok: false, error: 'edits must be 1–50 items' };
  const edits: ArticleEdit[] = [];
  for (const [i, e] of b.edits.entries()) {
    const x = (e ?? {}) as Record<string, unknown>;
    if (!FIELDS.includes(x.field as PatchField)) return { ok: false, error: `edit ${i}: field must be one of ${FIELDS.join(', ')}` };
    if (typeof x.old !== 'string' || x.old.length < 3) return { ok: false, error: `edit ${i}: old must be a string of 3+ characters` };
    if (typeof x.new !== 'string') return { ok: false, error: `edit ${i}: new must be a string` };
    edits.push({ field: x.field as PatchField, old: x.old, new: x.new });
  }
  return { ok: true, slug: b.slug.trim(), edits, dryRun: b.dryRun !== false };
}

function count(haystack: string, needle: string): number {
  let n = 0;
  for (let i = haystack.indexOf(needle); i !== -1; i = haystack.indexOf(needle, i + needle.length)) n++;
  return n;
}

type FaqItem = { q: string; a: string };

function readFaq(raw: string | null): FaqItem[] | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as unknown;
    return Array.isArray(v) ? (v as FaqItem[]) : null;
  } catch {
    return null;
  }
}

/**
 * Applies every edit in order. Each must match exactly once in its field at
 * the moment it runs; otherwise `ok` is false and `next` is not returned.
 */
export function applyArticleEdits(
  article: PatchableArticle,
  edits: ArticleEdit[],
): { ok: true; next: PatchableArticle; results: EditResult[] } | { ok: false; results: EditResult[]; error: string } {
  const next: PatchableArticle = { ...article };
  let faq = readFaq(article.faq);
  const results: EditResult[] = [];
  for (const [index, e] of edits.entries()) {
    let matches = 0;
    if (e.field === 'faq') {
      if (!faq) return { ok: false, results, error: `edit ${index}: article has no FAQ` };
      matches = faq.reduce((n, it) => n + count(String(it.q ?? ''), e.old) + count(String(it.a ?? ''), e.old), 0);
      results.push({ index, field: e.field, matches });
      if (matches !== 1) return { ok: false, results, error: `edit ${index}: matched ${matches} times in faq` };
      faq = faq.map((it) => ({ ...it, q: String(it.q ?? '').replace(e.old, () => e.new), a: String(it.a ?? '').replace(e.old, () => e.new) }));
      continue;
    }
    const current = next[e.field] ?? '';
    matches = count(current, e.old);
    results.push({ index, field: e.field, matches });
    if (matches !== 1) return { ok: false, results, error: `edit ${index}: matched ${matches} times in ${e.field}` };
    next[e.field] = current.replace(e.old, () => e.new);
  }
  if (faq) next.faq = JSON.stringify(faq);
  return { ok: true, next, results };
}
