import { formatReferralParrainageCode } from '@/lib/referral-code';

const KEY = 'invora_referral_code';

export function savePendingReferralCode(code: string): void {
  const clean = formatReferralParrainageCode(code);
  if (!clean || typeof localStorage === 'undefined') return;
  localStorage.setItem(KEY, clean);
}

export function peekPendingReferralCode(): string | null {
  if (typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(KEY)?.trim() ?? '';
  return raw ? formatReferralParrainageCode(raw) : null;
}
