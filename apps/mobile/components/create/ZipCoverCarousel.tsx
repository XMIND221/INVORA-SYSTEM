import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import {
  coverSourceForModule,
  resolveCoverModuleUri,
} from '@/components/create/ZipCoverThumb';
import { radius } from '@/constants/theme';

type Props = {
  modules: number[];
  accent: string;
  accentSoft: string;
  icon?: InvoraIconName;
  style?: StyleProp<ViewStyle>;
  fill?: boolean;
  /** Durée d’affichage d’une image avant transition. */
  holdMs?: number;
  /** Durée du fondu croisé. */
  fadeMs?: number;
  /** Décalage pour déphaser les carrousels entre tuiles. */
  phaseMs?: number;
  /** Fixe une cover (sélection) — stoppe le cycle. */
  pinnedModule?: number | null;
};

function uniqueModules(modules: number[]): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  for (const m of modules) {
    if (!Number.isFinite(m) || seen.has(m)) continue;
    seen.add(m);
    out.push(m);
  }
  return out;
}

function Layer({
  module,
  opacity,
}: {
  module: number | null;
  opacity: Animated.Value | Animated.AnimatedInterpolation<number>;
}) {
  const [source, setSource] = useState<ImageSourcePropType | null>(
    () => (module != null ? coverSourceForModule(module) : null),
  );

  useEffect(() => {
    let cancelled = false;
    if (module == null) {
      setSource(null);
      return;
    }
    setSource(coverSourceForModule(module));
    void resolveCoverModuleUri(module).then((uri) => {
      if (!cancelled && uri) setSource({ uri });
    });
    return () => {
      cancelled = true;
    };
  }, [module]);

  if (module == null || !source) return null;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Image
        source={source}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        cachePolicy="memory-disk"
        recyclingKey={`carousel-${module}`}
      />
    </Animated.View>
  );
}

/**
 * Couvertures ZIP en carrousel — fondu croisé doux entre les Mother Cards d’une famille.
 */
function ZipCoverCarouselInner({
  modules,
  accent,
  accentSoft,
  icon = 'sparkles',
  style,
  fill = false,
  holdMs = 4200,
  fadeMs = 1800,
  phaseMs = 0,
  pinnedModule = null,
}: Props) {
  const list = useMemo(() => uniqueModules(modules), [modules]);
  const pinned =
    pinnedModule != null && Number.isFinite(pinnedModule) ? pinnedModule : null;

  const [aMod, setAMod] = useState<number | null>(() => pinned ?? list[0] ?? null);
  const [bMod, setBMod] = useState<number | null>(null);
  const frontIsA = useRef(true);
  const indexRef = useRef(0);
  const fade = useRef(new Animated.Value(0)).current; // 0 = A visible, 1 = B visible
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animatingRef = useRef(false);

  // Prefetch uniquement l’image courante + la suivante (pas toute la famille)
  useEffect(() => {
    const cur = list[0];
    const next = list[1];
    if (cur != null) void resolveCoverModuleUri(cur);
    if (next != null) void resolveCoverModuleUri(next);
  }, [list]);

  // Pin selected cover
  useEffect(() => {
    if (pinned == null) return;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    animatingRef.current = false;
    fade.setValue(0);
    frontIsA.current = true;
    setAMod(pinned);
    setBMod(null);
    const idx = list.indexOf(pinned);
    indexRef.current = idx >= 0 ? idx : 0;
  }, [pinned, list, fade]);

  // Reset when module list changes (and not pinned)
  useEffect(() => {
    if (pinned != null) return;
    indexRef.current = 0;
    frontIsA.current = true;
    fade.setValue(0);
    setAMod(list[0] ?? null);
    setBMod(null);
  }, [list, pinned, fade]);

  useEffect(() => {
    if (pinned != null || list.length < 2) return;

    let cancelled = false;

    const scheduleNext = (delay: number) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (cancelled || animatingRef.current) return;
        const nextIdx = (indexRef.current + 1) % list.length;
        const nextMod = list[nextIdx];
        if (nextMod == null) return;

        // Précharge l’image d’après encore
        const lookahead = list[(nextIdx + 1) % list.length];
        if (lookahead != null) void resolveCoverModuleUri(lookahead);

        animatingRef.current = true;
        if (frontIsA.current) {
          setBMod(nextMod);
          fade.setValue(0);
          Animated.timing(fade, {
            toValue: 1,
            duration: fadeMs,
            easing: Easing.bezier(0.4, 0.0, 0.2, 1),
            useNativeDriver: true,
          }).start(({ finished }) => {
            animatingRef.current = false;
            if (!finished || cancelled) return;
            frontIsA.current = false;
            indexRef.current = nextIdx;
            setAMod(nextMod);
            scheduleNext(holdMs);
          });
        } else {
          setAMod(nextMod);
          fade.setValue(1);
          Animated.timing(fade, {
            toValue: 0,
            duration: fadeMs,
            easing: Easing.bezier(0.4, 0.0, 0.2, 1),
            useNativeDriver: true,
          }).start(({ finished }) => {
            animatingRef.current = false;
            if (!finished || cancelled) return;
            frontIsA.current = true;
            indexRef.current = nextIdx;
            setBMod(nextMod);
            scheduleNext(holdMs);
          });
        }
      }, delay);
    };

    scheduleNext(holdMs + Math.max(0, phaseMs));

    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [list, pinned, holdMs, fadeMs, phaseMs, fade]);

  const opacityA = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });
  const opacityB = fade;

  return (
    <View
      style={[
        styles.wrap,
        fill ? styles.fill : null,
        { borderColor: `${accent}55` },
        style,
      ]}
    >
      <LinearGradient
        colors={[accent, accentSoft]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {aMod == null && bMod == null ? (
        <View style={styles.iconCenter} pointerEvents="none">
          <InvoraIcon name={icon} size={fill ? 28 : 18} color="#FFFFFF" variant="filled" />
        </View>
      ) : (
        <>
          <Layer module={aMod} opacity={opacityA} />
          <Layer module={bMod} opacity={opacityB} />
        </>
      )}
    </View>
  );
}

export const ZipCoverCarousel = memo(ZipCoverCarouselInner);

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.sm,
    overflow: 'hidden',
    borderWidth: 1,
    backgroundColor: '#121212',
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
    width: undefined,
    height: undefined,
    borderWidth: 0,
    borderRadius: 0,
  },
  iconCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
