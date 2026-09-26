/** Tuile Web Mercator — pur, sans réseau. */

export function latLngToTile(lat: number, lng: number, zoom: number): { x: number; y: number; n: number } {
  const n = 2 ** zoom;
  const latRad = (lat * Math.PI) / 180;
  const x = ((lng + 180) / 360) * n;
  const y =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y, n };
}

export function wrapTileX(x: number, n: number): number {
  return ((Math.floor(x) % n) + n) % n;
}

export function clampTileY(y: number, n: number): number {
  return Math.max(0, Math.min(n - 1, Math.floor(y)));
}

/** URL tuile Carto Voyager (OSM) — conservé pour compat. */
export function cartoVoyagerTileUrl(z: number, x: number, y: number): string {
  const host = ['a', 'b', 'c'][(x + y) % 3];
  return `https://${host}.basemaps.cartocdn.com/rastertiles/voyager/${z}/${x}/${y}@2x.png`;
}

/** Tuile nuit — carte INVORA (fond sombre, rues lisibles). */
export function cartoDarkTileUrl(z: number, x: number, y: number): string {
  const host = ['a', 'b', 'c'][(x + y) % 3];
  return `https://${host}.basemaps.cartocdn.com/dark_all/${z}/${x}/${y}@2x.png`;
}
