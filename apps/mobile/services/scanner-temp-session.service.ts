import Constants from 'expo-constants';
import { getDeviceId } from '@/lib/device-id';
import { deleteSecureItem, getSecureItem, setSecureItem } from '@/lib/secure-storage';
import { mapUniversalPassValidation } from '@/lib/universal-pass';
import { supabase } from '@/lib/supabase';
import type { ScannerAccessLevel } from '@/types/event-scanner';
import type { ScannerGateCode, ScannerValidationDisplay } from '@invora-types/scanner';

const SESSION_TOKEN_KEY = 'invora_scanner_temp_token';
const SESSION_META_KEY = 'invora_scanner_temp_meta';

export type ScannerTempSession = {
  sessionId: string;
  sessionToken: string;
  eventId: string;
  eventTitle: string;
  gateCode: ScannerGateCode;
  gateLabel?: string;
  scanLevel: ScannerAccessLevel;
  allowedGates: ScannerGateCode[];
  expiresAt: string;
  shareCode?: string;
  stats?: {
    scansToday: number;
    denied: number;
    lastScanAt: string | null;
  };
};

function mapRpc(row: Record<string, unknown>): ScannerValidationDisplay {
  return mapUniversalPassValidation(row);
}

function mapGates(raw: unknown): ScannerGateCode[] {
  if (!Array.isArray(raw)) return ['main'];
  return raw.map((g) => String(g) as ScannerGateCode);
}

function mapSession(row: Record<string, unknown>, sessionToken?: string): ScannerTempSession {
  return {
    sessionId: String(row.sessionId ?? ''),
    sessionToken: sessionToken ?? String(row.sessionToken ?? ''),
    eventId: String(row.eventId ?? ''),
    eventTitle: String(row.eventTitle ?? 'Événement'),
    gateCode: (row.gateCode as ScannerGateCode) ?? 'main',
    gateLabel: row.gateLabel != null ? String(row.gateLabel) : undefined,
    scanLevel: (row.scanLevel as ScannerAccessLevel) ?? 'standard',
    allowedGates: mapGates(row.allowedGates),
    expiresAt: String(row.expiresAt ?? ''),
    shareCode: row.shareCode != null ? String(row.shareCode) : undefined,
    stats: row.stats
      ? {
          scansToday: Number((row.stats as Record<string, unknown>).scansToday ?? 0),
          denied: Number((row.stats as Record<string, unknown>).denied ?? 0),
          lastScanAt:
            (row.stats as Record<string, unknown>).lastScanAt != null
              ? String((row.stats as Record<string, unknown>).lastScanAt)
              : null,
        }
      : undefined,
  };
}

export async function activateScannerTempSession(code: string): Promise<ScannerTempSession> {
  const deviceId = await getDeviceId();
  const appVersion = Constants.expoConfig?.version ?? null;
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('activate_scanner_temp_session', {
    p_code: code.trim(),
    p_device_id: deviceId,
    p_device_fingerprint: null,
    p_device_label: 'Scanner INVORA',
    p_app_version: appVersion,
  });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;

  const session = mapSession(row);

  await setSecureItem(SESSION_TOKEN_KEY, session.sessionToken);
  await setSecureItem(SESSION_META_KEY, JSON.stringify(session));
  return session;
}

export async function getStoredScannerTempSession(): Promise<ScannerTempSession | null> {
  const raw = await getSecureItem(SESSION_META_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as ScannerTempSession;
    if (!session.sessionToken || !session.eventId) return null;
    if (session.expiresAt && new Date(session.expiresAt).getTime() < Date.now()) {
      await clearScannerTempSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export async function refreshScannerTempSession(): Promise<ScannerTempSession | null> {
  const stored = await getStoredScannerTempSession();
  if (!stored) return null;

  const deviceId = await getDeviceId();
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_scanner_temp_session_context', {
    p_session_token: stored.sessionToken,
    p_device_id: deviceId,
  });

  if (error) {
    await clearScannerTempSession();
    return null;
  }

  const row = (data ?? {}) as Record<string, unknown>;
  const session = mapSession(row, stored.sessionToken);
  await setSecureItem(SESSION_META_KEY, JSON.stringify(session));
  return session;
}

export async function clearScannerTempSession(): Promise<void> {
  await deleteSecureItem(SESSION_TOKEN_KEY);
  await deleteSecureItem(SESSION_META_KEY);
}

export async function validateAccessScanTemp(input: {
  passReference: string;
  gateCode?: ScannerGateCode;
}): Promise<ScannerValidationDisplay> {
  const stored = await getStoredScannerTempSession();
  if (!stored) throw new Error('scanner_session_invalid');

  const deviceId = await getDeviceId();
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('validate_access_scan_anon', {
    p_session_token: stored.sessionToken,
    p_device_id: deviceId,
    p_pass_reference: input.passReference.trim(),
    p_gate_code: input.gateCode ?? stored.gateCode,
  });

  if (error) throw error;
  if (!data || typeof data !== 'object') throw new Error('validation_failed');
  return mapRpc(data as Record<string, unknown>);
}
