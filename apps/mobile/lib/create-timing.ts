import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@invora/create_started_at';

export async function markCreateFlowStarted(): Promise<void> {
  await AsyncStorage.setItem(KEY, String(Date.now()));
}

export async function readCreateFlowDurationMs(): Promise<number | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  const started = Number(raw);
  if (Number.isNaN(started)) return null;
  return Date.now() - started;
}

export async function clearCreateFlowTimer(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}

export function formatDurationMs(ms: number): string {
  const totalSec = Math.round(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return min > 0 ? `${min} min ${sec} s` : `${sec} s`;
}
