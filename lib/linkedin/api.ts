// ============================================================================
// lib/linkedin/api.ts
// The two LinkedIn calls the page needs: create a post, then comment on it.
//
// Posts API (/rest/posts), not the legacy /v2/ugcPosts the old poster used.
// Both need `w_organization_social`, which only the Community Management API
// (or Advertising API) product grants, and the token's member must be an
// admin of the page.
//
// `commentary` is LinkedIn "little text": several characters are syntax, and
// an unescaped one can truncate or reject the post. Hashtags must be written
// as {hashtag|\#|Tag}. toLittleText does both; the stored body stays plain.
// ============================================================================

export type LinkedinAuth = { token: string; orgUrn: string; version: string };
export type ApiResult = { ok: true; urn: string } | { ok: false; status: number; error: string };
type Fetch = typeof fetch;

/** Versioned API month. Override with the LINKEDIN_API_VERSION setting when LinkedIn retires it. */
export const DEFAULT_API_VERSION = '202611';

const RESERVED = /[\\|{}@[\]()<>#*_~]/g;

/** Plain post text → LinkedIn little text, with #Tags as real hashtags. */
export function toLittleText(plain: string): string {
  const parts = plain.split(/(#[A-Za-z][A-Za-z0-9]*)/g);
  return parts
    .map((p) => (/^#[A-Za-z][A-Za-z0-9]*$/.test(p) ? `{hashtag|\\#|${p.slice(1)}}` : p.replace(RESERVED, (c) => `\\${c}`)))
    .join('');
}

function headers(a: LinkedinAuth): Record<string, string> {
  return {
    Authorization: `Bearer ${a.token}`,
    'LinkedIn-Version': a.version,
    'X-Restli-Protocol-Version': '2.0.0',
    'Content-Type': 'application/json',
  };
}

/** LinkedIn's error body, shortened for the admin and the alert. */
async function errorText(res: Response): Promise<string> {
  const raw = await res.text().catch(() => '');
  let msg = raw;
  try {
    const j = JSON.parse(raw) as { message?: string; code?: string };
    msg = [j.code, j.message].filter(Boolean).join(': ') || raw;
  } catch {
    /* not JSON */
  }
  return `LinkedIn ${res.status}${msg ? ` — ${msg.slice(0, 300)}` : ''}`;
}

export async function createPost(a: LinkedinAuth, plainText: string, f: Fetch = fetch): Promise<ApiResult> {
  const res = await f('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: headers(a),
    body: JSON.stringify({
      author: a.orgUrn,
      commentary: toLittleText(plainText),
      visibility: 'PUBLIC',
      distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    }),
  });
  if (res.status !== 201) return { ok: false, status: res.status, error: await errorText(res) };
  const urn = res.headers.get('x-restli-id') ?? res.headers.get('x-linkedin-id') ?? '';
  if (!urn) return { ok: false, status: res.status, error: 'LinkedIn 201 without a post id' };
  return { ok: true, urn };
}

/** A comment by the page itself on its own post — where the article link goes. */
export async function createComment(a: LinkedinAuth, postUrn: string, text: string, f: Fetch = fetch): Promise<ApiResult> {
  const res = await f(`https://api.linkedin.com/rest/socialActions/${encodeURIComponent(postUrn)}/comments`, {
    method: 'POST',
    headers: headers(a),
    body: JSON.stringify({ actor: a.orgUrn, object: postUrn, message: { text } }),
  });
  if (res.status !== 201 && res.status !== 200) return { ok: false, status: res.status, error: await errorText(res) };
  const urn = res.headers.get('x-restli-id') ?? '';
  return { ok: true, urn };
}

/** The public URL of a post, for the admin and the alert. */
export function postUrl(urn: string): string {
  return `https://www.linkedin.com/feed/update/${urn}/`;
}
