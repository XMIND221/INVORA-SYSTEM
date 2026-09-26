import { OfficialPackMotherCard, type OfficialPackLiveFields } from '@/components/mother-cards/OfficialPackMotherCard';
import { HeritagePackMotherCard } from '@/components/mother-cards/HeritagePackMotherCard';
import { EducationPackMotherCard } from '@/components/mother-cards/EducationPackMotherCard';
import { PrestigePackMotherCard } from '@/components/mother-cards/PrestigePackMotherCard';
import { CommunityPackMotherCard } from '@/components/mother-cards/CommunityPackMotherCard';
import { InstitutionnelPackMotherCard } from '@/components/mother-cards/InstitutionnelPackMotherCard';
import { BusinessPackMotherCard } from '@/components/mother-cards/BusinessPackMotherCard';
import { ReligionPackMotherCard } from '@/components/mother-cards/ReligionPackMotherCard';
import type { OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import {
  isUserPickedMotherCardCover,
  packMotherCardCoverUri,
} from '@/lib/mother-cards/resolve-asset-uri';
import type { StyleProp, ViewStyle } from 'react-native';

/** Layout Baby Shower — chrome unifié création Mother Card. */
const CREATE_UNIFIED_LAYOUT = 'side-rail' as const;

type Props = {
  card: OfficialMotherCardMeta;
  imageUri: string;
  live?: OfficialPackLiveFields;
  themeColor?: string | null;
  themeSelectable?: boolean;
  onSelectTheme?: (color: string, name: string) => void;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero';
  maxHeight?: number;
  style?: StyleProp<ViewStyle>;
  /**
   * Étape création « Votre Mother Card » :
   * design Baby Shower (side-rail) pour tous les packs, sans QR.
   * Conserve image / serial / palette / live de la carte choisie.
   */
  createUnifiedDesign?: boolean;
  showQr?: boolean;
};

/**
 * URI effective : photo user > asset ZIP du pack > URI fournie.
 * Évite qu’un Unsplash « slug partagé » remplace le JPG du ZIP.
 */
function effectiveImageUri(card: OfficialMotherCardMeta, imageUri: string): string {
  const trimmed = imageUri?.trim() || '';
  if (isUserPickedMotherCardCover(trimmed)) return trimmed;
  const packUri = packMotherCardCoverUri(card.assetModule);
  if (packUri) return packUri;
  return trimmed;
}

/**
 * Dispatcher Mother Card pack officiel — un ZIP / un renderer / un type.
 */
export function PackMotherCard(props: Props) {
  const next = { ...props, imageUri: effectiveImageUri(props.card, props.imageUri) };

  if (props.createUnifiedDesign) {
    const card: OfficialMotherCardMeta = {
      ...next.card,
      layout: CREATE_UNIFIED_LAYOUT,
    };
    return (
      <OfficialPackMotherCard
        {...next}
        card={card}
        showQr={false}
        themeSelectable={false}
        onSelectTheme={undefined}
      />
    );
  }

  /** Carte sociale : même visuel pack, sans QR (invitation / distribution gardent le QR). */
  if (props.showQr === false) {
    return <OfficialPackMotherCard {...next} showQr={false} />;
  }

  if (next.card.religion) {
    return <ReligionPackMotherCard {...next} />;
  }
  if (next.card.business) {
    return <BusinessPackMotherCard {...next} />;
  }
  if (next.card.institutionnel) {
    return <InstitutionnelPackMotherCard {...next} />;
  }
  if (next.card.community) {
    return <CommunityPackMotherCard {...next} />;
  }
  if (next.card.prestige) {
    return <PrestigePackMotherCard {...next} />;
  }
  if (next.card.education) {
    return <EducationPackMotherCard {...next} />;
  }
  if (next.card.heritage) {
    return <HeritagePackMotherCard {...next} />;
  }
  return <OfficialPackMotherCard {...next} showQr={props.showQr} />;
}

export type { OfficialPackLiveFields };
