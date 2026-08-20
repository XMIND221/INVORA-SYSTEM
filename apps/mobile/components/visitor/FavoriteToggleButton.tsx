import { StyleSheet, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useFavorites } from '@/hooks/useFavorites';
import { colors, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  title: string;
  /** compact = icône seule (header) ; row = bouton avec padding */
  variant?: 'compact' | 'row';
};

/**
 * Toggle favori Braise — état ♡ / ♥ sans couleur seule (label a11y).
 */
export function FavoriteToggleButton({ eventId, title, variant = 'compact' }: Props) {
  useTheme();
  const { isFavorite, toggle, togglingId } = useFavorites();
  const active = isFavorite(eventId);
  const busy = togglingId === eventId;

  return (
    <PressableClean
      style={[styles.base, variant === 'row' && styles.row, active && styles.active]}
      onPress={() => toggle(eventId)}
      pressedOpacity={0.85}
      disabled={busy}
      accessibilityRole="button"
      accessibilityState={{ selected: active, busy }}
      accessibilityLabel={
        active ? `Retirer ${title} des favoris` : `Ajouter ${title} aux favoris`
      }
    >
      <View>
        <InvoraIcon
          name="heart"
          size={variant === 'row' ? 20 : 22}
          color={active ? colors.accent : colors.textSecondary}
          variant={active ? 'filled' : 'duotone'}
        />
      </View>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  base: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  row: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  active: {
    backgroundColor: colors.accentSubtle,
    borderColor: colors.accent,
  },
}));
