import { useMemo } from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { StudioLiveCanvas } from '@/components/create/studio/StudioLiveCanvas';
import { StudioControlDeck } from '@/components/create/studio/StudioControlDeck';
import { InvoraKitRail } from '@/components/create/studio/InvoraKitRail';
import type { BrandingPlan } from '@/lib/branding-resolver';
import { resolveBrandingPlan } from '@/lib/branding-resolver';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import { hapticLight } from '@/lib/haptics';
import { hasSignatureCanvas } from '@/lib/signature-canvas';
import type { StudioTune } from '@/lib/studio/studio-tune';
import type { StyleKit } from '@/lib/style-kits/types';
import type { ExperienceCreateDraft, ExperienceUniverse } from '@/types/experience-create';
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
  lat?: number | null;
  lng?: number | null;
  mapsUrl?: string;
  coverUri?: string | null;
  roleLabel?: string;
  roleCode?: string;
  organizer?: string;
};

type Props = {
  categorySlug: CreativeCategorySlug;
  categoryLabel?: string;
  universe?: ExperienceUniverse;
  draftContext: Pick<
    ExperienceCreateDraft,
    'title' | 'subtitle' | 'coverUri' | 'organizer' | 'categoryLabel'
  >;
  variants: VariantPreset[];
  selected: VariantPreset | null;
  signatureMasterId?: string | null;
  selectedSubStyleId: string;
  onSelectKit: (kit: StyleKit) => void;
  preview: PreviewProps;
  studioTune: StudioTune;
  onStudioTuneChange: (patch: Partial<StudioTune>) => void;
  mode?: 'studio' | 'full';
  onBackToKits?: () => void;
};

export function StyleAtelierGallery({
  categorySlug,
  categoryLabel,
  universe,
  draftContext,
  variants,
  selected,
  signatureMasterId,
  selectedSubStyleId,
  onSelectKit,
  preview,
  studioTune,
  onStudioTuneChange,
  mode = 'full',
  onBackToKits,
}: Props) {
  useTheme();
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === 'web' && width >= 900;

  const plan: BrandingPlan | null = useMemo(
    () =>
      resolveBrandingPlan({
        categorySlug,
        categoryLabel: categoryLabel ?? draftContext.categoryLabel,
        title: draftContext.title,
        subtitle: draftContext.subtitle,
        coverUri: draftContext.coverUri,
        organizer: draftContext.organizer,
        universe,
      }),
    [categorySlug, categoryLabel, draftContext, universe],
  );

  const active = selected ?? plan?.recommendedVariant ?? variants[0];
  const activeKit =
    (signatureMasterId
      ? plan?.allKits.find(
          (k) => k.invoraKitId === signatureMasterId || k.name === signatureMasterId || k.id === signatureMasterId,
        )
      : undefined) ??
    plan?.allKits.find((k) => k.index === active?.index) ??
    plan?.recommendedKit;

  const displayKits = plan?.allKits ?? [];
  const eventTitle = preview.title || categoryLabel || 'Votre événement';
  const isRecommended = activeKit?.id === plan?.recommendedKit.id;

  const selectKit = (kit: StyleKit) => {
    hapticLight();
    onSelectKit(kit);
  };

  const stepKit = (delta: number) => {
    if (displayKits.length === 0 || !activeKit) return;
    const idx = displayKits.findIndex((k) => k.id === activeKit.id);
    const next = displayKits[(idx + delta + displayKits.length) % displayKits.length];
    if (next) selectKit(next);
  };

  if (!plan || !activeKit || !active || displayKits.length === 0) {
    return null;
  }

  const canvasProps = {
    kit: activeKit,
    variant: active,
    previewKind: 'official',
    isRecommended,
    formatLabel: 'Mother Card',
    onPrev: () => stepKit(-1),
    onNext: () => stepKit(1),
    title: eventTitle,
    subtitle: preview.subtitle,
    dateLabel: preview.dateLabel,
    location: preview.location,
    locationAddress: preview.locationAddress,
    coverUri: preview.coverUri,
    organizer: preview.organizer,
  };

  const showStudioControls = activeKit && hasSignatureCanvas(activeKit);

  const controlDeck = showStudioControls ? (
    <StudioControlDeck
      tune={studioTune}
      categorySlug={categorySlug}
      universe={universe}
      onChange={onStudioTuneChange}
      onBackToKits={mode === 'studio' ? onBackToKits : undefined}
    />
  ) : null;

  const rail = mode === 'full' ? (
    <InvoraKitRail kits={displayKits} activeKitId={activeKit.id} onSelectKit={selectKit} />
  ) : (
    <Text style={styles.consoleHint}>Glissez l&apos;aperçu · swipe ← → pour changer de kit</Text>
  );

  if (isWide) {
    return (
      <View style={styles.wideSplit}>
        <View style={styles.consoleWide}>
          <Text style={styles.consoleHint}>{displayKits.length} ambiances · Mother Card Signature</Text>
          {controlDeck}
          {rail}
        </View>
        <View style={styles.stageWide}>
          <StudioLiveCanvas {...canvasProps} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.viewport}>
      <View style={styles.stageHost}>
        <StudioLiveCanvas {...canvasProps} />
      </View>
      <View style={styles.console}>
        {controlDeck}
        {mode === 'full' ? (
          <Text style={styles.consoleHint}>
            {displayKits.some((k) => hasSignatureCanvas(k))
              ? 'Mother Card Signature · une identité par sous-catégorie'
              : `${displayKits.length} ambiances · Mother Card Signature`}
          </Text>
        ) : null}
        {rail}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  viewport: {
    flex: 1,
    minHeight: 0,
    gap: spacing.sm,
  },
  stageHost: {
    flex: 1,
    minHeight: 0,
  },
  console: {
    flexShrink: 0,
    paddingTop: 2,
    gap: spacing.xs,
    maxHeight: 220,
  },
  consoleHint: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: 6,
  },
  wideSplit: { flexDirection: 'row', gap: spacing.md, flex: 1 },
  consoleWide: { flex: 0.85, gap: spacing.sm },
  stageWide: { flex: 1.15, minHeight: 420 },
}));
