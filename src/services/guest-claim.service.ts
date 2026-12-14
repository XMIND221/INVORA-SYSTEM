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

let memoryDeviceId: string | null = null;

function generateDeviceId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `web-${crypto.randomUUID().slice(0, 12)}`;
    }
  } catch {
    // ignore
  }
  return `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getWebDeviceId(): string {
  if (typeof window === 'undefined') return 'server';
  try {
    let id = localStorage.getItem('invora_claim_device_id');
    if (!id) {
      id = generateDeviceId();
      localStorage.setItem('invora_claim_device_id', id);
    }
    return id;
  } catch {
    if (!memoryDeviceId) memoryDeviceId = generateDeviceId();
    return memoryDeviceId;
  }
}

function normalizePhone(phone: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (!digits || digits.length < 8) return '';
  if (digits.length === 9 && /^[73]\d{8}$/.test(digits)) {
    return `+221${digits}`;
  }
  if (digits.length === 10 && /^0[73]\d{8}$/.test(digits)) {
    return `+221${digits.slice(1)}`;
  }
  return `+${digits}`;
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
  if (!PHONE_RE.test(value)) return null;
  const e164 = normalizePhone(value);
  return e164 || null;
}

export type DigitalPassView = {
  reference: string;
  signature: string | null;
  holderName: string;
  accessTypeLabel: string;
  qrPayload: string;
  /** Jeton d'accès lié à cet appareil : sert à obtenir le QR live signé (renouvelé chaque minute). */
  publicToken?: string | null;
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
    const ref = String(data.reference ?? reference).trim();
    const sig = data.signature != null ? String(data.signature).trim() : null;
    const shortQr = `invora://pass/${ref}`;
    return {
      reference: ref,
      signature: sig,
      holderName: String(data.holderName ?? 'Invité'),
      accessTypeLabel: String(data.accessTypeLabel ?? 'Accès'),
      qrPayload: shortQr,
      publicToken: data.publicToken != null ? String(data.publicToken).trim() || null : null,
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
    case 'already_claimed_other_device':
      return 'Cette invitation a déjà été ouverte sur un autre téléphone.';
    case 'missing_device_id':
      return 'Impossible de lier cet accès à cet appareil. Réessayez.';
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
