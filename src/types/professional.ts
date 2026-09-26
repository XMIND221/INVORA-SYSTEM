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
  galerie: 'Galerie',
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
  autre: 'Autre',
};

export type ProfessionalApplicationStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type PayoutMethod = 'mobile_money' | 'bank_transfer' | 'other';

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
  respFirstName: string;
  respLastName: string;
  respFunction: string | null;
  respPhone: string;
  respEmail: string;
  payoutMethod: PayoutMethod | null;
  payoutContact: string | null;
  status: ProfessionalApplicationStatus;
  rejectionReason: string | null;
  venueEventId: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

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

export type AdminVenueRow = {
  id: string;
  title: string;
  description: string | null;
  coverUrl: string | null;
  locationAddress: string | null;
  visibility: 'private' | 'public' | 'unlisted';
  status: string;
  establishmentType: EstablishmentType | null;
  establishmentName: string | null;
  city: string | null;
  applicationStatus: ProfessionalApplicationStatus;
  organizerId: string;
  createdAt: string;
  publishedAt: string | null;
};

export type VenueChecklist = {
  title: boolean;
  description: boolean;
  address: boolean;
  coverImage: boolean;
  contactPhone: boolean;
  contactEmail: boolean;
  applicationApproved: boolean;
  isPublishable: boolean;
};
