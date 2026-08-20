import { useEffect, useId, useRef } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Circle,
  Defs,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
  TextPath,
} from 'react-native-svg';
import type { OfficialPackLiveFields } from '@/components/mother-cards/OfficialPackMotherCard';
import { MotherCardInvoraMark } from '@/components/mother-cards/MotherCardInvoraMark';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import type { OfficialMotherCardMeta, PrestigeVariant } from '@/lib/mother-cards/types';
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

const DEFAULT_GOLD = '#d4af37';
const IVORY = '#f5efe0';
/** ZIP aspect-[3/4] → height = width * (4/3) */
const MAX_H = { xs: 280, sm: 360, md: 460, lg: 560, hero: 640 } as const;

const OVERLAY: Record<
  PrestigeVariant,
  { colors: [string, string, string]; locations?: [number, number, number] }
> = {
  gala: {
    colors: ['rgba(0,0,0,0.30)', 'rgba(0,0,0,0.40)', 'rgba(0,0,0,0.90)'],
  },
  diner: {
    colors: ['rgba(0,0,0,0.70)', 'rgba(0,0,0,0.40)', 'rgba(0,0,0,0.80)'],
  },
  vip: {
    colors: ['rgba(0,0,0,0.40)', 'rgba(59,7,100,0.30)', 'rgba(0,0,0,0.85)'],
  },
  reception: {
    colors: ['rgba(0,0,0,0.30)', 'rgba(0,0,0,0.20)', 'rgba(0,0,0,0.85)'],
  },
  cocktail: {
    colors: ['rgba(0,0,0,0.20)', 'rgba(0,0,0,0.40)', 'rgba(0,0,0,0.90)'],
  },
  club: {
    colors: ['rgba(0,0,0,0.70)', 'rgba(0,0,0,0.50)', 'rgba(0,0,0,0.90)'],
  },
  rencontre: {
    colors: ['rgba(0,0,0,0.40)', 'rgba(0,0,0,0.20)', 'rgba(0,0,0,0.85)'],
  },
};

const VARIANT_BY_ID: Record<string, PrestigeVariant> = {
  'gala-prive': 'gala',
  'diner-prive': 'diner',
  'soiree-vip': 'vip',
  'reception-privee': 'reception',
  'cocktail-prive': 'cocktail',
  'club-prive': 'club',
  'rencontre-exclusive': 'rencontre',
};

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

function resolvePrestigeVariant(card: OfficialMotherCardMeta): PrestigeVariant {
  return card.prestige?.variant ?? VARIANT_BY_ID[card.id] ?? 'gala';
}

function resolvePrestigeTheme(card: OfficialMotherCardMeta, themeColor?: string | null) {
  const packAccent = card.prestige?.accent ?? card.palette[0]?.value ?? DEFAULT_GOLD;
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

  return {
    gold: accent,
    accent,
    selected,
    name,
  };
}

