import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { StyleKitRenderer } from '@/components/creative/StyleKitRenderer';
import { variantPresetFromCreative } from '@/lib/creative-asset-map';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { STYLE_KIT_COUNT, styleKitsForCategory } from '@/lib/style-kits';
import type { StyleKit } from '@/lib/style-kits/types';
import type { CreativeVariant } from '@/types/creative';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const PALETTE_FALLBACK = ['#0C0A09', '#1E3A5F', '#14532D', '#4C1D95', '#7F1D1D'];

type Props = {
  variants: CreativeVariant[];
  selectedId: string | null;
  categorySlug?: CreativeCategorySlug;
  previewTitle?: string;
  loading?: boolean;
  onSelect: (variantId: string) => void;
};

function swatchColors(variant: CreativeVariant, index: number): [string, string, string] {
  const preset = variantPresetFromCreative(variant);
  const primary = preset.palette.primary || PALETTE_FALLBACK[index % PALETTE_FALLBACK.length]!;
  const accent = preset.palette.accent || '#D4AF37';
  const text = preset.palette.text || '#FAFAF9';
  return [primary, accent, text];
}

function SwatchPreview({ variant, index }: { variant: CreativeVariant; index: number }) {
  useTheme();
  const [primary, accent, text] = swatchColors(variant, index);
  const tag = variant.label.slice(0, 4).toUpperCase();

  switch (index % 5) {
    case 0:
      return (
        <View style={styles.swatch}>
          <View style={[styles.swatchHalf, { backgroundColor: primary }]} />
          <View style={[styles.swatchHalf, { backgroundColor: accent }]} />
          <Text style={[styles.swatchTag, { color: text }]}>{tag}</Text>
        </View>
      );
    case 1:
      return (
        <LinearGradient colors={[accent, primary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.swatch}>
          <Text style={[styles.swatchTag, { color: text }]}>{tag}</Text>
        </LinearGradient>
      );
    case 2:
      return (
        <View style={[styles.swatch, { backgroundColor: primary }]}>
          <View style={[styles.swatchBand, { backgroundColor: accent }]} />
          <View style={[styles.swatchBandThin, { backgroundColor: text, opacity: 0.35 }]} />
          <Text style={[styles.swatchTag, { color: text }]}>{tag}</Text>
        </View>
      );
    case 3:
      return (
        <View style={[styles.swatch, styles.swatchRing, { borderColor: accent, backgroundColor: primary }]}>
          <View style={[styles.swatchRingInner, { backgroundColor: `${accent}33` }]} />
          <Text style={[styles.swatchTag, { color: text }]}>{tag}</Text>
        </View>
      );
    default:
      return (
        <View style={styles.swatch}>
          <View style={[styles.swatchStripe, { backgroundColor: primary }]} />
          <View style={[styles.swatchStripe, { backgroundColor: accent }]} />
          <View style={[styles.swatchStripe, { backgroundColor: text, opacity: 0.2 }]} />
          <Text style={[styles.swatchTag, { color: text }]}>{tag}</Text>
        </View>
      );
  }
}

function KitTile({
  kit,
  dbVariant,
  selected,
  loading,
  previewTitle,
  onSelect,
}: {
  kit: StyleKit;
  dbVariant?: CreativeVariant;
  selected: boolean;
  loading?: boolean;
  previewTitle: string;
  onSelect: (variantId: string) => void;
}) {
  const preset = dbVariant ? variantPresetFromCreative(dbVariant) : null;
  const pending = !dbVariant;

  return (
    <PressableClean
      style={[
        styles.tile,
        selected && styles.tileSelected,
        (loading || pending) && styles.tileBusy,
        pending && styles.tilePending,
      ]}
      onPress={() => {
        if (!dbVariant) return;
        hapticLight();
        onSelect(dbVariant.id);
      }}
      disabled={loading || pending}
      pressedOpacity={0.92}
    >
      <View style={styles.miniRender}>
        <StyleKitRenderer kind="affiche" styleKit={kit} compact title={previewTitle} />
      </View>
      <View style={styles.tileBody}>
        <Text style={styles.tileIndex}>S{kit.index}</Text>
        <Text style={styles.tileLabel} numberOfLines={1}>
          {kit.label}
        </Text>
        <Text style={styles.tileMeta} numberOfLines={1}>
          {kit.brief}
        </Text>
        {pending ? <Text style={styles.pendingTxt}>Synchronisation…</Text> : null}
      </View>
      {selected ? (
        <View style={styles.check}>
          <Text style={styles.checkTxt}>✓</Text>
        </View>
      ) : null}
      {!selected && preset ? (
        <View style={styles.swatchDot}>
          <View style={[styles.dotPrimary, { backgroundColor: preset.palette.primary }]} />
          <View style={[styles.dotAccent, { backgroundColor: preset.palette.accent }]} />
        </View>
      ) : null}
    </PressableClean>
  );
}

export function VariantPickerStrip({
  variants,
  selectedId,
  categorySlug,
  previewTitle = 'INVORA',
  loading,
  onSelect,
}: Props) {
  useTheme();
  const kits = categorySlug ? styleKitsForCategory(categorySlug) : [];
  const showAllKits = kits.length >= STYLE_KIT_COUNT;

  const activeId = selectedId ?? variants.find((v) => v.isSelected)?.id ?? variants[0]?.id;
  const activeIndex =
    variants.find((v) => v.id === activeId)?.index ??
    variants.find((v) => v.isSelected)?.index ??
    kits[0]?.index ??
    1;

  if (showAllKits) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {kits.map((kit) => {
          const dbVariant = variants.find((v) => v.index === kit.index);
          const selected = dbVariant ? dbVariant.id === activeId : kit.index === activeIndex;
          return (
            <KitTile
              key={kit.index}
              kit={kit}
              dbVariant={dbVariant}
              selected={selected}
              loading={loading}
              previewTitle={previewTitle}
              onSelect={onSelect}
            />
          );
        })}
      </ScrollView>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {variants.map((variant, index) => {
        const selected = variant.id === activeId;
        const preset = variantPresetFromCreative(variant);

        return (
          <PressableClean
            key={variant.id}
            style={[styles.tile, selected && styles.tileSelected, loading && styles.tileBusy]}
            onPress={() => {
              hapticLight();
              onSelect(variant.id);
            }}
            disabled={loading}
            pressedOpacity={0.92}
          >
            <SwatchPreview variant={variant} index={index} />
            <View style={styles.tileBody}>
              <Text style={styles.tileIndex}>V{variant.index}</Text>
              <Text style={styles.tileLabel} numberOfLines={1}>
                {variant.label}
              </Text>
              <Text style={styles.tileMeta} numberOfLines={1}>
                {preset.label}
              </Text>
            </View>
            {selected ? (
              <View style={styles.check}>
                <Text style={styles.checkTxt}>✓</Text>
              </View>
            ) : null}
          </PressableClean>
        );
      })}
    </ScrollView>
  );
}

