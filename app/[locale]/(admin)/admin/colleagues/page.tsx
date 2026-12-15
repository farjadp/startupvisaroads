// ============================================================================
// Admin: /[locale]/admin/colleagues — «همکاران»
// Farjad uploads team photos here (15 Dec 2026). A portrait replaces that
// member's photo wherever the site shows the team (contact, team); a moment
// (a call, an event) feeds the pages that need real photos (contact,
// booking). Middleware guards /admin; each action checks the session again
// (app/actions/teamPhotoActions.ts).
// ============================================================================
import React from 'react';
import prisma from '@/lib/prisma';
import { TEAM_MEMBERS } from '@/content/team';
import { STATIC_MOMENTS } from '@/lib/team-photos';
import ColleaguesEditor from '@/components/admin/colleagues/ColleaguesEditor';

export const dynamic = 'force-dynamic';

export default async function AdminColleaguesPage() {
  let photos: { id: string; memberId: string; kind: string; url: string; caption: string | null; sortOrder: number; active: boolean }[] = [];
  let dbError = false;
  try {
    photos = await prisma.teamPhoto.findMany({ orderBy: [{ kind: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }], select: { id: true, memberId: true, kind: true, url: true, caption: true, sortOrder: true, active: true } });
  } catch (e) {
    console.error('admin/colleagues: read failed', e);
    dbError = true;
  }
  return (
    <div dir="rtl" className="font-vazir">
      <div className="mb-8">
        <h1 className="mb-2 font-serif text-4xl text-[#1a1a1a]">همکاران</h1>
        <p className="max-w-3xl text-[#1a1a1a]/60">
          عکس پرتره‌ی هر همکار جای عکس فعلی او را در صفحه‌ی تماس و تیم می‌گیرد. عکس‌های «لحظه» (جلسه، رویداد) در صفحه‌ی تماس و رزرو جلسه نمایش داده می‌شوند. تا وقتی لحظه‌ای اضافه نکنید، عکس‌های پیش‌فرض نشان داده می‌شوند.
        </p>
        {dbError && <p className="mt-3 font-bold text-red-700">پایگاه داده پاسخ نداد؛ صفحه را دوباره باز کنید.</p>}
      </div>
      <ColleaguesEditor
        photos={photos}
        members={[...TEAM_MEMBERS.map((m) => ({ id: m.id, name: m.nameFa, photo: m.photo ?? null })), { id: 'team', name: 'کل تیم / عکس گروهی', photo: null }]}
        defaults={STATIC_MOMENTS.map((m) => ({ url: m.url, caption: m.caption }))}
      />
    </div>
  );
}
