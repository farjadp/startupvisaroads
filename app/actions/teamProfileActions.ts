'use server';

// ============================================================================
// app/actions/teamProfileActions.ts
// Admin «همکاران»: save or clear one team member's profile (name, role,
// LinkedIn, booking attendance). Admin-only: requireAdmin is the first
// statement of each action (lib/admin-guard.ts).
// ============================================================================
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAdmin, UnauthorizedError } from '@/lib/admin-guard';
import { TEAM_MEMBERS } from '@/content/team';
import { cleanProfile } from '@/lib/team-profiles';

export type TeamProfileResult = { success: true } | { success: false; error: string };

const MEMBER_IDS = new Set(TEAM_MEMBERS.map((m) => m.id));

function revalidate() {
  for (const l of ['en', 'fa']) {
    for (const p of ['admin/colleagues', 'contact', 'book-meeting', 'team', '']) revalidatePath(`/${l}${p ? `/${p}` : ''}`);
  }
}

function fail(error: unknown, where: string): TeamProfileResult {
  if (error instanceof UnauthorizedError) return { success: false, error: 'Unauthorized' };
  console.error(`teamProfileActions.${where}`, error);
  return { success: false, error: 'پایگاه داده پاسخ نداد. دوباره امتحان کنید.' };
}

export async function saveTeamProfile(memberId: string, raw: Record<string, unknown>): Promise<TeamProfileResult> {
  try {
    await requireAdmin();
    if (!MEMBER_IDS.has(memberId)) return { success: false, error: 'همکار ناشناخته.' };
    const c = cleanProfile(raw);
    if (!c.ok) return { success: false, error: c.error };
    await prisma.teamProfile.upsert({ where: { memberId }, create: { memberId, ...c.value }, update: c.value });
    revalidate();
    return { success: true };
  } catch (e) {
    return fail(e, 'save');
  }
}

/** Back to the values in content/team.ts. */
export async function resetTeamProfile(memberId: string): Promise<TeamProfileResult> {
  try {
    await requireAdmin();
    if (!MEMBER_IDS.has(memberId)) return { success: false, error: 'همکار ناشناخته.' };
    await prisma.teamProfile.deleteMany({ where: { memberId } });
    revalidate();
    return { success: true };
  } catch (e) {
    return fail(e, 'reset');
  }
}
