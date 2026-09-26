import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  type ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { INVORA_BRAND, INVORA_BRAND_COLORS } from '@/lib/invora-brand-assets';
import { fonts } from '@/constants/theme';

export type OpeningFamily =
  | 'mariage'
  | 'bapteme'
  | 'anniversaire'
  | 'prestige'
  | 'business'
  | 'culture'
  | 'communaute'
  | 'education'
  | 'institution';

const OPENING_PACKS: Record<OpeningFamily, ImageSourcePropType[]> = {
  mariage: [
    require('@/assets/reveals/mariage/01-oriental.png'),
    require('@/assets/reveals/mariage/02-olive-lac.png'),
    require('@/assets/reveals/mariage/03-verre-givre.png'),
    require('@/assets/reveals/mariage/04-arche-couple.png'),
    require('@/assets/reveals/mariage/05-panneau-sunset.png'),
  ],
  bapteme: [
    require('@/assets/reveals/bapteme/01-celeste.png'),
    require('@/assets/reveals/bapteme/02-jardin-eau.png'),
    require('@/assets/reveals/bapteme/03-arche-bois.png'),
  ],
  anniversaire: [
    require('@/assets/reveals/anniversaire/01-hollywood.png'),
    require('@/assets/reveals/anniversaire/02-street.png'),
    require('@/assets/reveals/anniversaire/03-disco.png'),
    require('@/assets/reveals/anniversaire/04-or-creme.png'),
    require('@/assets/reveals/anniversaire/05-vip-lounge.png'),
  ],
  prestige: [
    require('@/assets/reveals/prestige/01-gala-table.png'),
    require('@/assets/reveals/prestige/02-coffre.png'),
    require('@/assets/reveals/prestige/03-lobby.png'),
    require('@/assets/reveals/prestige/04-jardin.png'),
    require('@/assets/reveals/prestige/05-cosmos.png'),
  ],
  business: [
    require('@/assets/reveals/business/01-penthouse.png'),
    require('@/assets/reveals/business/02-reseau.png'),
    require('@/assets/reveals/business/03-cite-or.png'),
    require('@/assets/reveals/business/04-command.png'),
    require('@/assets/reveals/business/05-boardroom.png'),
    require('@/assets/reveals/business/06-auditorium.png'),
    require('@/assets/reveals/business/07-podium.png'),
  ],
  culture: [
    require('@/assets/reveals/culture/01-scene.png'),
    require('@/assets/reveals/culture/02-trone.png'),
    require('@/assets/reveals/culture/03-jardin-nuit.png'),
    require('@/assets/reveals/culture/04-rooftop.png'),
    require('@/assets/reveals/culture/05-galerie-urbaine.png'),
    require('@/assets/reveals/culture/06-musee.png'),
  ],
  communaute: [
    require('@/assets/reveals/communaute/01-conseil.png'),
    require('@/assets/reveals/communaute/02-amphitheatre.png'),
    require('@/assets/reveals/communaute/03-cercle.png'),
  ],
  education: [
    require('@/assets/reveals/education/01-campus.png'),
    require('@/assets/reveals/education/02-diplome.png'),
  ],
  institution: [
    require('@/assets/reveals/institution/01-embleme.png'),
    require('@/assets/reveals/institution/02-inauguration.png'),
    require('@/assets/reveals/institution/03-conseil.png'),
  ],
};

type Props = {
  family: OpeningFamily;
  onComplete: () => void;
  guestLabel?: string | null;
};

const CHROMA_PALETTE = [
  '#F6DE8B',
  '#EE8F5F',
  '#E4703A',
  '#D4AF37',
  '#C9A0E8',
  '#7AB8E8',
  '#6EE7C5',
  '#F6DE8B',
] as const;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    Number.parseInt(h.slice(0, 2), 16),
    Number.parseInt(h.slice(2, 4), 16),
    Number.parseInt(h.slice(4, 6), 16),
  ];
}

