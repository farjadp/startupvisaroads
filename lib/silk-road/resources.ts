// ============================================================================
// lib/silk-road/resources.ts
// The resource library's registry (website v2, specs 17 and 18): one entry
// per work, wired to the guide whose `downloads` hold its files. Titles,
// descriptions and meta are read from that guide, never copied, so the guide
// and the library cannot disagree; a basename the guide does not list throws.
// ============================================================================
import type { FaDownload, FaPage, FaStatus } from '@/lib/fa/content';
import type { FlagCode } from '@/lib/fa/flags';
import { RESOURCES_PATH, RESOURCE_SLUGS, type ResourceSlug } from '@/lib/fa/resource-paths';
import { resourceDetails, type ResourceDetail } from '@/content/fa/resources';
import { page as finland } from '@/content/fa/europe-finland';
import { page as chile } from '@/content/fa/start-up-chile';
import { page as albertaFges } from '@/content/fa/pnp-alberta-fges';

export type ResourceKind = 'report' | 'checklist' | 'slides';

type Entry = {
  slug: ResourceSlug;
  guide: FaPage;
  /** Basenames; the first is the primary (Persian) file. */
  files: string[];
  /** Only when the files' own titles differ (Chile). Persian, from the primary file's title. */
  title?: string;
  kind: ResourceKind;
  /** Display label of the destination; flag key for components/fa/Flag. */
  destination: string;
  flag: FlagCode;
  /** public/fa/img/<key>.webp: the guide's own photograph. */
  photo: string;
  /** ISO date, only where the guide or the file states one. */
  reviewed?: string;
};

const ENTRIES: Entry[] = [
  {
    slug: 'finland-startup-blueprint-2026',
    guide: finland,
    files: ['finland-startup-blueprint-2026.pdf'],
    kind: 'report',
    destination: 'فنلاند',
    flag: 'fi',
    photo: 'finland',
  },
  {
    slug: 'finland-residency-redesign',
    guide: finland,
    files: ['finland-residency-redesign-report.pdf'],
    kind: 'report',
    destination: 'فنلاند',
    flag: 'fi',
    photo: 'finland-2',
  },
  {
    slug: 'start-up-chile-big13-checklist',
    guide: chile,
    files: [
      'visaroads-start-up-chile-big13-checklist-fa.pdf',
      'visaroads-start-up-chile-big13-checklist-fa.docx',
      'visaroads-start-up-chile-big13-checklist-en.pdf',
      'visaroads-start-up-chile-big13-checklist-en.docx',
    ],
    // The files' titles carry «(Word، فارسی)» etc.; the work's name is the shared head.
    title: 'چک‌لیست درخواست Start-Up Chile BIG 13',
    kind: 'checklist',
    destination: 'شیلی',
    flag: 'cl',
    photo: 'chile',
    // downloadsIntro: «خوانده‌شده از خود فرم در ۲۳ نوامبر ۲۰۲۶».
    reviewed: '2026-11-23',
  },
  {
    slug: 'alberta-fges-slides',
    guide: albertaFges,
    files: ['visaroads-alberta-fges-guide-fa.pdf', 'visaroads-alberta-fges-guide-en.pdf'],
    kind: 'slides',
    destination: 'آلبرتا، کانادا',
    flag: 'ca',
    photo: 'alberta-fges',
    // downloadsIntro: «بررسی‌شده در ۲ دسامبر ۲۰۲۶».
    reviewed: '2026-12-02',
  },
];

export type ResourceFile = FaDownload & {
  href: string;
  /** Latin format code shown on badges: PDF, DOCX. */
  format: string;
  lang: 'fa' | 'en';
  /** The size chip from meta («۱۵ مگابایت»), when meta states one. */
  size?: string;
};

export type Resource = {
  slug: ResourceSlug;
  href: string;
  title: string;
  description: string;
  kind: ResourceKind;
  destination: string;
  flag: FlagCode;
  photo: string;
  reviewed?: string;
  files: ResourceFile[];
  primary: ResourceFile;
  guidePath: string;
  guideTitle: string;
  guideStatus?: FaStatus;
  detail?: ResourceDetail;
};

export const DOWNLOAD_DIR = '/fa/downloads/';

const FORMAT: Record<FaDownload['kind'], string> = { pdf: 'PDF', docx: 'DOCX', image: 'IMG' };
const SIZE_RE = /مگابایت|کیلوبایت/;

function fileOf(guide: FaPage, basename: string): ResourceFile {
  const item = guide.downloads?.find((d) => d.file === basename);
  if (!item) throw new Error(`resources: ${basename} is not in ${guide.path} downloads`);
  return {
    ...item,
    href: `${DOWNLOAD_DIR}${item.file}`,
    format: FORMAT[item.kind],
    lang: /-en\.[a-z]+$/.test(item.file) ? 'en' : 'fa',
    size: item.meta.find((m) => SIZE_RE.test(m)),
  };
}

function build(e: Entry): Resource {
  const files = e.files.map((f) => fileOf(e.guide, f));
  const primary = files[0];
  return {
    slug: e.slug,
    href: `${RESOURCES_PATH}/${e.slug}`,
    title: e.title ?? primary.title,
    description: primary.description,
    kind: e.kind,
    destination: e.destination,
    flag: e.flag,
    photo: e.photo,
    reviewed: e.reviewed,
    files,
    primary,
    guidePath: e.guide.path,
    guideTitle: e.guide.hero.headline,
    guideStatus: e.guide.status,
    detail: resourceDetails[e.slug],
  };
}

let cache: Resource[] | null = null;

/** Every resource, in registry order. */
export function resources(): Resource[] {
  if (!cache) cache = ENTRIES.map(build);
  return cache;
}

export function resourceBySlug(slug: string): Resource | undefined {
  return resources().find((r) => r.slug === slug);
}

/** Resources that get a page of their own (spec 18: `detail` written from the file). */
export function detailResources(): Resource[] {
  return resources().filter((r) => r.detail !== undefined);
}

/** A resource's own link: its page when it has one, else its guide's download rail. */
export function resourceHref(r: Resource): string {
  return r.detail ? r.href : `${r.guidePath}#downloads`;
}

/** Total number of files across the library. */
export function fileCount(list: Resource[] = resources()): number {
  return list.reduce((n, r) => n + r.files.length, 0);
}

/** Up to `take` other resources, same destination first, then registry order. */
export function relatedResources(r: Resource, take = 3): Resource[] {
  const others = resources().filter((o) => o.slug !== r.slug);
  const same = others.filter((o) => o.guidePath === r.guidePath);
  const rest = others.filter((o) => o.guidePath !== r.guidePath);
  return [...same, ...rest].slice(0, take);
}

/** Every registry slug is a path in lib/fa/resource-paths (a test keeps them in step). */
export const REGISTRY_SLUGS: readonly string[] = ENTRIES.map((e) => e.slug);
export { RESOURCE_SLUGS };

/** MIME type for JSON-LD encodingFormat. */
export function mimeOf(f: ResourceFile): string {
  return f.kind === 'docx' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf';
}

/** Spec 18 §9: the file's own description, trimmed to about 155 characters at a sentence end. */
export function metaDescription(text: string, max = 155): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('؛'), cut.lastIndexOf('،'));
  return end > 60 ? cut.slice(0, end + 1).replace(/[،؛]$/, '.') : `${cut.replace(/\s+\S*$/, '')}…`;
}
