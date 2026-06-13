import AsyncStorage from '@react-native-async-storage/async-storage';
import type { InvoraAccess } from '@invora-types/access';

const KEY_PREFIX = 'invora_wallet_cache_v1';

export type WalletCachePayload = {
  syncedAt: string;
  accesses: InvoraAccess[];
};

function cacheKey(userId: string) {
  return `${KEY_PREFIX}:${userId}`;
}

export async function saveWalletCache(
  userId: string,
  accesses: InvoraAccess[],
): Promise<void> {
  const payload: WalletCachePayload = {
    syncedAt: new Date().toISOString(),
    accesses,
  };
  await AsyncStorage.setItem(cacheKey(userId), JSON.stringify(payload));
}

export async function loadWalletCache(userId: string): Promise<WalletCachePayload | null> {
  const raw = await AsyncStorage.getItem(cacheKey(userId));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WalletCachePayload;
  } catch {
    return null;
  }
}

export async function getCachedAccess(
  userId: string,
  accessId: string,
): Promise<InvoraAccess | undefined> {
  const cache = await loadWalletCache(userId);
  return cache?.accesses.find((a) => a.accessId === accessId);
}
