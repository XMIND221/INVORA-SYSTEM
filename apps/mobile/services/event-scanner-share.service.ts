import { logEventAction } from '@/lib/log-event-action';
import { supabase } from '@/lib/supabase';
import {
  parseTerrainRoleFromLabel,
  terrainRoleStorageLabel,
  terrainScannerRole,
} from '@/lib/scanner-terrain-roles';
import type {
  ScannerAccessLevel,
  ScannerDeviceRow,
  ScannerShareCode,
  ScannerStaffDashboard,
  TerrainScannerRole,
} from '@/types/event-scanner';
import type { ScannerGateCode } from '@invora-types/scanner';

/** PostgREST renvoie parfois un JSONB tableau/objet sous forme de string. */
function parseRpcJsonValue<T>(data: unknown): T | null {
  if (data == null) return null;
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as T;
    } catch {
      return null;
    }
  }
  return data as T;
}

function parseRpcJsonArray(data: unknown): Record<string, unknown>[] {
  const parsed = parseRpcJsonValue<unknown>(data);
  if (Array.isArray(parsed)) return parsed as Record<string, unknown>[];
  return [];
}

function assertScannerShareRow(share: ScannerShareCode): void {
  if (!share.id?.trim() || !share.code?.trim()) {
    throw new Error('scanner_share_incomplete');
  }
}

function mapShare(row: Record<string, unknown>): ScannerShareCode {
  const gates = Array.isArray(row.allowedGates) ? row.allowedGates : [];
  const scanLevel = (row.scanLevel as ScannerAccessLevel) ?? 'standard';
  const label = String(row.label ?? 'Scanner');
  const terrainRole = parseTerrainRoleFromLabel(label, scanLevel);
  return {
    id: String(row.id ?? ''),
    code: String(row.code ?? ''),
    label,
    terrainRole,
    scanLevel,
    gateCode: (row.gateCode as ScannerGateCode) ?? 'main',
    allowedGates: gates.map((g) => String(g) as ScannerGateCode),
    expiresAt: String(row.expiresAt ?? ''),
    maxSessions: Number(row.maxSessions ?? 50),
    sessionCount: Number(row.sessionCount ?? 0),
    isActive: Boolean(row.isActive ?? false),
    signature: String(row.signature ?? ''),
    shareLink: String(row.shareLink ?? ''),
    revokedAt: row.revokedAt != null ? String(row.revokedAt) : null,
    createdAt: String(row.createdAt ?? ''),
  };
}

function mapDevice(row: Record<string, unknown>): ScannerDeviceRow {
  const scanLevel = (row.scan_level ?? row.scanLevel ?? 'standard') as ScannerAccessLevel;
  const activationCode = row.activation_code != null ? String(row.activation_code) : row.activationCode != null ? String(row.activationCode) : null;
  const roleLabel = row.role_label != null ? String(row.role_label) : row.roleLabel != null ? String(row.roleLabel) : undefined;
  const approvalRaw = String(row.approval_status ?? row.approvalStatus ?? 'approved');
  const approvalStatus =
    approvalRaw === 'pending' || approvalRaw === 'rejected' ? approvalRaw : 'approved';
  return {
    sessionId: String(row.session_id ?? row.sessionId ?? ''),
    sessionKind: row.session_kind === 'authenticated' || row.sessionKind === 'authenticated'
      ? 'authenticated'
      : 'temporary',
    deviceId: String(row.device_id ?? row.deviceId ?? ''),
    deviceLabel: String(row.device_label ?? row.deviceLabel ?? 'Appareil'),
    gateCode: (row.gate_code ?? row.gateCode ?? 'main') as ScannerGateCode,
    scanLevel,
    terrainRole: parseTerrainRoleFromLabel(roleLabel ?? String(row.device_label ?? row.deviceLabel ?? ''), scanLevel),
    isActive: Boolean(row.is_active ?? row.isActive ?? false),
    approvalStatus,
    roleLabel,
    expiresAt: row.expires_at != null ? String(row.expires_at) : row.expiresAt != null ? String(row.expiresAt) : null,
    lastScanAt: row.last_scan_at != null ? String(row.last_scan_at) : row.lastScanAt != null ? String(row.lastScanAt) : null,
    startedAt: String(row.started_at ?? row.startedAt ?? ''),
    appVersion: row.app_version != null ? String(row.app_version) : row.appVersion != null ? String(row.appVersion) : null,
    activationCode,
  };
}

