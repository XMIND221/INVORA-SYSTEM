import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function SkeletonBox({
  width,
  height = 16,
  style,
  rounded = radius.sm,
}: {
  width?: number | `${number}%`;
  height?: number;
  style?: ViewStyle;
  rounded?: number;
}) {
  useTheme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 900, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.box,
        { width: width ?? '100%', height, borderRadius: rounded, opacity },
        style,
      ]}
    />
  );
}

export function CardSkeleton() {
  useTheme();
  return (
    <View style={styles.card}>
      <SkeletonBox height={180} rounded={radius.md} />
      <SkeletonBox height={14} style={styles.gap} width="60%" />
      <SkeletonBox height={12} width="40%" />
    </View>
  );
}

export function MotherCardSkeleton() {
  useTheme();
  return (
    <View style={styles.card}>
      <SkeletonBox height={140} rounded={radius.lg} />
      <View style={styles.row}>
        <SkeletonBox height={36} width={36} rounded={18} />
        <View style={styles.col}>
          <SkeletonBox height={14} width="70%" />
          <SkeletonBox height={11} width="45%" style={{ marginTop: 6 }} />
        </View>
      </View>
    </View>
  );
}

export function ListRowSkeleton() {
  useTheme();
  return (
    <View style={styles.listRow}>
      <SkeletonBox height={40} width={40} rounded={radius.md} />
      <View style={styles.col}>
        <SkeletonBox height={13} width="55%" />
        <SkeletonBox height={11} width="35%" style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

export function KpiSkeleton({ count = 3 }: { count?: number }) {
  useTheme();
  return (
    <View style={styles.kpiRow}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.kpiCell}>
          <SkeletonBox height={22} width="50%" />
          <SkeletonBox height={10} width="70%" style={{ marginTop: 6 }} />
        </View>
      ))}
    </View>
  );
}

export function StatsSkeleton() {
  useTheme();
  return (
    <View style={styles.card}>
      <SkeletonBox height={12} width="30%" />
      <SkeletonBox height={120} rounded={radius.md} style={{ marginTop: spacing.sm }} />
      <KpiSkeleton />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  box: { backgroundColor: colors.border },
  card: {
    width: '100%',
    alignSelf: 'stretch',
    marginBottom: 16,
    padding: 12,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gap: { marginTop: 12, marginBottom: 8 },
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm, alignItems: 'center' },
  col: { flex: 1 },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  kpiRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  kpiCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
}));
