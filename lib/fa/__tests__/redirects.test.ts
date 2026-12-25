import { describe, it, expect } from 'vitest';
import { faRedirectTarget } from '../redirects';
import { TOOL_PATHS, TOOL_CHECK_PATHS } from '../tool-paths';

describe('faRedirectTarget', () => {
  it('redirects a retired Persian mirror path to English', () => {
    expect(faRedirectTarget('/fa/pnp/ontario')).toBe('/en/pnp/ontario');
    expect(faRedirectTarget('/fa/country/denmark')).toBe('/en/country/denmark');
  });

  it('leaves a real Persian page alone', () => {
    expect(faRedirectTarget('/fa/canada-startup-visa')).toBeNull();
    expect(faRedirectTarget('/fa/pnp/nova-scotia')).toBeNull();
    expect(faRedirectTarget('/fa/europe/estonia')).toBeNull();
    expect(faRedirectTarget('/fa/europe/netherlands')).toBeNull();
    expect(faRedirectTarget('/fa')).toBeNull();
    expect(faRedirectTarget('/fa/')).toBeNull();
  });

  it('serves the Persian share image instead of redirecting it to English', () => {
    expect(faRedirectTarget('/fa/opengraph-image')).toBeNull();
    expect(faRedirectTarget('/fa/opengraph-image', false)).toBeNull();
    expect(faRedirectTarget('/fa/opengraph-image', true)).toBeNull();
  });

  it('leaves Persian blog articles alone', () => {
    expect(faRedirectTarget('/fa/blog/some-article')).toBeNull();
  });

  it('never touches English or admin paths', () => {
    expect(faRedirectTarget('/en/pnp/ontario')).toBeNull();
    expect(faRedirectTarget('/fa/admin')).toBeNull();
    expect(faRedirectTarget('/fa/admin/login')).toBeNull();
  });
});

// The tools section (spec tools.md). Today every /fa/tools URL is 301 → /en/tools…;
// with the v2 switch off that must not change. With it on, only the listed pages render.

describe('/fa/tools/* behind the v2 switch', () => {
  it('v2 off: every tools URL keeps its 301 to the English path, as today', () => {
    for (const p of [...TOOL_PATHS, '/tools/', '/tools/check/unknown-route', '/tools/anything']) {
      expect(faRedirectTarget(`/fa${p}`, false)).toBe(`/en${p}`);
    }
  });

  it('v2 on: the hub, the CRS calculator, the funds tool and each checker render in Persian', () => {
    for (const p of TOOL_PATHS) expect(faRedirectTarget(`/fa${p}`, true)).toBeNull();
    expect(TOOL_CHECK_PATHS.length).toBeGreaterThan(10);
  });

  it('v2 on: an unknown checker slug still goes to English (no Persian page, no soft 404)', () => {
    expect(faRedirectTarget('/fa/tools/check/unknown-route', true)).toBe('/en/tools/check/unknown-route');
  });
});
