/**
 * Tests unitaires distance Phase 1 — exécuter :
 * node apps/mobile/scripts/test-geo-distance.mjs
 */

const EARTH_RADIUS_M = 6_371_000;

function isValidGeoPoint(p) {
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

function distanceMeters(a, b) {
  if (!isValidGeoPoint(a) || !isValidGeoPoint(b)) return Number.NaN;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

function formatDistanceLabel(meters) {
  if (!Number.isFinite(meters) || meters < 0) return null;
  if (meters < 1000) {
    const rounded = Math.round(meters / 10) * 10;
    const value = rounded < 10 ? Math.max(1, Math.round(meters)) : rounded;
    return `${value} m`;
  }
  const km = meters / 1000;
  const rounded = Math.round(km * 10) / 10;
  const label = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1).replace('.', ',');
  return `${label} km`;
}

function sortByDistanceAsc(items, getPoint, origin) {
  return [...items].sort((a, b) => {
    const pa = getPoint(a);
    const pb = getPoint(b);
    const da = isValidGeoPoint(pa) ? distanceMeters(origin, pa) : Number.POSITIVE_INFINITY;
    const db = isValidGeoPoint(pb) ? distanceMeters(origin, pb) : Number.POSITIVE_INFINITY;
    return da - db;
  });
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assert failed');
}

const dakar = { lat: 14.6928, lng: -17.4467 };
const near = { lat: 14.6959, lng: -17.4467 };
const far = { lat: 14.8, lng: -17.45 };

const nearM = distanceMeters(dakar, near);
assert(nearM > 300 && nearM < 450, `near ~350m, got ${nearM}`);
assert(formatDistanceLabel(350) === '350 m', '350 m');
assert(formatDistanceLabel(850) === '850 m', '850 m');
assert(formatDistanceLabel(1200) === '1,2 km', '1,2 km');
assert(formatDistanceLabel(12400)?.includes('km'), 'far km');
assert(formatDistanceLabel(Number.NaN) === null, 'nan');
assert(isValidGeoPoint({ lat: 91, lng: 0 }) === false, 'invalid lat');
assert(isValidGeoPoint({ lat: 14, lng: -17 }) === true, 'valid');

const items = [
  { id: 'far', point: far },
  { id: 'near', point: near },
  { id: 'none', point: null },
];
const sorted = sortByDistanceAsc(items, (i) => i.point, dakar);
assert(sorted[0].id === 'near', 'sort near first');
assert(sorted[1].id === 'far', 'sort far second');
assert(sorted[2].id === 'none', 'nulls last');

console.log('PASS geo-distance tests');
