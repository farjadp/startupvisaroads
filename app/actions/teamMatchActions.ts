'use server';
// ============================================================================
// Admin actions for /admin/team-match: move a request through its statuses,
// keep admin notes on it, and save the settings the public card shows
// (teams count, target countries, reply time). Each checks the session first.
// No delete action: requests are deleted automatically 12 months after they
// arrive (GET /api/cron/team-match-purge, lib/team-match/purge.ts).
// ============================================================================
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAdmin, UnauthorizedError } from '@/lib/admin-guard';
import { STATUSES, type TeamMatchStatus } from '@/lib/team-match/options';
import { settingsToRows } from '@/lib/team-match/settings';

type Result = { success: true } | { success: false; error: string };

const fail = (e: unknown, what: string): Result => {
  if (e instanceof UnauthorizedError) return { success: false, error: 'Unauthorized' };
  console.error(`[team-match admin] ${what} failed`, e instanceof Error ? e.name : 'error');
  return { success: false, error: `Could not ${what}` };
};

const refresh = () => {
  revalidatePath('/en/admin/team-match');
  revalidatePath('/fa/admin/team-match');
};

export async function setTeamMatchStatus(id: string, status: string): Promise<Result> {
  try {
    await requireAdmin();
    if (!(STATUSES as readonly string[]).includes(status)) return { success: false, error: 'Unknown status' };
    await prisma.teamMatchRequest.update({ where: { id: String(id).slice(0, 64) }, data: { status: status as TeamMatchStatus } });
    refresh();
    return { success: true };
  } catch (e) {
    return fail(e, 'change the status');
  }
}

export async function saveTeamMatchNotes(id: string, notes: string): Promise<Result> {
  try {
    await requireAdmin();
    await prisma.teamMatchRequest.update({ where: { id: String(id).slice(0, 64) }, data: { adminNotes: String(notes).slice(0, 4000) || null } });
    refresh();
    return { success: true };
  } catch (e) {
    return fail(e, 'save the notes');
  }
}

export async function saveTeamMatchSettings(input: { teams: string; countries: string[]; replyTime: string }): Promise<Result> {
  try {
    await requireAdmin();
    const rows = settingsToRows({
      teams: String(input.teams ?? ''),
      countries: Array.isArray(input.countries) ? input.countries.map(String) : [],
      replyTime: String(input.replyTime ?? ''),
    });
    await prisma.$transaction(Object.entries(rows).map(([key, value]) => prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } })));
    refresh();
    return { success: true };
  } catch (e) {
    return fail(e, 'save the settings');
  }
}
