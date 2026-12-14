/** Types du parcours professionnel — miroir exact de professional_applications
 * (supabase/migrations/20260808000002_professional_journey.sql) et
 * professional_application_documents (20260808000004). Aucune colonne devinée.
 */

export const ESTABLISHMENT_TYPES = [
  'musee',
  'institution_culturelle',
  'galerie',
  'parc',
  'parc_animalier',
  'parc_attractions',
  'exposition',
  'site_touristique',
  'centre_culturel',
  'salle_espace_loisirs',
  'salle_theatre',
  'complexe_sportif',
  'hotel',
  'conference',
  'foire',
  'autre',
] as const;

export type EstablishmentType = (typeof ESTABLISHMENT_TYPES)[number];

export const ESTABLISHMENT_TYPE_LABEL: Record<EstablishmentType, string> = {
  musee: 'Musée',
  institution_culturelle: 'Institution culturelle',
  galerie: "Galerie d'art",
  parc: 'Parc',
  parc_animalier: 'Parc animalier',
  parc_attractions: "Parc d'attractions",
  exposition: 'Exposition',
  site_touristique: 'Site touristique',
  centre_culturel: 'Centre culturel',
  salle_espace_loisirs: 'Salle / espace de loisirs',
  salle_theatre: 'Salle de théâtre',
  complexe_sportif: 'Complexe sportif',
  hotel: 'Hôtel',
  conference: 'Conférence',
  foire: 'Foire',
  autre: 'Autre établissement',
};

export type ProfessionalApplicationStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type PayoutMethod = 'mobile_money' | 'bank_transfer' | 'other';

/** Activité du lieu — colonne venue_mode (migration 20261213140001). */
export type VenueMode = 'visitors' | 'events' | 'both';

export type ProfessionalApplication = {
  id: string;
  organizerId: string;
  establishmentType: EstablishmentType;
  establishmentTypeOther: string | null;
  establishmentName: string;
  establishmentPublicName: string | null;
  description: string | null;
  phone: string;
  email: string;
  address: string;
  city: string;
  country: string;
  website: string | null;
  socialLinks: Record<string, string>;
  logoUrl: string | null;
  respFirstName: string;
  respLastName: string;
  respFunction: string | null;
  respPhone: string;
  respEmail: string;
  payoutMethod: PayoutMethod | null;
  payoutContact: string | null;
  /** NULL tant que l'établissement ne l'a pas précisée. */
  venueMode: VenueMode | null;
  status: ProfessionalApplicationStatus;
  rejectionReason: string | null;
  venueEventId: string | null;
  createdAt: string;
  updatedAt: string;
};

/** Champs collectés par le formulaire — passés tels quels à submit_professional_application. */
export type ProfessionalApplicationInput = {
  establishmentType: EstablishmentType;
  establishmentTypeOther?: string;
  establishmentName: string;
  establishmentPublicName?: string;
  description?: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  country?: string;
  website?: string;
  socialLinks?: Record<string, string>;
  logoUrl?: string;
  respFirstName: string;
  respLastName: string;
  respFunction?: string;
  respPhone: string;
  respEmail: string;
  payoutMethod?: PayoutMethod;
  payoutContact?: string;
};

export type ProfessionalApplicationDocument = {
  id: string;
  applicationId: string;
  storagePath: string;
  label: string;
  uploadedBy: string;
  createdAt: string;
};
