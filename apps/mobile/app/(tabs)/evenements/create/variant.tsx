import { useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { CreateStepHeader } from '@/components/create/CreateStepHeader';
import { StyleAtelierGallery } from '@/components/create/StyleAtelierGallery';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { resolveBrandingPlan } from '@/lib/branding-resolver';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { createStepRoute } from '@/lib/create-steps';
import { variantsForCategory } from '@/lib/creative-variants';
import { defaultSubStyleForVariant } from '@/lib/design-identity-engine';
import { applyExpressFinalizeDefaults } from '@/lib/smart-create-engine';
import { spacing } from '@/constants/theme';

export default function CreateVariantScreen() {
  const router = useRouter();
  const { draft, updateDraft, expressMode } = useExperienceCreate();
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
    if (!draft.selectedVariant) {
      updateDraft({
        selectedVariant: brandingPlan.recommendedVariant,
        selectedSubStyleId: defaultSubStyleForVariant(brandingPlan.recommendedVariant).id,
      });
    }
  }, [brandingPlan, draft.categorySlug, draft.selectedVariant, updateDraft]);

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
    ? brandingPlan.brief.subheadline
    : 'Choisissez votre identité visuelle.';

  return (
    <Screen scroll>
      <CreateStepHeader
        stepKey="variant"
        title="Identité visuelle"
        subtitle={stepSubtitle}
      />

      {draft.categorySlug ? (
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
          selectedSubStyleId={draft.selectedSubStyleId}
          onSelect={(v) =>
            updateDraft({
              selectedVariant: v,
              selectedSubStyleId: defaultSubStyleForVariant(v).id,
            })
          }
          onSelectSubStyle={(sub) => updateDraft({ selectedSubStyleId: sub.id })}
          preview={preview}
        />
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
        style={{ marginTop: spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({});
