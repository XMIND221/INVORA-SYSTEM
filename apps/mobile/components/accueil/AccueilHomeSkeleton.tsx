import { StyleSheet, View } from 'react-native';
import { CardSkeleton, KpiSkeleton, ListRowSkeleton, SkeletonBox } from '@/components/states/Skeleton';
import { spacing } from '@/constants/theme';

export function AccueilHomeSkeleton() {
  return (
    <View style={styles.body}>
      <View style={styles.header}>
        <SkeletonBox height={48} width={48} rounded={24} />
        <View style={styles.headerText}>
          <SkeletonBox height={22} width="70%" />
          <SkeletonBox height={14} width="55%" style={{ marginTop: 8 }} />
        </View>
      </View>
      <KpiSkeleton count={3} />
      <SkeletonBox height={56} rounded={28} />
      <CardSkeleton />
      <ListRowSkeleton />
      <ListRowSkeleton />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.lg, paddingBottom: spacing.xl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerText: { flex: 1 },
});