function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const u = Math.max(0, Math.min(1, t));
  const r = Math.round(ar + (br - ar) * u);
  const g = Math.round(ag + (bg - ag) * u);
  const bl = Math.round(ab + (bb - ab) * u);
  return `#${[r, g, bl].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}

function chromaAt(progress: number): string {
  const n = CHROMA_PALETTE.length - 1;
  const scaled = ((progress % 1) + 1) % 1 * n;
  const i = Math.min(n - 1, Math.floor(scaled));
  return mixHex(CHROMA_PALETTE[i]!, CHROMA_PALETTE[i + 1]!, scaled - i);
}

/**
 * Opening cinématique — image d’abord, sceau ensuite.
 */
export function OpeningReveal({ family, onComplete, guestLabel }: Props) {
  const insets = useSafeAreaInsets();
  const finished = useRef(false);
  const rootOpacity = useRef(new Animated.Value(1)).current;
  const veilOpacity = useRef(new Animated.Value(1)).current;
  const artOpacity = useRef(new Animated.Value(0)).current;
  const artScale = useRef(new Animated.Value(1.08)).current;
  const flareOpacity = useRef(new Animated.Value(0)).current;
  const flareScale = useRef(new Animated.Value(0.55)).current;
  const uiOpacity = useRef(new Animated.Value(0)).current;
  const uiTranslate = useRef(new Animated.Value(28)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const chroma = useRef(new Animated.Value(0)).current;
  const [leaving, setLeaving] = useState(false);
  const [ctaReady, setCtaReady] = useState(false);
  const [sealTint, setSealTint] = useState<string>(CHROMA_PALETTE[0]);

  const pack = OPENING_PACKS[family];
  const source = useMemo(
    () => pack[Math.floor(Math.random() * pack.length)]!,
    [pack],
  );

  const guestParts = useMemo(() => {
    if (!guestLabel) return null;
    if (guestLabel.startsWith('Bienvenue ')) {
      return {
        kicker: 'Bienvenue',
        name: guestLabel.slice('Bienvenue '.length),
      };
    }
    return { kicker: null as string | null, name: guestLabel };
  }, [guestLabel]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(veilOpacity, {
        toValue: 0,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(artOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(artScale, {
          toValue: 1,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(artScale, {
          toValue: 1.06,
          duration: 12000,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.parallel([
        Animated.timing(flareOpacity, {
          toValue: 0.85,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(flareScale, {
          toValue: 1.05,
          duration: 280,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(flareOpacity, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(flareScale, {
          toValue: 1.45,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    const ctaTimer = setTimeout(() => {
      setCtaReady(true);
      Animated.parallel([
        Animated.timing(uiOpacity, {
          toValue: 1,
          duration: 650,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(uiTranslate, {
          toValue: 0,
          duration: 750,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 1100);

    const orbitLoop = Animated.loop(
      Animated.timing(orbit, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    orbitLoop.start();

    const chromaListener = chroma.addListener(({ value }) => {
      setSealTint(chromaAt(value));
    });
    const chromaLoop = Animated.loop(
      Animated.timing(chroma, {
        toValue: 1,
        duration: 7500,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: false,
      }),
    );
    chromaLoop.start();

    return () => {
      clearTimeout(ctaTimer);
      orbitLoop.stop();
      chromaLoop.stop();
      chroma.removeListener(chromaListener);
    };
  }, [
    artOpacity,
    artScale,
    chroma,
    flareOpacity,
    flareScale,
    orbit,
    uiOpacity,
    uiTranslate,
    veilOpacity,
  ]);

  const finish = useCallback(() => {
    if (finished.current || leaving || !ctaReady) return;
    finished.current = true;
    setLeaving(true);

    Animated.parallel([
      Animated.timing(uiOpacity, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.timing(artScale, {
        toValue: 1.18,
        duration: 900,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(artOpacity, {
        toValue: 0.35,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(veilOpacity, {
        toValue: 1,
        duration: 550,
        delay: 280,
        useNativeDriver: true,
      }),
      Animated.timing(rootOpacity, {
        toValue: 0,
        duration: 420,
        delay: 500,
        useNativeDriver: true,
      }),
    ]).start(({ finished: ok }) => {
      if (ok) onComplete();
    });
  }, [
    artOpacity,
    artScale,
    ctaReady,
    leaving,
    onComplete,
    rootOpacity,
    uiOpacity,
    veilOpacity,
  ]);

  const orbitRotate = orbit.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View style={[styles.root, { opacity: rootOpacity }]}>
      <Animated.View
        style={[
          styles.artWrap,
          { opacity: artOpacity, transform: [{ scale: artScale }] },
        ]}
      >
        <Image
          source={source}
          style={styles.art}
          contentFit="cover"
          cachePolicy="memory-disk"
          priority="high"
          transition={0}
        />
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.flare,
          {
            opacity: flareOpacity,
            transform: [{ scale: flareScale }],
            backgroundColor: `${sealTint}73`,
          },
        ]}
      />

      <LinearGradient
        colors={['transparent', 'rgba(12,12,15,0.35)', 'rgba(12,12,15,0.88)']}
        locations={[0.42, 0.68, 1]}
        style={styles.vignette}
        pointerEvents="none"
      />

      <Animated.View
        pointerEvents="none"
        style={[styles.veil, { opacity: veilOpacity }]}
      />

      <Animated.View
        style={[
          styles.ui,
          {
            paddingBottom: insets.bottom + 28,
            opacity: uiOpacity,
            transform: [{ translateY: uiTranslate }],
          },
        ]}
        pointerEvents={ctaReady && !leaving ? 'auto' : 'none'}
      >
        {guestParts ? (
          <View style={styles.guestBlock}>
            {guestParts.kicker ? (
              <Text style={styles.guestKicker}>{guestParts.kicker}</Text>
            ) : null}
            <Text style={styles.guestName}>{guestParts.name}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={finish}
          disabled={!ctaReady || leaving}
          style={styles.sealPress}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir mon accès"
        >
          <Animated.View
            style={[
              styles.sealOrbit,
              {
                borderColor: `${sealTint}99`,
                transform: [{ rotate: orbitRotate }],
              },
            ]}
          />
          <Image
            source={INVORA_BRAND.symboleNoir}
            style={[styles.sealMark, { tintColor: sealTint }]}
            contentFit="contain"
            cachePolicy="memory-disk"
            priority="high"
            transition={0}
          />
        </Pressable>

        <Text style={styles.hint}>Touchez le logo pour révéler votre accès</Text>
      </Animated.View>
    </Animated.View>
  );
}

export function resolveOpeningFamily(
  title: string | null | undefined,
): OpeningFamily | null {
  const t = title ?? '';
  if (/\b(mariage|wedding|mariés|maries|mariée|mariee)\b/i.test(t)) return 'mariage';
  if (/\b(baptême|bapteme|baptism|christening)\b/i.test(t)) return 'bapteme';
  if (/\b(anniversaire|birthday|anniv)\b/i.test(t)) return 'anniversaire';
  if (
    /prestige\s*priv/i.test(t) ||
    /\b(prestige|vvip|cercle\s+exclusif|private\s+access|gala\s+priv)\b/i.test(t)
  ) {
    return 'prestige';
  }
  if (
    /\b(business|professionnel|professionnelle|corporate|conférence|conference|séminaire|seminaire|summit|networking)\b/i.test(
      t,
    ) ||
    /business\s*pro/i.test(t)
  ) {
    return 'business';
  }
  if (
    /culture\s*&\s*tradition/i.test(t) ||
    /culture\s+tradition/i.test(t) ||
    /\b(culture|tradition|héritage|heritage|folklore|ancestral|africain|africaine|patrimoine)\b/i.test(t)
  ) {
    return 'culture';
  }
  if (
    /association\s*(et|&)?\s*communaut/i.test(t) ||
    /\b(association|associations|communauté|communaute|communautaire|ong|solidarité|solidarite|bénévolat|benevolat|collectif)\b/i.test(
      t,
    )
  ) {
    return 'communaute';
  }
  if (
    /éducation\s*(et|&)?\s*jeunesse/i.test(t) ||
    /education\s*(et|&)?\s*jeunesse/i.test(t) ||
    /\b(éducation|education|jeunesse|scolaire|étudiant|etudiant|étudiants|etudiants|campus|université|universite|graduation|diplôme|diplome)\b/i.test(
      t,
    )
  ) {
    return 'education';
  }
  if (
    /institution\s*offic/i.test(t) ||
    /institutions?\s*offic/i.test(t) ||
    /\b(institution|institutions|officiel|officielle|officiels|officielles|diplomatique|diplomatie|cérémonie\s+officielle|ceremonie\s+officielle|protocole|gouvernemental|gouvernementale)\b/i.test(
      t,
    )
  ) {
    return 'institution';
  }
  return null;
}

/** @deprecated */
export function isMariageRevealEvent(title: string | null | undefined): boolean {
  return resolveOpeningFamily(title) === 'mariage';
}

/** @deprecated */
export function MariageReveal(props: Omit<Props, 'family'>) {
  return <OpeningReveal family="mariage" {...props} />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: INVORA_BRAND_COLORS.noir,
  },
  artWrap: {
    ...StyleSheet.absoluteFillObject,
  },
  art: {
    width: '100%',
    height: '100%',
  },
  flare: {
    position: 'absolute',
    width: '140%',
    height: '70%',
    left: '-20%',
    top: '12%',
    borderRadius: 999,
  },
  vignette: {
    ...StyleSheet.absoluteFillObject,
  },
  veil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: INVORA_BRAND_COLORS.noir,
  },
  ui: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    paddingTop: 40,
    alignItems: 'center',
    gap: 14,
  },
  guestBlock: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  guestKicker: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 3.2,
    textTransform: 'uppercase',
    color: 'rgba(255,248,238,0.78)',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
  guestName: {
    fontFamily: fonts.sans,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 0.4,
    color: '#FFF8EE',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.85)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 16,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.8,
    lineHeight: 18,
    textTransform: 'uppercase',
    color: 'rgba(255,248,238,0.94)',
    textAlign: 'center',
    maxWidth: 260,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
  sealPress: {
    width: 118,
    height: 118,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealOrbit: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  sealMark: {
    width: 96,
    height: 96,
    backgroundColor: 'transparent',
  },
});
