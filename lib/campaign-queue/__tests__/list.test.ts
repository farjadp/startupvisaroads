// The admin Campaigns list: on 1 Dec 2026 it read "0 campaigns" while the
// Marketing overview showed a QUEUED send and four DONE ones. The API was
// shipping every campaign's full HTML (3.3 MB) and the page printed a count
// of zero until that arrived, or forever if the request failed.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

const db = vi.hoisted(() => ({
  campaign: { findMany: vi.fn() },
}));
vi.mock('@/lib/prisma', () => ({ default: db }));

import { GET } from '@/app/api/marketing/campaigns/route';
import { signJWT } from '@/lib/auth';
import { campaignCountLabel, readCampaignList, type CampaignListItem } from '../list';

const SECRET = 'test-secret-at-least-16-chars';

const item = (status: string, i: number): CampaignListItem => ({
  id: `c${i}`,
  name: `Campaign ${i}`,
  type: 'EMAIL',
  status,
  subject: 'Hello',
  sentAt: null,
  createdAt: '2026-11-18T00:00:00.000Z',
  _count: { logs: i },
  groups: [{ group: { id: 'g1', name: 'Full RCIC', color: '#CCFF00' } }],
});
const ALL_STATUSES = ['DRAFT', 'SCHEDULED', 'QUEUED', 'PAUSED', 'SENDING', 'DONE', 'FAILED'];

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('GET /api/marketing/campaigns', () => {
  const prevSecret = process.env.JWT_SECRET;
  let cookie = '';

  beforeEach(async () => {
    process.env.JWT_SECRET = SECRET;
    cookie = `admin_session=${await signJWT({ username: 'farjad', exp: Math.floor(Date.now() / 1000) + 3600 }, SECRET)}`;
    db.campaign.findMany.mockReset();
  });
  afterEach(() => {
    process.env.JWT_SECRET = prevSecret;
  });

  it('refuses a request without an admin session', async () => {
    const res = await GET(new NextRequest('http://localhost/api/marketing/campaigns'));
    expect(res.status).toBe(401);
    expect(db.campaign.findMany).not.toHaveBeenCalled();
  });

  it('lists campaigns in every status, queue states included', async () => {
    db.campaign.findMany.mockResolvedValue(ALL_STATUSES.map(item));
    const res = await GET(new NextRequest('http://localhost/api/marketing/campaigns', { headers: { cookie } }));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.campaigns.map((c: CampaignListItem) => c.status)).toEqual(ALL_STATUSES);

    const args = db.campaign.findMany.mock.calls[0][0];
    expect(args.where).toBeUndefined();
  });

  it('does not send campaign bodies to the list', async () => {
    db.campaign.findMany.mockResolvedValue([]);
    await GET(new NextRequest('http://localhost/api/marketing/campaigns', { headers: { cookie } }));
    const args = db.campaign.findMany.mock.calls[0][0];
    expect(args.include).toBeUndefined();
    expect(args.select).toBeDefined();
    expect(args.select.body).toBeUndefined();
    expect(args.select.smsBody).toBeUndefined();
    // …but everything the list renders is there.
    for (const key of ['id', 'name', 'type', 'status', 'subject', 'sentAt', 'createdAt', '_count', 'groups']) {
      expect(args.select[key], key).toBeTruthy();
    }
  });
});

describe('readCampaignList', () => {
  it('returns every campaign the server sent', async () => {
    const state = await readCampaignList(jsonResponse(200, { campaigns: [item('QUEUED', 1), item('DONE', 2)] }));
    expect(state).toEqual({ kind: 'ready', campaigns: [item('QUEUED', 1), item('DONE', 2)] });
    expect(campaignCountLabel(state)).toBe('2 campaigns');
  });

  it('turns a 401 into an error, not an empty list', async () => {
    const state = await readCampaignList(jsonResponse(401, { error: 'Unauthorized' }));
    expect(state).toEqual({ kind: 'error', message: 'Unauthorized' });
    expect(campaignCountLabel(state)).not.toMatch(/^0 /);
  });

  it('turns a non-JSON 500 page into an error', async () => {
    const state = await readCampaignList(new Response('<html>Internal Server Error</html>', { status: 500 }));
    expect(state).toEqual({ kind: 'error', message: 'The server answered 500.' });
  });

  it('treats a 200 without a campaign array as an error', async () => {
    const state = await readCampaignList(jsonResponse(200, { nope: true }));
    expect(state.kind).toBe('error');
  });
});

describe('campaignCountLabel', () => {
  it('never says 0 campaigns while loading', () => {
    expect(campaignCountLabel({ kind: 'loading' })).toBe('Loading campaigns…');
  });

  it('counts one and zero correctly once loaded', () => {
    expect(campaignCountLabel({ kind: 'ready', campaigns: [item('DONE', 1)] })).toBe('1 campaign');
    expect(campaignCountLabel({ kind: 'ready', campaigns: [] })).toBe('0 campaigns');
  });
});
