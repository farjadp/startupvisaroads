// ============================================================================
// lib/linkedin/api.ts
// The LinkedIn calls the page needs: upload an image, create a post with it,
// and comment on the post.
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

/**
 * Images API: ask for an upload URL owned by the page, PUT the JPEG there,
 * and get back the urn:li:image the post refers to. Same product and scope
 * as posting (w_organization_social).
 */
export async function uploadImage(a: LinkedinAuth, jpeg: Uint8Array, f: Fetch = fetch): Promise<ApiResult> {
  const init = await f('https://api.linkedin.com/rest/images?action=initializeUpload', {
    method: 'POST',
    headers: headers(a),
    body: JSON.stringify({ initializeUploadRequest: { owner: a.orgUrn } }),
  });
  if (init.status !== 200) return { ok: false, status: init.status, error: await errorText(init) };
  const j = (await init.json().catch(() => null)) as { value?: { uploadUrl?: string; image?: string } } | null;
  const uploadUrl = j?.value?.uploadUrl;
  const urn = j?.value?.image;
  if (!uploadUrl || !urn) return { ok: false, status: init.status, error: 'LinkedIn image upload: no upload URL in the reply' };
  const put = await f(uploadUrl, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${a.token}`, 'Content-Type': 'image/jpeg' },
    body: jpeg as BodyInit,
  });
  if (put.status < 200 || put.status >= 300) return { ok: false, status: put.status, error: await errorText(put) };
  return { ok: true, urn };
}

export type PostImage = { urn: string; altText: string };

export async function createPost(a: LinkedinAuth, plainText: string, f: Fetch = fetch, image?: PostImage): Promise<ApiResult> {
  const res = await f('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: headers(a),
    body: JSON.stringify({
      author: a.orgUrn,
      commentary: toLittleText(plainText),
      visibility: 'PUBLIC',
      distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
      ...(image ? { content: { media: { id: image.urn, altText: image.altText.slice(0, 300) } } } : {}),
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
