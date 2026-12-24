import { beforeEach, describe, expect, it, vi } from 'vitest';

const upsert = vi.fn();
const deleteMany = vi.fn();
const requireAdmin = vi.fn();
class UnauthorizedError extends Error {}

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/prisma', () => ({ default: { teamProfile: { upsert, deleteMany } } }));
vi.mock('@/lib/admin-guard', () => ({ requireAdmin, UnauthorizedError }));

const { saveTeamProfile, resetTeamProfile } = await import('@/app/actions/teamProfileActions');

describe('admin team profile actions', () => {
  beforeEach(() => {
    upsert.mockReset();
    deleteMany.mockReset();
    requireAdmin.mockReset();
  });

  it('refuses without an admin session and writes nothing', async () => {
    requireAdmin.mockRejectedValue(new UnauthorizedError());
    expect(await saveTeamProfile('farjad', { roleFa: 'x' })).toEqual({ success: false, error: 'Unauthorized' });
    expect(await resetTeamProfile('farjad')).toEqual({ success: false, error: 'Unauthorized' });
    expect(upsert).not.toHaveBeenCalled();
    expect(deleteMany).not.toHaveBeenCalled();
  });

  it('refuses an unknown member and a bad LinkedIn link', async () => {
    expect((await saveTeamProfile('stranger', {})).success).toBe(false);
    expect((await saveTeamProfile('farjad', { linkedin: 'https://example.com' })).success).toBe(false);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('saves the cleaned profile', async () => {
    const r = await saveTeamProfile('hadi', { roleFa: '  منتور  ', meetingKind: 'sure', meetingZone: 'Asia/Tehran', meetingFrom: 9, meetingTo: 18 });
    expect(r).toEqual({ success: true });
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ where: { memberId: 'hadi' }, update: expect.objectContaining({ roleFa: 'منتور', meetingKind: 'sure', meetingZone: 'Asia/Tehran', meetingFrom: 9, meetingTo: 18 }) }));
  });
});
