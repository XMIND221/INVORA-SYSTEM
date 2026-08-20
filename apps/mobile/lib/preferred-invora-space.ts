/**
 * Préférence locale d'expérience INVORA — compte unique, deux univers UX.
 * Indépendant du rôle backend (participant | organisateur restent disponibles).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppRole } from '@/lib/role-capabilities';

export type InvoraExperienceId = 'organisateur' | 'visiteur';

const STORAGE_KEY = 'invora.preferred-experience.v1';

/** Mémoire sync pour cold start navigation. */
const memoryByUser = new Map<string, InvoraExperienceId>();

export function peekPreferredExperience(userId: string | undefined | null): InvoraExperienceId | null {
  if (!userId) return null;
  return memoryByUser.get(userId) ?? null;
}

export async function readPreferredExperience(
  userId: string,
): Promise<InvoraExperienceId | null> {
  const peek = memoryByUser.get(userId);
  if (peek) return peek;
  try {
    const raw = await AsyncStorage.getItem(`${STORAGE_KEY}:${userId}`);
    if (raw === 'organisateur' || raw === 'visiteur') {
      memoryByUser.set(userId, raw);
      return raw;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export async function writePreferredExperience(
  userId: string,
  experience: InvoraExperienceId,
): Promise<void> {
  memoryByUser.set(userId, experience);
  try {
    await AsyncStorage.setItem(`${STORAGE_KEY}:${userId}`, experience);
  } catch {
    /* ignore */
  }
}

export function experienceToBackendRole(experience: InvoraExperienceId): AppRole {
  return experience === 'organisateur' ? 'organisateur' : 'participant';
}

export function experienceHomeRoute(experience: InvoraExperienceId): string {
  return experience === 'organisateur' ? '/(tabs)/accueil' : '/(tabs)/accueil';
}
