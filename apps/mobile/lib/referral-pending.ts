import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatReferralParrainageCode } from '@/lib/referral-code';

const KEY = 'invora_referral_code';

export async function savePendingReferralCode(code: string): Promise<void> {
  const clean = formatReferralParrainageCode(code);
  if (!clean) return;
  await AsyncStorage.setItem(KEY, clean);
}

export async function peekPendingReferralCode(): Promise<string | null> {
  const raw = (await AsyncStorage.getItem(KEY))?.trim() ?? '';
  return raw ? formatReferralParrainageCode(raw) : null;
}