function liveTitle(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string {
  return live?.title?.trim() || card.category;
}

function liveTagline(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string {
  const base = card.tagline;
  const org = live?.organizer?.trim();
  if (!org) return base;
  return `${base} · ${org}`;
}

function liveMotif(card: OfficialMotherCardMeta): string {
  return card.prestige?.motif || card.ambiance;
}

function ctaLabel(card: OfficialMotherCardMeta, variant: PrestigeVariant): string {
  if (card.prestige?.ctaLabel) return card.prestige.ctaLabel;
  switch (variant) {
    case 'gala':
      return 'Lever le rideau';
    case 'diner':
      return 'Réserver';
    case 'vip':
      return 'Entrer';
    case 'reception':
      return 'Confirmer';
    case 'cocktail':
      return 'Rejoindre';
    case 'club':
      return 'Carte';
    case 'rencontre':
      return 'Ouvrir';
  }
}

/* ─── Shared chrome (ZIP Shell atoms) ───────────────────────────────────── */

function InvoraBrand({
  serial,
  accent,
  gold,
}: {
  serial: string;
  accent: string;
  gold: string;
}) {
  void accent;
  void gold;
  return (
    <MotherCardInvoraMark size={40} variant="lockup" serial={serial} style={styles.brand} />
  );
}

function InvoraQR({ serial, accent }: { serial: string; accent: string }) {
  return (
    <View style={styles.qrWrap} pointerEvents="none">
      <InvoraSealQr serial={serial} accent={accent} size={48} variant="scan" />
    </View>
  );
}

function InvoraGrain({ uid }: { uid: string }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.grainTint} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`${uid}-vig`} cx="50%" cy="50%" rx="70%" ry="70%">
            <Stop offset="55%" stopColor="#000" stopOpacity={0} />
            <Stop offset="100%" stopColor="#000" stopOpacity={0.45} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${uid}-vig)`} />
      </Svg>
    </View>
  );
}

function Frame({ accent }: { accent: string }) {
  const corner = hexAlpha(accent, 0.6);
  const inner = hexAlpha(DEFAULT_GOLD, 0.15);
  return (
    <>
      <View style={[styles.frameInner, { borderColor: inner }]} pointerEvents="none" />
      <View style={[styles.corner, styles.cornerTL, { borderColor: corner }]} pointerEvents="none" />
      <View style={[styles.corner, styles.cornerTR, { borderColor: corner }]} pointerEvents="none" />
      <View style={[styles.corner, styles.cornerBL, { borderColor: corner }]} pointerEvents="none" />
      <View style={[styles.corner, styles.cornerBR, { borderColor: corner }]} pointerEvents="none" />
    </>
  );
}

/** Decorative CTA pill — no flip/back in mobile create flow. */
function CTA({
  label,
  accent,
  compact,
}: {
  label: string;
  accent: string;
  compact?: boolean;
}) {
  return (
    <View
      style={[
        styles.cta,
        compact ? styles.ctaCompact : styles.ctaFull,
        { borderColor: hexAlpha(accent, 0.5) },
      ]}
      pointerEvents="none"
    >
      <Text style={[styles.ctaText, compact && styles.ctaTextCompact]}>{label}</Text>
      <Text style={[styles.ctaArrow, compact && styles.ctaTextCompact]}>→</Text>
    </View>
  );
}

function DotLine({ k, v, accent }: { k: string; v: string; accent: string }) {
  return (
    <View style={styles.dotLine}>
      <Text style={styles.dotKey}>{k}</Text>
      <View style={[styles.dotDash, { borderBottomColor: hexAlpha(accent, 0.25) }]} />
      <Text style={styles.dotVal}>{v}</Text>
    </View>
  );
}

function PaletteRail({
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
              active && { borderColor: IVORY },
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

/* ─── Layouts (FrontGala … FrontRencontre) ──────────────────────────────── */

function FrontGala({
  title,
  tagline,
  motif,
  accent,
  gold,
  cta,
  uid,
}: {
  title: string;
  tagline: string;
  motif: string;
  accent: string;
  gold: string;
  cta: string;
  uid: string;
}) {
  return (
    <View style={styles.fill} pointerEvents="box-none">
      {/* Conic glow approx via stacked radials */}
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
        <Defs>
          <RadialGradient id={`${uid}-g1`} cx="50%" cy="50%" rx="55%" ry="55%">
            <Stop offset="0%" stopColor={accent} stopOpacity={0.35} />
            <Stop offset="55%" stopColor={accent} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${uid}-g2`} cx="30%" cy="40%" rx="40%" ry="40%">
            <Stop offset="0%" stopColor={accent} stopOpacity={0.22} />
            <Stop offset="100%" stopColor={accent} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${uid}-g3`} cx="70%" cy="60%" rx="40%" ry="40%">
            <Stop offset="0%" stopColor={accent} stopOpacity={0.18} />
            <Stop offset="100%" stopColor={accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${uid}-g1)`} opacity={0.55} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${uid}-g2)`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${uid}-g3)`} />
      </Svg>

      <Text style={[styles.galaStar, { color: OVERLAY_INK, textShadowColor: hexAlpha(gold, 0.7) }]}>✦</Text>
      <LinearGradient
        colors={['transparent', gold, 'transparent']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.galaLine}
        pointerEvents="none"
      />

      <View style={styles.galaCenter} pointerEvents="none">
        <Text style={[styles.motifCaps, { color: OVERLAY_INK }]}>{motif}</Text>
        <Text style={styles.titleItalicXl}>{title}</Text>
        <Text style={styles.taglineCaps}>{tagline}</Text>
        <View style={[styles.hairline, { backgroundColor: hexAlpha(gold, 0.6) }]} />
      </View>

      <View style={styles.ctaBottomCenter}>
        <CTA label={cta} accent={accent} />
      </View>
    </View>
  );
}

