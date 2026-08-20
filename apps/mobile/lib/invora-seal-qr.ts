import { buildSealFallbackUrl } from '@/lib/public-links';

/**
 * Payload scannable pour le Seal QR INVORA.
 * Priorité : payload métier (pass/claim) → URL claim (env), jamais invora.app hardcodé.
 */
export function buildInvoraSealQrValue(input: {
  serial?: string | null;
  payload?: string | null;
  /** Segment path — reserved; fallback uses /i/ claim. */
  path?: string;
}): string {
  const payload = input.payload?.trim();
  if (payload) return payload;

  const serial = (input.serial ?? 'INVORA').trim().replace(/\s+/g, '-');
  void input.path;
  return buildSealFallbackUrl(serial);
}
