// ============================================================================
// Admin: /[locale]/admin/linkedin
// The VisaRoads LinkedIn page queue. Farjad reads each drafted post, edits it,
// and approves it; nothing goes out without that while the approval mode is
// "required" (the default). Also the page token, its expiry and the cadence.
// The token itself never reaches the browser: only whether it is set and when
// it expires. Middleware guards /admin; every action checks the session again.
// ============================================================================
import React from 'react';
import prisma from '@/lib/prisma';
import { readLinkedinCredentials, tokenHealth, tokenDigestLine } from '@/lib/linkedin/token';
import { readQueueSettings, DESTINATION, footerLines, imageSrcFor } from '@/lib/linkedin/queue';
import { formatTimes } from '@/lib/linkedin/schedule';
import { thumbnailDataUri } from '@/lib/linkedin/image';
import LinkedinQueue, { type QueueItem } from '@/components/admin/linkedin/LinkedinQueue';
import LinkedinSettings from '@/components/admin/linkedin/LinkedinSettings';

export const dynamic = 'force-dynamic';

export default async function AdminLinkedinPage() {
  const now = new Date();
  const [creds, settings, open, recent] = await Promise.all([
    readLinkedinCredentials(),
    readQueueSettings(),
    prisma.linkedinPost.findMany({
      where: { destination: DESTINATION, status: { in: ['DRAFT', 'APPROVED', 'FAILED'] } },
      orderBy: { scheduledFor: 'asc' },
      take: 30,
    }),
    prisma.linkedinPost.findMany({
      where: { destination: DESTINATION, status: { in: ['PUBLISHED', 'REJECTED'] } },
      orderBy: { updatedAt: 'desc' },
      take: 20,
    }),
  ]);
  const health = tokenHealth(creds, now);
  // Small previews of each post's picture; the full JPEG is made only when posting.
  const thumbs = new Map(
    await Promise.all(
      [...open, ...recent.slice(0, 6)].map(async (p) => [p.id, await thumbnailDataUri(await imageSrcFor(p).catch(() => ''))] as const),
    ),
  );
  const toItem = (p: (typeof open)[number]): QueueItem => ({
    id: p.id,
    status: p.status,
    sourceTitle: p.sourceTitle,
    sourceUrl: p.sourceUrl,
    sourceType: p.sourceType,
    body: p.body,
    comment: p.comment,
    imageUrl: p.imageUrl ?? '',
    imagePreview: thumbs.get(p.id) ?? null,
    imageError: p.imageError,
    footer: footerLines(p.sourceUrl, p.sourceType, settings.link),
    issues: JSON.parse(p.issues || '[]') as string[],
    scheduledFor: p.scheduledFor?.toISOString() ?? null,
    publishedAt: p.publishedAt?.toISOString() ?? null,
    postUrn: p.postUrn,
    error: p.error,
    commentError: p.commentError,
    approvedBy: p.approvedBy,
    stats: p.impressions != null ? { impressions: p.impressions, clicks: p.clicks, reactions: p.reactions, comments: p.comments } : null,
  });

  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-2 font-serif text-4xl text-[#1a1a1a]">LinkedIn queue</h1>
        <p className="max-w-3xl font-sans text-[#1a1a1a]/60">
          Native posts for the VisaRoads company page, English only, {settings.cadence.days.join(', ')} at {formatTimes(settings.cadence.times)} Toronto —{' '}
          {settings.cadence.times.length} a day, never two within 2 hours. Each goes out with its picture, the{' '}
          {settings.link === 'body' ? 'article link, ' : ''}booking link and three hashtags.{' '}
          {settings.mode === 'required'
            ? 'Nothing goes out until you approve it.'
            : 'Automatic mode: clean drafts go out at their slot without approval.'}{' '}
          {settings.link === 'comment' ? 'The article link goes in the page’s first comment.' : ''}
        </p>
        {tokenDigestLine(health) && (
          <p className="mt-4 max-w-3xl rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 font-sans text-sm text-amber-900">{tokenDigestLine(health)}</p>
        )}
      </div>

      <LinkedinQueue open={open.map(toItem)} recent={recent.map(toItem)} />

      <LinkedinSettings
        token={{ set: Boolean(creds.token), state: health.state, expiresAt: health.expiresAt?.toISOString() ?? null, daysLeft: health.daysLeft ?? null }}
        orgUrn={creds.orgUrn ?? ''}
        settings={{
          mode: settings.mode,
          link: settings.link,
          days: settings.cadence.days.join(','),
          time: formatTimes(settings.cadence.times),
          version: settings.version,
        }}
      />
    </div>
  );
}
