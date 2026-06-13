import type { PlaceResult } from '@/services/location.service';

export type DetectedRegion = {
  country: string;
  countryCode: string;
  city: string;
  region: string;
  lat: number;
  lng: number;
  address: string;
};

export type CuratedVenue = {
  id: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
  countryCode: string;
};

/** Lieux emblématiques par pays — priorisés à l'affichage */
export const CURATED_VENUES: CuratedVenue[] = [
  // Sénégal
  { id: 'sn-stade-abdoulaye-wade', label: 'Stade Abdoulaye Wade', address: 'Diamniadio, Sénégal', lat: 14.7236, lng: -17.4548, countryCode: 'SN' },
  { id: 'sn-cicad', label: 'CICAD', address: 'Centre International de Conférences, Dakar', lat: 14.7167, lng: -17.4677, countryCode: 'SN' },
  { id: 'sn-king-fahd', label: 'King Fahd Palace', address: 'Almadies, Dakar, Sénégal', lat: 14.7392, lng: -17.5011, countryCode: 'SN' },
  { id: 'sn-renaissance', label: 'Monument Renaissance', address: 'Ouakam, Dakar, Sénégal', lat: 14.7239, lng: -17.4947, countryCode: 'SN' },
  { id: 'sn-dakar-arena', label: 'Dakar Arena', address: 'Diamniadio, Sénégal', lat: 14.751, lng: -17.4356, countryCode: 'SN' },
  // France
  { id: 'fr-parc-princes', label: 'Parc des Princes', address: '24 Rue du Commandant Guilbaud, Paris', lat: 48.8414, lng: 2.253, countryCode: 'FR' },
  { id: 'fr-stade-france', label: 'Stade de France', address: '93200 Saint-Denis, France', lat: 48.9245, lng: 2.3602, countryCode: 'FR' },
  { id: 'fr-tour-eiffel', label: 'Tour Eiffel', address: 'Champ de Mars, Paris, France', lat: 48.8584, lng: 2.2945, countryCode: 'FR' },
  { id: 'fr-grand-palais', label: 'Grand Palais', address: 'Avenue Winston Churchill, Paris', lat: 48.8661, lng: 2.3125, countryCode: 'FR' },
  // Côte d'Ivoire
  { id: 'ci-palais-culture', label: 'Palais de la Culture', address: 'Treichville, Abidjan', lat: 5.3097, lng: -4.0083, countryCode: 'CI' },
  { id: 'ci-stade-ebimpé', label: 'Stade Olympique d\'Ebimpé', address: 'Ebimpé, Abidjan', lat: 5.4021, lng: -3.9862, countryCode: 'CI' },
  // Maroc
  { id: 'ma-menara', label: 'Palais Menara', address: 'Marrakech, Maroc', lat: 31.6146, lng: -8.0202, countryCode: 'MA' },
  { id: 'ma-koutoubia', label: 'Koutoubia', address: 'Médina, Marrakech, Maroc', lat: 31.6258, lng: -7.9936, countryCode: 'MA' },
  // Nigeria
  { id: 'ng-eko-hotels', label: 'Eko Hotels & Suites', address: 'Victoria Island, Lagos', lat: 6.4281, lng: 3.4219, countryCode: 'NG' },
  // Kenya
  { id: 'ke-kicc', label: 'KICC', address: 'Nairobi, Kenya', lat: -1.2895, lng: 36.8219, countryCode: 'KE' },
  // Afrique du Sud
  { id: 'za-cape-town-cc', label: 'Cape Town Convention Centre', address: 'Le Cap, Afrique du Sud', lat: -33.9165, lng: 18.4241, countryCode: 'ZA' },
];

export function venuesForCountry(countryCode: string): CuratedVenue[] {
  const code = countryCode.toUpperCase();
  const local = CURATED_VENUES.filter((v) => v.countryCode === code);
  if (local.length > 0) return local;
  return CURATED_VENUES.filter((v) => v.countryCode === 'SN').slice(0, 5);
}

export function venueToPlaceResult(v: CuratedVenue): PlaceResult {
  return {
    placeId: v.id,
    label: v.label,
    address: v.address,
    lat: v.lat,
    lng: v.lng,
  };
}
