import { fetchFinanceReport } from '@/services/finance.service';
import { fetchScannerHistory } from '@/services/scanner.service';
import { supabase } from '@/lib/supabase';
import { formatFcfa } from '@/lib/format-fcfa';
import type { ActivityFeedItem } from '@/types/experience-hub';

export async function fetchEventActivityFeed(
  eventId: string,
  limit = 12,
): Promise<ActivityFeedItem[]> {
  const [finance, scans, eventRow] = await Promise.all([
    fetchFinanceReport('organizer', eventId),
    fetchScannerHistory(eventId, 6),
    supabase
      .from('events')
      .select('created_at, updated_at, status, published_at')
      .eq('id', eventId)
      .maybeSingle(),
  ]);

  const items: ActivityFeedItem[] = [];

  if (eventRow.data?.created_at) {
    items.push({
      id: `created-${eventId}`,
      at: String(eventRow.data.created_at),
      kind: 'creation',
      label: 'Expérience créée',
    });
  }

  if (eventRow.data?.updated_at && eventRow.data.updated_at !== eventRow.data.created_at) {
    items.push({
      id: `updated-${eventId}`,
      at: String(eventRow.data.updated_at),
      kind: 'finance',
      label: 'Mise à jour',
    });
  }

  if (eventRow.data?.published_at) {
    items.push({
      id: `published-${eventId}`,
      at: String(eventRow.data.published_at),
      kind: 'publication',
      label: 'Expérience publiée',
    });
  } else if (eventRow.data?.status === 'published' && eventRow.data?.updated_at) {
    items.push({
      id: `published-${eventId}`,
      at: String(eventRow.data.updated_at),
      kind: 'publication',
      label: 'Expérience publiée',
    });
  }

  for (const row of finance.rows) {
    const net = row.organizerNetFcfa ?? 0;
    const isWithdrawal = (row.reference ?? '').toLowerCase().includes('payout');
    items.push({
      id: `fin-${row.at}-${row.reference ?? ''}`,
      at: row.at,
      kind: isWithdrawal ? 'withdrawal' : row.universe === 'inviter' ? 'invitation' : 'sale',
      label: isWithdrawal
        ? 'Retrait'
        : row.universe === 'inviter'
          ? 'Accès INVITER'
          : 'Vente billet',
      detail: net > 0 ? formatFcfa(net) : undefined,
    });
  }

  for (const scan of scans) {
    items.push({
      id: `scan-${scan.scannedAt}`,
      at: scan.scannedAt,
      kind: 'scan',
      label: `Scan · ${scan.holderName}`,
      detail: scan.displayStatus,
    });
  }

  items.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  return items.slice(0, limit);
}
