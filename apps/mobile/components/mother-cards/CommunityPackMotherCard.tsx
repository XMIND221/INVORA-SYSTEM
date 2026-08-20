import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { OfficialPackLiveFields } from '@/components/mother-cards/OfficialPackMotherCard';
import { MotherCardInvoraMark } from '@/components/mother-cards/MotherCardInvoraMark';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import type { CommunityLayoutId, OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import { fonts } from '@/constants/theme';
import { hapticSelection } from '@/lib/haptics';
import { OVERLAY_INK, OVERLAY_TEXT_SHADOW } from '@/lib/mother-cards/overlay-contrast';
import { packMotherCardImageSource } from '@/lib/mother-cards/resolve-asset-uri';

type Props = {
  card: OfficialMotherCardMeta;
  imageUri: string;
  live?: OfficialPackLiveFields;
  themeColor?: string | null;
  themeSelectable?: boolean;
  onSelectTheme?: (color: string, name: string) => void;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero';
  maxHeight?: number;
  style?: StyleProp<ViewStyle>;
};

/** ZIP gold default */
const DEFAULT_GOLD = '#d4a64a';
const EMBER = '#c45a28';
/** Foreground ink ≈ ZIP foreground */
const INK = '#f5efe0';
/** Background shell */
const SHELL = '#0c0a12';
/** ZIP aspect-[4/5] → height = width * (5/4) */
const MAX_H = { xs: 280, sm: 360, md: 460, lg: 560, hero: 640 } as const;

function hexAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function hexLuminance(hex: string): number {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function resolveCommunityTheme(card: OfficialMotherCardMeta, themeColor?: string | null) {
  const packAccent = card.community?.accent ?? card.palette[0]?.value ?? DEFAULT_GOLD;
  const match = card.palette.find(
    (p) => p.value.toLowerCase() === (themeColor ?? '').trim().toLowerCase(),
  );
  const selected = match?.value ?? packAccent;
  const name = match?.name ?? card.palette[0]?.name ?? 'Thème';

  let accent = selected;
  if (hexLuminance(accent) < 0.18) {
    accent =
      card.palette.find((p) => {
        const L = hexLuminance(p.value);
        return L >= 0.35 && L <= 0.9;
      })?.value ?? packAccent;
  }

  return { accent, selected, name, gold: accent };
}

function liveTitle(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string {
  return live?.title?.trim() || card.category;
}

function liveEssence(card: OfficialMotherCardMeta): string {
  return card.community?.essence || card.tagline;
}

function liveSubtitle(card: OfficialMotherCardMeta): string {
  return card.community?.subtitle || card.ambiance;
}

/* ─── Signature chrome (ZIP InvoraSignature + Seal QR) ──────────────────── */

function InvoraLogo({ accent }: { accent: string }) {
  void accent;
  return <MotherCardInvoraMark size={38} variant="lockup" style={styles.logo} />;
}

function InvoraSerial({ serial }: { serial: string }) {
  return (
    <View style={styles.serial} pointerEvents="none">
      <Text style={styles.serialText}>INVORA SERIES · {serial}</Text>
    </View>
  );
}

function InvoraSeal({ accent, serial }: { accent: string; serial: string }) {
  return (
    <View style={styles.seal} pointerEvents="none">
      <InvoraSealQr serial={serial} accent={accent} size={48} />
    </View>
  );
}

function InvoraOverlay() {
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 12 }]} pointerEvents="none">
      {/* corner luminance (ZIP InvoraOverlay radials) */}
      <LinearGradient
        colors={['rgba(255,255,255,0.05)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.55, y: 0.45 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.35)']}
        start={{ x: 0.35, y: 0.4 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* fine inner stroke inset 6px */}
      <View style={styles.innerStroke} />
      {/* diagonal sheen */}
      <LinearGradient
        colors={['transparent', 'rgba(255,255,255,0.6)', 'transparent']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        locations={[0.3, 0.5, 0.7]}
        style={[StyleSheet.absoluteFill, { opacity: 0.06 }]}
      />
    </View>
  );
}

function PaletteDock({
  card,
  selected,
  selectable,
  onSelect,
}: {
  card: OfficialMotherCardMeta;
  selected: string;
  selectable?: boolean;
  onSelect?: (color: string, name: string) => void;
}) {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!selectable) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.06, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [selectable, pulse]);

  const swatches = (
    <View style={[styles.palette, selectable && styles.paletteSelectable]}>
      {card.palette.map((c) => {
        const active = c.value.toLowerCase() === selected.toLowerCase();
        const swatch = (
          <View
            style={[
              styles.swatch,
              selectable && styles.swatchSelectable,
              { backgroundColor: c.value },
              active && styles.swatchActive,
              active && { borderColor: INK },
            ]}
          >
            {active && selectable ? <View style={styles.swatchCheck} /> : null}
          </View>
        );
        if (!selectable || !onSelect) return <View key={c.name}>{swatch}</View>;
        return (
          <Pressable
            key={c.name}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Choisir le thème ${c.name}`}
            onPress={() => {
              hapticSelection();
              onSelect(c.value, c.name);
            }}
            style={({ pressed }) => [pressed && { opacity: 0.85 }]}
          >
            {swatch}
          </Pressable>
        );
      })}
    </View>
  );

  if (!selectable) return <View style={styles.paletteDock}>{swatches}</View>;
  return (
    <Animated.View style={[styles.paletteDock, styles.paletteRail, { transform: [{ scale: pulse }] }]}>
      <Text style={styles.paletteHint}>Touchez pour choisir</Text>
      {swatches}
    </Animated.View>
  );
}

function Scanlines() {
  return (
    <View style={[StyleSheet.absoluteFill, { opacity: 0.5 }]} pointerEvents="none">
      {Array.from({ length: 80 }).map((_, i) => (
        <View
          key={i}
          style={{
            height: 1,
            marginBottom: 2,
            backgroundColor: 'rgba(255,255,255,0.025)',
          }}
        />
      ))}
    </View>
  );
}

function OrbitRings({ accent }: { accent: string }) {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 40000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={styles.orbitWrap} pointerEvents="none">
      <Animated.View style={[styles.orbitOuter, { borderColor: hexAlpha(accent, 0.4), transform: [{ rotate }] }]}>
        <LinearGradient
          colors={['transparent', hexAlpha(accent, 0.3), 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <View style={[styles.orbitInner, { borderColor: hexAlpha(accent, 0.2) }]} />
    </View>
  );
}

function StampDots({ accent }: { accent: string }) {
  const pulse = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 1500, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <>
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        const cx = 110 * Math.cos(angle);
        const cy = 110 * Math.sin(angle);
        return (
          <Animated.View
            key={i}
            style={[
              styles.stampDot,
              {
                backgroundColor: accent,
                opacity: pulse,
                transform: [{ translateX: cx }, { translateY: cy }],
              },
            ]}
          />
        );
      })}
    </>
  );
}

/* ─── Layouts (ZIP MotherCard variants) ─────────────────────────────────── */

type LayoutProps = {
  card: OfficialMotherCardMeta;
  accent: string;
  title: string;
  essence: string;
  subtitle: string;
  imageSource: ImageSourcePropType | undefined;
};

function BgImage({
  source,
  opacity,
}: {
  source: ImageSourcePropType | undefined;
  opacity: number;
}) {
  if (source == null) return null;
  return (
    <Image
      source={source}
      style={[StyleSheet.absoluteFill, { opacity }]}
      resizeMode="cover"
    />
  );
}

function LayoutEditorial({ card, accent, title, essence, subtitle, imageSource }: LayoutProps) {
  return (
    <View style={styles.fill}>
      <BgImage source={imageSource} opacity={0.55} />
      <LinearGradient
        colors={[SHELL, hexAlpha(SHELL, 0.4), 'transparent']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={styles.editorialLeft}>
        <Text style={[styles.giantIndex, { color: hexAlpha(OVERLAY_INK, 0.9) }]}>{card.index}</Text>
        <View style={[styles.hairline, { backgroundColor: accent, width: 96 }]} />
        <Text style={styles.essenceSm}>« {essence} »</Text>
      </View>
      <View style={styles.editorialRight}>
        <View style={styles.verticalStack}>
          <Text style={[styles.monoTiny, { color: OVERLAY_INK, marginBottom: 12 }]}>{subtitle}</Text>
          <Text style={[styles.titleVertical, { color: INK }]}>{title}</Text>
        </View>
      </View>
      <View style={styles.editorialBL}>
        <Text style={styles.editionSig}>Édition Signature</Text>
      </View>
    </View>
  );
}

function LayoutManifesto({ card, accent, title, essence, subtitle, imageSource }: LayoutProps) {
  const words = title.split(/\s+/);
  return (
    <View style={styles.fill}>
      <BgImage source={imageSource} opacity={0.35} />
      <Scanlines />
      <LinearGradient
        colors={[hexAlpha(accent, 0.15), hexAlpha(SHELL, 0.6), hexAlpha(SHELL, 0.95)]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={styles.manifestoTop}>
        <Text style={[styles.monoTiny, { color: OVERLAY_INK }]}>No. {card.index} / 07</Text>
        <View style={{ marginTop: 20 }}>
          {words.map((w, i) => (
            <Text
              key={`${w}-${i}`}
              style={[
                styles.titleHero,
                { color: INK },
                i === 1 && { fontFamily: fonts.serifItalic, color: OVERLAY_INK },
              ]}
            >
              {w}
            </Text>
          ))}
        </View>
      </View>
      <View style={styles.manifestoQuote}>
        <View style={[styles.hairline, { backgroundColor: accent, width: 48, alignSelf: 'center' }]} />
        <Text style={[styles.essenceMd, { textAlign: 'center', marginVertical: 12 }]}>
          « {essence} »
        </Text>
        <View style={[styles.hairline, { backgroundColor: accent, width: 48, alignSelf: 'center' }]} />
      </View>
      <View style={styles.manifestoBottom}>
        <Text style={[styles.monoTiny, { color: OVERLAY_INK }]}>{subtitle}</Text>
      </View>
    </View>
  );
}

function LayoutPostcard({ card, accent, title, essence, subtitle, imageSource }: LayoutProps) {
  return (
    <View style={styles.fill}>
      <BgImage source={imageSource} opacity={0.9} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="pcRad" cx="50%" cy="30%" rx="65%" ry="70%">
            <Stop offset="0%" stopColor={SHELL} stopOpacity={0} />
            <Stop offset="85%" stopColor={SHELL} stopOpacity={0.85} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#pcRad)" />
      </Svg>
      <View style={styles.stampBadgeWrap} pointerEvents="none">
        <View style={[styles.stampBadge, { borderColor: hexAlpha(accent, 0.7) }]}>
          <Text style={[styles.monoMicro, { color: hexAlpha(OVERLAY_INK, 0.8) }]}>Quartier</Text>
          <Text style={[styles.stampIndex, { color: OVERLAY_INK }]}>{card.index}</Text>
          <Text style={[styles.monoNano, { color: hexAlpha(OVERLAY_INK, 0.6) }]}>2026</Text>
        </View>
      </View>
      <View style={styles.postcardBottom}>
        <Text style={[styles.monoTiny, { color: OVERLAY_INK, letterSpacing: 3.2 }]}>{subtitle}</Text>
        <Text style={[styles.titleItalicLg, { color: INK, marginTop: 12 }]}>{title}</Text>
        <View style={styles.postcardEssenceRow}>
          <View style={[styles.hairlineFlex, { backgroundColor: hexAlpha(accent, 0.4) }]} />
          <Text style={[styles.essenceXs, { color: hexAlpha(OVERLAY_INK, 0.8) }]}>« {essence} »</Text>
        </View>
      </View>
    </View>
  );
}

function LayoutGlobe({ card, accent, title, essence, subtitle, imageSource }: LayoutProps) {
  return (
    <View style={styles.fill}>
      <BgImage source={imageSource} opacity={0.5} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="glRad" cx="50%" cy="45%" rx="50%" ry="50%">
            <Stop offset="20%" stopColor={SHELL} stopOpacity={0} />
            <Stop offset="80%" stopColor={SHELL} stopOpacity={0.9} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#glRad)" />
      </Svg>
      <OrbitRings accent={accent} />
      <View style={styles.globeCenter}>
        <Text style={[styles.monoTiny, { color: OVERLAY_INK, letterSpacing: 4 }]}>{subtitle}</Text>
        <Text style={[styles.titleGlobe, { color: INK, marginTop: 16 }]}>{title}</Text>
        <Text style={[styles.essenceSm, { textAlign: 'center', marginTop: 16 }]}>« {essence} »</Text>
      </View>
      <View style={styles.globeBL}>
        <Text style={[styles.monoTiny, { color: OVERLAY_INK }]}>No. {card.index}</Text>
      </View>
    </View>
  );
}

function LayoutBlueprint({ card, accent, title, essence, subtitle, imageSource }: LayoutProps) {
  const essenceShort = essence.length > 22 ? `${essence.slice(0, 22)}…` : essence;
  return (
    <View style={styles.fill}>
      <BgImage source={imageSource} opacity={0.4} />
      <LinearGradient
        colors={[hexAlpha(SHELL, 0.6), hexAlpha(SHELL, 0.9)]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={[StyleSheet.absoluteFill, { opacity: 0.3 }]} pointerEvents="none">
        {Array.from({ length: 24 }).map((_, i) => (
          <View
            key={`h${i}`}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: i * 32,
              height: 1,
              backgroundColor: hexAlpha(accent, 0.3),
            }}
          />
        ))}
        {Array.from({ length: 16 }).map((_, i) => (
          <View
            key={`v${i}`}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: i * 32,
              width: 1,
              backgroundColor: hexAlpha(accent, 0.3),
            }}
          />
        ))}
      </View>
      <View style={styles.crosshair} pointerEvents="none">
        <View style={[styles.crossRing, { borderColor: hexAlpha(accent, 0.4) }]} />
        <View style={[styles.crossV, { backgroundColor: hexAlpha(accent, 0.4) }]} />
        <View style={[styles.crossH, { backgroundColor: hexAlpha(accent, 0.4) }]} />
      </View>
      <View style={styles.blueprintFig}>
        <Text style={[styles.monoTiny, { color: OVERLAY_INK }]}>FIG. {card.index} · SCHEMA</Text>
      </View>
      <View style={styles.blueprintTitle}>
        <Text style={[styles.monoTiny, { color: OVERLAY_INK, textAlign: 'right' }]}>{subtitle}</Text>
        <Text style={[styles.titleMd, { color: INK, textAlign: 'right', marginTop: 8 }]}>{title}</Text>
      </View>
      <View style={[styles.blueprintSheet, { borderTopColor: hexAlpha(accent, 0.3) }]}>
        <View style={styles.sheetCol}>
          <Text style={[styles.monoNano, { color: hexAlpha(OVERLAY_INK, 0.6) }]}>Type</Text>
          <Text style={[styles.monoXs, { color: INK, marginTop: 4 }]}>COOP · 05</Text>
        </View>
        <View style={styles.sheetCol}>
          <Text style={[styles.monoNano, { color: hexAlpha(OVERLAY_INK, 0.6) }]}>Essence</Text>
          <Text style={[styles.essenceXs, { color: INK, marginTop: 4 }]}>« {essenceShort} »</Text>
        </View>
      </View>
    </View>
  );
}

function LayoutStamp({ card, accent, title, essence, subtitle, imageSource }: LayoutProps) {
  return (
    <View style={styles.fill}>
      <BgImage source={imageSource} opacity={0.7} />
      <LinearGradient
        colors={[hexAlpha(accent, 0.2), 'transparent', hexAlpha(SHELL, 0.8)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={styles.stampCenter}>
        <View style={[styles.stampCircle, { borderColor: hexAlpha(accent, 0.6) }]}>
          <View style={[styles.stampInnerRing, { borderColor: hexAlpha(accent, 0.4) }]} />
          <StampDots accent={accent} />
          <View style={styles.stampCenterText}>
            <Text style={[styles.monoMicro, { color: hexAlpha(OVERLAY_INK, 0.8) }]}>Membre</Text>
            <Text style={[styles.stampGiant, { color: OVERLAY_INK }]}>{card.index}</Text>
            <Text style={[styles.monoMicro, { color: hexAlpha(OVERLAY_INK, 0.6) }]}>2026</Text>
          </View>
        </View>
      </View>
      <View style={styles.stampBottom}>
        <Text style={[styles.monoTiny, { color: OVERLAY_INK }]}>{subtitle}</Text>
        <Text style={[styles.titleMd, { color: INK, marginTop: 8 }]}>{title}</Text>
        <Text style={[styles.essenceXs, { color: hexAlpha(INK, 0.6), marginTop: 8 }]}>
          « {essence} »
        </Text>
      </View>
    </View>
  );
}

function LayoutRibbon({ card, accent, title, essence, subtitle, imageSource }: LayoutProps) {
  return (
    <View style={styles.fill}>
      <BgImage source={imageSource} opacity={0.75} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="rbRad" cx="50%" cy="20%" rx="40%" ry="30%">
            <Stop offset="0%" stopColor={accent} stopOpacity={0.3} />
            <Stop offset="70%" stopColor={accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#rbRad)" />
      </Svg>
      <View style={[styles.ribbon, { backgroundColor: hexAlpha(accent, 0.9) }]}>
        <Text style={styles.ribbonText}>Don · {card.index}</Text>
      </View>
      <View style={styles.ribbonQuote}>
        <View style={[styles.hairline, { backgroundColor: accent, width: 64 }]} />
        <Text style={[styles.titleItalicMd, { color: INK, marginVertical: 16 }]}>« {essence} »</Text>
        <View style={[styles.hairline, { backgroundColor: accent, width: 64 }]} />
      </View>
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.85)', '#000000']}
        locations={[0, 0.35, 1]}
        style={styles.ribbonBand}
      >
        <Text style={[styles.monoTiny, { color: OVERLAY_INK, letterSpacing: 3.2 }]}>{subtitle}</Text>
        <Text style={[styles.titleMd, { color: INK, marginTop: 8, maxWidth: '60%' }]}>{title}</Text>
      </LinearGradient>
    </View>
  );
}

function CommunityLayout(props: LayoutProps & { layoutId: CommunityLayoutId }) {
  switch (props.layoutId) {
    case 'editorial':
      return <LayoutEditorial {...props} />;
    case 'manifesto':
      return <LayoutManifesto {...props} />;
    case 'postcard':
      return <LayoutPostcard {...props} />;
    case 'globe':
      return <LayoutGlobe {...props} />;
    case 'blueprint':
      return <LayoutBlueprint {...props} />;
    case 'stamp':
      return <LayoutStamp {...props} />;
    case 'ribbon':
      return <LayoutRibbon {...props} />;
    default:
      return <LayoutEditorial {...props} />;
  }
}

/**
 * Mother Card officielle — pack Associations & Communautés (ZIP afrogalactique).
 * CardChrome · InvoraSignature · 7 layouts — aucun redesign.
 */
export function CommunityPackMotherCard({
  card,
  imageUri,
  live,
  themeColor,
  themeSelectable,
  onSelectTheme,
  size = 'md',
  maxHeight,
  style,
}: Props) {
  const { width: screenW } = useWindowDimensions();
  const community = card.community;
  const theme = resolveCommunityTheme(card, themeColor);

  const sidePad = size === 'hero' ? 28 : 40;
  const maxW = Math.max(240, screenW - sidePad);
  const widthCap = size === 'xs' ? 200 : size === 'hero' ? maxW : size === 'lg' ? 340 : 300;
  let width = Math.min(maxW, widthCap);
  let height = width * (5 / 4);
  const cap = maxHeight != null ? Math.min(MAX_H[size], maxHeight) : MAX_H[size];
  if (height > cap) {
    height = cap;
    width = height / (5 / 4);
  }

  const imageSource = useMemo((): ImageSourcePropType | undefined => {
    return packMotherCardImageSource(card.assetModule, imageUri);
  }, [card.assetModule, imageUri]);

  if (!community) {
    return <View style={[styles.shell, { width, height }, style]} />;
  }

  const { accent, selected } = theme;
  const title = liveTitle(card, live);
  const essence = liveEssence(card);
  const subtitle = liveSubtitle(card);

  return (
    <View style={[styles.shell, { width, height }, style]}>
      <View style={styles.artLayer} pointerEvents="box-none">
        <CommunityLayout
          layoutId={community.layoutId}
          card={card}
          accent={accent}
          title={title}
          essence={essence}
          subtitle={subtitle}
          imageSource={imageSource}
        />
      </View>
      <InvoraOverlay />
      <InvoraLogo accent={accent} />
      <InvoraSerial serial={card.serial} />
      <InvoraSeal accent={accent} serial={card.serial} />
      <PaletteDock
        card={card}
        selected={selected}
        selectable={themeSelectable}
        onSelect={onSelectTheme}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    alignSelf: 'center',
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: SHELL,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
  },
  artLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 22,
  },

  /* signature */
  logo: {
    position: 'absolute',
    left: 24,
    top: 24,
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoTip: {
    width: 20,
    height: 20,
    borderRadius: 5,
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  logoMark: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 4.2,
    textTransform: 'uppercase',
  },
  serial: {
    position: 'absolute',
    right: 24,
    top: 24,
    zIndex: 30,
  },
  serialText: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 2.6,
    textTransform: 'uppercase',
    color: hexAlpha(INK, 0.55),
  },
  seal: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    zIndex: 30,
  },
  innerStroke: {
    ...StyleSheet.absoluteFillObject,
    margin: 6,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },

  /* palette */
  paletteDock: {
    position: 'absolute',
    left: 16,
    bottom: 18,
    zIndex: 50,
    elevation: 12,
  },
  paletteRail: {
    alignItems: 'flex-start',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(245,239,224,0.28)',
    backgroundColor: 'rgba(12,10,18,0.55)',
  },
  paletteHint: {
    fontFamily: fonts.sansMedium,
    fontSize: 8,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: 'rgba(245,239,224,0.78)',
  },
  palette: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  paletteSelectable: { gap: 10 },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  swatchSelectable: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchActive: {
    borderWidth: 2.5,
    transform: [{ scale: 1.1 }],
  },
  swatchCheck: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: INK,
  },

  /* typography helpers */
  monoTiny: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
  },
  monoMicro: {
    fontFamily: fonts.sansMedium,
    fontSize: 8,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  monoNano: {
    fontFamily: fonts.sansMedium,
    fontSize: 7,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  monoXs: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
  },
  giantIndex: {
    fontFamily: fonts.serifItalic,
    fontSize: 120,
    lineHeight: 120,
  },
  titleHero: {
    fontFamily: fonts.serif,
    fontSize: 40,
    lineHeight: 38,
    letterSpacing: -0.4,
  },
  titleGlobe: {
    fontFamily: fonts.serif,
    fontSize: 44,
    lineHeight: 44,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  titleMd: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  titleItalicLg: {
    fontFamily: fonts.serifItalic,
    fontSize: 32,
    lineHeight: 34,
  },
  titleItalicMd: {
    fontFamily: fonts.serifItalic,
    fontSize: 26,
    lineHeight: 30,
  },
  titleVertical: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 32,
    textAlign: 'center',
  },
  essenceSm: {
    fontFamily: fonts.serifItalic,
    fontSize: 13,
    color: hexAlpha(INK, 0.7),
    maxWidth: 180,
    marginTop: 12,
  },
  essenceMd: {
    fontFamily: fonts.serifItalic,
    fontSize: 17,
    color: hexAlpha(INK, 0.8),
  },
  essenceXs: {
    fontFamily: fonts.serifItalic,
    fontSize: 12,
  },
  hairline: { height: 1 },
  hairlineFlex: { height: 1, flex: 1 },
  editionSig: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: hexAlpha(INK, 0.5),
  },

  /* editorial */
  editorialLeft: {
    position: 'absolute',
    left: 28,
    top: '28%',
    zIndex: 24,
  },
  editorialRight: {
    position: 'absolute',
    right: 8,
    top: 0,
    bottom: 0,
    zIndex: 24,
    justifyContent: 'center',
    width: 56,
  },
  verticalStack: {
    transform: [{ rotate: '90deg' }],
    width: 220,
    alignItems: 'center',
  },
  editorialBL: {
    position: 'absolute',
    left: 28,
    bottom: 28,
    zIndex: 24,
  },

  /* manifesto */
  manifestoTop: {
    position: 'absolute',
    left: 32,
    right: 32,
    top: 72,
    zIndex: 24,
  },
  manifestoQuote: {
    position: 'absolute',
    left: '10%',
    right: '10%',
    top: '52%',
    zIndex: 24,
    alignItems: 'center',
  },
  manifestoBottom: {
    position: 'absolute',
    left: 32,
    right: 128,
    bottom: 28,
    zIndex: 24,
  },

  /* postcard */
  stampBadgeWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 72,
    zIndex: 24,
    alignItems: 'center',
  },
  stampBadge: {
    borderWidth: 2,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    transform: [{ rotate: '6deg' }],
    alignItems: 'center',
    minWidth: 96,
  },
  stampIndex: {
    fontFamily: fonts.serifItalic,
    fontSize: 28,
  },
  postcardBottom: {
    position: 'absolute',
    left: 28,
    right: 128,
    bottom: 28,
    zIndex: 24,
  },
  postcardEssenceRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  /* globe */
  orbitWrap: {
    position: 'absolute',
    left: '50%',
    top: '45%',
    marginLeft: -144,
    marginTop: -144,
    width: 288,
    height: 288,
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitOuter: {
    width: 288,
    height: 288,
    borderRadius: 144,
    borderWidth: 1,
    overflow: 'hidden',
  },
  orbitInner: {
    position: 'absolute',
    width: 224,
    height: 224,
    borderRadius: 112,
    borderWidth: 1,
  },
  globeCenter: {
    position: 'absolute',
    left: 24,
    right: 24,
    top: '38%',
    zIndex: 24,
    alignItems: 'center',
  },
  globeBL: {
    position: 'absolute',
    left: 28,
    bottom: 28,
    zIndex: 24,
  },

  /* blueprint */
  crosshair: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -64,
    marginTop: -64,
    width: 128,
    height: 128,
    zIndex: 10,
  },
  crossRing: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 1,
  },
  crossV: {
    position: 'absolute',
    left: 63.5,
    top: 0,
    width: 1,
    height: 128,
  },
  crossH: {
    position: 'absolute',
    top: 63.5,
    left: 0,
    width: 128,
    height: 1,
  },
  blueprintFig: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 72,
    zIndex: 24,
    alignItems: 'center',
  },
  blueprintTitle: {
    position: 'absolute',
    right: 28,
    top: 96,
    zIndex: 24,
    maxWidth: '55%',
  },
  blueprintSheet: {
    position: 'absolute',
    left: 28,
    right: 128,
    bottom: 28,
    zIndex: 24,
    borderTopWidth: 1,
    paddingTop: 12,
    flexDirection: 'row',
    gap: 12,
  },
  sheetCol: { flex: 1 },

  /* stamp */
  stampCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '30%',
    zIndex: 24,
    alignItems: 'center',
  },
  stampCircle: {
    width: 224,
    height: 224,
    borderRadius: 112,
    borderWidth: 2,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stampInnerRing: {
    ...StyleSheet.absoluteFillObject,
    margin: 12,
    borderRadius: 100,
    borderWidth: 1,
  },
  stampDot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  stampCenterText: { alignItems: 'center', paddingHorizontal: 16 },
  stampGiant: {
    fontFamily: fonts.serifItalic,
    fontSize: 48,
    marginVertical: 4,
  },
  stampBottom: {
    position: 'absolute',
    left: 28,
    right: 128,
    bottom: 28,
    zIndex: 24,
  },

  /* ribbon */
  ribbon: {
    position: 'absolute',
    alignSelf: 'center',
    top: 88,
    left: '15%',
    right: '15%',
    zIndex: 20,
    paddingVertical: 6,
    paddingHorizontal: 24,
    transform: [{ rotate: '-3deg' }],
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  ribbonText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 9,
    letterSpacing: 3.2,
    textTransform: 'uppercase',
    color: '#000000',
  },
  ribbonQuote: {
    position: 'absolute',
    left: 32,
    right: 32,
    top: '42%',
    zIndex: 24,
  },
  ribbonBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 24,
    paddingTop: 64,
    paddingBottom: 28,
    paddingHorizontal: 32,
  },
});
