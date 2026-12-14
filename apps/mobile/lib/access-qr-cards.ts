import type { ImageSourcePropType } from 'react-native';
import { findV1FamilyByLabel } from '@/lib/invora-v1-families';

/** Cartes officielles face / dos. Images du pack, non recadrées. */
export type AccessQrCardId =
  | 'institution'
  | 'culture'
  | 'associations'
  | 'prestige'
  | 'education'
  | 'business'
  | 'religion'
  | 'famille';

export const ACCESS_QR_CARD_LABEL: Record<AccessQrCardId, string> = {
  institution: 'Institution officielle',
  culture: 'Culture & Tradition',
  associations: 'Associations & Communautaires',
  prestige: 'Prestige Privé',
  education: 'Éducation & Jeunesse',
  business: 'Business Professionnel',
  religion: 'Religion & Spiritualité',
  famille: 'Famille Célébration',
};

const FAMILY_CARD: Record<string, AccessQrCardId> = {
  institutionnel_officiel: 'institution',
  culture_tradition: 'culture',
  associations_communautes: 'associations',
  prestige_prive: 'prestige',
  education_jeunesse: 'education',
  business_pro: 'business',
  religion_spiritualite: 'religion',
  famille_ceremonies: 'famille',
};

const FACES: Record<AccessQrCardId, { front: ImageSourcePropType; back: ImageSourcePropType }> = {
  institution: {
    front: require('@/assets/access-qr-cards/institution-recto.png'),
    back: require('@/assets/access-qr-cards/institution-verso.png'),
  },
  culture: {
    front: require('@/assets/access-qr-cards/culture-recto.png'),
    back: require('@/assets/access-qr-cards/culture-verso.png'),
  },
  associations: {
    front: require('@/assets/access-qr-cards/associations-recto.png'),
    back: require('@/assets/access-qr-cards/associations-verso.png'),
  },
  prestige: {
    front: require('@/assets/access-qr-cards/prestige-recto.png'),
    back: require('@/assets/access-qr-cards/prestige-verso.png'),
  },
  education: {
    front: require('@/assets/access-qr-cards/education-recto.png'),
    back: require('@/assets/access-qr-cards/education-verso.png'),
  },
  business: {
    front: require('@/assets/access-qr-cards/business-recto.png'),
    back: require('@/assets/access-qr-cards/business-verso.png'),
  },
  religion: {
    front: require('@/assets/access-qr-cards/religion-recto.png'),
    back: require('@/assets/access-qr-cards/religion-verso.png'),
  },
  famille: {
    front: require('@/assets/access-qr-cards/famille-recto.png'),
    back: require('@/assets/access-qr-cards/famille-verso.png'),
  },
};

export function accessQrCardForLabels(label?: string | null, title?: string | null): {
  id: AccessQrCardId;
  label: string;
  front: ImageSourcePropType;
  back: ImageSourcePropType;
} {
  const family = findV1FamilyByLabel(label || '') ?? findV1FamilyByLabel(title || '');
  const id = (family && FAMILY_CARD[family.id]) || 'famille';
  return { id, label: ACCESS_QR_CARD_LABEL[id], ...FACES[id] };
}
