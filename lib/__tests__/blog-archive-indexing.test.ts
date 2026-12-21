import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/prisma', () => ({ default: {} }));
vi.mock('@/navigation', () => ({ Link: () => null, useRouter: () => ({}), usePathname: () => '/blog' }));

import { generateMetadata } from '@/app/[locale]/(public)/blog/page';
import { plainArchivePage } from '@/lib/blog';

const meta = (locale: string, query: Record<string, string>) =>
  generateMetadata({ params: Promise.resolve({ locale }), searchParams: Promise.resolve(query) });

describe('blog archive pages are a crawl path to older articles', () => {
  it.each(['en', 'fa'])('/%s/blog?page=3 is indexable with its own canonical and title', async (locale) => {
    const [first, third] = await Promise.all([meta(locale, {}), meta(locale, { page: '3' })]);
    expect(third.robots).toMatchObject({ index: true, follow: true });
    expect(third.alternates?.canonical).toMatch(new RegExp(`/${locale}/blog\\?page=3$`));
    expect(third.alternates?.languages).toBeUndefined();
    expect(third.title).not.toEqual(first.title);
  });

  it('page 1 keeps the bare /blog canonical', async () => {
    expect((await meta('en', { page: '1' })).alternates?.canonical).toMatch(/\/en\/blog$/);
  });

  it.each([{ q: 'visa', page: '2' }, { category: 'policy', page: '2' }, { page: 'abc' }, { page: '2.5' }, { page: '-1' }])(
    'keeps %o out of the index',
    async (query) => {
      expect((await meta('en', query as unknown as Record<string, string>)).robots).toMatchObject({ index: false, follow: true });
    },
  );

  it('any other parameter makes it a variant', () => {
    expect(plainArchivePage({ page: '2', sort: 'oldest' })).toBeNull();
    expect(plainArchivePage({ page: '2', utm_source: 'x' })).toBeNull();
    expect(plainArchivePage({ page: '12' })).toBe(12);
  });
});
