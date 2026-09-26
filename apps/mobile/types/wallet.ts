import type { InvoraAccess } from '@invora-types/access';
import type { EstablishmentType } from '@/types/professional-application';

/** Champs enrichis côté mobile (couverture, organisateur, ticket visiteur). */
export type WalletAccess = InvoraAccess & {
  eventCoverUrl?: string;
  organizerName?: string;
  organizerId?: string;
  isProfessionalVenue?: boolean;
  establishmentType?: EstablishmentType;
  venueLogoUri?: string | null;
  venueContactPhone?: string | null;
  venueContactEmail?: string | null;
  venueWebsite?: string | null;
  /** Prix unitaire de l’offre (FCFA) — snapshot vitrine / ticket_types. */
  ticketPriceFcfa?: number | null;
  offerValidFrom?: string | null;
  offerValidUntil?: string | null;
  offerConditions?: string | null;
  /** Personnes sur cette carte (panier lieu). */
  seatsCount?: number;
};
