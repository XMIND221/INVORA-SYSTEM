import { useRouter, Redirect } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { BlueprintPicker } from '@/components/event-os/BlueprintPicker';
import { CreateStepHeader } from '@/components/create/CreateStepHeader';
import { PremiumCategoryCard } from '@/components/create/PremiumCategoryCard';
import { EventOsScreen } from '@/components/Screen';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { categoriesForUniverse, isCategoryAllowedForUniverse } from '@/lib/mode-operating-system';
import { createStepRoute, nextCreateStep } from '@/lib/create-steps';
import { markCreateFlowStarted } from '@/lib/create-timing';
import { formatUniverseLabel } from '@/lib/format-event-status';
import { applyBlueprintToDraft, applyCategorySmartDefaults } from '@/lib/smart-create-engine';
import type { EventBlueprintId } from '@/types/event-os';
import { colors, fonts, spacing } from '@/constants/theme';

export default function CreateCategoryScreen() {
  const router = useRouter();
  const { draft, updateDraft, expressMode, setExpressMode } = useExperienceCreate();
  const [blueprintId, setBlueprintId] = useState<EventBlueprintId | null>(null);

  if (!draft.universe) {
    return <Redirect href="/(tabs)/evenements/create/universe" />;
  }

  const universe = draft.universe;
  const categoryList = categoriesForUniverse(universe);

  return (
    <EventOsScreen scroll={false}>
      <CreateStepHeader
        stepKey="category"
        title="Choisissez votre sous-catégorie"
        subtitle={`Univers ${formatUniverseLabel(draft.universe!)} · le type d'événement, pas le modèle métier.`}
        showPreview={false}
      />

      <PressableClean style={styles.modeToggle} onPress={() => setExpressMode(!expressMode)}>
        <Text style={styles.modeToggleTxt}>
          {expressMode ? 'Passer en mode complet (9 étapes)' : 'Revenir au mode Express (6 étapes)'}
        </Text>
      </PressableClean>

      {draft.categorySlug ? (
        <BlueprintPicker
          categorySlug={draft.categorySlug}
          selectedId={blueprintId}
          onSelect={(bp) => {
            setBlueprintId(bp.id);
            updateDraft({
              ...applyBlueprintToDraft(bp),
              universe: draft.universe,
            });
          }}
        />
      ) : null}

      <FlatList
        style={styles.list}
        data={categoryList}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <PremiumCategoryCard
            category={item}
            selected={draft.categorySlug === item.slug && draft.categoryLabel === item.label}
            onPress={() => {
              if (!isCategoryAllowedForUniverse(item.slug, universe)) return;
              setBlueprintId(null);
              updateDraft({
                ...applyCategorySmartDefaults(item.slug as CreativeCategorySlug, item.label, {
                  universe,
                }),
              });
            }}
          />
        )}
      />

      <CtaButton
        label="Ajouter la photo principale"
        onPress={() => {
          void markCreateFlowStarted();
          const next = nextCreateStep('category', expressMode);
          router.push(next ?? createStepRoute('photo'));
        }}
        disabled={!draft.categorySlug}
        style={{ marginTop: spacing.sm }}
      />
    </EventOsScreen>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, marginTop: spacing.sm },
  listContent: { paddingBottom: spacing.sm },
  modeToggle: { marginBottom: spacing.sm },
  modeToggleTxt: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textDecorationLine: 'underline',
  },
});
