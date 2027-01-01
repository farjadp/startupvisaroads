// ============================================================================
// lib/__tests__/no-committed-secrets.test.ts
// The repo is public. A LinkedIn access token sat in get-orgs.js from 28 Jun to
// 31 Dec 2026. This test fails CI if any tracked file holds a string shaped
// like a live credential. Secrets belong in env vars / Secret Manager only.
// It prints the file and the kind of key, never the value.
// ============================================================================
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const PATTERNS: { kind: string; re: RegExp }[] = [
  { kind: 'LinkedIn access token', re: /\bAQ[UVWX][A-Za-z0-9_-]{150,}/ },
  { kind: 'OpenAI key', re: /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/ },
  { kind: 'Anthropic key', re: /\bsk-ant-[A-Za-z0-9_-]{32,}/ },
  { kind: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { kind: 'Google OAuth client secret', re: /\bGOCSPX-[A-Za-z0-9_-]{20,}/ },
  { kind: 'Telegram bot token', re: /\b\d{8,10}:AA[A-Za-z0-9_-]{33}\b/ },
  { kind: 'Stripe live key', re: /\b(?:sk|rk)_live_[A-Za-z0-9]{20,}/ },
  { kind: 'Resend key', re: /\bre_[A-Za-z0-9]{8}_[A-Za-z0-9]{20,}/ },
  { kind: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { kind: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{36,}/ },
  { kind: 'Slack token', re: /\bxox[baprs]-[A-Za-z0-9-]{20,}/ },
  { kind: 'Private key', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

const SKIP = /\.(png|jpe?g|gif|webp|ico|pdf|woff2?|ttf|otf|mp4|mov|zip|lock)$|package-lock\.json$|no-committed-secrets\.test\.ts$/;

describe('no committed secrets', () => {
  it('no tracked file holds a credential-shaped string', () => {
    const files = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
      .split('\n')
      .filter((f) => f && !SKIP.test(f));
    const hits: string[] = [];
    for (const f of files) {
      let text: string;
      try {
        text = readFileSync(f, 'utf8');
      } catch {
        continue;
      }
      for (const { kind, re } of PATTERNS) if (re.test(text)) hits.push(`${f}: ${kind}`);
    }
    expect(hits).toEqual([]);
  });
});
