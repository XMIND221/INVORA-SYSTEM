import { usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { MotherCardVisual } from '@/components/create/MotherCardVisual';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { colors, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const HIDE_ON = new Set(['publish']);

/** Preview Mother Card persistante pendant la création (sauf publish/preview plein écran) */
export function CreatePreviewDock() {
  useTheme();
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

const styles = createThemedStyles(() => ({
  dock: {
    marginBottom: spacing.md,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
}));
