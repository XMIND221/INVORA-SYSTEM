import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { SmartWalletStatus } from '@/lib/wallet-premium';
import { fonts, radius } from '@/constants/theme';

export function WalletStatusBadge({ status }: { status: SmartWalletStatus }) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!status.pulse) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.04, duration: 900, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [status.pulse, scale]);

  return (
    <Animated.View
      style={[
        styles.badge,
        { borderColor: status.color, transform: [{ scale }] },
      ]}
    >
      <InvoraIcon
        name={status.icon}
        size={12}
        color={status.color}
      />
      <Text style={[styles.label, { color: status.color }]}>{status.label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
