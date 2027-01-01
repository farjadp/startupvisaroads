// ============================================================================
// Component: components/silk-road/guide/SrGuideTail.tsx
// After the FAQ, shared by the v2 guide templates: official sources (when the
// page has them), the downloads rail and the video rail, each only when the
// live page has content for it. English draws the downloads before the FAQ
// (guideDownloads), in the live English guide's order.
// ============================================================================
import React from 'react';
import type { FaPage } from '@/lib/fa/content';
import { videosById } from '@/content/fa/videos';
import VideoRail from '@/components/fa/VideoRail';
import Downloads from '@/components/fa/motion/Downloads';
import SrSources from './SrSources';
import { guideCopy, type GuideLocale } from '@/content/silk-road/guide';
import { RESOURCES_PATH } from '@/lib/fa/resource-paths';
import { resourcesLabels } from '@/content/fa/resources';

/**
 * The downloads rail, or null when the page has none. English renders it
 * before the FAQ, where the live English guide has it. A plain function, not
 * a component, so the Persian render tree is exactly what it was.
 */
export function guideDownloads(page: FaPage, locale: GuideLocale = 'fa'): React.ReactNode {
  const c = guideCopy(locale);
  const en = locale !== 'fa'; // ru: the English layout
  if (!page.downloads || page.downloads.length === 0) return null;
  return (
    <div className="bg-sr-blush px-5 py-14 md:px-8 lg:px-[5.5%]">
      <div className="mx-auto max-w-sr-programme">
        <Downloads
          variant="silk"
          items={page.downloads}
          intro={page.downloadsIntro ?? c.downloadsIntro ?? undefined}
          {...(en ? { lang: 'en' as const } : { library: { href: `/fa${RESOURCES_PATH}`, label: resourcesLabels.libraryLink } })}
        />
      </div>
    </div>
  );
}

export default function SrGuideTail({
  page,
  locale = 'fa',
  withDownloads = true,
}: {
  page: FaPage;
  locale?: GuideLocale;
  /** false: the layout drew the downloads already (English, before the FAQ). */
  withDownloads?: boolean;
}) {
  const c = guideCopy(locale);
  const en = locale !== 'fa'; // ru: the English layout
  return (
    <>
      {page.sources && page.sources.length > 0 && <SrSources sources={page.sources} updated={page.updated} locale={locale} />}

      {withDownloads && page.downloads && page.downloads.length > 0 && guideDownloads(page, locale)}

      {/* Videos: the Persian rail only; the live English guide shows none. */}
      {!en && page.videos && page.videos.length > 0 && (
        <div className="bg-white px-5 md:px-8 lg:px-[5.5%]">
          <div className="mx-auto max-w-sr-programme">
            <VideoRail variant="silk" videos={videosById(page.videos)} intro={c.videosIntro} />
          </div>
        </div>
      )}
    </>
  );
}
