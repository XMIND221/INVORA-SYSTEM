import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ScannerGateCode, ScannerOfflineQueueItem } from '@invora-types/scanner';

const STORAGE_KEY = 'invora_scanner_offline_v1';

async function readAll(): Promise<ScannerOfflineQueueItem[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ScannerOfflineQueueItem[];
  } catch {
    return [];
  }
}

async function writeAll(items: ScannerOfflineQueueItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export async function enqueueOfflineScan(input: {
  eventId: string;
  passReference: string;
  gateCode: ScannerGateCode;
  deviceId?: string;
}): Promise<ScannerOfflineQueueItem> {
  const item: ScannerOfflineQueueItem = {
    id: `off-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    eventId: input.eventId,
    passReference: input.passReference,
    gateCode: input.gateCode,
    deviceId: input.deviceId,
    queuedAt: new Date().toISOString(),
  };
  const all = await readAll();
  await writeAll([item, ...all]);
  return item;
}

export async function listPendingOfflineScans(): Promise<ScannerOfflineQueueItem[]> {
  return readAll();
}

export async function removeOfflineScan(id: string): Promise<void> {
  const all = await readAll();
  await writeAll(all.filter((i) => i.id !== id));
}

export async function pendingOfflineCount(): Promise<number> {
  return (await readAll()).length;
}

export async function setOfflineServerQueueId(
  localId: string,
  serverQueueId: string,
): Promise<void> {
  const all = await readAll();
  await writeAll(
    all.map((i) => (i.id === localId ? { ...i, serverQueueId } : i)),
  );
}
