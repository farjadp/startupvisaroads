import { describe, it, expect } from 'vitest';
import { applyArticleEdits, parseEdits } from '@/lib/article-patch';

const article = {
  title: 'Old title',
  excerpt: 'An excerpt',
  content: '<p>The Start-up Visa is open.</p><p>Apply now.</p>',
  faq: JSON.stringify([{ q: 'Is the SUV open?', a: 'Yes, it is open.' }]),
};

describe('applyArticleEdits', () => {
  it('replaces a unique match in content and faq', () => {
    const r = applyArticleEdits(article, [
      { field: 'content', old: 'is open.', new: 'is paused.' },
      { field: 'faq', old: 'Yes, it is open.', new: 'No, it is paused.' },
    ]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.next.content).toBe('<p>The Start-up Visa is paused.</p><p>Apply now.</p>');
    expect(JSON.parse(r.next.faq!)[0].a).toBe('No, it is paused.');
    expect(r.next.title).toBe('Old title');
  });

  it('refuses a text that is missing or appears twice', () => {
    expect(applyArticleEdits(article, [{ field: 'content', old: 'not there', new: 'x' }]).ok).toBe(false);
    expect(applyArticleEdits({ ...article, content: '<p>abc abc</p>' }, [{ field: 'content', old: 'abc', new: 'x' }]).ok).toBe(false);
  });

  it('treats $ in the new text literally', () => {
    const r = applyArticleEdits(article, [{ field: 'content', old: 'Apply now.', new: 'Costs $& and $1.' }]);
    expect(r.ok && r.next.content).toContain('Costs $& and $1.');
  });

  it('refuses an faq edit when the article has no FAQ', () => {
    expect(applyArticleEdits({ ...article, faq: null }, [{ field: 'faq', old: 'Yes', new: 'No' }]).ok).toBe(false);
  });
});

describe('parseEdits', () => {
  it('defaults to a dry run', () => {
    const p = parseEdits({ slug: 'a', edits: [{ field: 'content', old: 'abc', new: 'd' }] });
    expect(p.ok && p.dryRun).toBe(true);
  });
  it('writes only with dryRun: false', () => {
    const p = parseEdits({ slug: 'a', dryRun: false, edits: [{ field: 'content', old: 'abc', new: 'd' }] });
    expect(p.ok && p.dryRun).toBe(false);
  });
  it('rejects unknown fields and short old text', () => {
    expect(parseEdits({ slug: 'a', edits: [{ field: 'status', old: 'abc', new: 'd' }] }).ok).toBe(false);
    expect(parseEdits({ slug: 'a', edits: [{ field: 'content', old: 'a', new: 'd' }] }).ok).toBe(false);
  });
});
