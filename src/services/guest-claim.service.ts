import { rpcCall } from '@/lib/supabase-call';

export type ClaimAccessResult =
  | {
      ok: true;
      reference: string;
      firstName?: string;
      accessTypeCode?: string;
      alreadyClaimed?: boolean;
    }
  | { ok: false; reason: string };

function getWebDeviceId(): string {
  if (typeof window === 'undefined') return 'server';
  let id = localStorage.getItem('invora_claim_device_id');
  if (!id) {
    id = `web-${crypto.randomUUID().slice(0, 12)}`;
    localStorage.setItem('invora_claim_device_id', id);
  }
  return id;
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits || digits.length < 8) return '';
  return phone.trim().startsWith('+') ? `+${digits}` : `+${digits}`;
}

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
  const secret = secretCode.trim();
  if (!secret || secret.length < 4) {
    return { ok: false, reason: 'invalid_secret' };
  }

  try {
    const data = await rpcCall<Record<string, unknown>>('verify_event_claim_secret', {
      p_event_key: eventKey.trim(),
      p_secret_code: secret,
    });
    if (!data?.ok) return { ok: false, reason: String(data?.reason ?? 'invalid_secret') };
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (msg.includes('Could not find the function')) {
      return { ok: false, reason: 'service_unavailable' };
    }
    return { ok: false, reason: 'service_unavailable' };
  }
}

export async function claimInviterGuestAccess(
  eventKey: string,
  secretCode: string,
  whatsapp: string,
): Promise<ClaimAccessResult> {
  const e164 = normalizePhone(whatsapp);
  if (!e164) return { ok: false, reason: 'invalid_phone' };

  try {
    const data = await rpcCall<Record<string, unknown>>('claim_inviter_guest_access', {
      p_event_key: eventKey.trim(),
      p_secret_code: secretCode.trim(),
      p_whatsapp: e164,
      p_device_id: getWebDeviceId(),
    });
    return mapClaimResult(data);
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (msg.includes('Could not find the function')) {
      return { ok: false, reason: 'service_unavailable' };
    }
    return { ok: false, reason: 'service_unavailable' };
  }
}

const PHONE_RE = /^\+?[0-9\s().-]{8,20}$/;

export function parsePhoneIdentifier(raw: string): string | null {
  const value = raw.trim();
  if (!value || value.includes('@')) return null;
  const digits = value.replace(/\D/g, '');
  if (PHONE_RE.test(value) && digits.length >= 8) {
    return value.startsWith('+') ? `+${digits}` : `+${digits}`;
  }
  return null;
}

export type DigitalPassView = {
  reference: string;
  holderName: string;
  accessTypeLabel: string;
  qrPayload: string;
  eventTitle: string;
  eventDate: string | null;
  eventLocation: string | null;
};

export async function fetchDigitalPassByReference(reference: string): Promise<DigitalPassView | null> {
  try {
    const data = await rpcCall<Record<string, unknown>>('get_digital_pass_by_reference', {
      p_reference: reference,
      p_device_id: getWebDeviceId(),
    });
    if (!data || typeof data !== 'object') return null;
    const event = (data.event ?? {}) as Record<string, unknown>;
    return {
      reference: String(data.reference ?? reference),
      holderName: String(data.holderName ?? 'Invité'),
      accessTypeLabel: String(data.accessTypeLabel ?? 'Accès'),
      qrPayload: String(data.qrPayload ?? ''),
      eventTitle: String(event.title ?? 'Événement'),
      eventDate: event.startsAt != null ? String(event.startsAt) : null,
      eventLocation: event.location != null ? String(event.location) : null,
    };
  } catch {
    return null;
  }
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
      return 'La récupération est temporairement indisponible. Contactez l\'organisateur.';
    case 'service_unavailable':
      return 'Service temporairement indisponible. Réessayez plus tard.';
    default:
      return 'Impossible de récupérer votre accès.';
  }
}

export const PHONE_NOT_FOUND_DETAIL =
  'Le numéro saisi ne correspond à aucun accès enregistré pour cet événement.\n\nVeuillez contacter l\'organisateur afin de vérifier le numéro WhatsApp associé à votre invitation.';
