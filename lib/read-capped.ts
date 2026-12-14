// ============================================================================
// lib/read-capped.ts
// A request body read as a stream and dropped the moment it passes a byte
// cap, so a sender without (or lying about) Content-Length cannot make the
// server hold a large body in memory. Used by /api/team-match.
// ============================================================================
/** The body as text, read chunk by chunk and abandoned as soon as it passes `max` bytes. */
export async function readCapped(stream: ReadableStream<Uint8Array> | null, max: number): Promise<string | 'too_large' | 'error'> {
  if (!stream) return '';
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        await reader.cancel().catch(() => {});
        return 'too_large';
      }
      chunks.push(value);
    }
  } catch {
    return 'error';
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.byteLength;
  }
  return new TextDecoder().decode(all);
}
