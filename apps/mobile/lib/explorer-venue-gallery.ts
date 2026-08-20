import type { PublishedVenue } from '@/services/venue-discovery.service';
import { galleryFromCoverUri } from '@/lib/explorer-gallery-policy';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { EXPLORER_PREVIEW_VENUES } from '@/lib/explorer-preview-venues';

/** 3 visuels par lieu d’aperçu — carrousel fondu. */
export const EXPLORER_PREVIEW_GALLERIES: Record<string, [string, string, string]> = {
  'preview-musee-teranga': [
    'https://images.unsplash.com/photo-1566127444979-b3d2b654e3d7?w=1200&q=80',
    'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=1200&q=80',
    'https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?w=1200&q=80',
  ],
  'preview-parc-almadies': [
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80',
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80',
  ],
  'preview-galerie-plateau': [
    'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=1200&q=80',
    'https://images.unsplash.com/photo-1515405295579-ba7b45403062?w=1200&q=80',
    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=1200&q=80',
  ],
  'preview-expo-goree': [
    'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=1200&q=80',
    'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=1200&q=80',
    'https://images.unsplash.com/photo-1499781350541-7783f73ce6a5?w=1200&q=80',
  ],
  'preview-centre-culturel': [
    'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1200&q=80',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&q=80',
    'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=1200&q=80',
  ],
  'preview-site-touristique': [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&q=80',
    'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=1200&q=80',
  ],
  'preview-parc-attractions': [
    'https://images.unsplash.com/photo-1513889961551-628c1e5e2ee9?w=1200&q=80',
    'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=1200&q=80',
    'https://images.unsplash.com/photo-1485872299829-c673f5194813?w=1200&q=80',
  ],
  'preview-salle-loisirs': [
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&q=80',
    'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200&q=80',
    'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=1200&q=80',
  ],
};

/**
 * Médias réels uniquement pour un établissement réel.
 * Preview Unsplash réservée aux IDs preview-* en DEV.
 * Sans image : triplet vide → fallback visuel INVORA (pas de photo d’un autre lieu).
 */
export function resolveExplorerGallery(venue: PublishedVenue): [string, string, string] {
  const preview = EXPLORER_PREVIEW_GALLERIES[venue.id];
  if (preview && venue.id.startsWith('preview-')) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) return preview;
    return galleryFromCoverUri(null);
  }

  return galleryFromCoverUri(resolveEventCoverUri(venue.coverUrl));
}

/** Prefetch léger des galeries d’aperçu (optionnel au mount Explorer). */
export function allExplorerPreviewImageUrls(): string[] {
  const urls = new Set<string>();
  for (const venue of EXPLORER_PREVIEW_VENUES) {
    for (const u of resolveExplorerGallery(venue)) urls.add(u);
  }
  return [...urls];
}
