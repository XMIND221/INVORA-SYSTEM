import { getScannerDeviceId } from '@/lib/device-id';
import { isUnrealScanReference } from '@/lib/qr-payload';
import { mapUniversalPassValidation } from '@/lib/universal-pass';
import { isOfflineError as isNetworkOffline } from '@/lib/user-error';
import { supabase } from '@/lib/supabase';
import {
  enqueueOfflineScan,
  listPendingOfflineScans,
  removeOfflineScan,
  setOfflineServerQueueId,
} from '@/services/scanner-offline-queue.service';
import { setLastScannerSyncAt } from '@/services/scanner-prefs.service';
import type {
  ScannerFieldAnalytics,
  ScannerGateCode,
  ScannerHistoryEntry,
  ScannerLiveStats,
  ScannerSearchHit,
  ScannerSession,
  ScannerValidationDisplay,
} from '@invora-types/scanner';

function mapRpc(row: Record<string, unknown>): ScannerValidationDisplay {
  return mapUniversalPassValidation(row);
}

export async function fetchScannerSession(eventId?: string): Promise<ScannerSession | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_scanner_session_context', { p_event_id: eventId ?? null });

  if (error) throw error;
  if (!data || typeof data !== 'object') return null;
  const row = data as Record<string, string>;
  return {
    eventId: String(row.eventId),
    eventTitle: String(row.eventTitle),
    gateCode: (row.gateCode as ScannerGateCode) ?? 'main',
    agentName: String(row.agentName ?? 'Agent'),
    teamRole: (row.teamRole as ScannerSession['teamRole']) ?? 'scanner_agent',
  };
}

export async function validateAccessScan(input: {
  eventId: string;
  passReference: string;
  gateCode?: ScannerGateCode;
  forceOffline?: boolean;
  /** Si true : pas de file hors-ligne ni résultat VALID inventé — erreur réelle. */
  onlineOnly?: boolean;
}): Promise<ScannerValidationDisplay> {
  const deviceId = await getScannerDeviceId();
  const gateCode = input.gateCode ?? 'main';
  const passReference = input.passReference.trim();
  if (isUnrealScanReference(passReference)) {
    return {
      scanId: '',
      auditId: '',
      result: 'invalid',
      status: 'denied',
      displayStatus: 'UNKNOWN',
      denialReason: 'invalid_qr',
      denialMessage: 'QR de simulation — ce n’est pas un vrai pass.',
      firstName: '',
      lastName: '',
      accessTypeLabel: 'Refusé',
      eventTitle: '',
      gateCode,
    };
  }

  try {
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('validate_access_scan', {
      p_event_id: input.eventId,
      p_pass_reference: passReference,
      p_gate_code: gateCode,
      p_device_id: deviceId,
      p_ip_address: null,
    });

    if (error) throw error;
    if (!data || typeof data !== 'object') throw new Error('validation_failed');

    await setLastScannerSyncAt(new Date().toISOString());
    return mapRpc(data as Record<string, unknown>);
  } catch (error) {
    if (!input.onlineOnly && (input.forceOffline || isNetworkOffline(error))) {
      return queueOfflineScan(input.eventId, passReference, gateCode, deviceId);
    }
    throw error;
  }
}

