import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { EmptyStatePreset } from '@/lib/empty-state-presets';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = EmptyStatePreset & {
  onAction?: () => void;
  loading?: boolean;
};

/** État vide premium — illustration · explication · CTA · prochaine action */
export function PremiumEmptyState({
  icon,
  title,
  description,
  actionLabel,
  nextAction,
  onAction,
  loading,
}: Props) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.02)']}
        style={styles.illustration}
      >
        <View style={styles.iconRing}>
          <InvoraIcon name={icon} size={32} color={colors.foreground} />
        </View>
      </LinearGradient>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {onAction ? (
        <CtaButton label={actionLabel} onPress={onAction} loading={loading} style={{ marginTop: spacing.md }} />
      ) : null}
      <Text style={styles.nextAction}>Prochaine action · {nextAction}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  illustration: {
    width: '100%',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.foreground,
    textAlign: 'center',
  },
  description: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 20,
    color: colors.mutedForeground,
    textAlign: 'center',
    maxWidth: 280,
  },
  nextAction: {
    marginTop: spacing.md,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.3,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
