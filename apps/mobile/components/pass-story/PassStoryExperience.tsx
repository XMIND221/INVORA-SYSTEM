import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  StyleSheet,
  Text,
  View,
  type ListViewToken as ViewToken,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PassReadyAccess, type PassReadyAccessHandle } from '@/components/pass-story/PassReadyAccess';
import { PassStorySlideView } from '@/components/pass-story/PassStorySlideView';
import { CtaButton } from '@/components/ux/CtaButton';
import { officialAccessFromLabel, officialAccessName } from '@/lib/access-catalog/accessTheme';
import { buildPassStoryFromDigitalPass } from '@/lib/pass-story';
import type { PassStorySlide } from '@/lib/pass-story';
import type { DigitalPass } from '@/types/digital-pass';
import { colors, fonts, spacing } from '@/constants/theme';

type Props = {
  pass: DigitalPass;
  onShare?: () => void | Promise<void>;
  onShowQr?: () => void;
  cardExtra?: React.ReactNode;
  accessRef?: React.RefObject<PassReadyAccessHandle | null>;
};

/**
 * Histoire du pass — pages pleine hauteur, snap fluide, hint animé.
 */
export function PassStoryExperience({
  pass,
  onShare,
  onShowQr,
  cardExtra,
  accessRef,
}: Props) {
  const insets = useSafeAreaInsets();
  const story = useMemo(() => buildPassStoryFromDigitalPass(pass), [pass]);
  const pageHeight = Dimensions.get('window').height;
  const [index, setIndex] = useState(0);
  const localAccessRef = useRef<PassReadyAccessHandle>(null);
  const resolvedAccessRef = accessRef ?? localAccessRef;
  const listRef = useRef<FlatList<PassStorySlide>>(null);
  const hintY = useRef(new Animated.Value(0)).current;

  const holderName = pass.holderName?.trim() || 'Invité';
  const accessLabel =
    officialAccessName(pass.accessTypeLabel) ??
    officialAccessFromLabel(pass.accessTypeLabel)?.name ??
    pass.accessTypeLabel;
  const hasMore = index < story.slides.length - 1;

  useEffect(() => {
    if (!hasMore) {
      hintY.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(hintY, { toValue: 8, duration: 700, useNativeDriver: true }),
        Animated.timing(hintY, { toValue: 0, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [hasMore, hintY]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const first = viewableItems.find((v) => v.isViewable);
      if (first?.index != null && first.index !== index) {
        setIndex(first.index);
      }
    },
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 55,
    minimumViewTime: 40,
  }).current;

  const getItemLayout = useCallback(
    (_: ArrayLike<PassStorySlide> | null | undefined, i: number) => ({
      length: pageHeight,
      offset: pageHeight * i,
      index: i,
    }),
    [pageHeight],
  );

  const onMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      const next = Math.round(y / Math.max(1, pageHeight));
      if (next !== index && next >= 0 && next < story.slides.length) {
        setIndex(next);
      }
    },
    [index, pageHeight, story.slides.length],
  );

  const renderItem = useCallback(
    ({ item: slide, index: i }: { item: PassStorySlide; index: number }) => {
      if (slide.id === 'card') {
        return (
          <PassStorySlideView
            slide={slide}
            family={story.family}
            height={pageHeight}
            active={index === i}
          >
            <View style={[styles.cardSlide, { paddingTop: insets.top + 12 }]}>
              <Text style={styles.ready}>Votre carte est prête</Text>
              <Text style={styles.sub}>
                {holderName} · {accessLabel}
              </Text>
              <Text style={styles.event}>{pass.event.title}</Text>
              <PassReadyAccess ref={resolvedAccessRef} pass={pass} />
              <View style={styles.actions}>
                {onShare ? (
                  <CtaButton label="Enregistrer la carte Accès" onPress={onShare} />
                ) : null}
                {onShowQr ? (
                  <CtaButton label="Afficher QR plein écran" variant="ghost" onPress={onShowQr} />
                ) : null}
              </View>
              {cardExtra}
            </View>
          </PassStorySlideView>
        );
      }

      return (
        <PassStorySlideView
          slide={slide}
          family={story.family}
          height={pageHeight}
          active={index === i}
        />
      );
    },
    [
      accessLabel,
      cardExtra,
      holderName,
      index,
      insets.top,
      onShare,
      onShowQr,
      pageHeight,
      pass,
      resolvedAccessRef,
      story.family,
    ],
  );

  return (
    <View style={styles.root}>
      <FlatList
        ref={listRef}
        data={story.slides}
        keyExtractor={(s) => s.id}
        renderItem={renderItem}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={pageHeight}
        snapToAlignment="start"
        disableIntervalMomentum
        bounces
        overScrollMode="never"
        getItemLayout={getItemLayout}
        onMomentumScrollEnd={onMomentumScrollEnd}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        style={styles.scroll}
      />

      <View
        pointerEvents="none"
        style={[styles.dots, { top: insets.top + 18 }]}
        accessibilityElementsHidden
      >
        {story.slides.map((s, i) => (
          <View
            key={s.id}
            style={[
              styles.dot,
              i === index && styles.dotActive,
              story.family === 'mariage' && i === index ? styles.dotMariage : null,
            ]}
          />
        ))}
      </View>

      {hasMore ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.scrollHint,
            { bottom: insets.bottom + 18, transform: [{ translateY: hintY }] },
          ]}
        >
          <Text style={styles.scrollHintTxt}>Glissez vers le bas</Text>
          <Text style={styles.scrollHintArrow}>↓</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0E13' },
  scroll: { flex: 1 },
  cardSlide: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: 56,
    justifyContent: 'center',
    gap: spacing.sm,
  },
  ready: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    color: '#F5ECD8',
    textAlign: 'center',
  },
  sub: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: '#7C67AD',
    textAlign: 'center',
  },
  event: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: 'rgba(245,236,216,0.65)',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  actions: { marginTop: spacing.md, gap: spacing.sm },
  dots: {
    position: 'absolute',
    right: 10,
    gap: 6,
    alignItems: 'center',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  dotActive: {
    height: 14,
    backgroundColor: colors.accent,
  },
  dotMariage: {
    backgroundColor: '#7C67AD',
  },
  scrollHint: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 2,
  },
  scrollHintTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 0.8,
    color: 'rgba(245,236,216,0.55)',
  },
  scrollHintArrow: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: 'rgba(124,103,173,0.85)',
  },
});
