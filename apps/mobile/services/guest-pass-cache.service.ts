import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DigitalPass } from '@/types/digital-pass';

const KEY = 'invora_guest_passes_v1';
const MAX_PASSES = 20;

export async function saveGuestPass(pass: DigitalPass): Promise<void> {
  const cached: DigitalPass = { ...pass, cachedAt: new Date().toISOString() };
  const list = await listGuestPasses();
  const next = [cached, ...list.filter((p) => p.passId !== pass.passId)].slice(0, MAX_PASSES);
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
}

export async function listGuestPasses(): Promise<DigitalPass[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DigitalPass[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getGuestPassByReference(reference: string): Promise<DigitalPass | null> {
  const normalized = reference.trim().toUpperCase();
  const list = await listGuestPasses();
  return (
    list.find(
      (p) =>
        p.reference.toUpperCase() === normalized ||
        p.publicToken === reference.trim() ||
        p.qrPayload === reference.trim(),
    ) ?? null
  );
}

export async function removeGuestPass(passId: string): Promise<void> {
  const list = await listGuestPasses();
  await AsyncStorage.setItem(KEY, JSON.stringify(list.filter((p) => p.passId !== passId)));
}
