import { glassWideModules, glassCoverUri } from '@/lib/venue-social-glass';

/** Couvertures studio — pack cartes-glass (ZIP), cadrage large story/post. */
export function venueSocialDefaultCoverModules(): unknown[] {
  return glassWideModules();
}

export function venueSocialDefaultCovers(): { uri: string; module: unknown }[] {
  return venueSocialDefaultCoverModules()
    .map((mod) => ({
      module: mod,
      uri: glassCoverUri(mod),
    }))
    .filter((row) => row.uri.length > 0);
}

export function venueSocialDefaultCoverUris(): string[] {
  return venueSocialDefaultCovers().map((row) => row.uri);
}
