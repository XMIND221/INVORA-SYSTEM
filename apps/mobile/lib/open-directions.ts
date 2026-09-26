import { Linking, Platform } from 'react-native';
import { googleMapsUrl } from '@/lib/location-cities';
import type { GeoPoint } from '@/lib/geo-distance';
import { isValidGeoPoint } from '@/lib/geo-distance';
import { cartoDarkTileUrl, clampTileY, latLngToTile, wrapTileX } from '@/lib/web-mercator';

/** URL itinéraire Google Maps (fallback universel). */
export function directionsUrl(dest: GeoPoint, label?: string): string {
  const destParam = `${dest.lat},${dest.lng}`;
  const q = label ? `&destination_place_id=` : '';
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destParam)}${q}&travelmode=driving`;
}

/**
 * Ouvre l’app de navigation native si possible, sinon Google Maps web.
 * Ne développe pas de GPS dans INVORA.
 */
export async function openDirectionsTo(
  dest: GeoPoint,
  label?: string,
): Promise<{ opened: boolean; error?: string }> {
  if (!isValidGeoPoint(dest)) {
    return { opened: false, error: 'Coordonnées invalides' };
  }

  const candidates: string[] = [];

  if (Platform.OS === 'ios') {
    candidates.push(
      `maps://?daddr=${dest.lat},${dest.lng}${label ? `&q=${encodeURIComponent(label)}` : ''}`,
    );
  } else if (Platform.OS === 'android') {
    candidates.push(`google.navigation:q=${dest.lat},${dest.lng}`);
    candidates.push(`geo:${dest.lat},${dest.lng}?q=${dest.lat},${dest.lng}(${encodeURIComponent(label || 'Destination')})`);
  }

  candidates.push(directionsUrl(dest, label));
  candidates.push(googleMapsUrl(dest.lat, dest.lng, label));

  for (const url of candidates) {
    try {
      const can = await Linking.canOpenURL(url);
      if (!can && (url.startsWith('maps:') || url.startsWith('google.navigation:') || url.startsWith('geo:'))) {
        continue;
      }
      await Linking.openURL(url);
      return { opened: true };
    } catch {
      // try next
    }
  }

  return { opened: false, error: 'Aucune application de navigation disponible' };
}

/** Carte statique — `staticmap.openstreetmap.de` est hors service.
 * Préférer `VenueStaticMap` (tuiles Carto). Conservé pour compat. */
export function staticMapImageUrl(point: GeoPoint, zoom = 14, _size = '640x280'): string {
  const { x, y, n } = latLngToTile(point.lat, point.lng, zoom);
  return cartoDarkTileUrl(zoom, wrapTileX(x, n), clampTileY(y, n));
}

/** Ouvre une recherche Maps sur une adresse texte (sans coords). */
export async function openAddressInMaps(address: string): Promise<boolean> {
  const q = address.trim();
  if (!q) return false;
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}
