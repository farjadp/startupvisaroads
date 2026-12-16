// ============================================================================
// lib/booking/photo.ts
// The booking page's own photo (Farjad, 16 Dec 2026): a video call of the
// team. Cropped below Meet's title bar and above its toolbar, so only the
// four tiles and their names show. Admin moments never replace it. Kept apart
// from lib/team-photos.ts so nothing that imports it pulls in Prisma.
// ============================================================================
import type { Moment } from '@/lib/team-photos';

export const BOOKING_PHOTO: Moment = { url: '/img/moments/booking-call.webp', caption: 'جلسه‌ی آنلاین تیم', width: 1400, height: 793 };
