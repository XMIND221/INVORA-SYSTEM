import { useCallback, useMemo, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { VenueVisitorPass, VENUE_PASS_WIDTH, venuePassHeight, type VenueVisitorPassSize } from '@/components/venue-visitor-pass/VenueVisitorPass';
import type { VenueVisitorPassLive } from '@/lib/venue-visitor-pass';
import { ZIP_PASS_STYLE } from '@/lib/venue-visitor-pass/zip-demo';
import { INVORA_PASS_CATEGORIES } from '@/lib/venue-visitor-pass/invora-pass-theme';
import {
  ESTABLISHMENT_TYPES,
  ESTABLISHMENT_TYPE_LABEL,
  type EstablishmentType,
} from '@/types/professional-application';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const GAP = 18;

type Props = {
  live: VenueVisitorPassLive;
  size?: VenueVisitorPassSize;
};

function typesStartingWith(chosen: EstablishmentType): EstablishmentType[] {
  return [chosen, ...ESTABLISHMENT_TYPES.filter((type) => type !== chosen)];
}

export function VenueVisitorPassCatalog({ live, size = 'sm' }: Props) {
  useTheme();
  const { width: winW } = useWindowDimensions();
  const cardW = VENUE_PASS_WIDTH[size];
  const cardH = venuePassHeight(size);
  const snap = cardW + GAP;
  const side = Math.max(spacing.md, Math.round((winW - cardW) / 2));
  const types = useMemo(() => typesStartingWith(live.establishmentType), [live.establishmentType]);
  const [index, setIndex] = useState(0);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const syncIndex = useCallback(
    (x: number) => {
      const next = Math.max(0, Math.min(types.length - 1, Math.round(x / snap)));
      setIndex((prev) => (prev === next ? prev : next));
    },
    [snap, types.length],
  );

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      syncIndex(e.nativeEvent.contentOffset.x);
    },
    [syncIndex],
  );

  const active = types[index] ?? live.establishmentType;

  return (
    <View style={styles.wrap}>
      <Text style={styles.typeName}>{ESTABLISHMENT_TYPE_LABEL[active]}</Text>
      <Text style={styles.counter}>
        {index === 0 ? 'Votre type' : `${ZIP_PASS_STYLE[active]} · ${INVORA_PASS_CATEGORIES[active].motifName}`} ·{' '}
        {index + 1} / {types.length} · glissez · touchez le ticket
      </Text>
      <ScrollView
        key={`${live.establishmentType}-${size}-${snap}`}
        ref={scrollRef}
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={snap}
        snapToAlignment="start"
        disableIntervalMomentum
        directionalLockEnabled
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingHorizontal: side, paddingBottom: spacing.sm }}
        contentOffset={{ x: 0, y: 0 }}
        onScroll={onScroll}
        onMomentumScrollEnd={onScroll}
        onLayout={() => {
          scrollRef.current?.scrollTo({ x: 0, animated: false });
          setIndex(0);
        }}
      >
        {types.map((type, i) => {
          const mounted = Math.abs(i - index) <= 2;
          const chosen = type === live.establishmentType;
          return (
            <View
              key={type}
              style={{
                width: cardW,
                marginRight: i === types.length - 1 ? 0 : GAP,
                alignItems: 'center',
              }}
            >
              <Text style={styles.slideLabel} numberOfLines={1}>
                {chosen ? `Votre type · ${ESTABLISHMENT_TYPE_LABEL[type]}` : ESTABLISHMENT_TYPE_LABEL[type]}
              </Text>
              <View style={{ height: cardH, width: cardW }}>
                {mounted ? (
                  <VenueVisitorPass live={{ ...live, establishmentType: type }} size={size} />
                ) : (
                  <View style={[styles.placeholder, { height: cardH, width: cardW }]} />
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginHorizontal: -spacing.screenGutter },
  typeName: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    color: colors.textPrimary,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  counter: {
    marginTop: 4,
    marginBottom: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  slideLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    marginBottom: 8,
    textAlign: 'center',
    width: '100%',
  },
  placeholder: {
    borderRadius: radius.packageMd,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
}));
