import { useWindowDimensions, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { LiveSupportRender } from '@/components/create/LiveSupportRender';
import { SubStylePicker } from '@/components/create/SubStylePicker';
import type { VariantPreset } from '@/lib/creative-variants';
import { variantDna, variantDnaSummary } from '@/lib/variant-dna';
import { defaultSubStyleForVariant, graphicSystemIdForVariant } from '@/lib/design-identity-engine';
import { subStylesForSystem, type SubStyle } from '@/lib/design-substyles';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type PreviewProps = {
  title: string;
  dateLabel?: string;
  location?: string;
  locationAddress?: string;
  lat?: number | null;
  lng?: number | null;
  mapsUrl?: string;
  coverUri?: string | null;
  roleLabel?: string;
  roleCode?: string;
};

type Props = {
  variants: VariantPreset[];
  selected: VariantPreset | null;
  selectedSubStyleId: string;
  onSelect: (v: VariantPreset) => void;
  onSelectSubStyle: (sub: SubStyle) => void;
  preview: PreviewProps;
};

export function StyleVariantPicker({
  variants,
  selected,
  selectedSubStyleId,
  onSelect,
  onSelectSubStyle,
  preview,
}: Props) {
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === 'web' && width >= 900;
  const active = selected ?? variants[0];
  const subStyles = active ? subStylesForSystem(graphicSystemIdForVariant(active)) : [];

  const previewNode = active ? (
    <View style={[styles.previewBox, isWide && styles.previewBoxWide]}>
      <Text style={styles.previewLabel}>Aperçu temps réel · {active.label}</Text>
      <LiveSupportRender
        kind="affiche"
        variant={active}
        subStyleId={selectedSubStyleId || defaultSubStyleForVariant(active).id}
        {...preview}
      />
    </View>
  ) : null;

  const pickerNode = (
    <View style={[styles.pickerCol, isWide && styles.pickerColWide]}>
      <Text style={styles.pickerLabel}>Variantes</Text>
      {variants.map((v) => {
        const isActive = active?.name === v.name;
        const dna = variantDna(v);
        return (
          <PressableClean
            key={v.name}
            style={[styles.variantRow, isActive && styles.variantRowActive]}
            onPress={() => {
              hapticLight();
              onSelect(v);
              onSelectSubStyle(defaultSubStyleForVariant(v));
            }}
          >
            <View
              style={[
                styles.systemBadge,
                {
                  backgroundColor: v.palette.primary,
                  borderColor: v.palette.accent,
                },
              ]}
            >
              <Text style={[styles.systemBadgeTxt, { color: v.palette.accent }]}>
                {dna.typography.split(' ')[0].slice(0, 3).toUpperCase()}
              </Text>
            </View>
            <View style={styles.variantText}>
              <Text style={[styles.variantName, isActive && styles.variantNameActive]}>{v.label}</Text>
              <Text style={styles.variantMeta}>{variantDnaSummary(v)}</Text>
              <Text style={styles.variantLayout}>{dna.composition}</Text>
            </View>
            {isActive ? <Text style={styles.check}>✓</Text> : null}
          </PressableClean>
        );
      })}
    </View>
  );

  if (isWide) {
    return (
      <View style={styles.split}>
        {pickerNode}
        {previewNode}
      </View>
    );
  }

  return (
    <View>
      {previewNode}
      {active && subStyles.length > 0 ? (
        <SubStylePicker
          subStyles={subStyles}
          selectedId={selectedSubStyleId}
          onSelect={onSelectSubStyle}
        />
      ) : null}
      <ScrollView style={styles.mobilePicker} showsVerticalScrollIndicator={false}>
        {pickerNode}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  split: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  previewBox: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  previewBoxWide: { flex: 1.2, marginBottom: 0, position: 'sticky' as never, top: 0 },
  previewLabel: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  pickerCol: { gap: spacing.xs },
  pickerColWide: { flex: 0.8 },
  pickerLabel: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.xs,
  },
  mobilePicker: { maxHeight: 320 },
  variantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginBottom: spacing.xs,
  },
  variantRowActive: { borderColor: colors.foreground, borderWidth: 2 },
  systemBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  systemBadgeTxt: { fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 1 },
  variantText: { flex: 1 },
  variantName: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground },
  variantNameActive: { fontFamily: fonts.sansSemiBold },
  variantMeta: { marginTop: 2, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  variantLayout: { marginTop: 2, fontFamily: fonts.sans, fontSize: 10, color: colors.mutedForeground, opacity: 0.85 },
  check: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
});
