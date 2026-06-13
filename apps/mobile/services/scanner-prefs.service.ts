import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'invora_scanner_last_event_id';
const SYNC_KEY = 'invora_scanner_last_sync_at';

export async function getLastScannerEventId(): Promise<string | null> {
  return AsyncStorage.getItem(KEY);
}

export async function setLastScannerEventId(eventId: string): Promise<void> {
  await AsyncStorage.setItem(KEY, eventId);
}

export async function getLastScannerSyncAt(): Promise<string | null> {
  return AsyncStorage.getItem(SYNC_KEY);
}

export async function setLastScannerSyncAt(iso: string): Promise<void> {
  await AsyncStorage.setItem(SYNC_KEY, iso);
}
