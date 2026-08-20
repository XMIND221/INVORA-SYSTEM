import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { KitIndexBadge } from '@/components/create/KitIndexBadge';
import { SignatureCanvasRenderer } from '@/components/signature-canvas/SignatureCanvasRenderer';
import { numberedKitLabel, resolveBrandingPlan } from '@/lib/branding-resolver';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import { hapticLight } from '@/lib/haptics';
import type { StyleKit } from '@/lib/style-kits/types';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type PreviewProps = {
  title: string;
  subtitle?: string;
  coverUri: string;
  organizer?: string;
};

type Props = {
  categorySlug: CreativeCategorySlug;
  categoryLabel: string;
  coverUri: string;
  variants: VariantPreset[];
  selected: VariantPreset | null;
  signatureMasterId?: string | null;
  onSelectKit: (kit: StyleKit) => void;
  preview: PreviewProps;
};

const CELL_H = 168;

/** Grille des 10 kits — aperçu live par kit */
export function KitGridBlock({
  categorySlug,
  categoryLabel,
  coverUri,
  variants,
  selected,
  signatureMasterId,
  onSelectKit,
  preview,
}: Props) {
  useTheme();
  const plan = useMemo(
    () =>
      resolveBrandingPlan({
        categorySlug,
        categoryLabel,
        title: preview.title,
        subtitle: preview.subtitle,
        coverUri,
        organizer: preview.organizer,
      }),
    [categorySlug, categoryLabel, coverUri, preview],
  );

  const kits = plan?.allKits ?? [];
  const activeId =
    signatureMasterId ??
    selected?.name ??
    plan?.recommendedKit.id;

  if (kits.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Ambiance par catégorie</Text>
      <Text style={styles.sub}>10 styles · layout adapté à votre type d&apos;événement</Text>
      <ScrollView
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {kits.map((kit) => {
          const active =
            kit.id === activeId ||
            kit.invoraKitId === activeId ||
            kit.name === activeId ||
            kit.index === selected?.index;
          const direction = { label: kit.label };
          const canRender = Boolean(coverUri);

          return (
            <PressableClean
              key={kit.id}
              style={[styles.cell, active && styles.cellActive]}
              onPress={() => {
                hapticLight();
                onSelectKit(kit);
              }}
            >
              <View style={styles.thumb}>
                <KitIndexBadge index={kit.index} />
                {canRender ? (
                  <SignatureCanvasRenderer
                    kit={kit}
                    studioScale={0.11}
                    title={preview.title || categoryLabel}
                    subtitle={preview.subtitle}
                    coverUri={coverUri}
                    organizer={preview.organizer}
                  />
                ) : (
                  <View style={[styles.fallback, { backgroundColor: kit.palette.surface }]}>
                    <Text style={[styles.fallbackIdx, { color: kit.palette.primary }]}>
                      {String(kit.index).padStart(2, '0')}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={[styles.kitLabel, active && styles.kitLabelActive]} numberOfLines={2}>
                {numberedKitLabel(kit, direction?.label)}
              </Text>
              {active ? <Text style={styles.selectedBadge}>Sélectionné</Text> : null}
            </PressableClean>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.xs, flex: 1, minHeight: 0 },
  title: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.foreground,
  },
  sub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginBottom: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  cell: {
    width: '48%',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: 'hidden',
    padding: spacing.xs,
  },
  cellActive: {
    borderColor: colors.foreground,
    borderWidth: 2,
    backgroundColor: `${colors.foreground}10`,
  },
  thumb: {
    height: CELL_H,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  fallback: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackIdx: { fontFamily: fonts.serif, fontSize: 28 },
  kitLabel: {
    marginTop: 6,
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: colors.mutedForeground,
    textAlign: 'center',
    minHeight: 28,
  },
  kitLabelActive: { color: colors.foreground, fontFamily: fonts.sansSemiBold },
  selectedBadge: {
    textAlign: 'center',
    fontFamily: fonts.sansMedium,
    fontSize: 8,
    letterSpacing: 0.8,
    color: colors.foreground,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
}));
