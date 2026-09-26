const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Code INVORA établissement — LIEU-XXXXXX (6 caractères alphanumériques). */
export const VENUE_LIEU_CODE_RE = /^LIEU-[A-Z0-9]{6}$/;

export function isVenueDiscoveryUuid(key: string): boolean {
  return UUID_RE.test(key.trim());
}

export function isVenueLieuCode(key: string): boolean {
  return VENUE_LIEU_CODE_RE.test(key.trim().toUpperCase());
}

export function normalizeVenueLieuCode(key: string): string {
  return key.trim().toUpperCase();
}

export type VenueDiscoveryParts = {
  eventId: string;
  slug?: string | null;
  discoveryCode?: string | null;
};

/**
 * Clé publique Explorer — priorité : code LIEU → slug → UUID.
 */
export function venueDiscoveryKey(parts: VenueDiscoveryParts): string;
export function venueDiscoveryKey(eventId: string, slug?: string | null, discoveryCode?: string | null): string;
export function venueDiscoveryKey(
  eventIdOrParts: string | VenueDiscoveryParts,
  slug?: string | null,
  discoveryCode?: string | null,
): string {
  const parts: VenueDiscoveryParts =
    typeof eventIdOrParts === 'string'
      ? { eventId: eventIdOrParts, slug, discoveryCode }
      : eventIdOrParts;

  const code = parts.discoveryCode?.trim();
  if (code) return normalizeVenueLieuCode(code);
  const s = parts.slug?.trim();
  if (s) return s;
  return parts.eventId.trim();
}

/** Libellé affiché — code LIEU en priorité. */
export function venueDiscoveryHandle(parts: VenueDiscoveryParts): string;
export function venueDiscoveryHandle(eventId: string, slug?: string | null, discoveryCode?: string | null): string;
export function venueDiscoveryHandle(
  eventIdOrParts: string | VenueDiscoveryParts,
  slug?: string | null,
  discoveryCode?: string | null,
): string {
  const parts: VenueDiscoveryParts =
    typeof eventIdOrParts === 'string'
      ? { eventId: eventIdOrParts, slug, discoveryCode }
      : eventIdOrParts;

  const code = parts.discoveryCode?.trim();
  if (code) return normalizeVenueLieuCode(code);
  const s = parts.slug?.trim();
  if (s) return s;
  const id = parts.eventId.trim();
  if (!id) return '';
  if (isVenueDiscoveryUuid(id)) return id.slice(0, 8).toUpperCase();
  return id;
}
