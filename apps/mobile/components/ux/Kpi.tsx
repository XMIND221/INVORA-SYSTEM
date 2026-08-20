import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { EmberHairline } from '@/components/ux/EmberHairline';
import { colors, fonts, radius, shadows, spacing, typeScale,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  label: string;
  /** Afficher `—` si absent (jamais forcer 0) */
  value?: string | number | null;
  delta?: string;
  deltaTone?: 'success' | 'error' | 'muted';
  /** Filet braise — KPI principal d’écran uniquement */
  featured?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Bloc KPI espace pro / dashboards. */
export function Kpi({
  label,
  value,
  delta,
  deltaTone = 'muted',
  featured = false,
  style,
}: Props) {
  useTheme();
  const display =
    value === null || value === undefined || value === '' ? '—' : String(value);
  const empty = display === '—';

  const deltaColor =
    deltaTone === 'success'
      ? colors.success
      : deltaTone === 'error'
        ? colors.error
        : colors.textMuted;

  return (
    <View style={[styles.wrap, shadows.e2, style]}>
      {featured ? <EmberHairline style={styles.hairline} /> : null}
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.value, empty && styles.valueEmpty]} numberOfLines={1}>
        {display}
      </Text>
      {delta ? (
        <Text style={[styles.delta, { color: deltaColor }]} numberOfLines={1}>
          {delta}
        </Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flex: 1,
    minWidth: 0,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.cardPadding,
    overflow: 'hidden',
    gap: 4,
  },
  hairline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  label: {
    ...(typeScale.overline as TextStyle),
    color: colors.textMuted,
  },
  value: {
    ...(typeScale.kpi as TextStyle),
  },
  valueEmpty: {
    color: colors.textMuted,
    fontFamily: fonts.displaySemiBold,
  },
  delta: {
    ...(typeScale.caption as TextStyle),
  },
}));
