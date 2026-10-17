import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, type ViewStyle } from 'react-native';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';

type Props = {
  size?: number;
  style?: ViewStyle;
};

/**
 * Logo viseur — marque officielle, léger flottement lent.
 */
export function ScannerReticleLogo({ size = 72, style }: Props) {
  const drift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const driftLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    driftLoop.start();
    return () => {
      driftLoop.stop();
    };
  }, [drift]);

  const translateY = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-5, 5],
  });
  const translateX = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-3, 3],
  });
  const scale = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.04],
  });

  return (
    <Animated.View
      style={[
        styles.wrap,
        { width: size, height: size },
        style,
        {
          transform: [{ translateX }, { translateY }, { scale }],
        },
      ]}
      pointerEvents="none"
      accessible={false}
    >
      <Image
        source={INVORA_BRAND.symbole}
        style={{
          width: size,
          height: size,
          opacity: 0.92,
        }}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
