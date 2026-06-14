import { useEffect, useMemo, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { StyleKitRenderer } from '@/components/creative/StyleKitRenderer';
import { SubStylePicker } from '@/components/create/SubStylePicker';
import { CreativeFamilyRail } from '@/components/create/studio/CreativeFamilyRail';
import { CreativeLinePills } from '@/components/create/studio/CreativeLinePills';
import { KitThumbnail } from '@/components/create/studio/KitThumbnail';
import { StudioContextStrip } from '@/components/create/studio/StudioContextStrip';
import type { BrandingPlan } from '@/lib/branding-resolver';
import { lineLabelForKit, resolveBrandingPlan, variantPresetForKit } from '@/lib/branding-resolver';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import { defaultSubStyleForVariant, graphicSystemIdForVariant } from '@/lib/design-identity-engine';
import { hapticLight } from '@/lib/haptics';
import { subStylesForSystem, type SubStyle } from '@/lib/design-substyles';
import { previewSupportsForUniverse } from '@/lib/style-brief';
import type { StyleKit } from '@/lib/style-kits/types';
import type { CreativeFamilyId, CreativeLineId } from '@/lib/signature-studio/lines';
import { familyForLine } from '@/lib/signature-studio/lines';
import type { SupportKind } from '@/lib/support-formats';
import type { ExperienceCreateDraft, ExperienceUniverse } from '@/types/experience-create';
import { colors, fonts, radius, spacing } from '@/constants/theme';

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
  selectedSubStyleId: string;
  onSelect: (v: VariantPreset) => void;
  onSelectSubStyle: (sub: SubStyle) => void;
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

export function StyleAtelierGallery({
  categorySlug,
  categoryLabel,
  universe,
  draftContext,
  variants,
  selected,
  selectedSubStyleId,
  onSelect,
  onSelectSubStyle,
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

  const [familyId, setFamilyId] = useState<CreativeFamilyId | 'all'>('all');
  const [lineId, setLineId] = useState<CreativeLineId | 'all'>('all');
  const [previewKind, setPreviewKind] = useState<SupportKind>(
    previewSupportsForUniverse(universe)[universe === 'vendre' ? 1 : 0] ?? 'affiche',
  );
  const [showAffinage, setShowAffinage] = useState(false);

  useEffect(() => {
    if (!plan) return;
    setFamilyId(plan.recommendedFamilyId);
    setLineId(plan.recommendedLineId);
  }, [plan?.recommendedFamilyId, plan?.recommendedLineId, categorySlug]);

  const active = selected ?? plan?.recommendedVariant ?? variants[0];
  const activeKit =
    plan?.allKits.find((k) => k.index === active?.index) ?? plan?.recommendedKit;

  const filteredKits = useMemo(() => {
    if (!plan) return [];
    let kits = plan.allKits;
    if (familyId !== 'all') {
      kits = kits.filter(
        (k) => k.signatureLineId && familyForLine(k.signatureLineId).id === familyId,
      );
    }
    if (lineId !== 'all') {
      kits = kits.filter((k) => k.signatureLineId === lineId);
    }
    return kits;
  }, [plan, familyId, lineId]);

  const familyCounts = useMemo(() => {
    const counts: Partial<Record<CreativeFamilyId, number>> = {};
    plan?.families.forEach((f) => {
      counts[f.id] = f.kits.length;
    });
    return counts;
  }, [plan]);

  const subStyles = active ? subStylesForSystem(graphicSystemIdForVariant(active)) : [];
  const previewSupports = plan?.brief.previewSupports ?? previewSupportsForUniverse(universe);
  const eventTitle = preview.title || categoryLabel || 'Votre événement';
  const isRecommended = activeKit?.id === plan?.recommendedKit.id;

  const selectKit = (kit: StyleKit) => {
    hapticLight();
    const preset =
      variants.find((v) => v.index === kit.index) ?? variantPresetForKit(categorySlug, kit);
    onSelect(preset);
    onSelectSubStyle(defaultSubStyleForVariant(preset));
  };

  const header = (
    <View style={styles.header}>
      <Text style={styles.headline}>Studio identité · {categoryLabel ?? 'Événement'}</Text>
      <Text style={styles.subheadline}>
        {plan?.brief.subheadline ?? '3 univers · 1 signature · prêt en 30 secondes'}
      </Text>
    </View>
  );

  const contextStrip = (
    <StudioContextStrip
      title={draftContext.title}
      categoryLabel={categoryLabel}
      universe={universe}
      coverUri={preview.coverUri}
    />
  );

  const supportTabs = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.supportTabs}>
      {previewSupports.map((kind) => (
        <PressableClean
          key={kind}
          style={[styles.supportTab, previewKind === kind && styles.supportTabActive]}
          onPress={() => setPreviewKind(kind)}
        >
          <Text style={[styles.supportTabTxt, previewKind === kind && styles.supportTabTxtActive]}>
            {SUPPORT_LABELS[kind]}
          </Text>
        </PressableClean>
      ))}
    </ScrollView>
  );

  const heroNode = activeKit ? (
    <View style={[styles.heroBox, isWide && styles.heroBoxWide]}>
      {isRecommended ? (
        <View style={styles.recoBadge}>
          <Text style={styles.recoBadgeTxt}>★ Recommandé pour vous</Text>
        </View>
      ) : null}
      <Text style={styles.heroEyebrow}>
        {activeKit.label}
        {activeKit.signatureLineId ? ` · ${lineLabelForKit(activeKit)}` : ''}
      </Text>
      <Text style={styles.heroBrief}>{activeKit.brief}</Text>
      {supportTabs}
      <StyleKitRenderer
        kind={previewKind}
        styleKit={activeKit}
        subStyleId={selectedSubStyleId || (active ? defaultSubStyleForVariant(active).id : undefined)}
        {...preview}
        title={eventTitle}
      />
      <View style={styles.moodBar}>
        <View style={[styles.moodSwatch, { backgroundColor: activeKit.palette.primary }]} />
        <View style={[styles.moodSwatch, { backgroundColor: activeKit.palette.accent }]} />
        <View style={[styles.moodSwatch, { backgroundColor: activeKit.palette.text }]} />
      </View>
      <View style={styles.tagRow}>
        {activeKit.differentiationTags.slice(0, 4).map((tag) => (
          <View key={tag} style={styles.tag}>
            <Text style={styles.tagTxt}>{tag}</Text>
          </View>
        ))}
      </View>
    </View>
  ) : null;

  const familyRail = plan ? (
    <CreativeFamilyRail
      selectedFamilyId={familyId}
      counts={familyCounts}
      onSelect={(id) => {
        setFamilyId(id);
        setLineId('all');
        if (id !== 'all') {
          const first = plan.families.find((f) => f.id === id)?.kits[0];
          if (first) selectKit(first);
        } else if (plan.recommendedKit) {
          selectKit(plan.recommendedKit);
        }
      }}
    />
  ) : null;

  const linePills =
    plan && familyId !== 'all' ? (
      <CreativeLinePills
        familyId={familyId}
        selectedLineId={lineId}
        onSelect={(id) => {
          setLineId(id);
          const pool =
            id === 'all'
              ? plan.families.find((f) => f.id === familyId)?.kits
              : plan.allKits.filter((k) => k.signatureLineId === id);
          if (pool?.[0]) selectKit(pool[0]);
        }}
      />
    ) : null;

  const signatureCarousel = (
    <View style={styles.signatureBlock}>
      <Text style={styles.sectionLabel}>
        Votre signature · {filteredKits.length} style{filteredKits.length > 1 ? 's' : ''}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
        {filteredKits.map((kit) => {
          const isActive = activeKit?.id === kit.id;
          return (
            <PressableClean
              key={kit.id}
              style={[styles.carouselTile, isActive && styles.carouselTileActive]}
              onPress={() => selectKit(kit)}
            >
              <KitThumbnail kit={kit} compact selected={isActive} />
              <Text style={styles.carouselLabel} numberOfLines={1}>
                {kit.label.split(' · ').pop() ?? kit.label}
              </Text>
            </PressableClean>
          );
        })}
      </ScrollView>
    </View>
  );

  const affinageBlock =
    active && subStyles.length > 0 ? (
      <View style={styles.affinageBlock}>
        <PressableClean style={styles.affinageToggle} onPress={() => setShowAffinage((v) => !v)}>
          <Text style={styles.affinageToggleTxt}>
            {showAffinage ? '▾' : '▸'} Affinage optionnel
          </Text>
          <Text style={styles.affinageHint}>Nuances · sans changer votre signature</Text>
        </PressableClean>
        {showAffinage ? (
          <SubStylePicker
            subStyles={subStyles}
            selectedId={selectedSubStyleId}
            onSelect={onSelectSubStyle}
          />
        ) : null}
      </View>
    ) : null;

  if (isWide) {
    return (
      <View style={styles.split}>
        <View style={styles.leftCol}>
          {header}
          {contextStrip}
          {familyRail}
          {linePills}
          {signatureCarousel}
          {affinageBlock}
        </View>
        {heroNode}
      </View>
    );
  }

  return (
    <View>
      {header}
      {contextStrip}
      {heroNode}
      {familyRail}
      {linePills}
      {signatureCarousel}
      {affinageBlock}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: spacing.sm },
  headline: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.foreground,
    lineHeight: 26,
  },
  subheadline: {
    marginTop: 6,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    lineHeight: 18,
  },
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  split: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  leftCol: { flex: 0.85, gap: spacing.sm },
  signatureBlock: { marginTop: spacing.sm },
  heroBox: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  heroBoxWide: { flex: 1.15, marginBottom: 0 },
  recoBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.foreground,
    marginBottom: spacing.xs,
  },
  recoBadgeTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: colors.primaryForeground,
  },
  heroEyebrow: {
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.foreground,
    fontFamily: fonts.sansSemiBold,
    marginBottom: spacing.xs,
  },
  heroBrief: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
    lineHeight: 18,
  },
  supportTabs: { gap: spacing.xs, marginBottom: spacing.sm },
  supportTab: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  supportTabActive: { borderColor: colors.foreground, backgroundColor: colors.foreground },
  supportTabTxt: { fontFamily: fonts.sansMedium, fontSize: 10, color: colors.mutedForeground },
  supportTabTxtActive: { color: colors.primaryForeground },
  moodBar: { flexDirection: 'row', gap: 6, marginTop: spacing.sm },
  moodSwatch: { flex: 1, height: 3, borderRadius: 2 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.muted,
  },
  tagTxt: { fontFamily: fonts.sans, fontSize: 9, color: colors.mutedForeground, letterSpacing: 0.5 },
  carousel: { gap: spacing.sm, paddingVertical: spacing.xs },
  carouselTile: {
    width: 132,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  carouselTileActive: {},
  carouselLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    color: colors.foreground,
    paddingTop: spacing.xs,
    paddingHorizontal: 2,
  },
  affinageBlock: { marginTop: spacing.md },
  affinageToggle: { paddingVertical: spacing.sm },
  affinageToggleTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.foreground,
  },
  affinageHint: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
    marginTop: 2,
  },
});
