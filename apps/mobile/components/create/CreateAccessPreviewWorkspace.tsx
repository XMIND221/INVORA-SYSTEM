import { useMemo, useRef, useState } from 'react';
import {
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { OfficialAccessPass } from '@/components/access-identity/OfficialAccessPass';
import {
  accessPassLiveFromDraft,
  accessPassTypeFromLabel,
} from '@/lib/access-identity/from-pass';
import type { AccessTypeItem } from '@/lib/access-types';
import { hapticSelection } from '@/lib/haptics';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  draft: ExperienceCreateDraft;
  enabledGuestTypes: AccessTypeItem[];
  totalAccess: number;
};

/**
 * Étape 6 — aperçu des cartes d’accès, balayage latéral haut de gamme.
 */
export function CreateAccessPreviewWorkspace({
  draft,
  enabledGuestTypes,
  totalAccess,
}: Props) {
  useTheme();
  const { width: winW } = useWindowDimensions();
  const scrollX = useRef(new Animated.Value(0)).current;
  const [activeIndex, setActiveIndex] = useState(0);

  const cardW = Math.min(280, Math.round(winW * 0.72));
  const gap = 20;
  const snap = cardW + gap;
  const side = Math.max(20, Math.round((winW - cardW) / 2) - spacing.lg);
  const passSize = cardW < 230 ? 'sm' : 'md';

  const ranges = useMemo(
    () =>
      enabledGuestTypes.map((_, i) => ({
        input: [(i - 1) * snap, i * snap, (i + 1) * snap] as const,
      })),
    [enabledGuestTypes, snap],
  );

  const focusRole = enabledGuestTypes[activeIndex] ?? enabledGuestTypes[0] ?? null;

  function onMomentumEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const x = e.nativeEvent.contentOffset.x;
    const next = Math.round(x / snap);
    const clamped = Math.max(0, Math.min(enabledGuestTypes.length - 1, next));
    if (clamped !== activeIndex) {
      hapticSelection();
      setActiveIndex(clamped);
    }
  }

  if (!enabledGuestTypes.length || !focusRole) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.stepTitle}>Aperçu des accès</Text>
        <Text style={styles.stepSub}>
          Aucun type configuré. Revenez à l’étape Accès pour activer au moins un type et son
          nombre de places.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text style={styles.stepTitle}>Aperçu des accès</Text>
        <Text style={styles.stepSub}>
          Balayez pour parcourir vos {enabledGuestTypes.length} carte
          {enabledGuestTypes.length > 1 ? 's' : ''} · {totalAccess} place
          {totalAccess > 1 ? 's' : ''}.
        </Text>
      </View>

      <View style={styles.carouselShell}>
        <Animated.ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate={0.88}
          snapToInterval={snap}
          snapToAlignment="start"
          disableIntervalMomentum
          nestedScrollEnabled
          directionalLockEnabled
          bounces
          scrollEventThrottle={16}
          contentContainerStyle={[styles.track, { paddingHorizontal: side }]}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
            useNativeDriver: true,
          })}
          onMomentumScrollEnd={onMomentumEnd}
        >
          {enabledGuestTypes.map((role, i) => {
            const pass = {
              type: accessPassTypeFromLabel(role.code || role.label),
              live: accessPassLiveFromDraft(draft, {
                name: role.label,
                code: role.code || 'invite',
              }),
            };
            const scale = scrollX.interpolate({
              inputRange: [...ranges[i]!.input],
              outputRange: [0.86, 1, 0.86],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange: [...ranges[i]!.input],
              outputRange: [0.38, 1, 0.38],
              extrapolate: 'clamp',
            });
            const translateY = scrollX.interpolate({
              inputRange: [...ranges[i]!.input],
              outputRange: [28, 0, 28],
              extrapolate: 'clamp',
            });
            const rotate = scrollX.interpolate({
              inputRange: [...ranges[i]!.input],
              outputRange: ['-4deg', '0deg', '4deg'],
              extrapolate: 'clamp',
            });

            return (
              <Animated.View
                key={role.code}
                style={[
                  styles.slide,
                  {
                    width: cardW,
                    marginRight: i === enabledGuestTypes.length - 1 ? 0 : gap,
                    opacity,
                    transform: [{ translateY }, { scale }, { rotate }],
                  },
                ]}
              >
                <OfficialAccessPass type={pass.type} live={pass.live} size={passSize} />
                <Text style={styles.slideMeta} numberOfLines={1}>
                  {role.label} · {role.quantity} place{role.quantity > 1 ? 's' : ''}
                </Text>
              </Animated.View>
            );
          })}
        </Animated.ScrollView>
      </View>

      <View style={styles.dots}>
        {enabledGuestTypes.map((role, i) => (
          <View
            key={role.code}
            style={[styles.dot, i === activeIndex && styles.dotActive]}
          />
        ))}
      </View>

      <View style={styles.list}>
        <Text style={styles.listLabel}>Récapitulatif</Text>
        {enabledGuestTypes.map((role, i) => (
          <View
            key={role.code}
            style={[styles.listRow, i === activeIndex && styles.listRowActive]}
          >
            <Text style={styles.listName} numberOfLines={1}>
              {role.label}
            </Text>
            <Text style={styles.listQty}>
              {role.quantity} place{role.quantity > 1 ? 's' : ''}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.md,
  },
  head: {
    gap: 6,
  },
  stepTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  stepSub: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  carouselShell: {
    marginHorizontal: -spacing.lg,
  },
  track: {
    alignItems: 'center',
    paddingVertical: spacing.md,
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
  list: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  listLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: radius.md,
  },
  listRowActive: {
    backgroundColor: colors.accentSubtle,
  },
  listName: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  listQty: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
}));
