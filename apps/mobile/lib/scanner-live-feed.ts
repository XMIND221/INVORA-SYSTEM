import { gateLabel } from '@/lib/scanner-terrain-roles';
import type { ScannerLiveFeedRow } from '@/types/event-scanner';
import type { ScannerHistoryEntry } from '@invora-types/scanner';
import type { ScannerGateCode } from '@invora-types/scanner';

export function mapHistoryToLiveFeed(rows: ScannerHistoryEntry[]): ScannerLiveFeedRow[] {
  return rows.map((row) => ({
    id: row.id,
    at: row.at,
    guestName: row.guestName,
    accessTypeLabel: row.accessTypeLabel,
    gateCode: row.gateCode,
    gateLabel: gateLabel(row.gateCode),
    agentName: row.agentName,
    deviceLabel: row.agentName !== 'Agent' ? row.agentName : 'Scanner terrain',
    status: resolveStatus(row),
    displayStatus: row.displayStatus,
  }));
}

function resolveStatus(row: ScannerHistoryEntry): ScannerLiveFeedRow['status'] {
  if (row.displayStatus === 'USED' || row.denialReason === 'already_used') return 'duplicate';
  if (row.status === 'validated') return 'validated';
  return 'denied';
}

export function countLiveMetrics(rows: ScannerLiveFeedRow[]) {
  const validated = rows.filter((r) => r.status === 'validated').length;
  const denied = rows.filter((r) => r.status === 'denied').length;
  const duplicate = rows.filter((r) => r.status === 'duplicate').length;
  const lastScanAt = rows[0]?.at ?? null;
  return { validated, denied, duplicate, lastScanAt };
}

export function presenceRate(validated: number, expected: number): number {
  if (expected <= 0) return 0;
  return Math.min(100, Math.round((validated / expected) * 1000) / 10);
}

export function gateLabelFromCode(code: string): string {
  return gateLabel(code as ScannerGateCode);
}
