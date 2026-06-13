export type CitySuggestion = {
  id: string;
  label: string;
  lat: number;
  lng: number;
  countryCode: string;
};

/** Villes prioritaires par pays — suggestions instantanées */
export const CITY_SUGGESTIONS: CitySuggestion[] = [
  // Sénégal
  { id: 'sn-dakar', label: 'Dakar', lat: 14.7167, lng: -17.4677, countryCode: 'SN' },
  { id: 'sn-diamniadio', label: 'Diamniadio', lat: 14.7236, lng: -17.4548, countryCode: 'SN' },
  { id: 'sn-thies', label: 'Thiès', lat: 14.791, lng: -16.926, countryCode: 'SN' },
  { id: 'sn-mbour', label: 'Mbour', lat: 14.4167, lng: -16.9667, countryCode: 'SN' },
  { id: 'sn-saly', label: 'Saly', lat: 14.4333, lng: -17.05, countryCode: 'SN' },
  { id: 'sn-saint-louis', label: 'Saint-Louis', lat: 16.0179, lng: -16.4896, countryCode: 'SN' },
  // France
  { id: 'fr-paris', label: 'Paris', lat: 48.8566, lng: 2.3522, countryCode: 'FR' },
  { id: 'fr-marseille', label: 'Marseille', lat: 43.2965, lng: 5.3698, countryCode: 'FR' },
  { id: 'fr-lyon', label: 'Lyon', lat: 45.764, lng: 4.8357, countryCode: 'FR' },
  { id: 'fr-lille', label: 'Lille', lat: 50.6292, lng: 3.0573, countryCode: 'FR' },
  // Côte d'Ivoire
  { id: 'ci-abidjan', label: 'Abidjan', lat: 5.36, lng: -4.0083, countryCode: 'CI' },
  { id: 'ci-yamoussoukro', label: 'Yamoussoukro', lat: 6.827, lng: -5.2893, countryCode: 'CI' },
  // Maroc
  { id: 'ma-marrakech', label: 'Marrakech', lat: 31.6295, lng: -7.9811, countryCode: 'MA' },
  { id: 'ma-casablanca', label: 'Casablanca', lat: 33.5731, lng: -7.5898, countryCode: 'MA' },
];

export function citiesForCountry(countryCode: string): CitySuggestion[] {
  const code = countryCode.toUpperCase();
  const local = CITY_SUGGESTIONS.filter((c) => c.countryCode === code);
  if (local.length > 0) return local;
  return CITY_SUGGESTIONS.filter((c) => c.countryCode === 'SN');
}

export function googleMapsUrl(lat: number, lng: number, label?: string): string {
  const q = label ? encodeURIComponent(label) : `${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

/** Extrait lat/lng d'un lien Google Maps collé */
export function parseGoogleMapsLink(url: string): { lat: number; lng: number; label: string } | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  const atMatch = trimmed.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
  if (atMatch) {
    return { lat: Number(atMatch[1]), lng: Number(atMatch[2]), label: 'Lieu Google Maps' };
  }

  const qMatch = trimmed.match(/query=(-?\d+\.?\d*)[,+%20]+(-?\d+\.?\d*)/i);
  if (qMatch) {
    return { lat: Number(qMatch[1]), lng: Number(qMatch[2]), label: 'Lieu Google Maps' };
  }

  return null;
}
