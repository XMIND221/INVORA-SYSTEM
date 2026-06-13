import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { CreateStepHeader } from '@/components/create/CreateStepHeader';
import { StyleVariantPicker } from '@/components/create/StyleVariantPicker';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { createStepRoute } from '@/lib/create-steps';
import { variantsForCategory } from '@/lib/creative-variants';
import { defaultSubStyleForVariant } from '@/lib/design-identity-engine';
import { spacing } from '@/constants/theme';

export default function CreateVariantScreen() {
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();
  const variants = draft.categorySlug
    ? variantsForCategory(draft.categorySlug as CreativeCategorySlug)
    : [];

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

  return (
    <Screen scroll>
      <CreateStepHeader
        stepKey="variant"
        title="Identité visuelle"
        subtitle="Preview toujours visible — changez de style sans remonter."
      />

      <StyleVariantPicker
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

      <CtaButton
        label="Aperçu de tous les supports"
        onPress={() => router.push(createStepRoute('preview'))}
        disabled={!draft.selectedVariant}
        style={{ marginTop: spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({});