async function queueOfflineScan(
  eventId: string,
  passReference: string,
  gateCode: ScannerGateCode,
  deviceId: string,
): Promise<ScannerValidationDisplay> {
  const local = await enqueueOfflineScan({
    eventId,
    passReference,
    gateCode,
    deviceId,
  });

  try {
    const { data: queueId, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('enqueue_scanner_offline_scan', {
      p_event_id: eventId,
      p_pass_reference: passReference,
      p_gate_code: gateCode,
      p_device_id: deviceId,
      p_payload: { localId: local.id, queuedAt: local.queuedAt },
    });
    if (!error && queueId) {
      await setOfflineServerQueueId(local.id, String(queueId));
    }
  } catch {
    /* file locale uniquement */
  }

  return {
    scanId: local.id,
    auditId: '',
    result: 'invalid',
    status: 'denied',
    /** Never present offline queue as server VALID — UI must treat as pending sync. */
    displayStatus: 'UNKNOWN',
    denialMessage: 'Scan enregistré hors ligne — validation serveur en attente. Pas encore VALID.',
    firstName: '',
    lastName: '',
    accessTypeLabel: 'En file d\'attente',
    eventTitle: '',
    gateCode,
  };
}

export async function searchAccessForScan(
  eventId: string,
  query: string,
): Promise<ScannerSearchHit[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('search_access_for_scan', { p_event_id: eventId, p_query: query });

  if (error) throw error;
  const payload = (data ?? {}) as { results?: Record<string, unknown>[] };
  const rows = Array.isArray(payload.results) ? payload.results : [];

  return rows.map((r) => {
    const passKind = (r.pass_kind === 'ticket' ? 'ticket' : 'invitation') as ScannerSearchHit['passKind'];
    const uniqueCode = r.unique_code != null ? String(r.unique_code) : null;
    const qrRef = r.qr_payload != null ? String(r.qr_payload) : null;
    return {
      passKind,
      accessId: String(r.access_id ?? ''),
      firstName: r.first_name != null ? String(r.first_name) : null,
      lastName: r.last_name != null ? String(r.last_name) : null,
      phone: r.phone != null ? String(r.phone) : null,
      email: r.email != null ? String(r.email) : null,
      uniqueCode,
      accessStatus: String(r.access_status ?? ''),
      passReference: qrRef || uniqueCode || '',
    };
  });
}

export type ScannerLiveStatsExtended = ScannerLiveStats & {
  todayValidated: number;
  todayDenied: number;
  lastScanAt: string | null;
  validationRate: number;
  recentScans: {
    id: string;
    guestName: string;
    status: string;
    at: string;
    displayStatus?: string;
    gateCode?: string;
    accessTypeLabel?: string;
  }[];
};

export async function fetchScannerLiveStats(eventId: string): Promise<ScannerLiveStatsExtended> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_scanner_live_stats', { p_event_id: eventId });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  const recent = Array.isArray(row.recentScans) ? row.recentScans : [];

  return {
    entered: Number(row.entered ?? 0),
    expected: Number(row.expected ?? 0),
    denied: Number(row.denied ?? 0),
    presenceRate: Number(row.presenceRate ?? 0),
    avgValidationMs: Number(row.avgValidationMs ?? 450),
    topGate: (row.topGate as ScannerGateCode) ?? null,
    recentIncidents: Number(row.recentIncidents ?? 0),
    todayValidated: Number(row.todayValidated ?? row.entered ?? 0),
    todayDenied: Number(row.todayDenied ?? 0),
    lastScanAt: row.lastScanAt != null ? String(row.lastScanAt) : null,
    validationRate: Number(row.validationRate ?? 0),
    recentScans: recent.map((r) => {
      const item = r as Record<string, unknown>;
      return {
        id: String(item.id ?? ''),
        guestName: String(item.guestName ?? '—'),
        status: String(item.status ?? ''),
        at: String(item.at ?? ''),
        displayStatus: item.displayStatus != null ? String(item.displayStatus) : undefined,
        gateCode: item.gateCode != null ? String(item.gateCode) : undefined,
        accessTypeLabel: item.accessTypeLabel != null ? String(item.accessTypeLabel) : undefined,
      };
    }),
  };
}

export async function fetchScannerHistory(
  eventId: string,
  limit = 50,
  offset = 0,
): Promise<ScannerHistoryEntry[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_scanner_history', { p_event_id: eventId, p_limit: limit + offset });

  if (error) throw error;
  const rows = (Array.isArray(data) ? data : []).slice(offset, offset + limit);
  return rows.map((raw) => {
    const row = raw as Record<string, unknown>;
    return {
      id: String(row.id ?? ''),
      at: String(row.at ?? row.scanned_at ?? ''),
      gateCode: (row.gateCode ?? row.gate_code ?? 'main') as ScannerGateCode,
      agentName: String(row.agentName ?? row.agent_name ?? 'Agent'),
      status: (row.status === 'validated' ? 'validated' : 'denied') as ScannerHistoryEntry['status'],
      denialReason: row.denialReason as ScannerHistoryEntry['denialReason'],
      guestName: String(row.guestName ?? row.holder_name ?? row.holderName ?? '—'),
      accessTypeLabel: String(row.accessTypeLabel ?? row.access_type_label ?? '—'),
      passReference: String(row.passReference ?? row.pass_reference ?? ''),
      displayStatus: row.displayStatus as ScannerHistoryEntry['displayStatus'],
      deviceLabel: row.deviceLabel != null ? String(row.deviceLabel) : undefined,
      sessionId: row.sessionId != null ? String(row.sessionId) : undefined,
      teamMemberId: row.teamMemberId != null ? String(row.teamMemberId) : undefined,
      roleLabel: row.roleLabel != null ? String(row.roleLabel) : undefined,
      deviceId: row.deviceId != null ? String(row.deviceId) : undefined,
    };
  });
}

export async function fetchScannerFieldAnalytics(
  eventId: string,
): Promise<ScannerFieldAnalytics> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_scanner_field_analytics', { p_event_id: eventId });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    validated: Number(row.validated ?? 0),
    denied: Number(row.denied ?? 0),
    avgValidationMs: Number(row.avgValidationMs ?? 450),
    topGate: (row.topGate as ScannerFieldAnalytics['topGate']) ?? null,
    peakHour: String(row.peakHour ?? '—'),
    scansByGate: (row.scansByGate ?? {}) as ScannerFieldAnalytics['scansByGate'],
  };
}

export async function syncScannerOfflineBatch(): Promise<{ synced: number; failed: number }> {
  try {
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('sync_scanner_offline_batch', { p_limit: 50 });

    if (error) throw error;
    const row = (data ?? {}) as { synced?: number; failed?: number };
    const synced = Number(row.synced ?? 0);

    if (synced > 0) {
      const pending = await listPendingOfflineScans();
      for (const item of pending.slice(0, synced)) {
        await removeOfflineScan(item.id);
      }
      await setLastScannerSyncAt(new Date().toISOString());
    }

    return { synced, failed: Number(row.failed ?? 0) };
  } catch {
    return { synced: 0, failed: 0 };
  }
}
