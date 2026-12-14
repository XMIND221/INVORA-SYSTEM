import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { LogoGlint, useBreath } from '@/components/ux/LogoGlint';
import type { SubcategoryFamily } from '@/lib/event-subcategory-families';
import { createFamilyCover } from '@/lib/create-family-covers';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import { hapticLight, hapticSelection } from '@/lib/haptics';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  families: SubcategoryFamily[];
  /** Libellé du type déjà choisi par famille (id → libellé), pour le rappeler sous la carte. */
  selectedByFamily: Record<string, string | undefined>;
  onOpenFamily: (family: SubcategoryFamily) => void;
};

const GAP = 12;
/** Hauteur réservée sous la carte : compteur, types, vignettes, bouton. */
const INFO_H = 168;

/**
 * Étape 1 — carrousel plein cadre : une grande couverture à la fois, les voisines dépassent sur les côtés,
 * vignettes pour sauter d'un univers à l'autre. Tout tient à l'écran, sans défilement vertical.
 */
export function CreateCategoryCarousel({ families, selectedByFamily, onOpenFamily }: Props) {
  useTheme();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [active, setActive] = useState(0);
  const scrollRef = useRef<{ scrollTo: (o: { x: number; animated: boolean }) => void } | null>(null);
  const x = useRef(new Animated.Value(0)).current;

  const card = useMemo(() => {
    if (!box.w || !box.h) return 0;
    const byWidth = box.w - 64;
    const byHeight = box.h - INFO_H;
    return Math.max(150, Math.min(byWidth, byHeight, 440));
  }, [box]);
  const step = card + GAP;
  const sidePad = Math.max(0, (box.w - card) / 2);

  const current = families[active] ?? families[0];
  const cover = current ? createFamilyCover(current.id) : undefined;
  const picked = current ? selectedByFamily[current.id] : undefined;

  function onLayout(e: LayoutChangeEvent) {
    const { width, height } = e.nativeEvent.layout;
    if (Math.abs(width - box.w) > 1 || Math.abs(height - box.h) > 1) setBox({ w: width, h: height });
  }

  function onScrollIndex(e: NativeSyntheticEvent<NativeScrollEvent>) {
    if (!step) return;
    const i = Math.max(0, Math.min(families.length - 1, Math.round(e.nativeEvent.contentOffset.x / step)));
    if (i !== active) {
      setActive(i);
      hapticSelection();
    }
  }

  function goTo(i: number) {
    scrollRef.current?.scrollTo({ x: i * step, animated: true });
    setActive(i);
    hapticLight();
  }

  function open(i: number) {
    const family = families[i];
    if (!family) return;
    if (i !== active) {
      goTo(i);
      return;
    }
    hapticLight();
    onOpenFamily(family);
  }

  const kicker = current
    ? `${String(active + 1).padStart(2, '0')} / ${String(families.length).padStart(2, '0')} · ${current.variants.length} TYPE${current.variants.length > 1 ? 'S' : ''}`
    : '';
  const typesLine = current ? current.variants.map((v) => v.label).join(' · ') : '';

  return (
    <View style={styles.wrap} onLayout={onLayout}>
      {/* Lueur de la couverture active, derrière tout */}
      {cover ? (
        <LinearGradient
          key={current?.id}
          colors={['transparent', `${cover.glow}40`, `${cover.glow}26`, 'transparent']}
          locations={[0, 0.35, 0.65, 1]}
          style={styles.glow}
          pointerEvents="none"
        />
      ) : null}

      {card > 0 ? (
        <>
          <Animated.ScrollView
            ref={scrollRef as never}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={step}
            snapToAlignment="start"
            decelerationRate="fast"
            disableIntervalMomentum
            contentContainerStyle={{ paddingHorizontal: sidePad, gap: GAP, alignItems: 'center' }}
            style={{ flexGrow: 0, height: card + 8 }}
            scrollEventThrottle={16}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], {
              useNativeDriver: true,
              listener: onScrollIndex,
            })}
          >
            {families.map((family, i) => {
              const fc = createFamilyCover(family.id);
              const range = [(i - 1) * step, i * step, (i + 1) * step];
              const scale = x.interpolate({ inputRange: range, outputRange: [0.9, 1, 0.9], extrapolate: 'clamp' });
              const opacity = x.interpolate({ inputRange: range, outputRange: [0.55, 1, 0.55], extrapolate: 'clamp' });
              const chosen = Boolean(selectedByFamily[family.id]);
              return (
                <Animated.View key={family.id} style={{ width: card, height: card, transform: [{ scale }], opacity }}>
                  {/* La couverture et le bouton symbole sont deux boutons voisins, jamais l'un dans l'autre. */}
                  <View style={styles.card}>
                  <Pressable
                    onPress={() => open(i)}
                    style={({ pressed }) => [StyleSheet.absoluteFill, pressed && { opacity: 0.92 }]}
                    accessibilityRole="button"
                    accessibilityLabel={`${family.label}, ${family.variants.length} type${family.variants.length > 1 ? 's' : ''}`}
                  >
                    {fc ? (
                      <Image source={fc.cover} style={{ position: 'absolute', top: 0, left: 0, width: card, height: card }} resizeMode="cover" />
                    ) : (
                      <View style={[StyleSheet.absoluteFill, styles.cardFallback]}>
                        <Text style={styles.cardFallbackText}>{family.label}</Text>
                      </View>
                    )}
                    <LinearGradient
                      colors={['transparent', 'rgba(8,6,12,0.55)']}
                      locations={[0.62, 1]}
                      style={StyleSheet.absoluteFill}
                      pointerEvents="none"
                    />
                    {chosen ? (
                      <View style={styles.chosen}>
                        <InvoraIcon name="checkmark" size={12} color="#FFFFFF" />
                        <Text style={styles.chosenText}>Choisi</Text>
                      </View>
                    ) : null}
                  </Pressable>
                    <View style={styles.cardFoot} pointerEvents="box-none">
                      <LogoButton active={i === active} onPress={() => open(i)} />
                    </View>
                  </View>
                </Animated.View>
              );
            })}
          </Animated.ScrollView>

          <View style={styles.info}>
            <Text style={styles.kicker}>{kicker}</Text>
            <Text style={styles.types} numberOfLines={1}>
              {picked ? `Votre choix · ${picked}` : typesLine}
            </Text>

            <View style={styles.thumbs}>
              {families.map((family, i) => {
                const fc = createFamilyCover(family.id);
                const on = i === active;
                return (
                  <PressableClean
                    key={family.id}
                    onPress={() => goTo(i)}
                    hitSlop={4}
                    style={[styles.thumb, on && styles.thumbOn]}
                    accessibilityRole="button"
                    accessibilityLabel={family.label}
                  >
                    {fc ? <Image source={fc.mini} style={styles.thumbImg} /> : null}
                  </PressableClean>
                );
              })}
            </View>

            <CtaButton
              label={current ? (current.variants.length > 1 ? `Voir les ${current.variants.length} types` : 'Voir le type') : 'Choisir'}
              icon={<InvoraIcon name="arrow-forward" size={16} color={colors.textOnAccent} />}
              onPress={() => open(active)}
              variant="braise"
              size="lg"
            />
          </View>
        </>
      ) : null}
    </View>
  );
}

