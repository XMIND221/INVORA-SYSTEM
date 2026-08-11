/**
 * Distance géodésique Haversine — source unique pour Explorer / fiche lieu.
 * Pas de stockage serveur de la position visiteur.
 */

export type GeoPoint = {
  lat: number;
  lng: number;
};

const EARTH_RADIUS_M = 6_371_000;

export function isValidGeoPoint(p: GeoPoint | null | undefined): p is GeoPoint {
  if (!p) return false;
  const { lat, lng } = p;
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/** Distance en mètres entre deux points WGS84. */
export function distanceMeters(a: GeoPoint, b: GeoPoint): number {
  if (!isValidGeoPoint(a) || !isValidGeoPoint(b)) return Number.NaN;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  return distanceMeters(a, b) / 1000;
}

/**
 * Format humain FR :
 * 350 m · 850 m · 1,2 km · 12,4 km
 */
export function formatDistanceLabel(meters: number): string | null {
  if (!Number.isFinite(meters) || meters < 0) return null;
  if (meters < 1000) {
    const rounded = Math.round(meters / 10) * 10;
    const value = rounded < 10 ? Math.max(1, Math.round(meters)) : rounded;
    return `${value} m`;
  }
  const km = meters / 1000;
  const rounded = km < 10 ? Math.round(km * 10) / 10 : Math.round(km * 10) / 10;
  const label = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1).replace('.', ',');
  return `${label} km`;
}

export function distanceLabelBetween(
  from: GeoPoint | null | undefined,
  to: GeoPoint | null | undefined,
): string | null {
  if (!isValidGeoPoint(from) || !isValidGeoPoint(to)) return null;
  return formatDistanceLabel(distanceMeters(from, to));
}

/** Tri croissant par distance ; sans coords → fin de liste (nulls last). */
export function sortByDistanceAsc<T>(
  items: T[],
  getPoint: (item: T) => GeoPoint | null | undefined,
  origin: GeoPoint,
): T[] {
  if (!isValidGeoPoint(origin)) return items;
  return [...items].sort((a, b) => {
    const pa = getPoint(a);
    const pb = getPoint(b);
    const da = isValidGeoPoint(pa) ? distanceMeters(origin, pa) : Number.POSITIVE_INFINITY;
    const db = isValidGeoPoint(pb) ? distanceMeters(origin, pb) : Number.POSITIVE_INFINITY;
    return da - db;
  });
}
