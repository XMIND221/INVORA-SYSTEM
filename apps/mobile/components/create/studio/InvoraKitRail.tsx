import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { SignatureLayoutThumb } from '@/components/create/studio/SignatureLayoutThumb';
import { artDirectionForKit, hasSignatureCanvas } from '@/lib/signature-canvas';
import { layoutLabelForKit } from '@/lib/style-kit-composition';
import type { StyleKit } from '@/lib/style-kits/types';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius } from '@/constants/theme';

type Props = {
  kits: StyleKit[];
  activeKitId?: string;
  onSelectKit: (kit: StyleKit) => void;
};

/** Sélecteur INVORA — N kits complets (design + format), sans familles ni lignes */
export function InvoraKitRail({ kits, activeKitId, onSelectKit }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.cardRow}
      decelerationRate="fast"
    >
      {kits.map((kit) => {
        const active = kit.id === activeKitId;
        const direction = artDirectionForKit(kit);
        const signature = hasSignatureCanvas(kit);
        return (
          <PressableClean
            key={kit.id}
            style={[
              styles.card,
              active && styles.cardActive,
              active && { borderColor: direction?.palette.primary ?? kit.palette.accent },
            ]}
            onPress={() => {
              hapticLight();
              onSelectKit(kit);
            }}
          >
            {signature && direction ? (
              <View style={[styles.sigThumb, { backgroundColor: direction.palette.ink }]}>
                <View style={[styles.sigAccent, { backgroundColor: direction.palette.primary }]} />
                <Text style={[styles.sigIndex, { color: direction.palette.primary }]}>
                  {String(direction.kitIndex).padStart(2, '0')}
                </Text>
              </View>
            ) : (
              <SignatureLayoutThumb kit={kit} size={52} />
            )}
            <Text style={[styles.cardTitle, active && styles.cardTitleActive]} numberOfLines={2}>
              {direction?.label ?? kit.label}
            </Text>
            <Text style={styles.cardLayout} numberOfLines={1}>
              {direction ? direction.tags.join(' · ') : layoutLabelForKit(kit)}
            </Text>
          </PressableClean>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cardRow: { gap: 10, paddingVertical: 2 },
  card: {
    width: 92,
    padding: 6,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  cardActive: {
    borderWidth: 2,
    backgroundColor: colors.card,
  },
  cardTitle: {
    marginTop: 6,
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    color: colors.mutedForeground,
    maxWidth: 84,
    textAlign: 'center',
    minHeight: 22,
  },
  cardTitleActive: { color: colors.foreground, fontFamily: fonts.sansSemiBold },
  sigThumb: {
    width: 52,
    height: 52,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sigAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 4 },
  sigIndex: { fontFamily: fonts.serif, fontSize: 18 },
  cardLayout: {
    marginTop: 2,
    fontFamily: fonts.sansSemiBold,
    fontSize: 7,
    letterSpacing: 0.4,
    color: colors.foreground,
    maxWidth: 84,
    textAlign: 'center',
  },
});
