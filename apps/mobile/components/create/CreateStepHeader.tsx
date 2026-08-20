import { Image, StyleSheet, Text, View } from 'react-native';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { createStepNumber, createStepTotal, activeCreateSteps } from '@/lib/create-steps';
import { formatUniverseLabel } from '@/lib/format-event-status';
import { accentBarHeightForVariant, previewLayoutForVariant, titleFontForVariant } from '@/lib/variant-preview-style';
import { variantDna } from '@/lib/variant-dna';
import type { CreateStepKey } from '@/lib/create-steps';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  stepKey: CreateStepKey;
  title: string;
  subtitle?: string;
  showPreview?: boolean;
  /** Studio plein écran — en-tête minimal sans scroll */
  compact?: boolean;
};

export function CreateStepHeader({ stepKey, title, subtitle, showPreview = true, compact = false }: Props) {
  useTheme();
  const { draft, expressMode } = useExperienceCreate();
  const step = createStepNumber(stepKey, expressMode);
  const total = createStepTotal(expressMode);
  const progress = step / total;
  const stepLabel = activeCreateSteps(expressMode).find((s) => s.key === stepKey)?.label ?? '';
  const hidePreview = compact || stepKey === 'publish' || !showPreview;
  const hasPreview = draft.categorySlug || draft.title;
  const layout = previewLayoutForVariant(draft.selectedVariant);
  const titleFont = titleFontForVariant(draft.selectedVariant);
  const dna = draft.selectedVariant ? variantDna(draft.selectedVariant) : null;

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      {!hidePreview && hasPreview ? (
        <View style={[styles.preview, { flexDirection: layout.flexDirection }]}>
          {draft.coverUri ? (
            <Image
              source={{ uri: draft.coverUri }}
              style={[styles.previewImg, { width: layout.imageSize, height: layout.imageSize }]}
            />
          ) : (
            <View
              style={[
                styles.previewImg,
                styles.previewFallback,
                { width: layout.imageSize, height: layout.imageSize },
              ]}
            >
              <Text style={styles.previewMc}>MC</Text>
            </View>
          )}
          <View style={styles.previewBody}>
            <Text style={styles.previewEyebrow}>MOTHER CARD</Text>
            <Text style={[styles.previewTitle, { fontFamily: titleFont }]} numberOfLines={1}>
              {draft.title || draft.categoryLabel || 'Votre expérience'}
            </Text>
            <Text style={styles.previewMeta} numberOfLines={1}>
              {dna ? `${dna.layout} · ${dna.mood}` : draft.universe ? formatUniverseLabel(draft.universe) : '—'}
            </Text>
          </View>
        </View>
      ) : null}

      {expressMode ? (
        <Text style={styles.expressBadge}>Mode Express · {total} étapes</Text>
      ) : null}

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={styles.step}>
        {step}/{total} · {stepLabel}
      </Text>
      <Text style={[styles.title, compact && styles.titleCompact]}>{title}</Text>
      {subtitle && !compact ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {subtitle && compact ? (
        <Text style={styles.subtitleCompact} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md },
  wrapCompact: { marginBottom: spacing.xs },
  preview: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  previewImg: { width: 52, height: 52, borderRadius: radius.md },
  previewFallback: {
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewMc: { fontFamily: fonts.serif, fontSize: 14, color: colors.mutedForeground },
  previewBody: { flex: 1, justifyContent: 'center' },
  previewEyebrow: {
    fontSize: 8,
    letterSpacing: 1.4,
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  previewTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  previewMeta: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  expressBadge: {
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.foreground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.xs,
  },
  track: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  fill: { height: '100%', backgroundColor: colors.foreground, borderRadius: 2 },
  step: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  title: {
    marginTop: spacing.xs,
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    color: colors.foreground,
  },
  titleCompact: {
    fontSize: 20,
    lineHeight: 24,
    marginTop: 2,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.mutedForeground,
    lineHeight: 22,
  },
  subtitleCompact: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    lineHeight: 14,
  },
}));
