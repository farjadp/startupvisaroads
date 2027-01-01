import { describe, expect, it } from 'vitest';
import { checkUpload, MAX_UPLOAD_BYTES, sniffUpload } from '@/lib/forms/guard';

describe('upload check', () => {
  it('accepts PDF, JPEG and PNG by their signatures', () => {
    expect(sniffUpload(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]))).toBe('pdf');
    expect(sniffUpload(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpeg');
    expect(sniffUpload(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('png');
  });
  it('rejects anything else, whatever its name says', async () => {
    const exe = new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])], 'notes.pdf', { type: 'application/pdf' });
    expect(await checkUpload(exe)).toEqual({ ok: false, reason: 'type' });
    const zip = new File([new Uint8Array([0x50, 0x4b, 0x03, 0x04])], 'notes.docx');
    expect(await checkUpload(zip)).toEqual({ ok: false, reason: 'type' });
  });
  it('rejects files over 5 MB', async () => {
    const big = new File([new Uint8Array(MAX_UPLOAD_BYTES + 1)], 'big.pdf');
    expect(await checkUpload(big)).toEqual({ ok: false, reason: 'size' });
  });
  it('accepts a real small PDF', async () => {
    const pdf = new File([new TextEncoder().encode('%PDF-1.7\n...')], 'notes.pdf');
    expect(await checkUpload(pdf)).toEqual({ ok: true, kind: 'pdf' });
  });
});
