import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { fontPairLabel, SignatureLayoutThumb } from '@/components/create/studio/SignatureLayoutThumb';
import { layoutLabelForKit } from '@/lib/style-kit-composition';
import { lineById, type CreativeLineId } from '@/lib/signature-studio/lines';
import type { StyleKit } from '@/lib/style-kits/types';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  lines: CreativeLineId[];
  activeLineId: CreativeLineId;
  kits: StyleKit[];
  activeKitId?: string;
  onSelectLine: (lineId: CreativeLineId) => void;
  onSelectKit: (kit: StyleKit) => void;
};

/** 2 niveaux : direction (ligne du pack) + signatures visibles */
export function StudioVarietyRail({
  lines,
  activeLineId,
  kits,
  activeKitId,
  onSelectLine,
  onSelectKit,
}: Props) {
  useTheme();
  return (
    <View style={styles.root}>
      <View style={styles.lineRow}>
        {lines.map((lineId) => {
          const line = lineById(lineId);
          const active = lineId === activeLineId;
          return (
            <PressableClean
              key={lineId}
              style={[
                styles.linePill,
                active && styles.linePillActive,
                active && { borderColor: line.accent, backgroundColor: `${line.accent}18` },
              ]}
              onPress={() => {
                hapticLight();
                onSelectLine(lineId);
              }}
            >
              <Text style={[styles.lineTxt, active && styles.lineTxtActive]} numberOfLines={1}>
                {line.label}
              </Text>
            </PressableClean>
          );
        })}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cardRow}
        decelerationRate="fast"
      >
        {kits.map((kit) => {
          const active = kit.id === activeKitId;
          const shortLabel = kit.label.split(' · ').pop() ?? kit.label;
          return (
            <PressableClean
              key={kit.id}
              style={[styles.card, active && styles.cardActive, active && { borderColor: kit.palette.accent }]}
              onPress={() => {
                hapticLight();
                onSelectKit(kit);
              }}
            >
              <SignatureLayoutThumb kit={kit} size={52} />
              <Text style={[styles.cardTitle, active && styles.cardTitleActive]} numberOfLines={1}>
                {shortLabel}
              </Text>
              <Text style={styles.cardLayout} numberOfLines={1}>
                {layoutLabelForKit(kit)}
              </Text>
              <Text style={styles.cardFonts} numberOfLines={1}>
                {fontPairLabel(kit)}
              </Text>
            </PressableClean>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: { gap: 8 },
  lineRow: { flexDirection: 'row', gap: 6 },
  linePill: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  linePillActive: { borderWidth: 1.5 },
  lineTxt: { fontFamily: fonts.sans, fontSize: 10, color: colors.mutedForeground },
  lineTxtActive: { fontFamily: fonts.sansSemiBold, color: colors.foreground },
  cardRow: { gap: 10, paddingVertical: 2 },
  card: {
    width: 88,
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
    maxWidth: 80,
    textAlign: 'center',
  },
  cardTitleActive: { color: colors.foreground, fontFamily: fonts.sansSemiBold },
  cardLayout: {
    marginTop: 2,
    fontFamily: fonts.sansSemiBold,
    fontSize: 7,
    letterSpacing: 0.4,
    color: colors.foreground,
    maxWidth: 80,
    textAlign: 'center',
  },
  cardFonts: {
    marginTop: 1,
    fontFamily: fonts.sans,
    fontSize: 6,
    color: colors.mutedForeground,
    maxWidth: 80,
    textAlign: 'center',
  },
}));