export async function createScannerShare(input: {
  eventId: string;
  terrainRole: TerrainScannerRole;
  gateCode?: ScannerGateCode;
  expiresHours?: number;
  maxSessions?: number;
}): Promise<ScannerShareCode> {
  const role = terrainScannerRole(input.terrainRole);
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('create_event_scanner_share', {
    p_event_id: input.eventId,
    p_scan_level: role.scanLevel,
    p_gate_code: input.gateCode ?? role.defaultGate,
    p_expires_hours: input.expiresHours ?? 24,
    p_max_sessions: input.maxSessions ?? 50,
    p_label: terrainRoleStorageLabel(input.terrainRole),
  });

  if (error) throw error;
  const share = mapShare(parseRpcJsonValue<Record<string, unknown>>(data) ?? {});
  assertScannerShareRow(share);
  void logEventAction({
    eventId: input.eventId,
    actionKey: 'scanner.added',
    actionLabel: `a ajouté un poste scanner ${role.label}`,
    metadata: { terrainRole: input.terrainRole, shareId: share.id },
  });
  return share;
}

/** @deprecated utiliser terrainRole */
export async function createScannerShareLegacy(input: {
  eventId: string;
  scanLevel?: ScannerAccessLevel;
  gateCode?: ScannerGateCode;
  expiresHours?: number;
  maxSessions?: number;
  label?: string;
}): Promise<ScannerShareCode> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('create_event_scanner_share', {
    p_event_id: input.eventId,
    p_scan_level: input.scanLevel ?? 'standard',
    p_gate_code: input.gateCode ?? 'main',
    p_expires_hours: input.expiresHours ?? 24,
    p_max_sessions: input.maxSessions ?? 50,
    p_label: input.label ?? null,
  });

  if (error) throw error;
  const share = mapShare(parseRpcJsonValue<Record<string, unknown>>(data) ?? {});
  assertScannerShareRow(share);
  return share;
}

export async function listScannerShares(eventId: string): Promise<ScannerShareCode[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_event_scanner_shares', { p_event_id: eventId });

  if (error) throw error;
  return parseRpcJsonArray(data).map((r) => mapShare(r));
}

export async function revokeScannerShare(codeId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('revoke_event_scanner_share', { p_code_id: codeId });

  if (error) throw error;
}

export async function listScannerDevices(eventId: string): Promise<ScannerDeviceRow[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_event_scanner_devices', { p_event_id: eventId });

  if (error) throw error;
  const payload = (data ?? {}) as Record<string, unknown>;
  const devices = Array.isArray(payload.devices) ? payload.devices : [];
  return devices.map((d) => mapDevice(d as Record<string, unknown>));
}

export async function revokeScannerDevice(
  sessionId: string,
  sessionKind: 'temporary' | 'authenticated' = 'temporary',
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('revoke_scanner_device_session', {
    p_session_id: sessionId,
    p_session_kind: sessionKind,
  });

  if (error) throw error;
}

export async function approveScannerSession(sessionId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('approve_scanner_session', { p_session_id: sessionId });

  if (error) throw error;
}

export async function rejectScannerSession(sessionId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('reject_scanner_session', { p_session_id: sessionId });

  if (error) throw error;
}

export async function fetchScannerStaffDashboard(eventId: string): Promise<ScannerStaffDashboard> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_event_scanner_staff_dashboard', { p_event_id: eventId });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    activeScanners: Number(row.activeScanners ?? 0),
    activeShareCodes: Number(row.activeShareCodes ?? 0),
    live: (row.live ?? {}) as Record<string, unknown>,
    byGate: (row.byGate ?? {}) as Record<string, number>,
  };
}
