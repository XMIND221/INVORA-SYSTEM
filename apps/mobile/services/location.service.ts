import Constants from 'expo-constants';
import type { DetectedRegion } from '@/lib/location-venues';

export type PlaceResult = {
  placeId: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
};

const MAPBOX_TOKEN =
  Constants.expoConfig?.extra?.mapboxToken ??
  process.env.EXPO_PUBLIC_MAPBOX_TOKEN ??
  '';

const NOMINATIM_HEADERS = { 'User-Agent': 'INVORA-Mobile/1.0' };

/** Reverse geocoding — pays, ville, région */
export async function reverseGeocode(lat: number, lng: number): Promise<DetectedRegion> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=fr`;
  const res = await fetch(url, { headers: NOMINATIM_HEADERS });
  if (!res.ok) throw new Error('reverse_geocode_failed');
  const json = (await res.json()) as {
    display_name?: string;
    address?: {
      country?: string;
      country_code?: string;
      city?: string;
      town?: string;
      village?: string;
      state?: string;
      region?: string;
    };
  };
  const addr = json.address ?? {};
  const city = addr.city ?? addr.town ?? addr.village ?? 'Ville';
  const region = addr.state ?? addr.region ?? '';
  const country = addr.country ?? 'Pays';
  const countryCode = (addr.country_code ?? 'sn').toUpperCase();

  return {
    country,
    countryCode,
    city,
    region,
    lat,
    lng,
    address: json.display_name ?? `${city}, ${country}`,
  };
}

/** Détection automatique position + région */
export async function detectCurrentRegion(): Promise<DetectedRegion> {
  const Location = await import('expo-location');
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') throw new Error('location_permission_denied');

  const pos = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return reverseGeocode(pos.coords.latitude, pos.coords.longitude);
}

/** Recherche avec priorité pays */
export async function searchPlaces(
  query: string,
  options?: { countryCode?: string; proximity?: { lat: number; lng: number } },
): Promise<PlaceResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const country = options?.countryCode?.toLowerCase();

  if (MAPBOX_TOKEN) {
    const proximity = options?.proximity
      ? `&proximity=${options.proximity.lng},${options.proximity.lat}`
      : '';
    const countryFilter = country ? `&country=${country}` : '';
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(q)}.json?access_token=${MAPBOX_TOKEN}&limit=8&language=fr${proximity}${countryFilter}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('place_search_failed');
    const json = (await res.json()) as {
      features?: Array<{ id: string; place_name: string; center: [number, number] }>;
    };
    return (json.features ?? []).map((f) => ({
      placeId: f.id,
      label: f.place_name.split(',')[0] ?? f.place_name,
      address: f.place_name,
      lat: f.center[1],
      lng: f.center[0],
    }));
  }

  const countryParam = country ? `&countrycodes=${country}` : '';
  const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=8&addressdetails=0${countryParam}`;
  const res = await fetch(nominatimUrl, { headers: NOMINATIM_HEADERS });
  if (!res.ok) throw new Error('place_search_failed');
  const rows = (await res.json()) as Array<{
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
  }>;
  return rows.map((r) => ({
    placeId: String(r.place_id),
    label: r.display_name.split(',')[0] ?? r.display_name,
    address: r.display_name,
    lat: Number(r.lat),
    lng: Number(r.lon),
  }));
}

/** Géocode une adresse tapée — coords choisies, jamais inventées. */
export async function geocodeAddress(
  query: string,
  options?: { countryCode?: string },
): Promise<{ lat: number; lng: number } | null> {
  const places = await searchPlaces(query, options);
  const hit = places[0];
  if (!hit || !Number.isFinite(hit.lat) || !Number.isFinite(hit.lng)) return null;
  if (hit.lat < -90 || hit.lat > 90 || hit.lng < -180 || hit.lng > 180) return null;
  return { lat: hit.lat, lng: hit.lng };
}
