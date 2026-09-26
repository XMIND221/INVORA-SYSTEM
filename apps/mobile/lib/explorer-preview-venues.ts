import type { PublishedVenue } from '@/services/venue-discovery.service';
import type { EstablishmentType } from '@/types/professional-application';

/** Contenu de prévisualisation UI — complète l’Explorer quand peu / aucun lieu publié. */
export const EXPLORER_PREVIEW_VENUES: PublishedVenue[] = [
  {
    id: 'preview-musee-teranga',
    slug: 'musee-des-civilisations-teranga',
    title: 'Musée des Civilisations Teranga',
    description: 'Collections permanentes et expositions temporaires au cœur de Dakar.',
    coverUrl: 'https://images.unsplash.com/photo-1566127444979-b3d2b654e3d7?w=1200&q=80',
    locationAddress: 'Place Soweto, Dakar',
    city: 'Dakar',
    establishmentType: 'musee',
    startsAt: null,
    locationLat: null,
    locationLng: null,
    minPriceCents: null,
    hasAvailableOffer: false,
    distanceKm: null,
    discoveryCode: null,
  },
  {
    id: 'preview-parc-almadies',
    slug: 'parc-des-almadies',
    title: 'Parc des Almadies',
    description: 'Promenades ombragées et aires ouvertes face à l’océan.',
    coverUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80',
    locationAddress: 'Les Almadies, Dakar',
    city: 'Dakar',
    establishmentType: 'parc',
    startsAt: null,
    locationLat: null,
    locationLng: null,
    minPriceCents: null,
    hasAvailableOffer: false,
    distanceKm: null,
    discoveryCode: null,
  },
  {
    id: 'preview-galerie-plateau',
    slug: 'galerie-plateau-ouest',
    title: 'Galerie Plateau Ouest',
    description: 'Art contemporain africain et résidences d’artistes.',
    coverUrl: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=1200&q=80',
    locationAddress: 'Avenue Léopold Sédar Senghor',
    city: 'Dakar',
    establishmentType: 'galerie',
    startsAt: null,
    locationLat: null,
    locationLng: null,
    minPriceCents: null,
    hasAvailableOffer: false,
    distanceKm: null,
    discoveryCode: null,
  },
  {
    id: 'preview-expo-goree',
    slug: 'exposition-memoire-goree',
    title: 'Exposition Mémoire · Gorée',
    description: 'Parcours immersif autour de l’histoire de l’île.',
    coverUrl: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=1200&q=80',
    locationAddress: 'Île de Gorée',
    city: 'Gorée',
    establishmentType: 'exposition',
    startsAt: null,
    locationLat: null,
    locationLng: null,
    minPriceCents: null,
    hasAvailableOffer: false,
    distanceKm: null,
    discoveryCode: null,
  },
  {
    id: 'preview-centre-culturel',
    slug: 'centre-culturel-blachier',
    title: 'Centre Culturel Blachier',
    description: 'Spectacles, ateliers et scènes ouvertes toute la semaine.',
    coverUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1200&q=80',
    locationAddress: 'Médina, Dakar',
    city: 'Dakar',
    establishmentType: 'centre_culturel',
    startsAt: null,
    locationLat: null,
    locationLng: null,
    minPriceCents: null,
    hasAvailableOffer: false,
    distanceKm: null,
    discoveryCode: null,
  },
  {
    id: 'preview-site-touristique',
    slug: 'phare-des-mamelles',
    title: 'Phare des Mamelles',
    description: 'Point de vue panoramique sur la corniche ouest.',
    coverUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    locationAddress: 'Ouakam, Dakar',
    city: 'Dakar',
    establishmentType: 'site_touristique',
    startsAt: null,
    locationLat: null,
    locationLng: null,
    minPriceCents: null,
    hasAvailableOffer: false,
    distanceKm: null,
    discoveryCode: null,
  },
  {
    id: 'preview-parc-attractions',
    slug: 'magic-land-saly',
    title: 'Magic Land Saly',
    description: 'Attractions familiales et soirées thématiques.',
    coverUrl: 'https://images.unsplash.com/photo-1513889961551-628c1e5e2ee9?w=1200&q=80',
    locationAddress: 'Saly Portudal',
    city: 'Saly',
    establishmentType: 'parc_attractions',
    startsAt: null,
    locationLat: null,
    locationLng: null,
    minPriceCents: null,
    hasAvailableOffer: false,
    distanceKm: null,
    discoveryCode: null,
  },
  {
    id: 'preview-salle-loisirs',
    slug: 'arena-vdn',
    title: 'Arena VDN',
    description: 'Sports et grands rendez-vous indoor.',
    coverUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&q=80',
    locationAddress: 'VDN, Dakar',
    city: 'Dakar',
    establishmentType: 'salle_espace_loisirs',
    startsAt: null,
    locationLat: null,
    locationLng: null,
    minPriceCents: null,
    hasAvailableOffer: false,
    distanceKm: null,
    discoveryCode: null,
  },
];

export function isExplorerPreviewVenueId(id: string): boolean {
  return id.startsWith('preview-');
}

export function filterExplorerPreviewVenues(params: {
  search?: string;
  establishmentType?: EstablishmentType | 'all';
}): PublishedVenue[] {
  const q = params.search?.trim().toLowerCase() ?? '';
  const type = params.establishmentType;

  return EXPLORER_PREVIEW_VENUES.filter((venue) => {
    if (type && type !== 'all' && venue.establishmentType !== type) return false;
    if (!q) return true;
    const hay = [venue.title, venue.city, venue.locationAddress, venue.description]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}
