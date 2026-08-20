import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OrganizerEventListItem } from '@/services/events.service';

const PREFIX = 'invora:organizer-events:v2:';

type CachePayload = {
  updatedAt: number;
  items: OrganizerEventListItem[];
};

const memory = new Map<string, CachePayload>();

function key(userId: string) {
  return `${PREFIX}${userId}`;
}

/** Lecture synchrone mémoire (instantanée au 2e montage). */
export function peekOrganizerEventsCache(userId: string): OrganizerEventListItem[] | null {
  return memory.get(userId)?.items ?? null;
}

export async function readOrganizerEventsCache(
  userId: string,
): Promise<OrganizerEventListItem[] | null> {
  const mem = memory.get(userId);
  if (mem?.items?.length) return mem.items;

  try {
    const raw = await AsyncStorage.getItem(key(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachePayload;
    if (!parsed?.items || !Array.isArray(parsed.items)) return null;
    memory.set(userId, parsed);
    return parsed.items;
  } catch {
    return null;
  }
}

export async function writeOrganizerEventsCache(
  userId: string,
  items: OrganizerEventListItem[],
): Promise<void> {
  const payload: CachePayload = { updatedAt: Date.now(), items };
  memory.set(userId, payload);
  try {
    await AsyncStorage.setItem(key(userId), JSON.stringify(payload));
  } catch {
    // cache best-effort
  }
}
