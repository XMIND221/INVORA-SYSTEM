import { decode } from 'base-64';

export type QrPassType = 'invitation' | 'ticket' | 'access' | 'universal';

export interface QrPayload {
  v: number;
  type: QrPassType;
  eventId: string;
  referenceId: string;
  token?: string;
  issuedAt?: string;
}

const UNIVERSAL_PASS_URI = /^invora:\/\/pass\/(.+)$/i;

export function parseUniversalPassUri(raw: string): string | null {
  const match = raw.trim().match(UNIVERSAL_PASS_URI);
  return match?.[1]?.trim() || null;
}

export function parseQrPayload(encoded: string): QrPayload | null {
  const universalRef = parseUniversalPassUri(encoded);
  if (universalRef) {
    return {
      v: 2,
      type: 'universal',
      eventId: '',
      referenceId: universalRef,
    };
  }

  try {
    const json = decode(encoded.trim());
    const parsed = JSON.parse(json) as QrPayload;
    if ((parsed.v !== 1 && parsed.v !== 2) || !parsed.referenceId) return null;
    if (parsed.v === 1 && !parsed.eventId) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Normalise code saisi, lien ou QR structuré → référence lookup pass. */
export function normalizePassReference(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const parsed = parseQrPayload(trimmed);
  if (parsed?.token) return parsed.token;
  if (parsed?.referenceId) return parsed.referenceId;

  if (trimmed.startsWith('http')) {
    try {
      const url = new URL(trimmed);
      const parts = url.pathname.split('/').filter(Boolean);
      return parts[parts.length - 1] ?? trimmed;
    } catch {
      return trimmed;
    }
  }

  const universalRef = parseUniversalPassUri(trimmed);
  if (universalRef) return universalRef;

  return trimmed.replace(/^invora:\/\//i, '').replace(/^\//, '');
}

/** Format QR unifié INVORA PASS (Phase 30). */
export function buildUniversalPassQr(reference: string): string {
  return `invora://pass/${reference.trim()}`;
}

/** QR affiché au visiteur — toujours une référence scannable, jamais une simulation. */
export function toScannableQr(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim() ?? '';
  if (!trimmed) return null;
  if (isUnrealScanReference(trimmed)) return null;
  if (/^invora:\/\//i.test(trimmed)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^PARTY\./i.test(trimmed)) return buildUniversalPassQr(trimmed);
  return buildUniversalPassQr(trimmed);
}

/** QR de démo / simulation — le serveur ne doit jamais les valider. */
export function isUnrealScanReference(raw: string | null | undefined): boolean {
  const u = (raw ?? '').trim().toUpperCase();
  if (!u) return false;
  return u.includes('INVORA-SIMULATION') || u.includes('PARTY.SIM') || /\/SIM\d/.test(u);
}

/** Extrait la référence pass pour validate_access_scan (aligné Web). */
export function passReferenceFromScan(raw: string): string {
  const normalized = normalizePassReference(raw);
  const parsed = parseQrPayload(raw.trim());
  if (parsed?.referenceId) return parsed.referenceId;
  if (parsed?.token) return parsed.token;
  const trimmed = normalized || raw.trim();
  if (trimmed.startsWith('http')) {
    try {
      const url = new URL(trimmed);
      const parts = url.pathname.split('/').filter(Boolean);
      return parts[parts.length - 1] ?? trimmed;
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}
