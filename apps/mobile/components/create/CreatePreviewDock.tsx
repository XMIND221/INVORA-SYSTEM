import { usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { MotherCardVisual } from '@/components/create/MotherCardVisual';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { colors, radius, spacing } from '@/constants/theme';

const HIDE_ON = new Set(['publish']);

/** Preview Mother Card persistante pendant la création (sauf publish/preview plein écran) */
export function CreatePreviewDock() {
  const pathname = usePathname();
  const { draft } = useExperienceCreate();

  const step = pathname.split('/').pop() ?? '';
  if (HIDE_ON.has(step)) return null;
  if (!draft.categorySlug && !draft.title) return null;

  return (
    <View style={styles.dock}>
      <MotherCardVisual draft={draft} />
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    marginBottom: spacing.md,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
});
