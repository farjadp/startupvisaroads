// ============================================================================
// lib/forms/guard.ts
// Shared checks for public server-action forms that relay to the team's
// Telegram (31 Dec 2026 security audit):
// - formRateLimited: a per-visitor cap, keyed on the trusted client IP
//   (lib/client-ip.ts), so a script cannot flood the chat with fake leads.
// - checkUpload: an uploaded file is forwarded only if it really is a PDF,
//   JPEG or PNG (by its first bytes, not its name or stated type) and is at
//   most 5 MB. Anything else never reaches the team's devices.
// ============================================================================
import { headers } from 'next/headers';
import { clientIpBucket } from '@/lib/client-ip';
import { rateLimit } from '@/lib/rateLimit';

/** True when this visitor has used up the form's budget. */
export async function formRateLimited(form: string, limit = 5, windowMs = 10 * 60_000): Promise<boolean> {
  const ip = clientIpBucket(await headers());
  return !rateLimit(`form:${form}:${ip}`, limit, windowMs).ok;
}

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export type UploadKind = 'pdf' | 'jpeg' | 'png';

/** The file's real kind from its signature, or null if it is none of the allowed ones. */
export function sniffUpload(head: Uint8Array): UploadKind | null {
  const starts = (sig: number[]) => sig.every((b, i) => head[i] === b);
  if (starts([0x25, 0x50, 0x44, 0x46, 0x2d])) return 'pdf'; // %PDF-
  if (starts([0xff, 0xd8, 0xff])) return 'jpeg';
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  return null;
}

export type UploadCheck = { ok: true; kind: UploadKind } | { ok: false; reason: 'size' | 'type' };

export async function checkUpload(file: File): Promise<UploadCheck> {
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, reason: 'size' };
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const kind = sniffUpload(head);
  return kind ? { ok: true, kind } : { ok: false, reason: 'type' };
}
