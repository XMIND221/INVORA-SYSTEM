/** Groupe d’entrée visiteur — helpers purs (sécurité = serveur). */

export const PARTY_QR_PREFIX = 'PARTY.';
export const PARTY_ARM_TTL_SEC = 90;
export const PACK_CLAIM_PREFIX = 'pack.';

export function clampPartySize(requested: number, remaining: number): number {
  if (!Number.isFinite(requested) || !Number.isFinite(remaining)) return 1;
  const max = Math.max(0, Math.trunc(remaining));
  if (max <= 0) return 0;
  const n = Math.trunc(requested);
  if (n < 1) return 1;
  return Math.min(n, max);
}

export function partySizeChoices(remaining: number): number[] {
  const max = Math.max(0, Math.trunc(remaining));
  if (max <= 0) return [];
  return Array.from({ length: max }, (_, i) => i + 1);
}

export function isPartyQrReference(raw: string | null | undefined): boolean {
  const v = raw?.trim() ?? '';
  if (!v) return false;
  const upper = v.toUpperCase();
  if (upper.startsWith(PARTY_QR_PREFIX)) return true;
  if (upper.includes('/PARTY.')) return true;
  return /^invora:\/\/pass\/PARTY\./i.test(v);
}

export function parsePartyArmToken(raw: string | null | undefined): string | null {
  const v = raw?.trim() ?? '';
  if (!v) return null;
  const stripped = v
    .replace(/^invora:\/\/pass\//i, '')
    .replace(/^https?:\/\/[^/]+\/pass\//i, '');
  const upper = stripped.toUpperCase();
  if (!upper.startsWith(PARTY_QR_PREFIX)) return null;
  const token = stripped.slice(PARTY_QR_PREFIX.length).trim();
  return token.length >= 8 ? token : null;
}

export function buildPartyQrPayload(armToken: string): string {
  const token = armToken.trim();
  return `${PARTY_QR_PREFIX}${token}`;
}

export function isPackClaimRef(ref: string | null | undefined): boolean {
  const v = ref?.trim() ?? '';
  return v.toLowerCase().startsWith(PACK_CLAIM_PREFIX);
}

export function packShareTokenFromRef(ref: string | null | undefined): string | null {
  const v = ref?.trim() ?? '';
  if (!isPackClaimRef(v)) return null;
  const token = v.slice(PACK_CLAIM_PREFIX.length).trim();
  return token.length >= 8 ? token : null;
}

export function buildPackClaimRef(shareToken: string): string {
  return `${PACK_CLAIM_PREFIX}${shareToken.trim()}`;
}

export function partyPlacesLabel(remaining: number): string {
  const n = Math.max(0, Math.trunc(remaining));
  if (n <= 0) return 'Plus de place';
  if (n === 1) return '1 place';
  return `${n} places`;
}

export function scannerPartyLabel(partySize: number | null | undefined): string | null {
  const n = partySize == null ? 0 : Math.trunc(partySize);
  if (n <= 1) return null;
  return `${n} personnes`;
}
