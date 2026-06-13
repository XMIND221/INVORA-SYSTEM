import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius } from '@/constants/theme';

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
  return (
    <View style={styles.card}>
      <SkeletonBox height={180} rounded={radius.md} />
      <SkeletonBox height={14} style={styles.gap} width="60%" />
      <SkeletonBox height={12} width="40%" />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.border },
  card: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gap: { marginTop: 12, marginBottom: 8 },
});
