import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { Text, View } from 'react-native';
import { CreateCategoryPicker } from '@/components/create/CreateCategoryPicker';
import { CreateStudioShell } from '@/components/invora/CreateStudioShell';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { createFlowStepNumber } from '@/lib/create-flow-steps';
import type { SubcategoryVariant } from '@/lib/event-subcategory-families';
import { defaultCreateUniverse, INVORA_V1 } from '@/lib/invora-v1';
import { categoryFamiliesForUniverse } from '@/lib/mode-operating-system';
import { applyCategorySmartDefaults } from '@/lib/smart-create-engine';
import { glassTypePhotoUri, resolveGlassTypeId } from '@/lib/glass/resolve-type';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function CreateCategoryScreen() {
  useTheme();
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();
  const picking = useRef(false);
  const universe = INVORA_V1.inviterOnly
    ? defaultCreateUniverse()
    : (draft.universe ?? defaultCreateUniverse());

  useEffect(() => {
    if (INVORA_V1.inviterOnly && draft.universe !== defaultCreateUniverse()) {
      updateDraft({ universe: defaultCreateUniverse() });
    }
  }, [draft.universe, updateDraft]);

  const families = useMemo(
    () => categoryFamiliesForUniverse(universe),
    [universe],
  );

  const createBackRoute = INVORA_V1.inviterOnly
    ? '/(tabs)/evenements'
    : '/(tabs)/evenements/create/intent';

  function onSelectVariant(variant: SubcategoryVariant) {
    if (picking.current) return;
    picking.current = true;
    setTimeout(() => {
      picking.current = false;
    }, 700);
    const defaults = applyCategorySmartDefaults(variant.slug, variant.label, { universe });
    const packCover =
      glassTypePhotoUri(resolveGlassTypeId(variant.slug, variant.label)) || variant.image?.trim() || '';
    updateDraft({
      ...defaults,
      coverUrl: packCover || null,
      coverUri: null,
      photoSkipped: Boolean(packCover),
      packThemeColor: null,
      packThemeName: null,
    });
    router.push('/(tabs)/evenements/create/gestion');
  }

  return (
    <CreateStudioShell
      step={createFlowStepNumber('category')}
      back={createBackRoute}
      scroll={false}
    >
      <Text style={styles.stepTitleCompact}>Type d&apos;événement</Text>
      <View style={styles.categoryFill}>
        <CreateCategoryPicker
          families={families}
          selectedSlug={draft.categorySlug}
          selectedLabel={draft.categoryLabel}
          onSelect={onSelectVariant}
        />
      </View>
    </CreateStudioShell>
  );
}

const styles = createThemedStyles(() => ({
  stepTitleCompact: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.35,
    color: colors.textPrimary,
    marginBottom: 8,
    flexShrink: 0,
  },
  categoryFill: {
    flex: 1,
    minHeight: 0,
  },
}));
