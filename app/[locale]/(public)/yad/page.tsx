// ============================================================================
// Page: /fa/yad — memorial for those killed in Dey 1404 (content/fa/yad.ts).
// Persian only: /en/yad has no page. Kept out of search (noindex) and the
// sitemap; it is reached from the memorial band on 17–20 Dey. Videos load
// only when played (preload="none"), so the page stays light on a slow line.
// ============================================================================
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { yad, type YadClip } from '@/content/fa/yad';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== 'fa') return {};
  return buildMetadata({ locale, path: yad.meta.path, title: yad.meta.title, description: yad.meta.description, noindex: true });
}

function Clip({ clip, tall = false }: { clip: YadClip; tall?: boolean }) {
  return (
    <figure className="flex flex-col gap-3">
      <video
        controls
        playsInline
        preload="none"
        poster={clip.poster}
        className={`w-full rounded-lg bg-black object-contain ${tall ? 'aspect-[9/16]' : 'aspect-[9/16] sm:aspect-[3/4]'}`}
      >
        <source src={clip.src} type="video/mp4" />
      </video>
      <figcaption className="text-center text-[14px] leading-[1.9] text-neutral-300">{clip.caption}</figcaption>
    </figure>
  );
}

export default async function YadPage({ params }: Props) {
  const { locale } = await params;
  if (locale !== 'fa') notFound();
  setRequestLocale(locale);
  return (
    <div dir="rtl" lang="fa" className="-mt-20 bg-neutral-950 pt-20 text-neutral-100">
      <section className="mx-auto grid max-w-5xl items-center gap-10 px-4 pb-14 pt-12 md:grid-cols-[1fr_minmax(0,20rem)] md:pt-16">
        <div className="flex flex-col items-center gap-5 text-center md:items-start md:text-right">
          <Image src="/media/yad/flag.png" alt={yad.flagAlt} width={160} height={80} priority className="h-20 w-40 rounded-[3px]" />
          <h1 className="text-[34px] font-black leading-[1.5] sm:text-[44px]">{yad.title}</h1>
          <p className="text-[20px] font-bold leading-[1.8] text-neutral-300">{yad.subtitle}</p>
          <p className="max-w-xl text-[16px] leading-[2.1] text-neutral-300">{yad.lead}</p>
          <p className="max-w-xl border-r-2 border-neutral-600 pr-4 text-[14px] leading-[2] text-neutral-400">{yad.closed}</p>
        </div>
        <div className="mx-auto w-full max-w-xs md:max-w-none">
          <Clip clip={yad.reel} tall />
        </div>
      </section>

      <section aria-labelledby="yad-portraits" className="border-t border-neutral-800 px-4 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 id="yad-portraits" className="mb-8 text-center text-[22px] font-black">{yad.portraitsTitle}</h2>
          <ul className="grid grid-cols-3 gap-2 sm:gap-3 md:grid-cols-9">
            {yad.portraits.map((src) => (
              <li key={src} className="overflow-hidden rounded-md bg-neutral-900">
                <Image src={src} alt="" width={400} height={444} className="aspect-[9/10] h-full w-full object-cover grayscale" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="yad-clips" className="border-t border-neutral-800 px-4 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 id="yad-clips" className="mb-8 text-center text-[22px] font-black">{yad.clipsTitle}</h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {yad.clips.map((c) => (
              <Clip key={c.src} clip={c} />
            ))}
          </div>
        </div>
      </section>

      <p className="pb-16 pt-4 text-center text-[18px] font-black text-neutral-200">{yad.title}</p>
    </div>
  );
}
