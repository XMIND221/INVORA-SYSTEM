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
