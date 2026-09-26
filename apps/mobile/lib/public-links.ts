import { env } from '@/lib/env';
import { buildShareableClaimUrl } from '@/lib/public-claim-url';
import { venueDiscoveryKey } from '@/lib/venue-discovery-key';

/**
 * Builders d’URL publiques — jamais de hardcode invora.app / localhost.
 * Base = EXPO_PUBLIC_APP_URL (via env.appUrl) ou deep link invora://.
 */
export function publicWebBase(): string {
  return (env.appUrl || '').replace(/\/$/, '');
}

/** Lien partage expérience — claim /i/{ref} (route Expo réelle). */
export function buildEventPublicShareUrl(eventId: string, slug?: string | null): string {
  return buildShareableClaimUrl(eventId, slug ?? undefined);
}

/** Fiche établissement Explorer (path app ; deep link si base absente). */
export function buildVenueExplorerPath(
  eventId: string,
  slug?: string | null,
  discoveryCode?: string | null,
): string {
  const key = venueDiscoveryKey({ eventId, slug, discoveryCode });
  return `/(tabs)/explorer/etablissement/${encodeURIComponent(key)}`;
}

/**
 * Deep link / URL HTTPS de découverte publique (établissement = événement Explorer).
 * Format : `{EXPO_PUBLIC_APP_URL}/explorer/etablissement/{LIEU|slug|id}` ou `invora:/…`
 */
export function buildVenueExplorerUrl(
  eventId: string,
  slug?: string | null,
  discoveryCode?: string | null,
): string {
  const base = publicWebBase();
  const key = venueDiscoveryKey({ eventId, slug, discoveryCode });
  const path = `/explorer/etablissement/${encodeURIComponent(key)}`;
  if (base) return `${base}${path}`;
  return `invora:/${path}`;
}

/** Deep link découverte événement / établissement (alias stable Phase 4). */
export function buildVisitorEventDeepLink(eventId: string): string {
  return buildVenueExplorerUrl(eventId);
}

export function buildVisitorVenueDeepLink(eventId: string): string {
  return buildVenueExplorerUrl(eventId);
}

/** Alias découverte événement public (même surface Explorer). */
export function buildEventDiscoveryUrl(eventId: string): string {
  return buildVenueExplorerUrl(eventId);
}

export function buildPublicProfileUrl(slug: string): string {
  const clean = slug.trim();
  if (!clean) return '';
  const base = publicWebBase();
  if (base) return `${base}/public/profile/${encodeURIComponent(clean)}`;
  return `invora://public/profile/${encodeURIComponent(clean)}`;
}

export function buildAdminLoginUrl(): string | null {
  const base = publicWebBase();
  if (!base) return null;
  return `${base}/admin/login`;
}

/** Seal QR : payload métier sinon claim deep link — jamais inventer un host. */
export function buildSealFallbackUrl(serial: string): string {
  const base = publicWebBase();
  const safe = serial.trim().replace(/\s+/g, '-') || 'INVORA';
  if (base) return `${base}/i/${encodeURIComponent(safe)}`;
  return `invora://i/${encodeURIComponent(safe)}`;
}
