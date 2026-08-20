import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { fontPairLabel, SignatureLayoutThumb } from '@/components/create/studio/SignatureLayoutThumb';
import type { StyleKit } from '@/lib/style-kits/types';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  kits: StyleKit[];
  activeKitId?: string;
  onSelect: (kit: StyleKit) => void;
};

/** Spectre horizontal — layout + couleurs + typo */
export function StudioSignatureStrip({ kits, activeKitId, onSelect }: Props) {
  useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      decelerationRate="fast"
      snapToInterval={72}
    >
      {kits.map((kit) => {
        const active = kit.id === activeKitId;
        const shortLabel = kit.label.split(' · ').pop() ?? kit.label;
        return (
          <PressableClean
            key={kit.id}
            style={[styles.chip, active && styles.chipActive]}
            onPress={() => {
              hapticLight();
              onSelect(kit);
            }}
          >
            <View style={[styles.thumbWrap, active && styles.thumbWrapActive]}>
              <SignatureLayoutThumb kit={kit} size={34} />
              <View style={styles.swatches}>
                <View style={[styles.dot, { backgroundColor: kit.palette.primary }]} />
                <View style={[styles.dot, { backgroundColor: kit.palette.accent }]} />
              </View>
            </View>
            <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
              {shortLabel}
            </Text>
            <Text style={styles.fonts} numberOfLines={1}>
              {fontPairLabel(kit)}
            </Text>
          </PressableClean>
        );
      })}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  row: { gap: 8, paddingVertical: 2 },
  chip: {
    width: 64,
    alignItems: 'center',
  },
  chipActive: {},
  thumbWrap: {
    borderRadius: radius.md,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbWrapActive: {
    borderColor: colors.foreground,
    backgroundColor: colors.muted,
  },
  swatches: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 3,
    marginTop: 3,
  },
  dot: {
    width: 8,
    height: 4,
    borderRadius: 2,
  },
  label: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 7,
    color: colors.mutedForeground,
    maxWidth: 64,
    textAlign: 'center',
  },
  labelActive: { fontFamily: fonts.sansSemiBold, color: colors.foreground },
  fonts: {
    fontFamily: fonts.sans,
    fontSize: 6,
    color: colors.mutedForeground,
    maxWidth: 64,
    textAlign: 'center',
    marginTop: 1,
  },
}));
