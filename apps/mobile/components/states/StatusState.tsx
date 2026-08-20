import { StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { PremiumEmptyState } from '@/components/states/PremiumEmptyState';
import { SuccessState } from '@/components/states/SuccessState';
import type { EmptyStatePreset } from '@/lib/empty-state-presets';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type StatusKind =
  | 'loading'
  | 'success'
  | 'error'
  | 'empty'
  | 'draft'
  | 'published'
  | 'complete'
  | 'expired';

const STATUS_BADGE: Record<
  Exclude<StatusKind, 'loading' | 'success' | 'error' | 'empty'>,
  { icon: InvoraIconName; color: string; bg: string }
> = {
  draft: { icon: 'document', color: colors.mutedForeground, bg: colors.surface2 },
  published: { icon: 'checkmark-circle', color: '#22C55E', bg: '#16A34A18' },
  complete: { icon: 'ribbon', color: colors.gold, bg: '#D4AF3718' },
  expired: { icon: 'time', color: '#F59E0B', bg: '#D9770618' },
};

type Props = {
  kind: StatusKind;
  title?: string;
  message?: string;
  emptyPreset?: EmptyStatePreset;
  skeletonVariant?: 'card' | 'hub' | 'list' | 'stats';
  onAction?: () => void;
  onRetry?: () => void;
  actionLabel?: string;
};

export function StatusState({
  kind,
  title,
  message,
  emptyPreset,
  skeletonVariant = 'card',
  onAction,
  onRetry,
  actionLabel,
}: Props) {
  useTheme();
  if (kind === 'loading') {
    return (
      <LoadingState
        skeleton
        count={skeletonVariant === 'list' ? 4 : 2}
        variant={skeletonVariant}
      />
    );
  }

  if (kind === 'success') {
    return <SuccessState title={title ?? 'Terminé'} message={message} />;
  }

  if (kind === 'error') {
    return <ErrorState message={message ?? 'Une erreur est survenue.'} onRetry={onRetry} />;
  }

  if (kind === 'empty') {
    if (emptyPreset) {
      return (
        <PremiumEmptyState
          {...emptyPreset}
          onAction={onAction}
        />
      );
    }
    return (
      <EmptyState
        title={title ?? 'Rien ici pour le moment'}
        description={message}
        actionLabel={actionLabel}
        onAction={onAction}
      />
    );
  }

  const badge = STATUS_BADGE[kind];
  return (
    <View style={[styles.badgeWrap, { backgroundColor: badge.bg }]}>
      <InvoraIcon name={badge.icon} size={22} color={badge.color} />
      <View style={styles.badgeText}>
        <Text style={styles.badgeTitle}>{title ?? kind}</Text>
        {message ? <Text style={styles.badgeMsg}>{message}</Text> : null}
      </View>
      {onAction && actionLabel ? (
        <CtaButton label={actionLabel} variant="secondary" onPress={onAction} />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  badgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: { flex: 1, gap: 2 },
  badgeTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  badgeMsg: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.mutedForeground,
  },
}));
