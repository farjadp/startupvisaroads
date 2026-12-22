'use server';

// ============================================================================
// app/actions/ideaOfferActions.ts
// How many free places of the idea assessment are given (/admin/bookings).
// Admin-only: requireAdmin is the first statement (see lib/admin-guard.ts).
// ============================================================================
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAdmin, UnauthorizedError } from '@/lib/admin-guard';
import { OFFER_KEY, parseGiven } from '@/lib/idea/offer';

export async function setIdeaOfferGiven(given: { premium: number; standard: number }): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();
    const v = parseGiven(given);
    if (!v) return { success: false, error: 'عدد درست نیست.' };
    const value = JSON.stringify(v);
    await prisma.setting.upsert({ where: { key: OFFER_KEY }, update: { value }, create: { key: OFFER_KEY, value } });
    revalidatePath('/fa/idea-assessment');
    revalidatePath('/en/admin/bookings');
    revalidatePath('/fa/admin/bookings');
    return { success: true };
  } catch (error) {
    if (error instanceof UnauthorizedError) return { success: false, error: 'اول وارد شوید.' };
    console.error('ideaOfferActions.setIdeaOfferGiven', error);
    return { success: false, error: 'ذخیره نشد. دوباره امتحان کنید.' };
  }
}
