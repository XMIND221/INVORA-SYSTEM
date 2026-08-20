import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { InvoraKitRail } from '@/components/create/studio/InvoraKitRail';
import { StudioLiveCanvas } from '@/components/create/studio/StudioLiveCanvas';
import { resolveBrandingPlan } from '@/lib/branding-resolver';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import { defaultSubStyleForVariant } from '@/lib/design-identity-engine';
import { hapticLight } from '@/lib/haptics';
import { lineLabelForKit } from '@/lib/branding-resolver';
import { layoutLabelForKit } from '@/lib/style-kit-composition';
import { fontPairLabel } from '@/components/create/studio/SignatureLayoutThumb';
import { STUDIO_TUNE_DEFAULT } from '@/lib/studio/studio-tune';
import type { StyleKit } from '@/lib/style-kits/types';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type PreviewProps = {
  title: string;
  subtitle?: string;
  dateLabel?: string;
  location?: string;
  locationAddress?: string;
  coverUri?: string | null;
  organizer?: string;
};

type Props = {
  categorySlug: CreativeCategorySlug;
  categoryLabel: string;
  coverUri: string;
  variants: VariantPreset[];
  selected: VariantPreset | null;
  signatureMasterId?: string | null;
  selectedSubStyleId: string;
  onSelectKit: (kit: StyleKit) => void;
  preview: PreviewProps;
};

/** Étape photo — choix parmi les 10 kits INVORA avant le studio */
export function KitSelectionStage({
  categorySlug,
  categoryLabel,
  coverUri,
  variants,
  selected,
  signatureMasterId,
  selectedSubStyleId,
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

  const active = selected ?? plan?.recommendedVariant ?? variants[0];
  const activeKit =
    (signatureMasterId
      ? plan?.allKits.find(
          (k) =>
            k.invoraKitId === signatureMasterId ||
            k.name === signatureMasterId ||
            k.id === signatureMasterId,
        )
      : undefined) ??
    plan?.allKits.find((k) => k.index === active?.index) ??
    plan?.recommendedKit;

  const displayKits = plan?.allKits ?? [];

  if (!plan || !activeKit || !active || displayKits.length === 0) {
    return null;
  }

  const stepKit = (delta: number) => {
    const idx = displayKits.findIndex((k) => k.id === activeKit.id);
    const next = displayKits[(idx + delta + displayKits.length) % displayKits.length];
    if (next) {
      hapticLight();
      onSelectKit(next);
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.hint}>
        {displayKits.length} identités · swipe ou choisissez votre kit
      </Text>
      <View style={styles.stage}>
        <StudioLiveCanvas
          {...preview}
          kit={activeKit}
          variant={active}
          subStyleId={selectedSubStyleId || defaultSubStyleForVariant(active).id}
          previewKind="official"
          isRecommended={activeKit.id === plan.recommendedKit.id}
          formatLabel={lineLabelForKit(activeKit)}
          fontPair={fontPairLabel(activeKit)}
          layoutLabel={layoutLabelForKit(activeKit)}
          onPrev={() => stepKit(-1)}
          onNext={() => stepKit(1)}
          studioTune={STUDIO_TUNE_DEFAULT}
          title={preview.title || categoryLabel}
        />
      </View>
      <InvoraKitRail kits={displayKits} activeKitId={activeKit.id} onSelectKit={onSelectKit} />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  hint: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  stage: {
    height: 340,
    minHeight: 280,
  },
}));
