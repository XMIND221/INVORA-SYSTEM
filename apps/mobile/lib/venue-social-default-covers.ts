import { packMotherCardCoverUri } from '@/lib/mother-cards/resolve-asset-uri';

/** Couvertures studio — rooftop INVORA, jamais la photo de profil. */
export const VENUE_SOCIAL_DEFAULT_COVER_MODULES = [
  require('@/assets/venue-social/rooftop-1.jpg'),
  require('@/assets/venue-social/rooftop-2.jpg'),
] as const;

export function venueSocialDefaultCovers(): { uri: string; module: unknown }[] {
  return VENUE_SOCIAL_DEFAULT_COVER_MODULES.map((mod) => ({
    module: mod,
    uri: packMotherCardCoverUri(mod),
  })).filter((row) => row.uri.length > 0);
}

export function venueSocialDefaultCoverUris(): string[] {
  return venueSocialDefaultCovers().map((row) => row.uri);
}
