import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { TourTarget } from '@/lib/guided-tour-targets';
import {
  colors,
  fonts,
  radius,
  shadows,
  spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Bouton flottant mode — toujours visible.
 * Ancré en haut à droite sous la safe area / nav, hors des CTAs sticky du bas.
 */
export function GlobalSpaceModeFab() {
  useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { experience, ready, setExperience } = useInvoraExperience();
  const [busy, setBusy] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const breathe = useRef(new Animated.Value(0)).current;
  const shimmer = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (mounted) setReduceMotion(v);
    });
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setReduceMotion);
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      breathe.setValue(0);
      shimmer.setValue(0);
      glow.setValue(0.4);
      return;
    }

    const breathLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 0.85,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0.3,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    const shimmerLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.delay(900),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
        Animated.delay(700),
      ]),
    );

    breathLoop.start();
    glowLoop.start();
    shimmerLoop.start();
    return () => {
      breathLoop.stop();
      glowLoop.stop();
      shimmerLoop.stop();
    };
  }, [breathe, glow, reduceMotion, shimmer]);

  if (!user || !ready) return null;

  const isOrganizer = experience === 'organisateur';
  const currentLabel = isOrganizer ? 'Organisateur' : 'Visiteur';
  const currentIcon = isOrganizer ? 'mother-cards' : 'ticket';
  const next = isOrganizer ? 'visiteur' : 'organisateur';
  const nextLabel = next === 'visiteur' ? 'Visiteur' : 'Organisateur';

  async function onToggle() {
    if (busy) return;
    setBusy(true);
    try {
      await setExperience(next);
    } finally {
      setBusy(false);
    }
  }

  const scale = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.03],
  });

  const shimmerX = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-72, 140],
  });

  /** Sous la rangée d’icônes (Créer, favoris…) — sans déplacer ces éléments. */
  const top = Math.max(insets.top, 10) + 52;

  return (
    <View pointerEvents="box-none" style={[styles.host, { top }]}>
      <TourTarget id="space-switch">
        <Animated.View
          style={{
            transform: [{ scale }],
            opacity: glow.interpolate({
              inputRange: [0.3, 0.85],
              outputRange: [0.94, 1],
            }),
          }}
        >
          <PressableClean
            style={[styles.fab, isOrganizer ? styles.fabOrga : styles.fabVisitor]}
            onPress={() => void onToggle()}
            disabled={busy}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel={`Mode ${currentLabel}`}
            accessibilityHint={`Appuyer pour passer en ${nextLabel}`}
          >
            <LinearGradient
              colors={[
                'rgba(181,163,222,0.08)',
                'rgba(157,136,230,0.16)',
                'rgba(181,163,222,0.06)',
              ]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.sheen}
              pointerEvents="none"
            />
            {!reduceMotion ? (
              <Animated.View
                pointerEvents="none"
                style={[styles.shimmerWrap, { transform: [{ translateX: shimmerX }] }]}
              >
                <LinearGradient
                  colors={[
                    'transparent',
                    'rgba(255,248,220,0.5)',
                    'rgba(181,163,222,0.22)',
                    'transparent',
                  ]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.shimmerBand}
                />
              </Animated.View>
            ) : null}

            {busy ? (
              <ActivityIndicator size="small" color={colors.gold} />
            ) : (
              <View style={styles.row}>
                <InvoraIcon name={currentIcon} size={14} color={colors.gold} variant="filled" />
                <Text style={styles.label} numberOfLines={1}>
                  {currentLabel}
                </Text>
                <InvoraIcon name="swap-horizontal" size={13} color={colors.goldSoft} />
              </View>
            )}
          </PressableClean>
        </Animated.View>
      </TourTarget>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  host: {
    position: 'absolute',
    right: spacing.screenGutter,
    zIndex: 60,
    elevation: 60,
  },
  fab: {
    overflow: 'hidden',
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    ...shadows.card,
  },
  fabOrga: {
    borderColor: `${colors.gold}88`,
  },
  fabVisitor: {
    borderColor: `${colors.gold}66`,
  },
  sheen: {
    ...({ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const),
  },
  shimmerWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 52,
  },
  shimmerBand: {
    flex: 1,
    width: 52,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.foreground,
    maxWidth: 108,
  },
}));