/** Symbole INVORA en bouton : onde lumineuse en boucle sur la carte active, enfoncement au toucher. */
function LogoButton({ active, onPress }: { active: boolean; onPress: () => void }) {
  const wave = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;
  const breath = useBreath(active);

  useEffect(() => {
    if (!active) {
      wave.stopAnimation();
      wave.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wave, { toValue: 1, duration: 1600, useNativeDriver: true }),
        Animated.delay(400),
      ]),
    );
    wave.setValue(0);
    loop.start();
    return () => loop.stop();
  }, [active, wave]);

  function to(v: number) {
    Animated.spring(press, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 8 }).start();
  }

  const ring = (delayShare: number) => ({
    opacity: wave.interpolate({
      inputRange: [0, delayShare, 1],
      outputRange: [0, 0.28, 0],
      extrapolate: 'clamp' as const,
    }),
    transform: [
      {
        scale: wave.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5 - delayShare * 0.2] }),
      },
    ],
  });

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => to(0.86)}
      onPressOut={() => to(1)}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel="Choisir cet univers"
    >
      <Animated.View
        style={[
          styles.logoHalo,
          { opacity: wave.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.12, 0.3, 0.12] }) },
        ]}
        pointerEvents="none"
      />
      <Animated.View style={[styles.logoRing, ring(0.15)]} pointerEvents="none" />
      <Animated.View style={[styles.logoRing, ring(0.45)]} pointerEvents="none" />
      <Animated.View style={[styles.logoBtn, { transform: [{ scale: Animated.multiply(press, breath) }] }]}>
        <LinearGradient
          colors={['rgba(255,255,255,0.45)', 'rgba(185,166,247,0.3)', 'rgba(255,255,255,0.08)', 'rgba(185,166,247,0.25)']}
          locations={[0, 0.35, 0.65, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.logoBorder}
        >
          <LinearGradient
            colors={['rgba(43,34,66,0.78)', 'rgba(18,13,28,0.78)']}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={styles.logoCore}
          >
            <View style={styles.logoShine} pointerEvents="none" />
            {active ? <LogoGlint size={48} delay={600} /> : null}
            <Image source={INVORA_BRAND.symbole} style={styles.cardLogo} resizeMode="contain" accessible={false} />
          </LinearGradient>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

const styles = createThemedStyles(() => ({
  /** Déborde du padding du sélecteur : les cartes voisines touchent les bords de l'écran. */
  wrap: { flex: 1, minHeight: 0, justifyContent: 'center', gap: 18, marginHorizontal: -12, overflow: 'hidden' },
  glow: { ...StyleSheet.absoluteFill },
  card: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 26,
    backgroundColor: colors.surfaceInverse,
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  cardFallback: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  cardFallbackText: { fontFamily: fonts.displaySemiBold, fontSize: 22, color: colors.textOnInverse, textAlign: 'center' },
  chosen: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(16,12,22,0.72)',
  },
  chosenText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: '#FFFFFF' },
  cardFoot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  /** Le symbole INVORA seul, présenté comme un bouton rond (verre sombre). */
  /** Bouton symbole : anneau dégradé lavande/blanc, cœur verre sombre, halo qui respire. */
  logoBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  logoBorder: { flex: 1, borderRadius: 25, padding: 1 },
  logoCore: { flex: 1, borderRadius: 24, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logoShine: {
    position: 'absolute',
    top: 0,
    left: 6,
    right: 6,
    height: '45%',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  logoHalo: {
    position: 'absolute',
    top: -8,
    left: -8,
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: 'rgba(185,166,247,0.18)',
  },
  logoRing: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(214,204,255,0.6)',
  },
  cardLogo: { height: 26, width: 26, opacity: 0.92 },
  info: { gap: 10, paddingHorizontal: 16 },
  kicker: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.8,
    color: colors.accentText,
    textAlign: 'center',
  },
  types: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
  thumbs: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginVertical: 2 },
  thumb: {
    width: 32,
    height: 32,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    opacity: 0.55,
  },
  thumbOn: { borderColor: colors.accent, opacity: 1, transform: [{ scale: 1.08 }] },
  thumbImg: { width: '100%', height: '100%' },
}));
