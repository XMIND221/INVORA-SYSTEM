import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function PublicBackLink({
  label = 'Retour',
  fallback = '/public',
}: {
  label?: string;
  /** Destination si aucun historique fiable. */
  fallback?: string;
}) {
  useTheme();
  const router = useRouter();

  return (
    <PressableClean
      style={styles.wrap}
      onPress={() => router.replace(fallback as never)}
      pressedOpacity={0.8}
    >
      <InvoraIcon name="chevron-back" size={18} color={colors.mutedForeground} />
      <Text style={styles.text}>{label}</Text>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.sm,
  },
  text: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.mutedForeground },
}));
