/** Code Parrainage officiel INVORA — format INV-PAR-XXXX-YYYY. */

export const REFERRAL_CODE_PREFIX = 'INV-PAR';
export const REFERRAL_CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const REFERRAL_CODE_PLACEHOLDER = 'INV-PAR-••••-••••';

export function normalizeReferralParrainageCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function payloadFromNormalized(normalized: string): string {
  let rest = normalized;
  if (rest.startsWith('INVPAR')) rest = rest.slice(6);
  else if (rest.startsWith('INVPA')) rest = rest.slice(5);
  else if (rest.startsWith('INVP')) rest = rest.slice(4);
  else if (rest.startsWith('INV')) rest = rest.slice(3);
  return rest
    .split('')
    .filter((ch) => REFERRAL_CODE_ALPHABET.includes(ch))
    .join('')
    .slice(0, 8);
}

/** Affiche le serial officiel pendant la saisie. */
export function formatReferralParrainageInput(raw: string): string {
  const n = normalizeReferralParrainageCode(raw);
  if (!n) return '';
  const payload = payloadFromNormalized(n);
  if (!payload) {
    return n.startsWith('I') ? 'INV-PAR' : '';
  }
  if (payload.length <= 4) return `${REFERRAL_CODE_PREFIX}-${payload}`;
  return `${REFERRAL_CODE_PREFIX}-${payload.slice(0, 4)}-${payload.slice(4)}`;
}

export function formatReferralParrainageCode(raw: string): string {
  const formatted = formatReferralParrainageInput(raw);
  return formatted || raw.trim().toUpperCase();
}

export function referralParrainageChecksum(payload7: string): string {
  let sum = 0;
  for (let i = 0; i < 7; i += 1) {
    const idx = REFERRAL_CODE_ALPHABET.indexOf(payload7[i] ?? '');
    if (idx < 0) return '';
    sum += (i + 1) * idx;
  }
  return REFERRAL_CODE_ALPHABET[sum % 32] ?? '';
}

export function isOfficialReferralParrainageCode(raw: string): boolean {
  const n = normalizeReferralParrainageCode(raw);
  if (!n.startsWith('INVPAR') || n.length !== 14) return false;
  const payload = n.slice(6);
  if (payload.length !== 8) return false;
  if ([...payload].some((ch) => !REFERRAL_CODE_ALPHABET.includes(ch))) return false;
  return referralParrainageChecksum(payload.slice(0, 7)) === payload[7];
}

export function referralParrainageShareMessage(code: string): string {
  const serial = formatReferralParrainageCode(code);
  return [
    'Code Parrainage INVORA',
    serial,
    '',
    'À saisir à l’achat de crédits INVORA (réduction 5 à 10 %).',
  ].join('\n');
}
