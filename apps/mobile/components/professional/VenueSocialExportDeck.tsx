import { useMemo, useRef, useState } from 'react';
import {
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { VenueSocialCardFace, type VenueSocialEditableField } from '@/components/professional/VenueSocialConstellationCard';
import { hapticSelection } from '@/lib/haptics';
import {
  VENUE_SOCIAL_ROLE_LABEL,
  venueSocialStageSize,
  type VenueSocialCopy,
  type VenueSocialLive,
  type VenueSocialNetwork,
  type VenueSocialPage,
} from '@/lib/venue-social-constellations';
import type { VenueSocialAtmosphere } from '@/lib/venue-social-copy-variants';
import type { SocialPaletteId } from '@/lib/glass/social-palette';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  network: VenueSocialNetwork;
  live: VenueSocialLive;
  copy: VenueSocialCopy;
  atmosphere?: VenueSocialAtmosphere;
  pages: VenueSocialPage[];
  posted: number[];
  onIndexChange: (index: number) => void;
  onSelectField?: (field: VenueSocialEditableField) => void;
  activeField?: VenueSocialEditableField | null;
  compact?: boolean;
  paletteId?: SocialPaletteId;
};

/**
 * Cartes du réseau choisi — même geste que l’aperçu des accès (balayage, scale, points).
 */
export function VenueSocialExportDeck({
  network,
  live,
  copy,
  atmosphere,
  pages,
  posted,
  onIndexChange,
  onSelectField,
  activeField,
  compact,
  paletteId = 'auto',
}: Props) {
  useTheme();
  const { width: winW } = useWindowDimensions();
  const scrollX = useRef(new Animated.Value(0)).current;
  const [activeIndex, setActiveIndex] = useState(0);
  const [box, setBox] = useState({ w: 0, h: 0 });

  const gap = compact ? 12 : 10;
  const solo = pages.length <= 1;
  const widthRatio = compact ? (solo ? 0.94 : 0.9) : solo ? 0.98 : 0.96;
  const availW = box.w > 0 ? box.w : winW;
  const availH = box.h > 0 ? box.h : compact ? 280 : 360;
  const ready = availW > 0 && availH > 0;
  const maxW = Math.min(winW * widthRatio, Math.max(168, availW * widthRatio));
  const reserved = compact ? 36 : 8;
  const maxH = Math.max(120, availH - reserved);
  const stage = venueSocialStageSize(network, maxW, maxH);
  const cardW = Math.max(1, stage.width);
  const snap = cardW + gap;
  const side = Math.max(solo ? 8 : 10, Math.round((availW - cardW) / 2));

  const ranges = useMemo(
    () =>
      pages.map((_, i) => ({
        input: [(i - 1) * snap, i * snap, (i + 1) * snap] as const,
      })),
    [pages, snap],
  );

  function onMomentumEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(e.nativeEvent.contentOffset.x / snap);
    const clamped = Math.max(0, Math.min(pages.length - 1, next));
    if (clamped !== activeIndex) {
      hapticSelection();
      setActiveIndex(clamped);
      onIndexChange(clamped);
    }
  }

  return (
    <View style={[styles.wrap, compact ? styles.wrapCompact : null]}>
      <View
        style={[styles.carouselShell, compact ? styles.carouselCompact : null]}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          const w = Math.round(width);
          const h = Math.round(height);
          setBox((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
        }}
      >
        {ready && stage.width > 0 && pages.length > 0 ? (
          <Animated.ScrollView
            key={network.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            decelerationRate="fast"
            snapToInterval={snap}
            snapToAlignment="start"
            disableIntervalMomentum
            nestedScrollEnabled
            directionalLockEnabled
            bounces
            scrollEventThrottle={16}
            contentContainerStyle={[
              styles.track,
              compact ? null : styles.trackFill,
              { paddingHorizontal: side },
            ]}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
              useNativeDriver: true,
            })}
            onMomentumScrollEnd={onMomentumEnd}
          >
            {pages.map((page, i) => {
              const scale = scrollX.interpolate({
                inputRange: [...ranges[i]!.input],
                outputRange: compact ? [0.88, 1, 0.88] : [0.97, 1, 0.97],
                extrapolate: 'clamp',
              });
              const opacity = scrollX.interpolate({
                inputRange: [...ranges[i]!.input],
                outputRange: [0.38, 1, 0.38],
                extrapolate: 'clamp',
              });
              const translateY = scrollX.interpolate({
                inputRange: [...ranges[i]!.input],
                outputRange: compact ? [12, 0, 12] : [2, 0, 2],
                extrapolate: 'clamp',
              });
              return (
                <Animated.View
                  key={`${network.id}-${page.role}-${i}`}
                  style={[
                    styles.slide,
                    {
                      width: cardW,
                      marginRight: i === pages.length - 1 ? 0 : gap,
                      opacity,
                      transform: [{ translateY }, { scale }],
                    },
                  ]}
                  pointerEvents={i === activeIndex ? 'auto' : 'none'}
                >
                  <View
                    style={{
                      width: stage.width,
                      height: stage.height,
                      overflow: 'hidden',
                      borderRadius: radius.packageSm,
                    }}
                  >
                    <VenueSocialCardFace
                      network={network}
                      live={live}
                      page={page}
                      copy={copy}
                      atmosphere={atmosphere}
                      width={stage.width}
                      height={stage.height}
                      onSelectField={onSelectField}
                      activeField={onSelectField ? activeField ?? null : null}
                      paletteId={paletteId}
                    />
                  </View>
                  {compact ? (
                    <Text style={styles.slideMeta} numberOfLines={1}>
                      {VENUE_SOCIAL_ROLE_LABEL[page.role]}
                      {posted.includes(i) ? '  ✓' : ''}
                    </Text>
                  ) : null}
                </Animated.View>
              );
            })}
          </Animated.ScrollView>
        ) : null}
      </View>

      {pages.length > 1 ? (
        <View style={styles.dots}>
          {pages.map((page, i) => (
            <View
              key={`${page.role}-dot-${i}`}
              style={[styles.dot, i === activeIndex && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flex: 1,
    minHeight: 0,
    gap: spacing.xs,
  },
  wrapCompact: {
    minHeight: 0,
    gap: spacing.sm,
  },
  carouselShell: {
    flex: 1,
    minHeight: 0,
  },
  carouselCompact: {
    minHeight: 0,
  },
  track: {
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
  },
  trackFill: {
    alignItems: 'center',
    paddingVertical: 0,
    flexGrow: 1,
  },
  slide: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  slideMeta: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: '100%',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    height: 16,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.goldSoft,
  },
}));
