import { useMemo, useRef } from 'react';
import {
  Animated,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Text,
  View,
} from 'react-native';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { LinearGradient } from 'expo-linear-gradient';
import { OfficialAccessPass } from '@/components/access-identity/OfficialAccessPass';
import { PressableClean } from '@/components/PressableClean';
import {
  TicketDocument,
  TicketMeta,
  TicketTitle,
} from '@/components/ux/TicketDocument';
import { VenueVisitorPass } from '@/components/venue-visitor-pass/VenueVisitorPass';
import { accessPassTypeFromLabel } from '@/lib/access-identity/from-pass';
import type { VisitorHomeFeatured } from '@/lib/visitor-accueil';
import { colors, fonts, gradients, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const SCREEN_W = Dimensions.get('window').width;
const CARD_W = Math.round(SCREEN_W * 0.78);
const GAP = 18;
const SNAP = CARD_W + GAP;
const SIDE = Math.max(16, Math.round((SCREEN_W - CARD_W) / 2));

type Props = {
  cards: VisitorHomeFeatured[];
  activeIndex: number;
  onActiveIndex: (index: number) => void;
  onOpenCard: (card: VisitorHomeFeatured) => void;
  /** QR verrouillé serveur — seulement la carte active. */
  armedQr?: string | null;
};

export function VisitorEntryCarousel({
  cards,
  activeIndex,
  onActiveIndex,
  onOpenCard,
  armedQr,
}: Props) {
  useTheme();
  const scrollX = useRef(new Animated.Value(0)).current;

  const ranges = useMemo(
    () =>
      cards.map((_, i) => ({
        input: [(i - 1) * SNAP, i * SNAP, (i + 1) * SNAP] as const,
      })),
    [cards],
  );

  function onMomentumEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const x = e.nativeEvent.contentOffset.x;
    const next = Math.round(x / SNAP);
    const clamped = Math.max(0, Math.min(cards.length - 1, next));
    if (clamped !== activeIndex) onActiveIndex(clamped);
  }

  if (cards.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Animated.ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate={0.92}
        snapToInterval={SNAP}
        snapToAlignment="start"
        disableIntervalMomentum
        nestedScrollEnabled
        directionalLockEnabled
        scrollEventThrottle={16}
        contentContainerStyle={[styles.track, { paddingHorizontal: SIDE }]}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: true,
        })}
        onMomentumScrollEnd={onMomentumEnd}
      >
        {cards.map((card, i) => {
          const scale = scrollX.interpolate({
            inputRange: [...ranges[i]!.input],
            outputRange: [0.84, 1, 0.84],
            extrapolate: 'clamp',
          });
          const opacity = scrollX.interpolate({
            inputRange: [...ranges[i]!.input],
            outputRange: [0.42, 1, 0.42],
            extrapolate: 'clamp',
          });
          const translateY = scrollX.interpolate({
            inputRange: [...ranges[i]!.input],
            outputRange: [22, 0, 22],
            extrapolate: 'clamp',
          });
          const armed = i === activeIndex ? armedQr : null;
          const passSize = CARD_W >= 280 ? 'md' : 'sm';
          let inner: React.ReactNode;
          if (card.venueLive) {
            inner = (
              <VenueVisitorPass
                live={card.venueLive}
                size={passSize}
                qrOverride={armed}
                startFlipped={!!armed}
              />
            );
          } else if (card.invitationLive) {
            inner = (
              <PressableClean onPress={() => onOpenCard(card)} pressedOpacity={0.96}>
                <OfficialAccessPass
                  type={accessPassTypeFromLabel(card.invitationLive.accessTypeLabel)}
                  live={{
                    ...card.invitationLive,
                    qrValue: armed || card.invitationLive.qrValue,
                  }}
                  size={passSize}
                />
              </PressableClean>
            );
          } else {
            inner = (
              <PressableClean onPress={() => onOpenCard(card)} pressedOpacity={0.96}>
                <TicketDocument style={styles.ticket}>
                  {card.isSimulation ? (
                    <LinearGradient colors={[...gradients.gold]} style={styles.simRibbon}>
                      <Text style={styles.simRibbonText}>Simulation</Text>
                    </LinearGradient>
                  ) : null}
                  <Text style={styles.ticketKind}>{card.statusLabel || 'Invitation'}</Text>
                  <TicketTitle>{card.title}</TicketTitle>
                  {card.support ? <TicketMeta text={card.support} /> : null}
                  {armed ? (
                    <View style={styles.qrWrap}>
                      <InvoraSealQr value={armed} size={168} variant="pass" label={false} />
                    </View>
                  ) : card.isSimulation && card.qrValue ? (
                    <View style={styles.qrWrap}>
                      <InvoraSealQr value={card.qrValue} size={168} variant="pass" label={false} />
                    </View>
                  ) : (
                    <View style={styles.qrLocked}>
                      <Text style={styles.qrLockedText}>
                        Touche la carte pour le QR
                      </Text>
                    </View>
                  )}
                  {card.isSimulation ? (
                    <Text style={styles.simHint}>Aperçu — ce n’est pas un vrai pass</Text>
                  ) : null}
                </TicketDocument>
              </PressableClean>
            );
          }
          return (
            <Animated.View
              key={card.id}
              style={[
                styles.slide,
                {
                  width: CARD_W,
                  marginRight: i === cards.length - 1 ? 0 : GAP,
                  opacity,
                  transform: [{ scale }, { translateY }],
                },
              ]}
            >
              {inner}
            </Animated.View>
          );
        })}
      </Animated.ScrollView>
      {cards.length > 1 ? (
        <View style={styles.dots}>
          {cards.map((card, i) => (
            <View
              key={card.id}
              style={[styles.dot, i === activeIndex && styles.dotOn]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    marginHorizontal: -spacing.lg,
    minHeight: 560,
  },
  track: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  slide: {
    alignSelf: 'center',
    alignItems: 'center',
  },
  ticket: {
    minHeight: 320,
  },
  simRibbon: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginBottom: spacing.sm,
  },
  simRibbonText: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: '#1C1410',
  },
  ticketKind: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.goldSoft,
    marginBottom: 6,
  },
  qrWrap: {
    alignSelf: 'center',
    marginVertical: spacing.md,
    padding: 4,
  },
  qrLocked: {
    alignSelf: 'center',
    marginVertical: spacing.md,
    minHeight: 156,
    width: 176,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  qrLockedText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
    textAlign: 'center',
  },
  simHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotOn: {
    width: 16,
    backgroundColor: colors.goldSoft,
  },
}));
