import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import {
  CardSkeleton,
  ListRowSkeleton,
  MotherCardSkeleton,
  StatsSkeleton,
} from '@/components/states/Skeleton';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type LoadingSkeletonVariant = 'card' | 'hub' | 'list' | 'stats';

export function LoadingState({
  message = 'Chargement…',
  skeleton = false,
  count = 2,
  variant = 'card',
}: {
  message?: string;
  skeleton?: boolean;
  count?: number;
  variant?: LoadingSkeletonVariant;
}) {
  useTheme();
  function renderSkeleton() {
    if (variant === 'hub') {
      return Array.from({ length: count }).map((_, i) => <MotherCardSkeleton key={i} />);
    }
    if (variant === 'list') {
      return Array.from({ length: count }).map((_, i) => <ListRowSkeleton key={i} />);
    }
    if (variant === 'stats') return <StatsSkeleton />;
    return Array.from({ length: count }).map((_, i) => <CardSkeleton key={i} />);
  }

  return (
    <View style={[styles.wrap, skeleton && styles.wrapSkeleton]} accessibilityRole="progressbar">
      {skeleton ? (
        renderSkeleton()
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.msg}>{message}</Text>
        </>
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 160,
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  wrapSkeleton: {
    alignItems: 'stretch',
    width: '100%',
    justifyContent: 'flex-start',
  },
  msg: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
  },
}));
