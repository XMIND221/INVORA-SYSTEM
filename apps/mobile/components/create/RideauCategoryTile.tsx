import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { PackCoverPhoto } from '@/components/create/PackCoverPhoto';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { SubcategoryFamily } from '@/lib/event-subcategory-families';
import {
  rideauCoverSource,
  rideauFamilyDef,
  type RideauLayout,
} from '@/lib/mother-cards/rideau-covers';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const GOLD = '#E8C98A';
const INK = '#F6EFE3';
const SUB = '#D6D0C6';

type Props = {
  family: SubcategoryFamily;
  layout: RideauLayout;
  index: number;
  hasSelection: boolean;
  selectedLabel?: string | null;
  onPress: () => void;
};

export function RideauCategoryTile({
  family,
  layout,
  index,
  hasSelection,
  selectedLabel,
  onPress,
}: Props) {
  useTheme();
  const meta = rideauFamilyDef(family.id);
  const height = layout === 'wide' ? (meta?.height ?? 214) : 190;
  const coverModule = rideauCoverSource(family.id, layout);
  const title = meta?.title ?? family.label;
  const serial = `${meta?.id ?? String(index + 1).padStart(2, '0')} · ${meta?.typesCount ?? family.variants.length} TYPES`;
  const subtitle = selectedLabel
    ? `Sélection · ${selectedLabel}`
    : layout === 'wide'
      ? (meta?.subtitleLong ?? family.hint)
      : (meta?.subtitleShort ?? family.hint);
  const titleSize = layout === 'wide' ? 24 : 16;

  const scale = useRef(new Animated.Value(1.04)).current;
  const sheen = useRef(new Animated.Value(0)).current;
  const [tileW, setTileW] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setReduceMotion);
    return () => sub?.remove?.();
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      scale.setValue(1);
      return;
    }
    const zoomPhase = (0.8 / (Math.PI * 2)) * 18000 * index;
    scale.setValue(1.04);
    const zoom = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.09,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1.04,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    const startZoom = setTimeout(() => zoom.start(), zoomPhase);
    return () => {
      clearTimeout(startZoom);
      zoom.stop();
    };
  }, [index, reduceMotion, scale]);

  useEffect(() => {
    if (reduceMotion) return;
    sheen.setValue(0);
    const sweep = Animated.loop(
      Animated.timing(sheen, {
        toValue: 1,
        duration: 7000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    const start = setTimeout(() => sweep.start(), index * 550);
    return () => {
      clearTimeout(start);
      sweep.stop();
    };
  }, [index, reduceMotion, sheen]);

  const sheenW = Math.max(48, tileW * 0.28);
  const sheenX = sheen.interpolate({
    inputRange: [0, 0.21, 1],
    outputRange: [-sheenW, tileW + sheenW, tileW + sheenW],
  });

  return (
    <PressableClean onPress={onPress} pressedOpacity={0.96} style={layout === 'wide' ? styles.widePress : styles.tilePress}>
      <View
        onLayout={(e) => setTileW(e.nativeEvent.layout.width)}
        style={[
          styles.card,
          { height },
          hasSelection && styles.cardSelected,
        ]}
      >
        <View style={styles.photoClip} pointerEvents="none">
          <Animated.View style={[styles.photoLayer, { transform: [{ scale }] }]}>
            <PackCoverPhoto assetModule={coverModule} fallbackUri={family.image} />
          </Animated.View>
        </View>

        <LinearGradient
          colors={['rgba(11,9,7,0.20)', 'rgba(11,9,7,0)', 'rgba(11,9,7,0.90)']}
          locations={[0, 0.28, 1]}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        />

        {!reduceMotion && tileW > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[styles.sheen, { width: sheenW, transform: [{ translateX: sheenX }] }]}
          >
            <LinearGradient
              colors={['transparent', 'rgba(255,236,200,0.30)', 'transparent']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        ) : null}

        <Text style={styles.serial}>{serial}</Text>
        <View style={styles.chevron}>
          {hasSelection ? (
            <InvoraIcon name="checkmark" size={12} color={GOLD} variant="filled" />
          ) : (
            <InvoraIcon name="chevron-forward" size={12} color={GOLD} />
          )}
        </View>

        <View style={styles.copy}>
          <Text style={[styles.title, { fontSize: titleSize, lineHeight: Math.round(titleSize * 1.08) }]}>
            {title}
          </Text>
          <View style={styles.hairline} />
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
      </View>
    </PressableClean>
  );
}

const styles = StyleSheet.create({
  widePress: { width: '100%' },
  tilePress: { flex: 1, minWidth: 0 },
  card: {
    backgroundColor: '#0B0E13',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(232,201,138,0.30)',
    overflow: 'hidden',
    shadowColor: 'rgb(40,25,10)',
    shadowOpacity: 0.22,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 14 },
    elevation: 8,
  },
  cardSelected: {
    borderColor: 'rgba(232,201,138,0.70)',
  },
  photoClip: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  photoLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  sheen: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  serial: {
    position: 'absolute',
    top: 13,
    left: 14,
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.8,
    color: GOLD,
  },
  chevron: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(232,201,138,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 13,
    gap: 7,
  },
  title: {
    fontFamily: fonts.serifItalic,
    fontStyle: 'italic',
    color: INK,
  },
  hairline: {
    width: 22,
    height: 1,
    backgroundColor: GOLD,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 10.5,
    color: SUB,
  },
});
