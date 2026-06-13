import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PublicActionId } from '@/lib/public-entry';

const KEY = 'invora_public_analytics';

type Counters = Partial<Record<PublicActionId | 'quick_lookup' | 'existing_access', number>>;

async function read(): Promise<Counters> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Counters) : {};
  } catch {
    return {};
  }
}

async function write(counters: Counters): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(counters));
}

export async function trackPublicAction(action: PublicActionId | 'quick_lookup' | 'existing_access'): Promise<void> {
  const counters = await read();
  counters[action] = (counters[action] ?? 0) + 1;
  await write(counters);
}

export async function getPublicAnalytics(): Promise<Counters> {
  return read();
}
