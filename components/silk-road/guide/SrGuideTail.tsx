// ============================================================================
// Component: components/silk-road/guide/SrGuideTail.tsx
// After the FAQ, shared by the v2 guide templates: official sources (when the
// page has them), the downloads rail and the video rail, each only when the
// live page has content for it.
// ============================================================================
import React from 'react';
import type { FaPage } from '@/lib/fa/content';
import { videosById } from '@/content/fa/videos';
import VideoRail from '@/components/fa/VideoRail';
import Downloads from '@/components/fa/motion/Downloads';
import SrSources from './SrSources';

export default function SrGuideTail({ page }: { page: FaPage }) {
  return (
    <>
      {page.sources && page.sources.length > 0 && <SrSources sources={page.sources} updated={page.updated} />}

      {page.downloads && page.downloads.length > 0 && (
        <div className="bg-sr-blush px-5 py-14 md:px-8 lg:px-[5.5%]">
          <div className="mx-auto max-w-sr-programme">
            <Downloads
              variant="silk"
              items={page.downloads}
              intro={page.downloadsIntro ?? 'گزارش‌ها و اینفوگرافیک‌هایی که این راهنما از آن‌ها ساخته شده — برای خواندن آفلاین و فرستادن برای هم‌بنیان‌گذارتان.'}
            />
          </div>
        </div>
      )}

      {page.videos && page.videos.length > 0 && (
        <div className="bg-white px-5 md:px-8 lg:px-[5.5%]">
          <div className="mx-auto max-w-sr-programme">
            <VideoRail variant="silk" videos={videosById(page.videos)} intro="توضیح ویدیویی همین مسیر، از زبان فرجاد — با جزئیاتی که در متن جا نمی‌گیرد." />
          </div>
        </div>
      )}
    </>
  );
}
