import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { CreateStepHeader } from '@/components/create/CreateStepHeader';
import { StyleAtelierGallery } from '@/components/create/StyleAtelierGallery';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { resolveBrandingPlan } from '@/lib/branding-resolver';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { createStepRoute } from '@/lib/create-steps';
import { variantsForCategory } from '@/lib/creative-variants';
import { applyExpressFinalizeDefaults } from '@/lib/smart-create-engine';
import { draftFieldsFromStyleKit } from '@/lib/signature-selection';
import { spacing } from '@/constants/theme';

export default function CreateVariantScreen() {
  const router = useRouter();
  const { draft, updateDraft, expressMode } = useExperienceCreate();
  const categoryKey = `${draft.categorySlug}|${draft.universe ?? ''}`;
  const prevCategoryKey = useRef(categoryKey);

  const variants = draft.categorySlug
    ? variantsForCategory(draft.categorySlug as CreativeCategorySlug, draft.universe)
    : [];

  const brandingPlan = useMemo(
    () =>
      draft.categorySlug
        ? resolveBrandingPlan({
            categorySlug: draft.categorySlug as CreativeCategorySlug,
            categoryLabel: draft.categoryLabel,
            title: draft.title,
            subtitle: draft.subtitle,
            coverUri: draft.coverUri,
            organizer: draft.organizer,
            universe: draft.universe,
          })
        : null,
    [draft],
  );

  useEffect(() => {
    if (!brandingPlan || !draft.categorySlug) return;

    const categoryChanged = prevCategoryKey.current !== categoryKey;
    prevCategoryKey.current = categoryKey;

    const kitStillValid =
      draft.signatureMasterId &&
      brandingPlan.allKits.some(
        (k) =>
          k.signatureMasterId === draft.signatureMasterId ||
          k.invoraKitId === draft.signatureMasterId ||
          k.id === draft.signatureMasterId ||
          k.name === draft.signatureMasterId,
      );

    if (categoryChanged || !draft.selectedVariant || !kitStillValid) {
      updateDraft(draftFieldsFromStyleKit(brandingPlan.recommendedKit));
    }
  }, [brandingPlan, categoryKey, draft.categorySlug, draft.selectedVariant, draft.signatureMasterId, updateDraft]);

  const dateLabel = draft.date && draft.time ? `${draft.date} · ${draft.time}` : draft.date;
  const activeRoles = useMemo(
    () => draft.participantRoles.filter((r) => r.quantity > 0),
    [draft.participantRoles],
  );

  const preview = {
    title: draft.title || draft.categoryLabel,
    subtitle: draft.subtitle,
    dateLabel,
    location: draft.location,
    locationAddress: draft.locationAddress,
    lat: draft.locationLat,
    lng: draft.locationLng,
    mapsUrl: draft.locationMapsUrl,
    coverUri: draft.coverUri,
    roleLabel: activeRoles[0]?.label,
    roleCode: activeRoles[0]?.code,
    organizer: draft.organizer,
  };

  const stepSubtitle = brandingPlan
    ? `${draft.categoryLabel ?? 'Événement'} · swipe sur l’aperçu ou choisissez ci-dessous`
    : 'Choisissez votre identité visuelle.';

  return (
    <Screen scroll={false} style={styles.screen}>
      <View style={styles.shell}>
        <CreateStepHeader
          stepKey="variant"
          title="Studio identité"
          subtitle={stepSubtitle}
          compact
          showPreview={false}
        />

        {draft.categorySlug ? (
          <View style={styles.studio}>
            <StyleAtelierGallery
              categorySlug={draft.categorySlug as CreativeCategorySlug}
              categoryLabel={draft.categoryLabel}
              universe={draft.universe}
              draftContext={{
                title: draft.title,
                subtitle: draft.subtitle,
                coverUri: draft.coverUri,
                organizer: draft.organizer,
                categoryLabel: draft.categoryLabel,
              }}
              variants={variants}
              selected={draft.selectedVariant}
              signatureMasterId={draft.signatureMasterId}
              selectedSubStyleId={draft.selectedSubStyleId}
              onSelectKit={(kit) => updateDraft(draftFieldsFromStyleKit(kit))}
              preview={preview}
            />
          </View>
        ) : null}

        <CtaButton
          label={expressMode ? 'Créer ma Mother Card' : 'Aperçu de tous les supports'}
          onPress={() => {
            if (expressMode) {
              updateDraft(applyExpressFinalizeDefaults(draft));
              router.push(createStepRoute('publish'));
              return;
            }
            router.push(createStepRoute('preview'));
          }}
          disabled={!draft.selectedVariant}
          style={styles.cta}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  shell: {
    flex: 1,
    minHeight: 0,
    paddingBottom: spacing.sm,
  },
  studio: {
    flex: 1,
    minHeight: 0,
  },
  cta: {
    marginTop: spacing.sm,
    flexShrink: 0,
  },
});
