// The admin Campaigns list page. Kept out of the client component so the
// loading/error rules can be tested without a browser.

export interface CampaignListItem {
  id: string;
  name: string;
  type: string;
  status: string;
  subject: string | null;
  sentAt: string | null;
  createdAt: string;
  _count: { logs: number };
  groups: Array<{ group: { id: string; name: string; color: string } }>;
}

export type CampaignListState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; campaigns: CampaignListItem[] };

// A failed request must never read as "0 campaigns": on 1 Dec 2026 a slow
// list made the queued RCIC send look stopped.
export async function readCampaignList(res: Response): Promise<CampaignListState> {
  let data: { campaigns?: unknown; error?: unknown } | null = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const message = typeof data?.error === 'string' ? data.error : `The server answered ${res.status}.`;
    return { kind: 'error', message };
  }
  if (!data || !Array.isArray(data.campaigns)) {
    return { kind: 'error', message: 'The server sent an unreadable campaign list.' };
  }
  return { kind: 'ready', campaigns: data.campaigns as CampaignListItem[] };
}

export function campaignCountLabel(state: CampaignListState): string {
  if (state.kind === 'loading') return 'Loading campaigns…';
  if (state.kind === 'error') return 'Campaigns could not be loaded';
  const n = state.campaigns.length;
  return `${n} campaign${n !== 1 ? 's' : ''}`;
}
