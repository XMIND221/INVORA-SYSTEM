import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_PREFIX = 'invora:claim-secret:';

function generateReadableSecret(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

/** Dérive un code lisible depuis le slug événement (ex. mariage-ncn-xjjx-a1b2c3d4 → A1B2C3D4). */
export function deriveClaimSecretFromSlug(slug?: string | null): string | null {
  if (!slug?.trim()) return null;
  const tail = slug.trim().split('-').pop();
  if (!tail || tail.length < 4) return null;
  return tail.toUpperCase();
}

export function deriveClaimSecretFromEventId(eventId: string): string {
  return eventId.replace(/-/g, '').slice(-6).toUpperCase();
}

export async function readLocalClaimSecret(eventId: string): Promise<string | null> {
  const stored = await AsyncStorage.getItem(`${STORAGE_PREFIX}${eventId}`);
  return stored?.trim() || null;
}

export async function persistLocalClaimSecret(eventId: string, code: string): Promise<string> {
  const normalized = code.trim().toUpperCase();
  await AsyncStorage.setItem(`${STORAGE_PREFIX}${eventId}`, normalized);
  return normalized;
}

/** Fallback local quand la migration Supabase n'est pas encore appliquée. */
export async function ensureLocalClaimSecret(eventId: string, slug?: string | null): Promise<string> {
  const existing = await readLocalClaimSecret(eventId);
  if (existing) return existing;

  const fromSlug = deriveClaimSecretFromSlug(slug);
  const generated = fromSlug ?? generateReadableSecret();
  return persistLocalClaimSecret(eventId, generated);
}
