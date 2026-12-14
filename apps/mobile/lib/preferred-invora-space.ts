/**
 * Préférence locale d'expérience INVORA — compte unique, deux univers UX.
 * Indépendant du rôle backend (participant | organisateur restent disponibles).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { INVORA_V1 } from '@/lib/invora-v1';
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
    const latest = memoryByUser.get(userId);
    if (latest) return latest;
    if (raw === 'organisateur' || raw === 'visiteur') {
      memoryByUser.set(userId, raw);
      return raw;
    }
  } catch {
    /* ignore */
  }
  return memoryByUser.get(userId) ?? null;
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
  if (experience === 'organisateur' || !INVORA_V1.venueVisitorLive) return '/(tabs)/accueil';
  return '/(tabs)/explorer';
}

/**
 * Routes interdites dans un espace — l’orbe ne `replace` Accueil que dans ces cas.
 * `compte/professionnel` reste autorisé en visiteur (entrée depuis le Profil).
 */
export function isRouteForbiddenForExperience(
  routeKey: string,
  experience: InvoraExperienceId,
): boolean {
  const key = routeKey.trim();
  if (!key) return false;
  if (experience === 'visiteur') {
    return (
      key.startsWith('evenements') ||
      key.startsWith('invitations') ||
      key.startsWith('statistiques') ||
      key.startsWith('scanner') ||
      key.startsWith('finance') ||
      key.startsWith('compte/credits') ||
      key.startsWith('compte/admin')
    );
  }
  return key.startsWith('explorer');
}

/**
 * Destination après bascule d’espace — Accès reste Accès, sinon Accueil si interdit.
 * `null` = rester sur l’écran.
 */
export function resolveExperienceSwitchHref(
  routeKey: string,
  next: InvoraExperienceId,
  opts?: { navigate?: boolean },
): string | null {
  if (opts?.navigate === false) return null;
  if (opts?.navigate === true) return experienceHomeRoute(next);

  const key = routeKey.trim();
  if (next === 'visiteur') {
    return '/(tabs)/explorer';
  }
  if (next === 'organisateur' && (key === 'wallet' || key.startsWith('wallet/'))) {
    return '/(tabs)/invitations';
  }
  if (isRouteForbiddenForExperience(key, next)) {
    return experienceHomeRoute(next);
  }
  return null;
}
