import type { EstablishmentType } from '@/types/professional';

export interface DiscoveredVenue {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  coverUrl: string | null;
  locationAddress: string | null;
  city: string | null;
  establishmentType: EstablishmentType | null;
  startsAt: string | null;
}

export interface VenueSearchFilters {
  search?: string;
  establishmentType?: EstablishmentType;
  city?: string;
}
