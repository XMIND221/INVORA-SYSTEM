import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UniversalProfile } from '@/types/ecosystem-identity';
import { buildPublicProfileUrl } from '@/lib/public-links';

const KEY_PREFIX = 'invora:identity:';

function cacheKey(userId: string) {
  return `${KEY_PREFIX}${userId}`;
}

function generateLocalInvoraId(userId: string): string {
  const short = userId.replace(/-/g, '').slice(0, 8).toUpperCase();
  return `INV-${short}`;
}

function generateSlug(userId: string): string {
  return `user-${userId.slice(0, 8)}`;
}

/** Profil local garanti — l'utilisateur voit toujours son identité */
export function buildLocalIdentityFallback(
  userId: string,
  fullName?: string | null,
  email?: string | null,
): UniversalProfile {
  const invoraId = generateLocalInvoraId(userId);
  const slug = generateSlug(userId);
  const displayName = fullName?.trim() || email?.split('@')[0] || 'Membre INVORA';

  return {
    userId,
    invoraId,
    slug,
    qrPayload: `invora://profile/${slug}`,
    profileUrl: buildPublicProfileUrl(slug) || `invora://public/profile/${slug}`,
    publicName: displayName,
    publicBio: null,
    publicAvatar: null,
    publicCity: null,
    isPublic: false,
    fullName: fullName ?? null,
    avatarUrl: null,
    primaryRole: 'participant',
    activeRole: null,
    roles: [],
    passport: {
      eventsParticipated: 0,
      eventsCreated: 0,
      eventsStaff: 0,
      eventsPartner: 0,
    },
  };
}

export async function readCachedIdentity(userId: string): Promise<UniversalProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(cacheKey(userId));
    if (!raw) return null;
    return JSON.parse(raw) as UniversalProfile;
  } catch {
    return null;
  }
}

export async function writeCachedIdentity(profile: UniversalProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(cacheKey(profile.userId), JSON.stringify(profile));
  } catch {
    /* cache best-effort */
  }
}
