import { normalizePhone } from '@/lib/inviter-engine';
import { getDeviceId } from '@/lib/device-id';
import { isRpcMissing, getSupabaseMessage } from '@/lib/supabase-errors';
import { supabase } from '@/lib/supabase';

export type ClaimAccessResult =
  | {
      ok: true;
      reference: string;
      firstName?: string;
      accessTypeCode?: string;
      alreadyClaimed?: boolean;
    }
  | { ok: false; reason: string };

function mapClaimResult(data: unknown): ClaimAccessResult {
  if (!data || typeof data !== 'object') return { ok: false, reason: 'unknown' };
  const row = data as Record<string, unknown>;
  if (!row.ok) {
    return { ok: false, reason: String(row.reason ?? 'unknown') };
  }
  const reference = String(row.reference ?? '').trim();
  if (!reference) return { ok: false, reason: 'no_reference' };
  return {
    ok: true,
    reference,
    firstName: row.firstName != null ? String(row.firstName) : undefined,
    accessTypeCode: row.accessTypeCode != null ? String(row.accessTypeCode) : undefined,
    alreadyClaimed: row.alreadyClaimed === true,
  };
}

export async function verifyEventClaimSecret(
  eventKey: string,
  secretCode: string,
): Promise<{ ok: boolean; reason?: string }> {
  const secret = secretCode.trim().replace(/[^A-Za-z0-9]/g, '');
  if (!secret || secret.length < 4) {
    return { ok: false, reason: 'invalid_secret' };
  }

  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('verify_event_claim_secret', {
    p_event_key: eventKey.trim(),
    p_secret_code: secret,
  });

  if (error) {
    if (isRpcMissing(error)) return { ok: false, reason: 'service_unavailable' };
    console.warn('[guest-claim] verify secret failed', getSupabaseMessage(error));
    return { ok: false, reason: 'service_unavailable' };
  }

  if (!data || typeof data !== 'object') return { ok: false, reason: 'unknown' };
  const row = data as Record<string, unknown>;
  if (!row.ok) return { ok: false, reason: String(row.reason ?? 'invalid_secret') };
  return { ok: true };
}

export async function claimInviterGuestAccess(
  eventKey: string,
  secretCode: string,
  whatsapp: string,
): Promise<ClaimAccessResult> {
  const normalized = normalizePhone(whatsapp);
  const digits = normalized.replace(/\D/g, '');
  if (!normalized || digits.length < 8) {
    return { ok: false, reason: 'invalid_phone' };
  }
  const e164 = normalized.startsWith('+') ? `+${digits}` : `+${digits}`;
  const deviceId = await getDeviceId();
  const secret = secretCode.trim().replace(/[^A-Za-z0-9]/g, '');

  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('claim_inviter_guest_access', {
    p_event_key: eventKey.trim(),
    p_secret_code: secret,
    p_whatsapp: e164,
    p_device_id: deviceId,
  });

  if (error) {
    if (isRpcMissing(error)) return { ok: false, reason: 'service_unavailable' };
    console.warn('[guest-claim] claim failed', getSupabaseMessage(error));
    return { ok: false, reason: 'service_unavailable' };
  }

  return mapClaimResult(data);
}

export function guestClaimErrorMessage(reason?: string): string {
  switch (reason) {
    case 'invalid_phone':
      return 'Numéro invalide — vérifiez le format (+221…).';
    case 'invalid_secret':
      return 'Le code secret ne correspond pas à cet événement.';
    case 'phone_not_found':
      return 'Le numéro saisi ne correspond à aucun accès enregistré pour cet événement.';
    case 'expired':
    case 'link_expired':
      return 'Ce lien de récupération a expiré.';
    case 'link_invalid':
    case 'not_found':
      return 'Ce n’est pas un lien INVORA reconnu.';
    case 'rate_limited':
      return 'Trop de tentatives. Réessayez dans une heure.';
    case 'insufficient_credits':
      return 'L’organisateur n’a plus de crédits disponibles. Demandez-lui de recharger, puis réessayez.';
    case 'already_claimed':
    case 'already_claimed_other_device':
      return 'Cette carte a déjà été récupérée. Ouvrez-la sur le téléphone d’origine.';
    case 'missing_device_id':
      return 'Impossible d’identifier cet appareil. Réessayez.';
    case 'service_unavailable':
      return 'Service temporairement indisponible. Réessayez plus tard.';
    default:
      return 'Impossible de récupérer votre accès.';
  }
}

/** Code personnel d'invité (INV-XXXXXX-XXXXXXXX), collé seul sans le lien. */
export function looksLikeGuestCode(raw: string): boolean {
  return /^INV[-\s]?[0-9A-Z]{6}[-\s]?[0-9A-Z]{8}$/i.test(raw.trim());
}

/**
 * Retrouve l'événement d'un code invité collé seul. Renvoie la référence publique
 * (slug) ou null. Le numéro WhatsApp reste vérifié au moment de la récupération.
 */
export async function resolveGuestCodeEvent(code: string): Promise<string | null> {
  const { data, error } = await supabase.rpc('resolve_guest_code_event' as never, { p_code: code.trim().toUpperCase() } as never);
  if (error) {
    if (!isRpcMissing(error)) console.warn('[guest-claim] resolve code', getSupabaseMessage(error));
    return null;
  }
  return typeof data === 'string' && data.trim() ? data.trim() : null;
}
