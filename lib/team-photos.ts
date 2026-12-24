// ============================================================================
// lib/team-photos.ts
// Reads the photos uploaded under admin «همکاران» (/admin/colleagues, model
// TeamPhoto). Two kinds:
//   portrait — one person; the newest active one replaces the static photo
//              in content/team.ts.
//   moment   — the team at work (calls, events); pages that need a real
//              photo (contact, booking) take these, newest-sorted first.
// Never throws: with no table or no database a page falls back to the
// static photos under public/img, so a read failure cannot break a page.
// ============================================================================
import prisma from '@/lib/prisma';
import { TEAM_MEMBERS, type TeamMember } from '@/content/team';
import { applyProfile, type ProfileRow } from '@/lib/team-profiles';

export type TeamPhotoKind = 'portrait' | 'moment';
export const TEAM_PHOTO_KINDS: readonly TeamPhotoKind[] = ['portrait', 'moment'];

export type Moment = { url: string; caption: string; width?: number; height?: number };

/**
 * The photos of the team at work shipped with the site (Farjad sent them on
 * 15 Dec 2026). Shown until admin has its own moments. Screenshots carry
 * the names their call showed; no meeting link or invite is visible in any of them.
 */
export const STATIC_MOMENTS: Moment[] = [
  { url: '/img/moments/team-call.webp', caption: 'جلسه‌ی هفتگی تیم منتورها', width: 1400, height: 813 },
  { url: '/img/moments/elevate-badge.webp', caption: 'جشنواره‌ی Elevate، تورنتو', width: 1050, height: 1400 },
  { url: '/img/moments/founders-call.webp', caption: 'جلسه‌ی آنلاین با بنیان‌گذاران یک تیم', width: 1400, height: 800 },
  { url: '/img/moments/event-group.webp', caption: 'در یک رویداد کارآفرینی در کانادا', width: 1400, height: 1050 },
  { url: '/img/moments/program-call.webp', caption: 'جلسه با مدیر برنامه‌ی یک شتاب‌دهنده', width: 1400, height: 877 },
  { url: '/img/moments/studio.webp', caption: 'جلسه‌ها آنلاین برگزار می‌شوند', width: 1400, height: 789 },
  { url: '/img/moments/elevate-techstars.webp', caption: 'Elevate، با رئیس Techstars تورنتو', width: 1400, height: 1050 },
  { url: '/img/moments/community-event.webp', caption: 'رویداد آنلاین جامعه‌ی بنیان‌گذاران', width: 1400, height: 792 },
  { url: '/img/moments/mentors-call-2.webp', caption: 'جلسه‌ی منتورها روی پرونده‌ی یک تیم', width: 1400, height: 1268 },
  { url: '/img/moments/schulich-event.webp', caption: 'رویداد دانشکده‌ی Schulich', width: 1400, height: 1050 },
  { url: '/img/moments/google-office.webp', caption: 'دفتر گوگل در تورنتو', width: 1400, height: 1050 },
  { url: '/img/moments/elevate-investor.webp', caption: 'Elevate، با یک سرمایه‌گذار', width: 1400, height: 1050 },
  { url: '/img/moments/daily-call.webp', caption: 'جلسه‌ی روزانه با یک تیم', width: 1400, height: 795 },
  { url: '/img/moments/program-cohort.webp', caption: 'جلسه‌ی گروهی یک برنامه‌ی شتاب‌دهی', width: 1400, height: 880 },
  { url: '/img/moments/mentors-call.webp', caption: 'جلسه‌ی منتورها', width: 1400, height: 1300 },
  { url: '/img/moments/elevate-backdrop.webp', caption: 'جشنواره‌ی Elevate', width: 1050, height: 1400 },
];

async function rows(kind: TeamPhotoKind) {
  try {
    return await prisma.teamPhoto.findMany({ where: { kind, active: true }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }], take: 60 });
  } catch (e) {
    console.error('team-photos: read failed', e);
    return [];
  }
}

/** Moments to show: admin uploads first, then the shipped ones; at most `n`. */
export async function getMoments(n = 8): Promise<Moment[]> {
  const db = (await rows('moment')).map((r) => ({ url: r.url, caption: r.caption ?? '' }));
  return [...db, ...STATIC_MOMENTS].slice(0, n);
}

async function profiles(): Promise<Map<string, ProfileRow>> {
  try {
    const list = await prisma.teamProfile.findMany();
    return new Map(list.map((p) => [p.memberId, p]));
  } catch (e) {
    console.error('team-profiles: read failed', e);
    return new Map();
  }
}

/**
 * Team members with the admin profile (name, role, LinkedIn, attendance)
 * laid over content/team.ts, and each one's photo replaced by their newest
 * admin portrait, if any.
 */
export async function getTeamWithPhotos(): Promise<TeamMember[]> {
  const [portraits, byProfile] = await Promise.all([rows('portrait'), profiles()]);
  const byMember = new Map<string, string>();
  for (const r of portraits) if (!byMember.has(r.memberId)) byMember.set(r.memberId, r.url);
  return TEAM_MEMBERS.map((base) => {
    const m = applyProfile(base, byProfile.get(base.id));
    return byMember.has(m.id) ? { ...m, photo: byMember.get(m.id) } : m;
  });
}
