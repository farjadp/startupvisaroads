// ============================================================================
// lib/linkedin/image.ts
// The picture that goes with a page post.
//
// An article's own cover image, which on this site is usually a data: URI
// (the autopilot stores covers inline), sometimes a site path or a full URL.
// Case studies have no cover, so they use the site's share image. Whatever
// the source, LinkedIn gets a JPEG no wider than 1200 px.
// ============================================================================
import sharp from 'sharp';
import { SITE_URL } from '@/lib/seo';

/** Used when the source page has no picture of its own. */
export const FALLBACK_IMAGE = `${SITE_URL}/en/opengraph-image`;
const MAX_BYTES = 15 * 1024 * 1024;

/** Absolute URL or data URI for a stored image value; site paths become absolute. */
export function resolveImageSrc(src: string | null | undefined): string {
  const s = (src ?? '').trim();
  if (!s) return FALLBACK_IMAGE;
  if (s.startsWith('data:image/') || /^https?:\/\//i.test(s)) return s;
  if (s.startsWith('/')) return `${SITE_URL}${s}`;
  return FALLBACK_IMAGE;
}

async function rawBytes(src: string, f: typeof fetch): Promise<Buffer> {
  if (src.startsWith('data:')) {
    const comma = src.indexOf(',');
    if (comma < 0 || !src.slice(0, comma).includes(';base64')) throw new Error('Image data URI is not base64');
    return Buffer.from(src.slice(comma + 1), 'base64');
  }
  const res = await f(src, { redirect: 'follow' });
  if (!res.ok) throw new Error(`Image fetch ${res.status}: ${src.slice(0, 120)}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_BYTES) throw new Error('Image is larger than 15 MB');
  return buf;
}

/** The image as a JPEG LinkedIn accepts. Throws with a readable message. */
export async function imageJpeg(src: string, f: typeof fetch = fetch): Promise<Buffer> {
  const raw = await rawBytes(src, f);
  return sharp(raw).rotate().resize({ width: 1200, withoutEnlargement: true }).flatten({ background: '#ffffff' }).jpeg({ quality: 85 }).toBuffer();
}

/** A small preview for the admin card; null when the picture cannot be read. */
export async function thumbnailDataUri(src: string, f: typeof fetch = fetch): Promise<string | null> {
  try {
    const jpeg = await sharp(await rawBytes(src, f)).rotate().resize({ width: 480, withoutEnlargement: true }).flatten({ background: '#ffffff' }).jpeg({ quality: 70 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
  } catch {
    return null;
  }
}

/** An admin override must be a full https URL or a path on this site. */
export function isAllowedImageUrl(v: string): boolean {
  return /^https:\/\/[^\s]+$/i.test(v) || /^\/[^\s/][^\s]*$/.test(v);
}