const TILE_W = 108;

const styles = createThemedStyles(() => ({
  row: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  tile: {
    width: TILE_W,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  tileSelected: {
    borderColor: colors.foreground,
    borderWidth: 2,
  },
  tileBusy: { opacity: 0.65 },
  tilePending: { opacity: 0.5 },
  miniRender: { height: 72, overflow: 'hidden' },
  swatch: {
    height: 44,
    flexDirection: 'row',
    overflow: 'hidden',
    position: 'relative',
  },
  swatchHalf: { flex: 1 },
  swatchBand: { position: 'absolute', top: 0, left: 0, right: 0, height: 10 },
  swatchBandThin: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 4 },
  swatchRing: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchRingInner: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  swatchStripe: { flex: 1 },
  swatchTag: {
    position: 'absolute',
    bottom: 4,
    right: 6,
    fontFamily: fonts.sansSemiBold,
    fontSize: 8,
    letterSpacing: 0.8,
  },
  tileBody: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    minHeight: 52,
  },
  tileIndex: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.mutedForeground,
    textTransform: 'uppercase',
  },
  tileLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.foreground,
    marginTop: 2,
  },
  tileMeta: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  pendingTxt: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 9,
    color: colors.mutedForeground,
  },
  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.foreground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkTxt: {
    color: colors.primaryForeground,
    fontSize: 11,
    fontFamily: fonts.sansSemiBold,
  },
  swatchDot: {
    position: 'absolute',
    top: 6,
    left: 6,
    flexDirection: 'row',
    gap: 2,
  },
  dotPrimary: { width: 8, height: 8, borderRadius: 4 },
  dotAccent: { width: 8, height: 8, borderRadius: 4 },
}));
