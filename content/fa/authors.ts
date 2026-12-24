// ============================================================================
// content/fa/authors.ts
// The people with a profile page under /fa/blog/author/[slug] (template 15,
// design/silk-road/specs/15-20-author-and-events.md). Articles are written by
// the editorial team (an Organization in JSON-LD); the one person named on
// them is the reviewer, so she is the one profile. Add a person only with
// real details: name, role and bio as they appear elsewhere on the site.
// ============================================================================
import { REVIEWER, REVIEW_LAG_DAYS } from '@/content/contact';
import { toPersianDigits } from '@/lib/fa/format';

export type FaAuthor = {
  slug: string;
  name: string;
  /** English name, for alternateName in JSON-LD. */
  latinName: string;
  role: string;
  bio: string;
  /** What this person does on the articles listed on the profile. */
  relation: 'reviewer';
};

export const FA_AUTHORS: FaAuthor[] = [
  {
    slug: 'roya-jahanbin',
    name: REVIEWER.nameFa,
    latinName: REVIEWER.name,
    role: REVIEWER.roleFa,
    bio: REVIEWER.bioFa,
    relation: 'reviewer',
  },
];

export const REVIEWER_SLUG = 'roya-jahanbin';

export function faAuthor(slug: string): FaAuthor | null {
  return FA_AUTHORS.find((a) => a.slug === slug) ?? null;
}

export const authorPath = (slug: string) => `/blog/author/${slug}`;

/** How many reviewed articles the profile lists before pointing to the magazine. */
export const AUTHOR_LIST_SIZE = 12;

const lag = toPersianDigits(REVIEW_LAG_DAYS);

export const authorWords = {
  home: 'خانه',
  blog: 'مجله',
  roleBadge: 'بازبین مقاله‌های مجله',
  allArticles: 'همهٔ مقاله‌های مجله',
  team: 'تیم ما',
  boundaryKicker: 'بازبینی چطور انجام می‌شود',
  boundaryTitle: 'مقاله را تیم تحریریه می‌نویسد، بازبین آن را می‌خواند',
  boundaryBody: `مقاله‌های مجله پس از انتشار بازبینی می‌شوند. نام بازبین از ${lag} روز پس از انتشار کنار مقاله می‌آید و این صفحه همان مقاله‌ها را فهرست می‌کند.`,
  listTitle: 'مقاله‌هایی که بازبینی کرده',
  count: (n: number) => `${toPersianDigits(n)} مقاله`,
  latest: (n: number) => `${toPersianDigits(n)} مقالهٔ آخر`,
  emptyTitle: 'هنوز مقاله‌ای اینجا نیست',
  emptyBody: 'مقاله‌های تازه پس از بازبینی به این فهرست اضافه می‌شوند.',
  closing: 'سؤالی دربارهٔ مسیر خودتان دارید؟',
  book: 'رزرو جلسهٔ مشاوره',
  metaTitle: (a: FaAuthor) => `${a.name}، ${a.role} — مقاله‌های بازبینی‌شده`,
  metaDescription: (a: FaAuthor) => `${a.bio} فهرست مقاله‌های مجلهٔ VisaRoads که ${a.name} بازبینی کرده است.`,
};
