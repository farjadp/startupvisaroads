'use server';

// ============================================================================
// app/actions/linkedinActions.ts
// /admin/linkedin: edit, approve, reject and retry queued LinkedIn posts, and
// set the page token and the queue settings. Admin-only: the first statement
// of every action is requireAdmin (lib/admin-guard.ts).
//
// Approving is the only way a post can go out while the approval mode is
// "required", which is the default.
// ============================================================================
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAdmin, UnauthorizedError } from '@/lib/admin-guard';
import { recheck, draftNow, freeSlot, SETTING_KEYS } from '@/lib/linkedin/queue';
import { LINKEDIN_KEYS, expiryFromMintDate, isOrgUrn } from '@/lib/linkedin/token';
import { parseCadence, formatTimes } from '@/lib/linkedin/schedule';
import { isAllowedImageUrl } from '@/lib/linkedin/image';

export type ActionResult = { ok: true; issues?: string[] } | { ok: false; error: string };

const MAX_TEXT = 5000;
const EDITABLE = ['DRAFT', 'APPROVED', 'FAILED'];

function done() {
  revalidatePath('/en/admin/linkedin');
}

async function guarded<T extends ActionResult>(fn: (user: string) => Promise<T>): Promise<ActionResult> {
  try {
    const s = await requireAdmin();
    return await fn(s.username);
  } catch (e) {
    if (e instanceof UnauthorizedError) return { ok: false, error: 'Unauthorized' };
    console.error('[linkedinActions]', e);
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

async function saveText(id: string, body: string, comment: string, imageUrl = '') {
  const row = await prisma.linkedinPost.findUnique({ where: { id } });
  if (!row) throw new Error('Post not found');
  if (!EDITABLE.includes(row.status)) throw new Error(`A ${row.status.toLowerCase()} post cannot be edited`);
  const b = body.replace(/\r\n/g, '\n').trim().slice(0, MAX_TEXT);
  const c = comment.replace(/\r\n/g, '\n').trim().slice(0, 1000);
  if (!b) throw new Error('The post is empty');
  const img = imageUrl.trim();
  if (img && !isAllowedImageUrl(img)) throw new Error('The picture must be an https:// URL or a path on this site');
  const issues = await recheck(row.sourceType, row.sourceId, b);
  return { row, body: b, comment: c, imageUrl: img || null, issues };
}

export async function savePost(id: string, body: string, comment: string, imageUrl = ''): Promise<ActionResult> {
  return guarded(async () => {
    const s = await saveText(id, body, comment, imageUrl);
    const changed = s.body !== s.row.body || s.comment !== s.row.comment || s.imageUrl !== s.row.imageUrl;
    await prisma.linkedinPost.update({
      where: { id },
      // Editing an approved post sends it back for approval: what was approved is what goes out.
      data: { body: s.body, comment: s.comment, imageUrl: s.imageUrl, issues: JSON.stringify(s.issues), ...(changed && s.row.status === 'APPROVED' ? { status: 'DRAFT', approvedAt: null, approvedBy: null } : {}) },
    });
    done();
    return { ok: true, issues: s.issues };
  });
}

export async function approvePost(id: string, body: string, comment: string, imageUrl = ''): Promise<ActionResult> {
  return guarded(async (user) => {
    const s = await saveText(id, body, comment, imageUrl);
    const slot = s.row.scheduledFor && s.row.scheduledFor > new Date() ? s.row.scheduledFor : await freeSlot(new Date(), id);
    await prisma.linkedinPost.update({
      where: { id },
      data: { body: s.body, comment: s.comment, imageUrl: s.imageUrl, issues: JSON.stringify(s.issues), status: 'APPROVED', approvedBy: user, approvedAt: new Date(), scheduledFor: slot, error: null },
    });
    done();
    return { ok: true, issues: s.issues };
  });
}

export async function setPostStatus(id: string, status: 'DRAFT' | 'REJECTED'): Promise<ActionResult> {
  return guarded(async () => {
    const row = await prisma.linkedinPost.findUnique({ where: { id } });
    if (!row || !EDITABLE.includes(row.status)) throw new Error('Post not found or already published');
    const slot = status === 'DRAFT' && row.status === 'FAILED' ? await freeSlot(new Date(), id) : row.scheduledFor;
    await prisma.linkedinPost.update({ where: { id }, data: { status, approvedAt: null, approvedBy: null, scheduledFor: status === 'REJECTED' ? null : slot } });
    done();
    return { ok: true };
  });
}

export async function draftNextPost(): Promise<ActionResult> {
  return guarded(async () => {
    const id = await draftNow();
    done();
    if (!id) return { ok: false as const, error: 'Nothing to draft: no free slot, no page left that has not been posted, or no OPENAI_API_KEY.' };
    return { ok: true };
  });
}

async function put(key: string, value: string) {
  await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
}

export async function saveLinkedinSettings(form: FormData): Promise<ActionResult> {
  return guarded(async () => {
    const token = String(form.get('token') ?? '').trim();
    const orgUrn = String(form.get('orgUrn') ?? '').trim();
    const mintedOn = String(form.get('mintedOn') ?? '').trim();
    if (token) {
      if (/\s/.test(token) || token.length < 20) throw new Error('That does not look like an access token');
      await put(LINKEDIN_KEYS.token, token);
      // A new token gets a new expiry: from its mint date, or today.
      const minted = mintedOn ? new Date(`${mintedOn}T12:00:00Z`) : new Date();
      if (Number.isNaN(minted.getTime())) throw new Error('Mint date is not a date');
      await put(LINKEDIN_KEYS.expiresAt, expiryFromMintDate(minted).toISOString());
    } else if (mintedOn) {
      const minted = new Date(`${mintedOn}T12:00:00Z`);
      if (Number.isNaN(minted.getTime())) throw new Error('Mint date is not a date');
      await put(LINKEDIN_KEYS.expiresAt, expiryFromMintDate(minted).toISOString());
    }
    if (orgUrn) {
      if (!isOrgUrn(orgUrn)) throw new Error('The page URN must look like urn:li:organization:12345');
      await put(LINKEDIN_KEYS.orgUrn, orgUrn);
    }
    const mode = String(form.get('mode') ?? '');
    if (mode === 'required' || mode === 'auto') await put(SETTING_KEYS.mode, mode);
    const link = String(form.get('link') ?? '');
    if (link === 'comment' || link === 'body') await put(SETTING_KEYS.link, link);
    const days = String(form.get('days') ?? '').trim();
    const time = String(form.get('time') ?? '').trim();
    if (days || time) {
      const c = parseCadence(days, time);
      await put(SETTING_KEYS.days, c.days.join(','));
      await put(SETTING_KEYS.time, formatTimes(c.times));
    }
    const version = String(form.get('version') ?? '').trim();
    if (version) {
      if (!/^20\d{4}$/.test(version)) throw new Error('API version is YYYYMM, e.g. 202611');
      await put(SETTING_KEYS.version, version);
    }
    done();
    return { ok: true };
  });
}
