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
const TEAM_BADGE_URI = /^invora:\/\/badge\/(.+)$/i;
const TEAM_PROFILE_URI = /^invora:\/\/profile\/(.+)$/i;

export function parseTeamBadgeUri(raw: string): string | null {
  const match = raw.trim().match(TEAM_BADGE_URI);
  if (match?.[1]) return `invora://badge/${match[1].trim()}`;
  const bare = raw.trim();
  if (/^BADGE-/i.test(bare)) return `invora://badge/${bare}`;
  if (/^badge\//i.test(bare)) return `invora://badge/${bare.slice(6)}`;
  return null;
}

export function parseTeamProfileUri(raw: string): string | null {
  const match = raw.trim().match(TEAM_PROFILE_URI);
  if (match?.[1]) return `invora://profile/${match[1].trim()}`;
  if (/^profile\//i.test(raw.trim())) {
    return `invora://profile/${raw.trim().slice(8)}`;
  }
  return null;
}

export function parseUniversalPassUri(raw: string): string | null {
  const match = raw.trim().match(UNIVERSAL_PASS_URI);
  return match?.[1]?.trim() || null;
}

export function signedPassUri(reference: string, signature?: string | null): string {
  const ref = reference.trim();
  const sig = signature?.trim();
  if (sig && sig.toLowerCase() !== 'pending') {
    return `invora://pass/${ref}?s=${sig}`;
  }
  return `invora://pass/${ref}`;
}

export function parseQrPayload(encoded: string): QrPayload | null {
  const universalRef = parseUniversalPassUri(encoded);
  if (universalRef) {
    const referenceId = universalRef.split('?')[0] ?? universalRef;
    return {
      v: 2,
      type: 'universal',
      eventId: '',
      referenceId,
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
  if (parsed?.referenceId) return parsed.referenceId.split('?')[0] ?? parsed.referenceId;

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
  if (universalRef) return (universalRef.split('?')[0] ?? universalRef).trim();

  return trimmed.replace(/^invora:\/\//i, '').replace(/^\//, '').split('?')[0] ?? trimmed;
}

/** Format QR unifié INVORA PASS (Phase 30). */
export function buildUniversalPassQr(reference: string, signature?: string | null): string {
  return signedPassUri(reference, signature);
}

/** QR affiché au visiteur — toujours une référence scannable, jamais une simulation. */
export function toScannableQr(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim() ?? '';
  if (!trimmed) return null;
  if (isUnrealScanReference(trimmed)) return null;
  if (/^invora:\/\//i.test(trimmed)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^PARTY\./i.test(trimmed)) return buildUniversalPassQr(trimmed);
  if (parseQrPayload(trimmed)?.token) return trimmed;
  return buildUniversalPassQr(trimmed);
}

/** QR de démo / simulation — le serveur ne doit jamais les valider. */
export function isUnrealScanReference(raw: string | null | undefined): boolean {
  const u = (raw ?? '').trim().toUpperCase();
  if (!u) return false;
  return (
    u.includes('INVORA-SIMULATION') ||
    u.includes('PARTY.SIM') ||
    u.includes('INVORA:PREVIEW') ||
    u.includes('INVORA/PREVIEW') ||
    /\/SIM\d/.test(u)
  );
}

/** Extrait la référence pass pour validate_access_scan (preuve QR intacte). */
export function passReferenceFromScan(raw: string): string {
  const trimmed = raw.trim();
  const teamBadge = parseTeamBadgeUri(trimmed);
  if (teamBadge) return teamBadge;
  const teamProfile = parseTeamProfileUri(trimmed);
  if (teamProfile) return teamProfile;

  if (/^invora:\/\/(pass|badge|profile)\//i.test(trimmed)) return trimmed;
  const parsed = parseQrPayload(trimmed);
  if (parsed?.token) return trimmed;

  const normalized = normalizePassReference(trimmed);
  if (normalized.startsWith('http')) {
    try {
      const url = new URL(normalized);
      const parts = url.pathname.split('/').filter(Boolean);
      return parts[parts.length - 1] ?? normalized;
    } catch {
      return normalized;
    }
  }
  return normalized || trimmed;
}
