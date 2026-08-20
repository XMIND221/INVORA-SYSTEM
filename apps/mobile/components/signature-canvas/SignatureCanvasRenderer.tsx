import { View, StyleSheet } from 'react-native';
import { OfficialInvoraCard } from '@/components/official-card/OfficialInvoraCard';
import { hasUploadedPhoto, type SignatureComposerInput } from '@/lib/signature-canvas';
import { invoraCardPropsFromLive } from '@/lib/invora-card/build-props-from-live';
import { INVORA_CARD_HEIGHT, INVORA_CARD_WIDTH } from '@/lib/invora-card/types';
import { prepareOfficialCardProps } from '@/lib/official-card/prepare-official-card';
import type { StyleKit } from '@/lib/style-kits/types';

type Props = SignatureComposerInput & {
  kit: StyleKit;
  studioScale?: number;
  eventId?: string;
};

/** Rendu publication — Carte Officielle signature kit */
export function SignatureCanvasRenderer({ kit, studioScale = 1, eventId, ...input }: Props) {
  const scale = Math.max(0.08, Math.min(1, studioScale));
  const scaledW = INVORA_CARD_WIDTH * scale;
  const scaledH = INVORA_CARD_HEIGHT * scale;

  if (!hasUploadedPhoto(input)) return null;

  const card = invoraCardPropsFromLive({
    title: input.title?.trim() || 'Votre événement',
    subtitle: input.subtitle,
    dateLabel: input.dateLabel,
    location: input.location,
    locationAddress: input.locationAddress,
    coverUri: input.coverUri,
    organizer: input.organizer,
    categorySlug: kit.categorySlug,
    categoryLabel: kit.label,
    universe: 'inviter',
    mode: 'communication',
    eventId,
  });

  const prepared = prepareOfficialCardProps(card, {
    categorySlug: kit.categorySlug,
    universe: input.universe,
    description: input.subtitle,
    selectedVariant: kit.invoraKitId ?? kit.name,
    styleKit: kit,
  });

  return (
    <View style={styles.wrap}>
      <View style={[styles.clip, { width: scaledW, height: scaledH }]}>
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: INVORA_CARD_WIDTH,
            height: INVORA_CARD_HEIGHT,
            transform: [{ scale }],
            transformOrigin: 'top left',
          }}
        >
          <OfficialInvoraCard {...prepared.card} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  clip: { overflow: 'hidden', position: 'relative' },
});
