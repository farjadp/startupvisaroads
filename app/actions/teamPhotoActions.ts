'use server';

// ============================================================================
// app/actions/teamPhotoActions.ts
// Admin «همکاران» (/admin/colleagues): add, hide/show and delete team photos.
// Admin-only: requireAdmin is the first statement of each action (see
// lib/admin-guard.ts). The image itself is uploaded first through
// /api/upload (admin session, type and size checked there); this stores the
// returned URL.
// ============================================================================
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAdmin, UnauthorizedError } from '@/lib/admin-guard';
import { TEAM_MEMBERS } from '@/content/team';
import { TEAM_PHOTO_KINDS, type TeamPhotoKind } from '@/lib/team-photos';

export type TeamPhotoResult = { success: true } | { success: false; error: string };

const MEMBER_IDS = new Set([...TEAM_MEMBERS.map((m) => m.id), 'team']);

function revalidate() {
  for (const l of ['en', 'fa']) {
    revalidatePath(`/${l}/admin/colleagues`);
    revalidatePath(`/${l}/contact`);
    revalidatePath(`/${l}/book-meeting`);
    revalidatePath(`/${l}/team`);
  }
}

function fail(error: unknown, where: string): TeamPhotoResult {
  if (error instanceof UnauthorizedError) return { success: false, error: 'Unauthorized' };
  console.error(`teamPhotoActions.${where}`, error);
  return { success: false, error: 'The database did not answer. Try again.' };
}

const okUrl = (u: string) => (u.startsWith('https://') || u.startsWith('/') || u.startsWith('data:image/')) && u.length < 8_000_000;

export async function addTeamPhoto(input: { memberId: string; kind: string; url: string; caption?: string }): Promise<TeamPhotoResult> {
  try {
    await requireAdmin();
    if (!MEMBER_IDS.has(input.memberId)) return { success: false, error: 'Unknown team member.' };
    if (!TEAM_PHOTO_KINDS.includes(input.kind as TeamPhotoKind)) return { success: false, error: 'Unknown kind.' };
    if (typeof input.url !== 'string' || !okUrl(input.url)) return { success: false, error: 'Upload the image first.' };
    const caption = (input.caption ?? '').trim().slice(0, 140) || null;
    await prisma.teamPhoto.create({ data: { memberId: input.memberId, kind: input.kind, url: input.url, caption } });
    revalidate();
    return { success: true };
  } catch (error) {
    return fail(error, 'addTeamPhoto');
  }
}

export async function setTeamPhotoActive(id: string, active: boolean): Promise<TeamPhotoResult> {
  try {
    await requireAdmin();
    if (typeof id !== 'string' || id.length > 64) return { success: false, error: 'Unknown photo.' };
    await prisma.teamPhoto.update({ where: { id }, data: { active: Boolean(active) } });
    revalidate();
    return { success: true };
  } catch (error) {
    return fail(error, 'setTeamPhotoActive');
  }
}

export async function setTeamPhotoOrder(id: string, sortOrder: number): Promise<TeamPhotoResult> {
  try {
    await requireAdmin();
    if (typeof id !== 'string' || id.length > 64 || !Number.isInteger(sortOrder) || Math.abs(sortOrder) > 999) return { success: false, error: 'Bad order.' };
    await prisma.teamPhoto.update({ where: { id }, data: { sortOrder } });
    revalidate();
    return { success: true };
  } catch (error) {
    return fail(error, 'setTeamPhotoOrder');
  }
}

export async function deleteTeamPhoto(id: string): Promise<TeamPhotoResult> {
  try {
    await requireAdmin();
    if (typeof id !== 'string' || id.length > 64) return { success: false, error: 'Unknown photo.' };
    await prisma.teamPhoto.delete({ where: { id } });
    revalidate();
    return { success: true };
  } catch (error) {
    return fail(error, 'deleteTeamPhoto');
  }
}
