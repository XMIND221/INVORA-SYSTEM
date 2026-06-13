import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { CardSkeleton } from '@/components/states/Skeleton';
import { colors, fonts, spacing } from '@/constants/theme';

export function LoadingState({
  message = 'Chargement…',
  skeleton = false,
  count = 2,
}: {
  message?: string;
  skeleton?: boolean;
  count?: number;
}) {
  return (
    <View style={styles.wrap} accessibilityRole="progressbar">
      {skeleton ? (
        Array.from({ length: count }).map((_, i) => <CardSkeleton key={i} />)
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.foreground} />
          <Text style={styles.msg}>{message}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 160,
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  msg: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
  },
});
