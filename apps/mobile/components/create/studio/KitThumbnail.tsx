import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { StyleKit } from '@/lib/style-kits/types';
import { fontFamilyFromToken } from '@/lib/style-kits/font-registry';
import { lineById } from '@/lib/signature-studio/lines';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  kit: StyleKit;
  compact?: boolean;
  selected?: boolean;
};

/** Preview légère — pas de LiveSupportRender (perf studio) */
export const KitThumbnail = memo(function KitThumbnail({ kit, compact, selected }: Props) {
  const line = kit.signatureLineId ? lineById(kit.signatureLineId) : null;
  const displayFont = fontFamilyFromToken(kit.typography.display);
  const bodyFont = fontFamilyFromToken(kit.typography.body);

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact, selected && styles.wrapSelected]}>
      <LinearGradient
        colors={[kit.palette.primary, kit.palette.accent, kit.palette.ink]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {line ? (
          <View style={[styles.linePill, { backgroundColor: `${line.accent}33` }]}>
            <Text style={[styles.linePillTxt, { color: line.accent }]} numberOfLines={1}>
              {line.label}
            </Text>
          </View>
        ) : null}
        <Text style={[styles.display, { fontFamily: displayFont, color: kit.palette.text }]} numberOfLines={1}>
          Aa
        </Text>
        <Text style={[styles.titleSample, { fontFamily: displayFont, color: kit.palette.text }]} numberOfLines={1}>
          Signature
        </Text>
        <Text style={[styles.bodySample, { fontFamily: bodyFont, color: kit.palette.text }]} numberOfLines={1}>
          INVORA STUDIO
        </Text>
        <View style={styles.swatchRow}>
          <View style={[styles.swatch, { backgroundColor: kit.palette.primary }]} />
          <View style={[styles.swatch, { backgroundColor: kit.palette.accent }]} />
          <View style={[styles.swatch, { backgroundColor: kit.palette.text }]} />
        </View>
      </LinearGradient>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  wrapCompact: { height: 108 },
  wrapSelected: { borderColor: colors.foreground, borderWidth: 2 },
  gradient: { flex: 1, padding: spacing.sm, justifyContent: 'flex-end', minHeight: 108 },
  linePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
    marginBottom: 4,
  },
  linePillTxt: { fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 0.5 },
  display: { fontSize: 22, lineHeight: 24, opacity: 0.95 },
  titleSample: { fontSize: 11, marginTop: 2, opacity: 0.9 },
  bodySample: { fontSize: 7, letterSpacing: 1.2, marginTop: 2, opacity: 0.75 },
  swatchRow: { flexDirection: 'row', gap: 4, marginTop: spacing.xs },
  swatch: { width: 10, height: 10, borderRadius: 5 },
});
