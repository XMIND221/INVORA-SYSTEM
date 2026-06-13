import { mapUniversalPassValidation } from '@/lib/universal-pass';
import { getScannerDeviceId } from '@/lib/device-id';
import { supabase } from '@/lib/supabase';
import type { ScannerGateCode, ScannerValidationDisplay, UniversalPassType } from '@invora-types/scanner';
import type { PassZoneAccess } from '@invora-types/scanner';

export type IssuePassInput = {
  eventId: string;
  passType?: UniversalPassType;
  holderName?: string;
  holderPhone?: string;
  holderEmail?: string;
  zoneAccess?: string[];
  maxEntries?: number;
  expiresAt?: string;
};

export async function validatePass(input: {
  eventId: string;
  passReference: string;
  gateCode?: ScannerGateCode;
  sessionToken?: string;
}): Promise<ScannerValidationDisplay> {
  const deviceId = await getScannerDeviceId();
  const gateCode = input.gateCode ?? 'main';
  const passReference = input.passReference.trim();

  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('validate_pass', {
    p_event_id: input.eventId,
    p_pass_reference: passReference,
    p_gate_code: gateCode,
    p_device_id: deviceId,
    ...(input.sessionToken ? { p_session_token: input.sessionToken } : {}),
  });

  if (error) throw error;
  if (!data || typeof data !== 'object') throw new Error('validation_failed');
  return mapUniversalPassValidation(data as Record<string, unknown>);
}

export async function issuePass(input: IssuePassInput): Promise<Record<string, unknown>> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('issue_pass', {
    p_event_id: input.eventId,
    p_pass_type: input.passType ?? 'INVITATION',
    p_holder_name: input.holderName ?? null,
    p_holder_phone: input.holderPhone ?? null,
    p_holder_email: input.holderEmail ?? null,
    p_zone_access: input.zoneAccess ?? null,
    p_max_entries: input.maxEntries ?? 1,
    p_expires_at: input.expiresAt ?? null,
  });

  if (error) throw error;
  return (data ?? {}) as Record<string, unknown>;
}

export async function getPassHistory(passId: string, limit = 50): Promise<unknown[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_pass_history', { p_pass_id: passId, p_limit: limit });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export function formatZoneAccessList(zones?: PassZoneAccess[]): string {
  if (!zones?.length) return 'Entrée principale';
  return zones.map((z) => z.label).join(' · ');
}
