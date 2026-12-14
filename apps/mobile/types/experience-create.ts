import { cloneParticipantRoles, type AccessTypeItem } from '@/lib/access-types';
import type {
  EventCollaboratorDraft,
  EventManagementMode,
} from '@/lib/event-management-mode';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import type { CreativeLineId } from '@/lib/signature-studio/lines';
import type { SignatureMasterId } from '@/lib/signature-studio/masters';
import { STUDIO_TUNE_DEFAULT, type StudioTune } from '@/lib/studio/studio-tune';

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
  /** Identité catégorie — ex. mariés, enfant, artiste */
  celebrantName1: string;
  celebrantName2: string;
  organizer: string;
  description: string;
  /** Dress code — pages pass story */
  dressCode: string;
  /** Notes invités / réception — pages pass story */
  guestNotes: string;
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
  /** Lieu confirmé plus tard (Express ou essentiel) */
  locationPending: boolean;
  capacity: string;
  coverUri: string | null;
  coverUrl: string | null;
  coverOffsetX?: number;
  coverOffsetY?: number;
  /** Style d’affiche choisi à l’étape « Votre affiche » (10 styles). */
  posterStyle?: string;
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
  /** Réglages studio identité (typo, packs couleur, volume) */
  studioTune: StudioTune;
  /**
   * Couleur thème pack Mother Card (hex palette ZIP).
   * Null = accent par défaut palette[0].
   */
  packThemeColor: string | null;
  /** Nom officiel de la pastille (ex. Or impérial). */
  packThemeName: string | null;
  /** Solo = gestion seul · collaborative = module collaborateurs */
  managementMode?: EventManagementMode;
  /** Invitations collaborateurs saisies pendant la création */
  pendingCollaborators: EventCollaboratorDraft[];
  /** Création rapide — 2 crédits / invitation, plus 2 000 FCFA une fois. */
  briefTariff?: boolean;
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
  celebrantName1: '',
  celebrantName2: '',
  organizer: '',
  description: '',
  dressCode: '',
  guestNotes: '',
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
  locationPending: false,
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
  studioTune: STUDIO_TUNE_DEFAULT,
  packThemeColor: null,
  packThemeName: null,
  pendingCollaborators: [],
  briefTariff: false,
};
