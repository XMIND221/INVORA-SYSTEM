import { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { StudioLiveCanvas } from '@/components/create/studio/StudioLiveCanvas';
import { InvoraKitRail } from '@/components/create/studio/InvoraKitRail';
import { fontPairLabel } from '@/components/create/studio/SignatureLayoutThumb';
import { layoutLabelForKit } from '@/lib/style-kit-composition';
import type { BrandingPlan } from '@/lib/branding-resolver';
import { lineLabelForKit, resolveBrandingPlan } from '@/lib/branding-resolver';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import { defaultSubStyleForVariant } from '@/lib/design-identity-engine';
import { hapticLight } from '@/lib/haptics';
import { hasSignatureCanvas } from '@/lib/signature-canvas';
import type { StyleKit } from '@/lib/style-kits/types';
import type { SupportKind } from '@/lib/support-formats';
import type { ExperienceCreateDraft, ExperienceUniverse } from '@/types/experience-create';
import { colors, fonts, spacing } from '@/constants/theme';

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
};

const SUPPORT_LABELS: Record<SupportKind, string> = {
  affiche: 'Affiche',
  invitation: 'Invitation',
  billet: 'Billet',
  badge: 'Badge',
  digital: 'Pass',
  qr: 'QR',
  post: 'Post',
  story: 'Story',
  whatsapp: 'WhatsApp',
  banniere: 'Bannière',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  mediakit: 'Media kit',
};

function kitPreviewKind(kit: StyleKit): SupportKind {
  return kit.primarySupportKind ?? 'affiche';
}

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
}: Props) {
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

  const [previewKind, setPreviewKind] = useState<SupportKind>(
    activeKit ? kitPreviewKind(activeKit) : 'affiche',
  );

  useEffect(() => {
    if (activeKit) {
      setPreviewKind(kitPreviewKind(activeKit));
    }
  }, [activeKit?.id, categorySlug]);

  const displayKits = plan?.allKits ?? [];
  const eventTitle = preview.title || categoryLabel || 'Votre événement';
  const isRecommended = activeKit?.id === plan?.recommendedKit.id;

  const selectKit = (kit: StyleKit) => {
    hapticLight();
    setPreviewKind(kitPreviewKind(kit));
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
    subStyleId: selectedSubStyleId || defaultSubStyleForVariant(active).id,
    previewKind,
    supportLabels: SUPPORT_LABELS,
    isRecommended,
    formatLabel: lineLabelForKit(activeKit),
    fontPair: fontPairLabel(activeKit),
    layoutLabel: layoutLabelForKit(activeKit),
    onPrev: () => stepKit(-1),
    onNext: () => stepKit(1),
    title: eventTitle,
    ...preview,
  };

  const rail = (
    <InvoraKitRail kits={displayKits} activeKitId={activeKit.id} onSelectKit={selectKit} />
  );

  if (isWide) {
    return (
      <View style={styles.wideSplit}>
        <View style={styles.consoleWide}>
          <Text style={styles.consoleHint}>{displayKits.length} identités · design + format</Text>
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
        <Text style={styles.consoleHint}>
          {displayKits.some((k) => hasSignatureCanvas(k))
            ? 'Signature Canvas · choisissez votre identité'
            : `${displayKits.length} identités · choisissez la vôtre`}
        </Text>
        {rail}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
    maxHeight: 100,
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
});
