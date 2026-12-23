'use server';

// ============================================================================
// app/actions/discountCodeActions.ts
// Make, pause and remove the idea assessment's discount codes
// (/admin/discount-codes). Admin-only: requireAdmin is the first statement of
// each action (see lib/admin-guard.ts). A code's terms never change: what a
// visitor was promised stays true. A used code can be paused, not deleted.
// ============================================================================
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAdmin, UnauthorizedError } from '@/lib/admin-guard';
import { parseDraft, type CodeDraft } from '@/lib/idea/codes';
import { addDays, parseDateKey, wallToInstant } from '@/lib/booking/time';

export type CodeActionResult = { ok: true } | { ok: false; error: string };

const refresh = () => ['en', 'fa'].forEach((l) => revalidatePath(`/${l}/admin/discount-codes`));

function fail(e: unknown, where: string): CodeActionResult {
  if (e instanceof UnauthorizedError) return { ok: false, error: 'اول وارد شوید.' };
  if ((e as { code?: string })?.code === 'P2002') return { ok: false, error: 'این کد قبلاً ساخته شده است. کد دیگری بنویسید.' };
  console.error(`discountCodeActions.${where}`, e);
  return { ok: false, error: 'ذخیره نشد. دوباره امتحان کنید.' };
}

/** Midnight in Toronto at the end of that day. */
function endOfDay(day: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day))) return null;
  return wallToInstant({ ...parseDateKey(addDays(day, 1)), hh: 0, mm: 0 }, 'America/Toronto');
}

export async function createDiscountCode(draft: CodeDraft): Promise<CodeActionResult> {
  try {
    await requireAdmin();
    const s = (k: keyof CodeDraft) => String(draft?.[k] ?? '').slice(0, 300);
    const r = parseDraft({ code: s('code'), plan: s('plan'), kind: s('kind'), value: s('value'), maxUses: s('maxUses'), expires: s('expires'), email: s('email'), note: s('note') }, new Date(), endOfDay);
    if (!r.ok) return r;
    await prisma.discountCode.create({ data: r.row });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e, 'create');
  }
}

export async function setDiscountCodeActive(id: string, active: boolean): Promise<CodeActionResult> {
  try {
    await requireAdmin();
    await prisma.discountCode.update({ where: { id: String(id) }, data: { active: active === true } });
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e, 'active');
  }
}

export async function deleteDiscountCode(id: string): Promise<CodeActionResult> {
  try {
    await requireAdmin();
    const row = await prisma.discountCode.findUnique({ where: { id: String(id) } });
    if (row) {
      if (row.usedBefore || await prisma.booking.count({ where: { discountCode: row.code } })) return { ok: false, error: 'با این کد رزرو شده است. به‌جای حذف، آن را غیرفعال کنید.' };
      await prisma.discountCode.delete({ where: { id: row.id } });
    }
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e, 'delete');
  }
}
