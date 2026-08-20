/**
 * Helpers Phase 11 — « À proximité » Explorer.
 * Réutilise Phase 5 (rayons, nearest, GPS session). Jamais de position inventée.
 */

import {
  advancedUiToSearchFilters,
  createDefaultAdvancedUiFilters,
  EXPLORER_RADIUS_KM_OPTIONS,
  isAdvancedUiConstrained,
  type ExplorerAdvancedUiFilters,
  type ExplorerRadiusKm,
} from '@/lib/explorer-advanced-filters';
import type { ExplorerSearchFilters } from '@/lib/explorer-filters';
import {
  distanceLabelBetween,
  formatDistanceLabel,
  isValidGeoPoint,
  type GeoPoint,
} from '@/lib/geo-distance';
import type { VisitorLocationStatus } from '@/services/visitor-location.service';

export { EXPLORER_RADIUS_KM_OPTIONS };
export type { ExplorerRadiusKm };

export type NearbyGpsKind =
  | 'ready'
  | 'denied'
  | 'unavailable'
  | 'error'
  | 'requesting'
  | 'unknown';

export function classifyNearbyGps(input: {
  status: VisitorLocationStatus;
  coords: GeoPoint | null | undefined;
}): NearbyGpsKind {
  if (input.status === 'requesting') return 'requesting';
  if (input.status === 'denied') return 'denied';
  if (input.status === 'unavailable') return 'unavailable';
  if (input.status === 'error') return 'error';
  if (input.status === 'granted' && isValidGeoPoint(input.coords)) return 'ready';
  if (input.status === 'granted' && !isValidGeoPoint(input.coords)) return 'unavailable';
  return 'unknown';
}

export function isNearbyGpsReady(kind: NearbyGpsKind): boolean {
  return kind === 'ready';
}

/** Rail dédié : GPS prêt + Explorer non contraint (la liste générale reste récente). */
export function shouldShowNearbyRail(
  gpsKind: NearbyGpsKind,
  ui: ExplorerAdvancedUiFilters,
  search: string,
): boolean {
  if (!isNearbyGpsReady(gpsKind)) return false;
  return !isAdvancedUiConstrained(ui, search);
}

/** Liste principale déjà en mode proximité — pas de second rail. */
export function isNearbyMainMode(ui: ExplorerAdvancedUiFilters): boolean {
  return ui.locationPreset === 'nearby';
}

export function buildNearbyRailFilters(
  radiusKm: ExplorerRadiusKm,
  coords: GeoPoint | null | undefined,
): ExplorerSearchFilters {
  const ui: ExplorerAdvancedUiFilters = {
    ...createDefaultAdvancedUiFilters(),
    locationPreset: 'nearby',
    radiusKm,
    sort: 'nearest',
  };
  return {
    ...advancedUiToSearchFilters(ui, '', coords ?? null),
    limit: 8,
  };
}

export function nextNearbyRadius(current: ExplorerRadiusKm): ExplorerRadiusKm | null {
  const i = EXPLORER_RADIUS_KM_OPTIONS.indexOf(current);
  if (i < 0 || i >= EXPLORER_RADIUS_KM_OPTIONS.length - 1) return null;
  return EXPLORER_RADIUS_KM_OPTIONS[i + 1] ?? null;
}

export function isExplorerRadiusKm(value: number): value is ExplorerRadiusKm {
  return (EXPLORER_RADIUS_KM_OPTIONS as readonly number[]).includes(value);
}

/**
 * Distance affichable. Jamais « 0 km » pour une valeur inconnue.
 * Priorité : distance_km serveur si GPS session présent, sinon Haversine local.
 */
export function formatVenueDistanceLabel(input: {
  distanceKm?: number | null;
  origin?: GeoPoint | null;
  venuePoint?: GeoPoint | null;
}): string | null {
  const origin = isValidGeoPoint(input.origin) ? input.origin : null;
  if (!origin) return null;

  if (input.distanceKm != null && Number.isFinite(input.distanceKm) && input.distanceKm >= 0) {
    return formatDistanceLabel(input.distanceKm * 1000);
  }
  if (isValidGeoPoint(input.venuePoint)) {
    return distanceLabelBetween(origin, input.venuePoint);
  }
  return null;
}

/** « 350 m » → « à 350 mètres » — jamais une icône seule. */
export function formatDistanceA11y(label: string | null | undefined): string | null {
  if (!label?.trim()) return null;
  const raw = label.trim();
  const m = /^(\d+(?:[.,]\d+)?)\s*m$/i.exec(raw);
  if (m) return `à ${m[1]} mètres`;
  const km = /^(\d+(?:[.,]\d+)?)\s*km$/i.exec(raw);
  if (km) return `à ${km[1]} kilomètres`;
  return `à ${raw}`;
}

export function nearbyVenueA11y(title: string, distanceLabel: string | null): string {
  const dist = formatDistanceA11y(distanceLabel);
  return dist ? `${title}, ${dist}` : title;
}

/** Ne pas re-trier une page déjà triée nearest côté serveur. */
export function shouldClientResortNearest(input: {
  sort: string;
  hasOrigin: boolean;
  venues: Array<{ distanceKm?: number | null }>;
}): boolean {
  if (input.sort !== 'nearest' || !input.hasOrigin) return false;
  if (input.venues.length === 0) return false;
  return !input.venues.every((v) => v.distanceKm != null && Number.isFinite(v.distanceKm));
}

export function nearbyEmptyTitle(): string {
  return 'Aucun établissement trouvé dans ce rayon.';
}

export function nearbyEmptyDescription(radiusKm: ExplorerRadiusKm): string {
  const next = nextNearbyRadius(radiusKm);
  if (next) return `Aucun lieu publié dans ${radiusKm} km. Essayez ${next} km.`;
  return `Aucun lieu publié dans ${radiusKm} km. Modifiez ou réinitialisez les filtres.`;
}

export function nearbyGpsPrompt(kind: NearbyGpsKind): {
  title: string;
  actionLabel: string | null;
} {
  if (kind === 'denied') {
    return {
      title: 'Activez votre position pour découvrir les lieux autour de vous.',
      actionLabel: 'Autoriser la localisation',
    };
  }
  if (kind === 'unavailable' || kind === 'error') {
    return {
      title: 'Position temporairement indisponible. Explorer reste utilisable.',
      actionLabel: 'Réessayer',
    };
  }
  if (kind === 'requesting') {
    return { title: 'Localisation…', actionLabel: null };
  }
  return {
    title: 'Activez votre position pour découvrir les lieux autour de vous.',
    actionLabel: 'Activer la localisation',
  };
}

export function venueHasCoordinates(point: GeoPoint | null | undefined): boolean {
  return isValidGeoPoint(point);
}