function FrontDiner({
  title,
  tagline,
  motif,
  accent,
  gold,
  cta,
}: {
  title: string;
  tagline: string;
  motif: string;
  accent: string;
  gold: string;
  cta: string;
}) {
  return (
    <View style={styles.fill} pointerEvents="box-none">
      <Text style={[styles.dinerFiligree, { color: hexAlpha(gold, 0.1) }]} pointerEvents="none">
        D
      </Text>

      <View style={styles.dinerBody} pointerEvents="none">
        <Text style={[styles.motifCaps, { color: OVERLAY_INK, marginBottom: 8 }]}>Carte · {motif}</Text>
        <Text style={styles.titleItalicLg}>{title}</Text>
        <View style={styles.dinerLines}>
          <DotLine k="Service" v="À la table" accent={accent} />
          <DotLine k="Ambiance" v="Feutrée" accent={accent} />
          <DotLine k="Salle" v="Privative" accent={accent} />
        </View>
        <Text style={styles.taglineItalic}>{tagline}</Text>
      </View>

      <View style={styles.ctaBottomLeft}>
        <CTA label={cta} accent={accent} compact />
      </View>
    </View>
  );
}

function FrontVip({
  title,
  tagline,
  motif,
  accent,
  gold,
  cta,
}: {
  title: string;
  tagline: string;
  motif: string;
  accent: string;
  gold: string;
  cta: string;
}) {
  const pulse = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View style={styles.fill} pointerEvents="box-none">
      <LinearGradient
        colors={[hexAlpha(accent, 0.25), 'transparent']}
        start={{ x: 0.7, y: 0.15 }}
        end={{ x: 0.3, y: 0.55 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <LinearGradient
        colors={[hexAlpha(DEFAULT_GOLD, 0.3), 'transparent']}
        start={{ x: 0.25, y: 0.85 }}
        end={{ x: 0.6, y: 0.4 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {/* Scanlines */}
      <View style={styles.scanlines} pointerEvents="none">
        {Array.from({ length: 60 }).map((_, i) => (
          <View key={i} style={styles.scanLine} />
        ))}
      </View>

      <View
        style={[
          styles.vipBox,
          {
            borderColor: accent,
            shadowColor: accent,
          },
        ]}
        pointerEvents="none"
      >
        <Text style={styles.vipLetters}>V·I·P</Text>
      </View>

      <View style={styles.vipLive} pointerEvents="none">
        <Animated.View
          style={[styles.vipDot, { backgroundColor: accent, opacity: pulse }]}
        />
        <Text style={styles.vipLiveText}>LIVE · 00:23 AM</Text>
      </View>

      <View style={styles.vipMotifRail} pointerEvents="none">
        <Text style={[styles.motifCaps, { color: OVERLAY_INK, transform: [{ rotate: '-90deg' }] }]}>
          {motif}
        </Text>
      </View>

      <View style={styles.vipBottom} pointerEvents="box-none">
        <Text style={styles.titleItalicLg}>{title}</Text>
        <Text style={[styles.taglineCaps, { marginTop: 8 }]}>{tagline}</Text>
        <View style={{ marginTop: 16 }}>
          <CTA label={cta} accent={accent} compact />
        </View>
      </View>
    </View>
  );
}

function FrontReception({
  title,
  tagline,
  motif,
  accent,
  gold,
  cta,
}: {
  title: string;
  tagline: string;
  motif: string;
  accent: string;
  gold: string;
  cta: string;
}) {
  return (
    <View style={styles.fill} pointerEvents="box-none">
      <Svg
        style={styles.receptionArches}
        viewBox="0 0 200 130"
        preserveAspectRatio="xMidYMin meet"
        pointerEvents="none"
      >
        <Path
          d="M20 130 L20 60 Q100 -10 180 60 L180 130"
          stroke={accent}
          strokeWidth={0.7}
          fill="none"
        />
        <Path
          d="M40 130 L40 75 Q100 25 160 75 L160 130"
          stroke={accent}
          strokeWidth={0.4}
          fill="none"
          opacity={0.6}
        />
        <Path
          d="M60 130 L60 90 Q100 55 140 90 L140 130"
          stroke={accent}
          strokeWidth={0.3}
          fill="none"
          opacity={0.4}
        />
      </Svg>

      <View style={styles.receptionHead} pointerEvents="none">
        <Text style={[styles.motifCaps, { color: OVERLAY_INK, marginBottom: 8 }]}>Vous êtes convié</Text>
        <Text style={styles.titleItalicLg}>{title}</Text>
        <Text style={[styles.taglineCaps, { marginTop: 8 }]}>{tagline}</Text>
      </View>

      <View
        style={[
          styles.receptionSeal,
          { borderColor: accent, shadowColor: accent },
        ]}
        pointerEvents="none"
      >
        <Text style={[styles.sealLetter, { color: OVERLAY_INK }]}>R</Text>
      </View>

      <View style={styles.receptionFooter}>
        <View>
          <Text style={[styles.motifTiny, { color: OVERLAY_INK }]}>RSVP</Text>
          <Text style={styles.motifMono}>{motif}</Text>
        </View>
        <CTA label={cta} accent={accent} compact />
      </View>
    </View>
  );
}

function FrontCocktail({
  title,
  tagline,
  motif,
  accent,
  gold,
  cta,
}: {
  title: string;
  tagline: string;
  motif: string;
  accent: string;
  gold: string;
  cta: string;
}) {
  return (
    <View style={styles.fill} pointerEvents="box-none">
      <Svg
        style={styles.cocktailSkyline}
        viewBox="0 0 300 80"
        preserveAspectRatio="none"
        pointerEvents="none"
      >
        <Path
          d="M0 80 L0 50 L20 50 L20 35 L40 35 L40 55 L60 55 L60 25 L75 25 L75 15 L85 15 L85 40 L110 40 L110 30 L130 30 L130 45 L155 45 L155 20 L175 20 L175 50 L200 50 L200 35 L225 35 L225 55 L250 55 L250 28 L275 28 L275 45 L300 45 L300 80 Z"
          fill={accent}
          fillOpacity={0.18}
          stroke={accent}
          strokeWidth={0.5}
        />
      </Svg>

      <Svg style={styles.cocktailGlass} viewBox="0 0 60 80" pointerEvents="none">
        <Path
          d="M5 5 L55 5 L35 40 L35 70 L45 75 L15 75 L25 70 L25 40 Z"
          stroke={accent}
          strokeWidth={1}
          fill="none"
        />
        <Path d="M5 5 L55 5 L35 40 L25 40 Z" fill={accent} fillOpacity={0.25} />
        <Circle cx={42} cy={18} r={2} fill={accent} />
      </Svg>

      <View style={styles.cocktailTitleRail} pointerEvents="none">
        <Text style={[styles.titleItalicMd, { transform: [{ rotate: '-90deg' }] }]}>{title}</Text>
      </View>

      <View style={styles.cocktailRight} pointerEvents="none">
        <Text style={[styles.motifCaps, { color: OVERLAY_INK }]}>{motif}</Text>
        <Text style={styles.motifMono}>19:00 — 23:00</Text>
        <Text style={[styles.taglineCaps, { marginTop: 12, maxWidth: 160, textAlign: 'right' }]}>
          {tagline}
        </Text>
      </View>

      <View style={styles.ctaCocktail}>
        <CTA label={cta} accent={accent} compact />
      </View>
    </View>
  );
}

function FrontClub({
  title,
  tagline,
  accent,
  gold,
  cta,
  uid,
}: {
  title: string;
  tagline: string;
  accent: string;
  gold: string;
  cta: string;
  uid: string;
}) {
  const pathId = `${uid}-circle-club`;
  return (
    <View style={styles.fill} pointerEvents="box-none">
      <View style={styles.clubSeal}>
        <View
          style={[
            styles.clubRingOuter,
            { borderColor: hexAlpha(accent, 0.31), borderStyle: 'dashed' },
          ]}
        />
        <View style={[styles.clubRingMid, { borderColor: accent }]} />
        <View style={[styles.clubRingInner, { borderColor: hexAlpha(accent, 0.25) }]} />

        <Svg viewBox="0 0 200 200" style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <Path id={pathId} d="M 100, 100 m -78, 0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0" />
          </Defs>
          <SvgText fill={accent} fontSize="9" letterSpacing="6" fontFamily="monospace">
            <TextPath href={`#${pathId}`} startOffset="0">
              MEMBERS ONLY · CERCLE FERMÉ · INVORA · ACCÈS RÉSERVÉ ·
            </TextPath>
          </SvgText>
        </Svg>

        <View style={styles.clubCenter} pointerEvents="none">
          <Text style={[styles.clubM, { color: OVERLAY_INK }]}>M</Text>
          <Text style={[styles.motifTiny, { color: OVERLAY_INK, marginTop: 8 }]}>EST. MMXXVI</Text>
          <View style={[styles.hairlineSm, { backgroundColor: hexAlpha(gold, 0.6) }]} />
          <Text style={[styles.titleItalicSm, { marginTop: 8 }]}>{title}</Text>
        </View>
      </View>

      <View style={styles.clubFooter}>
        <Text style={styles.clubTagline}>{tagline}</Text>
        <CTA label={cta} accent={accent} compact />
      </View>
    </View>
  );
}

function FrontRencontre({
  title,
  tagline,
  motif,
  accent,
  gold,
  cta,
  uid,
}: {
  title: string;
  tagline: string;
  motif: string;
  accent: string;
  gold: string;
  cta: string;
  uid: string;
}) {
  return (
    <View style={styles.fill} pointerEvents="box-none">
      <Svg
        style={StyleSheet.absoluteFill}
        viewBox="0 0 100 130"
        preserveAspectRatio="none"
        pointerEvents="none"
        opacity={0.5}
      >
        <Path d="M0 0 L50 55 L100 0" stroke={accent} strokeWidth={0.3} fill="none" />
        <Path d="M0 130 L40 80 M100 130 L60 80" stroke={accent} strokeWidth={0.3} fill="none" />
      </Svg>

      <View style={[styles.stamp, { borderColor: accent }]} pointerEvents="none">
        <Text style={[styles.stampText, { color: OVERLAY_INK }]}>CONFIDENTIEL</Text>
      </View>

      <View style={styles.waxSeal} pointerEvents="none">
        <Svg width={64} height={64} viewBox="0 0 64 64">
          <Defs>
            <RadialGradient id={`${uid}-wax`} cx="30%" cy="30%" rx="70%" ry="70%">
              <Stop offset="0%" stopColor={accent} />
              <Stop offset="100%" stopColor="#6b3a2a" />
            </RadialGradient>
          </Defs>
          <Circle cx={32} cy={32} r={30} fill={`url(#${uid}-wax)`} />
        </Svg>
        <Text style={styles.waxE}>E</Text>
      </View>

      <View style={styles.handwritten} pointerEvents="none">
        <Text style={[styles.handLine1, { color: hexAlpha(gold, 0.8) }]}>Pour vous,</Text>
        <Text style={styles.handLine2}>en main propre —</Text>
      </View>

      <View style={styles.rencontreBottom} pointerEvents="none">
        <Text style={[styles.motifCaps, { color: OVERLAY_INK }]}>{motif}</Text>
        <Text style={[styles.titleItalicMd, { marginTop: 4 }]}>{title}</Text>
        <Text style={[styles.taglineCaps, { marginTop: 8 }]}>{tagline}</Text>
      </View>

      <View style={styles.ctaBottomLeft}>
        <CTA label={cta} accent={accent} compact />
      </View>
    </View>
  );
}

function PrestigeLayout({
  variant,
  card,
  accent,
  gold,
  uid,
  live,
}: {
  variant: PrestigeVariant;
  card: OfficialMotherCardMeta;
  accent: string;
  gold: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  const title = liveTitle(card, live);
  const tagline = liveTagline(card, live);
  const motif = liveMotif(card);
  const cta = ctaLabel(card, variant);

  switch (variant) {
    case 'gala':
      return (
        <FrontGala
          title={title}
          tagline={tagline}
          motif={motif}
          accent={accent}
          gold={gold}
          cta={cta}
          uid={uid}
        />
      );
    case 'diner':
      return (
        <FrontDiner
          title={title}
          tagline={tagline}
          motif={motif}
          accent={accent}
          gold={gold}
          cta={cta}
        />
      );
    case 'vip':
      return (
        <FrontVip
          title={title}
          tagline={tagline}
          motif={motif}
          accent={accent}
          gold={gold}
          cta={cta}
        />
      );
    case 'reception':
      return (
        <FrontReception
          title={title}
          tagline={tagline}
          motif={motif}
          accent={accent}
          gold={gold}
          cta={cta}
        />
      );
    case 'cocktail':
      return (
        <FrontCocktail
          title={title}
          tagline={tagline}
          motif={motif}
          accent={accent}
          gold={gold}
          cta={cta}
        />
      );
    case 'club':
      return (
        <FrontClub
          title={title}
          tagline={tagline}
          accent={accent}
          gold={gold}
          cta={cta}
          uid={uid}
        />
      );
    case 'rencontre':
      return (
        <FrontRencontre
          title={title}
          tagline={tagline}
          motif={motif}
          accent={accent}
          gold={gold}
          cta={cta}
          uid={uid}
        />
      );
  }
}

/**
 * Mother Card officielle — pack Prestige & Privé (ZIP prestige-digital).
 * Shell · InvoraBrand · InvoraQR · Frame · grain · 7 Front* layouts — aucun redesign.
 */
export function PrestigePackMotherCard({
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
  const uid = useId().replace(/:/g, '');
  const { width: screenW } = useWindowDimensions();
  const prestige = card.prestige;
  const variant = resolvePrestigeVariant(card);
  const theme = resolvePrestigeTheme(card, themeColor);
  const overlay = OVERLAY[prestige?.overlay ?? variant];

  const sidePad = size === 'hero' ? 28 : 40;
  const maxW = Math.max(240, screenW - sidePad);
  const widthCap = size === 'xs' ? 200 : size === 'hero' ? maxW : size === 'lg' ? 340 : 300;
  let width = Math.min(maxW, widthCap);
  let height = width * (4 / 3);
  const cap = maxHeight != null ? Math.min(MAX_H[size], maxHeight) : MAX_H[size];
  if (height > cap) {
    height = cap;
    width = height / (4 / 3);
  }

  if (!prestige) {
    return <View style={[styles.shell, { width, height }, style]} />;
  }

  const { gold, accent, selected } = theme;
  const imageSource = packMotherCardImageSource(card.assetModule, imageUri);

  return (
    <View
      style={[
        styles.shell,
        {
          width,
          height,
          borderColor: 'rgba(255,255,255,0.08)',
          shadowColor: '#000',
        },
        style,
      ]}
    >
      {imageSource ? (
        <Image source={imageSource} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : null}
      <LinearGradient
        colors={overlay.colors}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <PrestigeLayout
        variant={variant}
        card={card}
        accent={accent}
        gold={gold}
        uid={uid}
        live={live}
      />

      <InvoraGrain uid={uid} />
      <InvoraBrand serial={card.serial} accent={accent} gold={gold} />
      <InvoraQR serial={card.serial} accent={accent} />
      <Frame accent={accent} />

      <PaletteRail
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
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    backgroundColor: '#0a0807',
    shadowOpacity: 0.55,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 18 },
    elevation: 12,
  },
  fill: { flex: 1 },

  /* Brand TL */
  brand: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandMark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandI: {
    fontFamily: fonts.serifItalic,
    fontSize: 13,
    lineHeight: 14,
  },
  brandWord: {
    fontFamily: fonts.serif,
    fontSize: 11,
    letterSpacing: 4.6,
  },
  brandSerial: {
    marginTop: 3,
    fontFamily: fonts.sansMedium,
    fontSize: 7,
    letterSpacing: 2.4,
    color: 'rgba(245,239,224,0.55)',
  },

  /* QR BR */
  qrWrap: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    zIndex: 40,
    alignItems: 'flex-end',
  },

  /* Grain / frame */
  grainTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(212,175,55,0.04)',
    opacity: 0.35,
  },
  frameInner: {
    ...StyleSheet.absoluteFillObject,
    margin: 12,
    borderRadius: 16,
    borderWidth: 1,
    zIndex: 30,
  },
  corner: {
    position: 'absolute',
    width: 12,
    height: 12,
    zIndex: 30,
  },
  cornerTL: { top: 8, left: 8, borderTopWidth: 1, borderLeftWidth: 1 },
  cornerTR: { top: 8, right: 8, borderTopWidth: 1, borderRightWidth: 1 },
  cornerBL: { bottom: 8, left: 8, borderBottomWidth: 1, borderLeftWidth: 1 },
  cornerBR: { bottom: 8, right: 8, borderBottomWidth: 1, borderRightWidth: 1 },

  /* CTA */
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  ctaFull: { paddingHorizontal: 20, paddingVertical: 10 },
  ctaCompact: { paddingHorizontal: 12, paddingVertical: 6 },
  ctaText: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 3,
    color: IVORY,
    textTransform: 'uppercase',
  },
  ctaTextCompact: {
    fontSize: 9,
    letterSpacing: 2.5,
  },
  ctaArrow: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: IVORY,
  },
  ctaBottomCenter: {
    position: 'absolute',
    bottom: '14%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  ctaBottomLeft: {
    position: 'absolute',
    bottom: '14%',
    left: 24,
    zIndex: 20,
  },
  ctaCocktail: {
    position: 'absolute',
    bottom: '14%',
    left: 64,
    zIndex: 20,
  },

  /* Typography */
  motifCaps: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 5.4,
    textTransform: 'uppercase',
  },
  motifTiny: {
    fontFamily: fonts.sansMedium,
    fontSize: 8,
    letterSpacing: 3.2,
    textTransform: 'uppercase',
  },
  motifMono: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    color: 'rgba(245,239,224,0.8)',
  },
  titleItalicXl: {
    fontFamily: fonts.serifItalic,
    fontSize: 40,
    lineHeight: 42,
    color: IVORY,
    textAlign: 'center',
  },
  titleItalicLg: {
    fontFamily: fonts.serifItalic,
    fontSize: 32,
    lineHeight: 34,
    color: IVORY,
  },
  titleItalicMd: {
    fontFamily: fonts.serifItalic,
    fontSize: 24,
    lineHeight: 26,
    color: IVORY,
  },
  titleItalicSm: {
    fontFamily: fonts.serifItalic,
    fontSize: 17,
    lineHeight: 20,
    color: IVORY,
  },
  taglineCaps: {
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 3.6,
    color: 'rgba(245,239,224,0.7)',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  taglineItalic: {
    marginTop: 16,
    fontFamily: fonts.serifItalic,
    fontSize: 11,
    color: 'rgba(245,239,224,0.6)',
  },
  hairline: {
    marginTop: 20,
    height: 1,
    width: 96,
    alignSelf: 'center',
  },
  hairlineSm: {
    marginTop: 8,
    height: 1,
    width: 40,
  },

  /* Gala */
  galaStar: {
    position: 'absolute',
    top: '18%',
    alignSelf: 'center',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 40,
    zIndex: 10,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  galaLine: {
    position: 'absolute',
    top: '32%',
    left: 48,
    right: 48,
    height: 1,
    zIndex: 10,
  },
  galaCenter: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  /* Diner */
  dinerFiligree: {
    position: 'absolute',
    top: '8%',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontFamily: fonts.serifItalic,
    fontSize: 180,
    lineHeight: 180,
  },
  dinerBody: {
    position: 'absolute',
    top: '42%',
    left: 24,
    right: 24,
    zIndex: 20,
    transform: [{ translateY: -20 }],
  },
  dinerLines: {
    marginTop: 16,
    gap: 8,
    maxWidth: '78%',
  },
  dotLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dotKey: {
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 2.4,
    color: 'rgba(245,239,224,0.5)',
    textTransform: 'uppercase',
  },
  dotDash: {
    flex: 1,
    borderBottomWidth: 1,
    borderStyle: 'dotted',
  },
  dotVal: {
    fontFamily: fonts.serifItalic,
    fontSize: 13,
    color: IVORY,
  },

  /* VIP */
  scanlines: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.2,
    justifyContent: 'space-between',
  },
  scanLine: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  vipBox: {
    position: 'absolute',
    top: '22%',
    alignSelf: 'center',
    left: '18%',
    right: '18%',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    zIndex: 20,
    shadowOpacity: 0.9,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  vipLetters: {
    fontFamily: fonts.serifItalic,
    fontSize: 32,
    letterSpacing: 8,
    color: IVORY,
  },
  vipLive: {
    position: 'absolute',
    top: '46%',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    zIndex: 20,
  },
  vipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  vipLiveText: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 3.2,
    color: 'rgba(245,239,224,0.8)',
  },
  vipMotifRail: {
    position: 'absolute',
    top: '45%',
    right: 8,
    zIndex: 20,
    width: 140,
    alignItems: 'flex-end',
  },
  vipBottom: {
    position: 'absolute',
    bottom: '14%',
    left: 24,
    right: '22%',
    zIndex: 20,
  },

  /* Reception */
  receptionArches: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '55%',
    opacity: 0.8,
    zIndex: 10,
  },
  receptionHead: {
    position: 'absolute',
    top: '18%',
    left: 24,
    right: 24,
    zIndex: 20,
    alignItems: 'center',
  },
  receptionSeal: {
    position: 'absolute',
    top: '54%',
    alignSelf: 'center',
    left: '50%',
    marginLeft: -32,
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  sealLetter: {
    fontFamily: fonts.serifItalic,
    fontSize: 28,
  },
  receptionFooter: {
    position: 'absolute',
    bottom: '14%',
    left: 24,
    right: 24,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: hexAlpha(DEFAULT_GOLD, 0.3),
    paddingTop: 12,
  },

  /* Cocktail */
  cocktailSkyline: {
    position: 'absolute',
    bottom: '40%',
    left: 0,
    right: 0,
    height: 96,
    opacity: 0.7,
    zIndex: 10,
  },
  cocktailGlass: {
    position: 'absolute',
    top: '12%',
    alignSelf: 'center',
    left: '50%',
    marginLeft: -28,
    width: 56,
    height: 80,
    zIndex: 20,
  },
  cocktailTitleRail: {
    position: 'absolute',
    top: '48%',
    left: 4,
    zIndex: 20,
    width: 160,
    height: 40,
    justifyContent: 'center',
  },
  cocktailRight: {
    position: 'absolute',
    bottom: '36%',
    right: 24,
    zIndex: 20,
    alignItems: 'flex-end',
  },

  /* Club */
  clubSeal: {
    position: 'absolute',
    top: '14%',
    left: '14%',
    right: '14%',
    aspectRatio: 1,
    zIndex: 20,
  },
  clubRingOuter: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 2,
  },
  clubRingMid: {
    ...StyleSheet.absoluteFillObject,
    margin: 16,
    borderRadius: 999,
    borderWidth: 1,
  },
  clubRingInner: {
    ...StyleSheet.absoluteFillObject,
    margin: 32,
    borderRadius: 999,
    borderWidth: 1,
  },
  clubCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clubM: {
    fontFamily: fonts.serifItalic,
    fontSize: 52,
    lineHeight: 54,
  },
  clubFooter: {
    position: 'absolute',
    bottom: '14%',
    left: 24,
    right: 24,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  clubTagline: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 3.2,
    color: 'rgba(245,239,224,0.5)',
    textTransform: 'uppercase',
  },

  /* Rencontre */
  stamp: {
    position: 'absolute',
    top: '10%',
    right: 24,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 2,
    transform: [{ rotate: '-8deg' }],
    zIndex: 20,
  },
  stampText: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 2.8,
  },
  waxSeal: {
    position: 'absolute',
    top: '24%',
    right: 24,
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '12deg' }],
    zIndex: 20,
    shadowColor: '#000',
    shadowOpacity: 0.7,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  waxE: {
    position: 'absolute',
    fontFamily: fonts.serifItalic,
    fontSize: 28,
    color: 'rgba(0,0,0,0.7)',
  },
  handwritten: {
    position: 'absolute',
    top: '46%',
    left: 24,
    transform: [{ rotate: '-3deg' }],
    zIndex: 20,
  },
  handLine1: {
    fontFamily: fonts.serifItalic,
    fontSize: 14,
  },
  handLine2: {
    fontFamily: fonts.serifItalic,
    fontSize: 16,
    color: IVORY,
  },
  rencontreBottom: {
    position: 'absolute',
    bottom: '26%',
    left: 24,
    right: 24,
    zIndex: 20,
    alignItems: 'flex-end',
  },

  /* Palette dock (Heritage style) */
  paletteDock: {
    position: 'absolute',
    left: 14,
    bottom: 14,
    zIndex: 50,
    elevation: 12,
  },
  paletteRail: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(245,239,224,0.18)',
  },
  paletteHint: {
    fontFamily: fonts.sansMedium,
    fontSize: 8,
    letterSpacing: 1.6,
    color: 'rgba(245,239,224,0.75)',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  palette: {
    flexDirection: 'row',
    gap: 6,
  },
  paletteSelectable: {
    gap: 8,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  swatchSelectable: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  swatchActive: {
    borderWidth: 2,
  },
  swatchCheck: {
    flex: 1,
    margin: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
});
