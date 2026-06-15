import { cloneParticipantRoles, type AccessTypeItem } from '@/lib/access-types';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import type { CreativeLineId } from '@/lib/signature-studio/lines';
import type { SignatureMasterId } from '@/lib/signature-studio/masters';

export type ExperienceUniverse = 'inviter' | 'vendre';

export type ExperienceCreateDraft = {
  universe?: ExperienceUniverse;
  categorySlug: CreativeCategorySlug | '';
  categoryLabel: string;
  selectedVariant: VariantPreset | null;
  /** Clé primaire identité visuelle — Signature Studio */
  signatureMasterId: SignatureMasterId | null;
  signatureLineId: CreativeLineId | null;
  /** Sous-style exclusif de la variante (5 par système graphique) */
  selectedSubStyleId: string;
  title: string;
  subtitle: string;
  organizer: string;
  description: string;
  date: string;
  time: string;
  location: string;
  locationAddress: string;
  locationLat: number | null;
  locationLng: number | null;
  locationPlaceId: string;
  locationCountry: string;
  locationCity: string;
  locationRegion: string;
  locationMapsUrl: string;
  capacity: string;
  coverUri: string | null;
  coverUrl: string | null;
  photoSkipped: boolean;
  participantRoles: AccessTypeItem[];
  /** @deprecated use participantRoles */
  guestAccessTypes: AccessTypeItem[];
  /** @deprecated use participantRoles */
  teamAccessTypes: AccessTypeItem[];
  accessCount: string;
  ticketPriceFcfa: string;
  ticketQuantity: string;
  previewRoleCode: string;
};

export const EMPTY_EXPERIENCE_DRAFT: ExperienceCreateDraft = {
  categorySlug: '',
  categoryLabel: '',
  selectedVariant: null,
  signatureMasterId: null,
  signatureLineId: null,
  selectedSubStyleId: '',
  title: '',
  subtitle: '',
  organizer: '',
  description: '',
  date: '',
  time: '20:00',
  location: '',
  locationAddress: '',
  locationLat: null,
  locationLng: null,
  locationPlaceId: '',
  locationCountry: '',
  locationCity: '',
  locationRegion: '',
  locationMapsUrl: '',
  capacity: '',
  coverUri: null,
  coverUrl: null,
  photoSkipped: false,
  participantRoles: cloneParticipantRoles(),
  guestAccessTypes: [],
  teamAccessTypes: [],
  accessCount: '10',
  ticketPriceFcfa: '10000',
  ticketQuantity: '100',
  previewRoleCode: 'standard',
};
