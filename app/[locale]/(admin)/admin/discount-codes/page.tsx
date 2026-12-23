// ============================================================================
// Page: /admin/discount-codes: codes for the idea assessment's paid packages.
// Rules: lib/idea/codes.ts. Uses are counted from the bookings, so a cancelled
// session gives its use back.
// ============================================================================
import React from 'react';
import prisma from '@/lib/prisma';
import { SITE_URL } from '@/lib/seo';
import { IDEA_BOOK_PATH } from '@/content/fa/idea-booking';
import { faGregorianDate, faJalaliDate } from '@/lib/booking/time';
import type { CodeRow } from '@/lib/idea/codes';
import DiscountCodes, { type CodeView } from '@/components/admin/DiscountCodes';

export const dynamic = 'force-dynamic';

const TORONTO = 'America/Toronto';

export default async function DiscountCodesPage() {
  let codes: CodeView[] | null = null;
  try {
    const now = new Date();
    const [rows, used] = await Promise.all([
      prisma.discountCode.findMany({ orderBy: { createdAt: 'desc' }, take: 500 }),
      prisma.booking.findMany({ where: { discountCode: { not: null }, status: { in: ['CONFIRMED', 'CANCELLED'] } }, select: { ref: true, name: true, discountCode: true, status: true }, orderBy: { createdAt: 'asc' } }),
    ]);
    codes = (rows as (CodeRow & { id: string; note: string | null })[]).map((r) => {
      const all = used.filter((b) => b.discountCode === r.code);
      const by = all.filter((b) => b.status === 'CONFIRMED').map((b) => ({ ref: b.ref, name: b.name }));
      const lastDay = r.expiresAt && new Date(r.expiresAt.getTime() - 60_000);
      return {
        id: r.id,
        code: r.code,
        terms: { plan: r.plan, kind: r.kind, value: r.value },
        maxUses: r.maxUses,
        until: lastDay && `${faJalaliDate(lastDay, TORONTO)} (${faGregorianDate(lastDay, TORONTO)})`,
        email: r.email,
        note: r.note,
        by,
        uses: r.usedBefore + by.length,
        state: !r.active ? 'off' : r.expiresAt && r.expiresAt <= now ? 'expired' : r.maxUses !== null && r.usedBefore + by.length >= r.maxUses ? 'used' : 'on',
        deletable: all.length === 0 && r.usedBefore === 0,
      };
    });
  } catch (e) {
    console.error('admin/discount-codes: query failed', e);
  }
  return (
    <div dir="rtl" className="max-w-6xl">
      <h1 className="text-3xl font-black text-[#1a1a1a]">کدهای تخفیف ارزیابی ایده</h1>
      <p className="mt-2 max-w-[70ch] text-[#1a1a1a]/70">کد را در کمپین یا برای یک نفر بفرستید. تیم آن را در فرم رزرو جلسه وارد می‌کند و مبلغ نهایی کنار رزروش در صفحه‌ی Bookings ثبت می‌شود.</p>
      {codes ? <DiscountCodes codes={codes} link={`${SITE_URL}/fa${IDEA_BOOK_PATH}?code=`} /> : <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-bold text-red-800">کدها خوانده نشدند. صفحه را دوباره باز کنید.</p>}
    </div>
  );
}
