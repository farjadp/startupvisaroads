'use server';

// ============================================================================
// app/actions/ideaOfferActions.ts
// How many booked idea-assessment teams never came (/admin/bookings): their
// free places go to the next teams.
// Admin-only: requireAdmin is the first statement (see lib/admin-guard.ts).
// ============================================================================
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAdmin, UnauthorizedError } from '@/lib/admin-guard';
import { OFFER_KEY, parseAbsent } from '@/lib/idea/offer';

export async function setIdeaAbsent(absent: number): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();
    const n = typeof absent === 'number' ? parseAbsent(absent) : null;
    if (n === null) return { success: false, error: 'عدد درست نیست.' };
    const value = String(n);
    await prisma.setting.upsert({ where: { key: OFFER_KEY }, update: { value }, create: { key: OFFER_KEY, value } });
    revalidatePath('/fa/idea-assessment');
    revalidatePath('/en/admin/bookings');
    revalidatePath('/fa/admin/bookings');
    return { success: true };
  } catch (error) {
    if (error instanceof UnauthorizedError) return { success: false, error: 'اول وارد شوید.' };
    console.error('ideaOfferActions.setIdeaAbsent', error);
    return { success: false, error: 'ذخیره نشد. دوباره امتحان کنید.' };
  }
}
