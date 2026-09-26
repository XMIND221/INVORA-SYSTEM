import { useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import {
  VENUE_PASS_WIDTH,
  venuePassHeight,
  type VenueVisitorPassSize,
} from '@/components/venue-visitor-pass/VenueVisitorPass';
import { ZIP_OFFICIAL_PASS } from '@/lib/venue-visitor-pass/zip-official-assets';
import { ZIP_PASS_STYLE } from '@/lib/venue-visitor-pass/zip-demo';
import type { EstablishmentType } from '@/types/professional-application';

/** Tickets officiels du ZIP Digital Pass — pixels capturés, retournement identique. */
export function ZipOfficialPass({
  type,
  size = 'md',
}: {
  type: EstablishmentType;
  size?: VenueVisitorPassSize;
}) {
  const width = VENUE_PASS_WIDTH[size];
  const height = venuePassHeight(size);
  const faces = ZIP_OFFICIAL_PASS[type];
  const [flipped, setFlipped] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  function toggle() {
    const next = !flipped;
    setFlipped(next);
    Animated.timing(anim, {
      toValue: next ? 1 : 0,
      duration: 850,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }

  const rotateFront = anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const rotateBack = anim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const frontOp = anim.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [1, 1, 0, 0] });
  const backOp = anim.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [0, 0, 1, 1] });

  return (
    <PressableClean
      onPress={toggle}
      feedback="none"
      accessibilityRole="button"
      accessibilityLabel={`${ZIP_PASS_STYLE[type]}. Touchez pour le verso.`}
      style={{ width, height }}
    >
      <View style={{ width, height }}>
        <Animated.View
          pointerEvents={flipped ? 'none' : 'auto'}
          style={[styles.face, { width, height, opacity: frontOp, transform: [{ perspective: 1600 }, { rotateY: rotateFront }] }]}
        >
          <Image source={faces.front} style={{ width, height }} resizeMode="cover" />
        </Animated.View>
        <Animated.View
          pointerEvents={flipped ? 'auto' : 'none'}
          style={[styles.face, { width, height, opacity: backOp, transform: [{ perspective: 1600 }, { rotateY: rotateBack }] }]}
        >
          <Image source={faces.back} style={{ width, height }} resizeMode="cover" />
        </Animated.View>
      </View>
    </PressableClean>
  );
}

const styles = StyleSheet.create({
  face: { position: 'absolute', top: 0, left: 0, backfaceVisibility: 'hidden' },
});
