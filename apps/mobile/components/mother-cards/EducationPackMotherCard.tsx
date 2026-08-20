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
  Ellipse,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import type { OfficialPackLiveFields } from '@/components/mother-cards/OfficialPackMotherCard';
import { MotherCardInvoraMark } from '@/components/mother-cards/MotherCardInvoraMark';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import type { EducationLayoutId, OfficialMotherCardMeta } from '@/lib/mother-cards/types';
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

const DEFAULT_GOLD = '#d4a64a';
const MAX_H = { xs: 280, sm: 360, md: 480, lg: 580, hero: 680 } as const;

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

function resolveEducationTheme(card: OfficialMotherCardMeta, themeColor?: string | null) {
  const fallback = DEFAULT_GOLD;
  const match = card.palette.find(
    (p) => p.value.toLowerCase() === (themeColor ?? '').trim().toLowerCase(),
  );
  const selected = match?.value ?? card.palette[0]?.value ?? fallback;
  const name = match?.name ?? card.palette[0]?.name ?? 'Thème';

  let gold = selected;
  // Lift uniquement quasi-noir ; l’ivoire très clair reste appliqué (chrome soft)
  if (hexLuminance(gold) < 0.18) {
    gold =
      card.palette.find((p) => {
        const L = hexLuminance(p.value);
        return L >= 0.35 && L <= 0.9;
      })?.value ?? DEFAULT_GOLD;
  }

  return {
    gold,
    selected,
    name,
    light: card.education?.tone === 'light',
  };
}

function titleLines(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string[] {
  const liveTitle = live?.title?.trim();
  if (liveTitle) {
    const parts = liveTitle.split(/\s+/);
    if (parts.length <= 2) return [liveTitle];
    if (parts.length === 3) return [parts[0], parts[1], parts[2]];
    const mid = Math.ceil(parts.length / 2);
    return [parts.slice(0, mid).join(' '), parts.slice(mid).join(' ')];
  }
  return card.education?.titleLines ?? [card.category];
}

function datePlace(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields) {
  const edu = card.education!;
  return {
    date: live?.dateLabel?.trim() || edu.dateSample,
    place: live?.location?.trim() || edu.placeSample,
  };
}

function quoteText(card: OfficialMotherCardMeta): string {
  return card.education?.quote || card.tagline;
}

/* ─── InvoraFrame chrome (ZIP) ─────────────────────────────────────────── */

function InvoraLogo({ gold }: { gold: string }) {
  void gold;
  return <MotherCardInvoraMark size={38} variant="lockup" style={styles.logo} />;
}

function SeriesCode({ serial, gold, light }: { serial: string; gold: string; light: boolean }) {
  return (
    <View style={styles.series} pointerEvents="none">
      <Text style={[styles.seriesLabel, { color: hexAlpha(gold, 0.8) }]}>INVORA · SERIES</Text>
      <Text style={[styles.seriesCode, { color: light ? 'rgba(42,26,5,0.55)' : 'rgba(255,255,255,0.55)' }]}>
        {serial}
      </Text>
    </View>
  );
}

function CornerBrackets({ gold }: { gold: string }) {
  const stroke = hexAlpha(gold, 0.4);
  return (
    <View style={styles.brackets} pointerEvents="none">
      <View style={[styles.bracket, styles.bracketTL, { borderColor: stroke }]} />
      <View style={[styles.bracket, styles.bracketTR, { borderColor: stroke }]} />
      <View style={[styles.bracket, styles.bracketBL, { borderColor: stroke }]} />
      <View style={[styles.bracket, styles.bracketBR, { borderColor: stroke }]} />
    </View>
  );
}

function QRBlock({ gold, serial }: { gold: string; serial: string }) {
  return (
    <View style={styles.qrWrap} pointerEvents="none">
      <InvoraSealQr serial={serial} accent={gold} size={52} />
    </View>
  );
}

function InvoraFrameChrome({ gold, serial, light }: { gold: string; serial: string; light: boolean }) {
  return (
    <>
      {/* radial overlay */}
      <LinearGradient
        colors={['rgba(255,225,160,0.10)', 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.55 }}
        style={[StyleSheet.absoluteFill, { opacity: 0.4 }]}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.45)']}
        start={{ x: 0.5, y: 0.4 }}
        end={{ x: 0.5, y: 1 }}
        style={[StyleSheet.absoluteFill, { opacity: 0.4 }]}
        pointerEvents="none"
      />
      {/* stripe overlay */}
      <View style={styles.stripeOverlay} pointerEvents="none">
        {Array.from({ length: 48 }).map((_, i) => (
          <View key={i} style={styles.stripeLine} />
        ))}
      </View>
      {/* inner gold border inset 10 */}
      <View style={[styles.innerBorder, { borderColor: hexAlpha(gold, 0.15) }]} pointerEvents="none" />
      <CornerBrackets gold={gold} />
      <InvoraLogo gold={gold} />
      <SeriesCode serial={serial} gold={gold} light={light} />
      <QRBlock gold={gold} serial={serial} />
    </>
  );
}

function PaletteRail({
  card,
  selected,
  selectable,
  onSelect,
  light,
}: {
  card: OfficialMotherCardMeta;
  selected: string;
  selectable?: boolean;
  onSelect?: (color: string, name: string) => void;
  light: boolean;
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

  const inkBorder = light ? '#2a1a05' : '#f5e6c8';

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
              active && { borderColor: inkBorder },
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
    <Animated.View
      style={[
        styles.paletteDock,
        styles.paletteRail,
        light && styles.paletteRailLight,
        { transform: [{ scale: pulse }] },
      ]}
    >
      <Text style={[styles.paletteHint, light && { color: 'rgba(42,26,5,0.75)' }]}>
        Touchez pour choisir
      </Text>
      {swatches}
    </Animated.View>
  );
}

/* ─── Art layouts ──────────────────────────────────────────────────────── */

function LayoutJourneeCulturelle({
  card,
  imageUri,
  gold,
  uid,
  live,
}: {
  card: OfficialMotherCardMeta;
  imageUri: string;
  gold: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  return (
    <View style={[styles.fill, { backgroundColor: '#1a0623' }]}>
      <LinearGradient
        colors={['#ff5fa2', 'transparent']}
        start={{ x: 0.8, y: 0.1 }}
        end={{ x: 0.2, y: 0.7 }}
        style={[StyleSheet.absoluteFill, { opacity: 0.55 }]}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['#ffb347', 'transparent']}
        start={{ x: 0.1, y: 0.9 }}
        end={{ x: 0.7, y: 0.3 }}
        style={[StyleSheet.absoluteFill, { opacity: 0.45 }]}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['#1a0623', '#2b0a3d', '#0a0212']}
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Image source={packMotherCardImageSource(card.assetModule, imageUri)} style={[StyleSheet.absoluteFill, { opacity: 0.7 }]} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(10,2,18,0.4)', 'rgba(10,2,18,0.1)', 'rgba(10,2,18,0.85)']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 380 670" opacity={0.4}>
        <Defs>
          <SvgLinearGradient id={`${uid}-jcg`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#ffd27a" />
            <Stop offset="1" stopColor="#ff5fa2" />
          </SvgLinearGradient>
        </Defs>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Circle
            key={i}
            cx={190}
            cy={340}
            r={60 + i * 38}
            stroke={`url(#${uid}-jcg)`}
            strokeWidth={0.6}
            strokeDasharray="2 6"
            fill="none"
          />
        ))}
        <Path d="M0 500 Q190 380 380 500" stroke={`url(#${uid}-jcg)`} strokeWidth={1.2} fill="none" />
      </Svg>
      <LinearGradient
        colors={['#ffb347', '#ff5fa2']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.jcChip}
        pointerEvents="none"
      />
      <View style={styles.jcOrb} pointerEvents="none" />

      <View style={styles.artPad}>
        <View style={styles.spacerTop} />
        <View style={styles.blockGap}>
          <Text style={[styles.ambiance, { color: OVERLAY_INK }]}>{card.ambiance}</Text>
          <View>
            {lines.map((line, i) => {
              const italic = i === 1;
              return (
                <Text
                  key={`${line}-${i}`}
                  style={[
                    styles.titleSerifXl,
                    italic && styles.titleItalic,
                    { color: italic ? '#ffd27a' : '#ffffff' },
                  ]}
                >
                  {line}
                </Text>
              );
            })}
          </View>
          <View style={[styles.foil, { backgroundColor: gold }]} />
          <Text style={styles.bodyMuted}>{quoteText(card)}</Text>
        </View>
        <View style={styles.metaPad}>
          <Text style={styles.metaLabel}>DATE</Text>
          <Text style={styles.metaValue}>{date}</Text>
          <Text style={styles.metaPlace}>{place}</Text>
        </View>
      </View>
    </View>
  );
}

function LayoutConcours({
  card,
  imageUri,
  live,
}: {
  card: OfficialMotherCardMeta;
  imageUri: string;
  live?: OfficialPackLiveFields;
}) {
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  const pills = ['LOGIC', 'MATH', 'CODE', 'DEBATE'];
  return (
    <View style={[styles.fill, { backgroundColor: '#001219' }]}>
      <LinearGradient
        colors={['#001219', '#001a26', '#000000']}
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Image source={packMotherCardImageSource(card.assetModule, imageUri)} style={[StyleSheet.absoluteFill, { opacity: 0.8 }]} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(0,8,16,0.55)', 'rgba(0,8,16,0.2)', 'rgba(0,8,16,0.9)']}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {/* cyan grid approx */}
      <View style={styles.cyanGrid} pointerEvents="none">
        {Array.from({ length: 24 }).map((_, i) => (
          <View key={`h${i}`} style={[styles.cyanGridH, { top: i * 28 }]} />
        ))}
        {Array.from({ length: 14 }).map((_, i) => (
          <View key={`v${i}`} style={[styles.cyanGridV, { left: i * 28 }]} />
        ))}
      </View>
      <View style={styles.sphereWrap} pointerEvents="none">
        <LinearGradient
          colors={['#7df9ff', '#0066ff', '#001a40']}
          locations={[0, 0.5, 1]}
          style={styles.sphere}
        />
        <View style={styles.sphereRing} />
      </View>

      <View style={styles.artPad}>
        <View style={styles.spacerTop} />
        <View style={styles.mtAuto}>
          <Text style={[styles.ambiance, { color: '#67e8f9' }]}>{card.ambiance}</Text>
          <View style={{ marginTop: 8 }}>
            {lines.map((line, i) => (
              <Text key={`${line}-${i}`} style={styles.titleBlack}>
                {line}
              </Text>
            ))}
          </View>
          <View style={styles.pillRow}>
            {pills.map((t) => (
              <View key={t} style={styles.pill}>
                <Text style={styles.pillText}>{t}</Text>
              </View>
            ))}
          </View>
          <View style={[styles.metaPad, { marginTop: 16 }]}>
            <Text style={styles.metaLabel}>SESSION</Text>
            <Text style={[styles.metaValue, { fontFamily: fonts.sans }]}>{date}</Text>
            <Text style={styles.metaPlace}>{place}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function LayoutRemisePrix({
  card,
  imageUri,
  gold,
  uid,
  live,
}: {
  card: OfficialMotherCardMeta;
  imageUri: string;
  gold: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  return (
    <View style={[styles.fill, { backgroundColor: '#0a0500' }]}>
      <LinearGradient
        colors={['#0a0500', '#1a0f00', '#000000']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Image source={packMotherCardImageSource(card.assetModule, imageUri)} style={[StyleSheet.absoluteFill, { opacity: 0.9 }]} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(10,5,0,0.45)', 'rgba(10,5,0,0.15)', 'rgba(0,0,0,0.95)']}
        locations={[0, 0.3, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['rgba(245,200,80,0.45)', 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.65 }}
        style={styles.spotlight}
        pointerEvents="none"
      />
      <View style={styles.trophyWrap} pointerEvents="none">
        <Svg width={220} height={260} viewBox="0 0 220 260">
          <Defs>
            <SvgLinearGradient id={`${uid}-goldL`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#fff3c4" />
              <Stop offset="0.5" stopColor="#d4a64a" />
              <Stop offset="1" stopColor="#7a4b00" />
            </SvgLinearGradient>
          </Defs>
          <Path d="M70 60 H150 V130 Q150 180 110 195 Q70 180 70 130 Z" fill={`url(#${uid}-goldL)`} />
          <Rect x={95} y={195} width={30} height={18} fill={`url(#${uid}-goldL)`} />
          <Rect x={75} y={213} width={70} height={10} rx={2} fill={`url(#${uid}-goldL)`} />
          <Path
            d="M70 80 Q40 90 40 130 Q40 150 60 160"
            stroke={`url(#${uid}-goldL)`}
            strokeWidth={6}
            fill="none"
          />
          <Path
            d="M150 80 Q180 90 180 130 Q180 150 160 160"
            stroke={`url(#${uid}-goldL)`}
            strokeWidth={6}
            fill="none"
          />
          {[-1, 1].map((s) => (
            <G key={s} transform={`translate(110 130) scale(${s} 1)`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Ellipse
                  key={i}
                  cx={50 + i * 8}
                  cy={-30 + i * 18}
                  rx={14}
                  ry={6}
                  fill={`url(#${uid}-goldL)`}
                  opacity={0.9}
                  rotation={-30 + i * 12}
                  origin={`${50 + i * 8}, ${-30 + i * 18}`}
                />
              ))}
            </G>
          ))}
        </Svg>
      </View>

      <View style={styles.artPad}>
        <View style={styles.spacerTop} />
        <View style={[styles.mtAuto, styles.centerBlock]}>
          <Text style={[styles.ambiance, { color: OVERLAY_INK, textAlign: 'center' }]}>{card.ambiance}</Text>
          <View style={{ marginTop: 8, alignItems: 'center' }}>
            {lines.map((line, i) => (
              <Text
                key={`${line}-${i}`}
                style={[
                  styles.titleSerifLg,
                  i === 1 && styles.titleItalic,
                  { color: i === 1 ? '#fff3c4' : '#ffffff', textAlign: 'center' },
                ]}
              >
                {line}
              </Text>
            ))}
          </View>
          <LinearGradient
            colors={['transparent', gold, 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.centerFoil}
          />
          <Text style={[styles.bodyMuted, { textAlign: 'center' }]}>{quoteText(card)}</Text>
          <View style={[styles.metaPad, { marginTop: 16, alignSelf: 'stretch' }]}>
            <Text style={styles.metaLabel}>GALA</Text>
            <Text style={styles.metaValue}>{date}</Text>
            <Text style={styles.metaPlace}>{place}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function LayoutForumEtudiant({
  card,
  imageUri,
  uid,
  live,
}: {
  card: OfficialMotherCardMeta;
  imageUri: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  const nodes: [number, number][] = [
    [60, 120],
    [140, 80],
    [220, 140],
    [310, 90],
    [80, 220],
    [180, 260],
    [280, 220],
    [340, 300],
    [60, 360],
    [150, 400],
    [240, 360],
    [320, 420],
    [100, 500],
    [210, 520],
    [300, 540],
  ];
  const edges: [number, number, number, number][] = [
    [60, 120, 140, 80],
    [140, 80, 220, 140],
    [220, 140, 310, 90],
    [80, 220, 180, 260],
    [180, 260, 280, 220],
    [140, 80, 180, 260],
    [60, 360, 150, 400],
    [150, 400, 240, 360],
    [240, 360, 320, 420],
    [100, 500, 210, 520],
    [210, 520, 300, 540],
    [180, 260, 150, 400],
  ];
  const stats: [string, string][] = [
    ['+120', 'Speakers'],
    ['40', 'Universités'],
    ['12', 'Pays'],
  ];
  const avatars = ['#7ad7ff', '#a78bfa', '#34d399', '#fbbf24'];

  return (
    <View style={[styles.fill, { backgroundColor: '#06121f' }]}>
      <LinearGradient
        colors={['#06121f', '#0a1f3a', '#01060d']}
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Image source={packMotherCardImageSource(card.assetModule, imageUri)} style={[StyleSheet.absoluteFill, { opacity: 0.8 }]} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(1,6,13,0.5)', 'rgba(1,6,13,0.2)', 'rgba(1,6,13,0.92)']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 380 670">
        <Defs>
          <RadialGradient id={`${uid}-dot`} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor="#7ad7ff" />
            <Stop offset="1" stopColor="#7ad7ff" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {nodes.map(([x, y], i) => (
          <G key={i}>
            <Circle cx={x} cy={y} r={14} fill={`url(#${uid}-dot)`} />
            <Circle cx={x} cy={y} r={2.5} fill="#7ad7ff" />
          </G>
        ))}
        {edges.map(([x1, y1, x2, y2], i) => (
          <Line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#7ad7ff"
            strokeWidth={0.5}
            opacity={0.4}
          />
        ))}
      </Svg>

      <View style={styles.artPad}>
        <View style={styles.spacerTop} />
        <View style={styles.blockGap}>
          <Text style={[styles.ambiance, { color: '#a5f3fc' }]}>{card.ambiance}</Text>
          <View>
            {lines.map((line, i) => (
              <Text
                key={`${line}-${i}`}
                style={[
                  styles.titleBold,
                  { color: i === 1 ? '#7ad7ff' : '#ffffff' },
                ]}
              >
                {line}
              </Text>
            ))}
          </View>
          <Text style={styles.bodyMuted}>{quoteText(card)}</Text>
          <View style={styles.statRow}>
            {stats.map(([n, l]) => (
              <View key={l} style={styles.statChip}>
                <Text style={styles.statNum}>{n}</Text>
                <Text style={styles.statLabel}>{l}</Text>
              </View>
            ))}
          </View>
          <View style={styles.avatarRow}>
            <View style={styles.avatarStack}>
              {avatars.map((c, i) => (
                <View
                  key={c}
                  style={[styles.avatar, { backgroundColor: c, marginLeft: i === 0 ? 0 : -8 }]}
                />
              ))}
            </View>
            <View>
              <Text style={[styles.metaLabel, { letterSpacing: 3 }]}>{date}</Text>
              <Text style={styles.metaPlace}>{place}</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function LayoutSoutenance({
  card,
  imageUri,
  live,
}: {
  card: OfficialMotherCardMeta;
  imageUri: string;
  gold: string;
  live?: OfficialPackLiveFields;
}) {
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  const ink = '#2a1a05';
  const accent = '#7a5018';
  return (
    <View style={[styles.fill, { backgroundColor: '#f3ecd9' }]}>
      <LinearGradient
        colors={['#f3ecd9', '#e7dcc0', '#cfbf94']}
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Image source={packMotherCardImageSource(card.assetModule, imageUri)} style={[StyleSheet.absoluteFill, { opacity: 0.8 }]} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(243,236,217,0.55)', 'rgba(231,220,192,0.2)', 'rgba(120,80,30,0.5)']}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={styles.parchmentLines} pointerEvents="none">
        {Array.from({ length: 22 }).map((_, i) => (
          <View key={i} style={[styles.parchmentLine, { top: i * 32 }]} />
        ))}
      </View>
      <View style={styles.seal} pointerEvents="none">
        <Text style={styles.sealText}>SCEAU</Text>
      </View>
      <View style={styles.columnsWrap} pointerEvents="none">
        <Svg width={320} height={180} viewBox="0 0 320 180">
          <Rect x={20} y={20} width={280} height={14} fill="#8b6a2e" />
          {[40, 110, 180, 250].map((x) => (
            <G key={x}>
              <Rect x={x} y={34} width={30} height={120} fill="#a98655" />
              <Rect x={x - 4} y={154} width={38} height={10} fill="#8b6a2e" />
            </G>
          ))}
        </Svg>
      </View>

      <View style={styles.artPad}>
        <View style={styles.spacerTop} />
        <View style={styles.blockGap}>
          <Text style={[styles.ambiance, { color: OVERLAY_INK }]}>{card.ambiance}</Text>
          <View>
            {lines.map((line, i) => (
              <Text
                key={`${line}-${i}`}
                style={[
                  styles.titleSerifXl,
                  i === 1 && styles.titleItalic,
                  { color: i === 1 ? accent : ink },
                ]}
              >
                {line}
              </Text>
            ))}
          </View>
          <LinearGradient
            colors={['transparent', accent, 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.fullFoil}
          />
          <Text style={[styles.quoteSerif, { color: '#3a2510' }]}>« {quoteText(card)} »</Text>
          <View style={styles.metaPad}>
            <Text style={[styles.metaLabel, { color: ink }]}>DATE</Text>
            <Text style={[styles.metaValue, { color: ink, fontFamily: fonts.serif }]}>{date}</Text>
            <Text style={[styles.metaPlace, { color: hexAlpha(ink, 0.7) }]}>{place}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function LayoutConference({
  card,
  imageUri,
  live,
}: {
  card: OfficialMotherCardMeta;
  imageUri: string;
  live?: OfficialPackLiveFields;
}) {
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  return (
    <View style={[styles.fill, { backgroundColor: '#1a0033', overflow: 'hidden' }]}>
      <LinearGradient
        colors={['#1a0033', '#2d0050', '#070014']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Image source={packMotherCardImageSource(card.assetModule, imageUri)} style={[StyleSheet.absoluteFill, { opacity: 0.85 }]} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(7,0,20,0.45)', 'rgba(7,0,20,0.15)', 'rgba(7,0,20,0.95)']}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={styles.auroraA} pointerEvents="none" />
      <View style={styles.auroraB} pointerEvents="none" />
      <LinearGradient
        colors={['#ffd27a', '#ff6ad5', '#7a3cff']}
        locations={[0, 0.5, 1]}
        style={styles.sunOrb}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['transparent', '#ffd27a', 'transparent']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.horizon}
        pointerEvents="none"
      />
      <Svg style={styles.perspGrid} viewBox="0 0 380 260" preserveAspectRatio="none">
        {Array.from({ length: 10 }).map((_, i) => (
          <Line
            key={i}
            x1={i * 42 - 100}
            y1={260}
            x2={190}
            y2={0}
            stroke="#b86bff"
            strokeWidth={0.4}
            opacity={0.5}
          />
        ))}
        {[20, 60, 110, 170, 240].map((y, i) => (
          <Line
            key={`h${i}`}
            x1={0}
            y1={y}
            x2={380}
            y2={y}
            stroke="#b86bff"
            strokeWidth={0.4}
            opacity={0.5}
          />
        ))}
      </Svg>

      <View style={styles.artPad}>
        <View style={styles.spacerTop} />
        <View style={styles.mtAuto}>
          <Text style={[styles.ambiance, { color: '#fbcfe8' }]}>{card.ambiance}</Text>
          <View style={{ marginTop: 8 }}>
            {lines.map((line, i) => (
              <Text
                key={`${line}-${i}`}
                style={[
                  styles.titleLight,
                  i === 1 && [styles.titleItalic, styles.titleSerifLg],
                  { color: i === 1 ? '#ffd27a' : '#ffffff' },
                ]}
              >
                {line}
              </Text>
            ))}
          </View>
          <Text style={[styles.bodyMuted, styles.titleItalic]}>« {quoteText(card)} »</Text>
          <View style={styles.speakerRow}>
            <LinearGradient colors={['#f9a8d4', '#a855f7']} style={styles.speakerAvatar} />
            <View>
              <Text style={styles.speakerName}>Pr. Aïssatou Diallo</Text>
              <Text style={styles.speakerOrg}>SORBONNE · MIT</Text>
            </View>
          </View>
          <View style={[styles.metaPad, { marginTop: 12 }]}>
            <Text style={styles.metaLabel}>SESSION</Text>
            <Text style={styles.metaValue}>{date}</Text>
            <Text style={styles.metaPlace}>{place}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function LayoutPortesOuvertes({
  card,
  imageUri,
  gold,
  live,
}: {
  card: OfficialMotherCardMeta;
  imageUri: string;
  gold: string;
  live?: OfficialPackLiveFields;
}) {
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  return (
    <View style={[styles.fill, { backgroundColor: '#0a1a14' }]}>
      <LinearGradient
        colors={['#0a1a14', '#0e2e22', '#001008']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Image source={packMotherCardImageSource(card.assetModule, imageUri)} style={[StyleSheet.absoluteFill, { opacity: 0.9 }]} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(0,16,8,0.45)', 'rgba(0,16,8,0.15)', 'rgba(0,16,8,0.95)']}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {/* door split approximation */}
      <View style={[styles.doorShell, { shadowColor: '#000', borderColor: hexAlpha(gold, 0.4) }]} pointerEvents="none">
        <LinearGradient colors={['#1c4a3a', '#0e2e22']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.doorPanel}>
          <View style={[styles.doorKnob, { right: 12, backgroundColor: gold }]} />
        </LinearGradient>
        <LinearGradient colors={['#1c4a3a', '#0e2e22']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={styles.doorPanel}>
          <View style={[styles.doorKnob, { left: 12, backgroundColor: gold }]} />
        </LinearGradient>
        <View style={styles.doorLight} />
      </View>
      <View style={styles.floorGlow} pointerEvents="none" />

      <View style={styles.artPad}>
        <View style={styles.spacerTop} />
        <View style={[styles.mtAuto, styles.centerBlock]}>
          <Text style={[styles.ambiance, { color: '#a7f3d0', textAlign: 'center' }]}>{card.ambiance}</Text>
          <View style={{ marginTop: 8, alignItems: 'center' }}>
            {lines.map((line, i) => (
              <Text
                key={`${line}-${i}`}
                style={[
                  i === 0 ? styles.titleLight : [styles.titleSerifXl, styles.titleItalic],
                  { color: i === 0 ? '#ffffff' : '#ffd27a', textAlign: 'center' },
                ]}
              >
                {line}
              </Text>
            ))}
          </View>
          <Text style={[styles.bodyMuted, styles.titleItalic, { textAlign: 'center', maxWidth: 260 }]}>
            « {quoteText(card)} »
          </Text>
          <View style={[styles.metaPad, { marginTop: 24, alignSelf: 'stretch' }]}>
            <Text style={styles.metaLabel}>ACCUEIL</Text>
            <Text style={styles.metaValue}>{date}</Text>
            <Text style={styles.metaPlace}>{place}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function EducationArt({
  card,
  imageUri,
  gold,
  uid,
  live,
}: {
  card: OfficialMotherCardMeta;
  imageUri: string;
  gold: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  const layoutId = (card.education?.layoutId ?? card.id) as EducationLayoutId;
  switch (layoutId) {
    case 'concours':
      return <LayoutConcours card={card} imageUri={imageUri} live={live} />;
    case 'remise-prix':
      return <LayoutRemisePrix card={card} imageUri={imageUri} gold={gold} uid={uid} live={live} />;
    case 'forum-etudiant':
      return <LayoutForumEtudiant card={card} imageUri={imageUri} uid={uid} live={live} />;
    case 'soutenance':
      return <LayoutSoutenance card={card} imageUri={imageUri} gold={gold} live={live} />;
    case 'conference':
      return <LayoutConference card={card} imageUri={imageUri} live={live} />;
    case 'portes-ouvertes':
      return <LayoutPortesOuvertes card={card} imageUri={imageUri} gold={gold} live={live} />;
    case 'journee-culturelle':
    default:
      return (
        <LayoutJourneeCulturelle card={card} imageUri={imageUri} gold={gold} uid={uid} live={live} />
      );
  }
}

/**
 * Mother Card officielle — pack Éducation & Jeunesse (ZIP education).
 * InvoraFrame chrome + 7 art layouts — aucun redesign.
 */
export function EducationPackMotherCard({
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
  const edu = card.education;
  const theme = resolveEducationTheme(card, themeColor);

  const sidePad = size === 'hero' ? 28 : 40;
  const maxW = Math.max(240, screenW - sidePad);
  const widthCap = size === 'xs' ? 200 : size === 'hero' ? maxW : size === 'lg' ? 340 : 300;
  let width = Math.min(maxW, widthCap);
  let height = width * (16 / 9);
  const cap = maxHeight != null ? Math.min(MAX_H[size], maxHeight) : MAX_H[size];
  if (height > cap) {
    height = cap;
    width = height / (16 / 9);
  }

  if (!edu) {
    return <View style={[styles.shell, { width, height }, style]} />;
  }

  const { gold, selected, light } = theme;

  return (
    <View
      style={[
        styles.shell,
        {
          width,
          height,
          borderColor: 'rgba(255,255,255,0.1)',
          shadowColor: gold,
        },
        style,
      ]}
    >
      <EducationArt card={card} imageUri={imageUri} gold={gold} uid={uid} live={live} />
      <InvoraFrameChrome gold={gold} serial={card.serial} light={light} />
      <PaletteRail
        card={card}
        selected={selected}
        selectable={themeSelectable}
        onSelect={onSelectTheme}
        light={light}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    alignSelf: 'center',
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    shadowOpacity: 0.4,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 18 },
    elevation: 10,
  },
  fill: { ...StyleSheet.absoluteFillObject },
  artPad: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  spacerTop: { height: 40 },
  mtAuto: { marginTop: 'auto' },
  blockGap: { gap: 12 },
  centerBlock: { alignItems: 'center' },

  /* chrome */
  stripeOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.06,
    flexDirection: 'row',
    transform: [{ rotate: '115deg' }, { scale: 1.8 }],
  },
  stripeLine: {
    width: 1,
    height: '100%',
    marginRight: 6,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  innerBorder: {
    ...StyleSheet.absoluteFillObject,
    margin: 10,
    borderRadius: 22,
    borderWidth: 1,
  },
  brackets: {
    ...StyleSheet.absoluteFillObject,
    margin: 14,
    zIndex: 10,
  },
  bracket: {
    position: 'absolute',
    width: 16,
    height: 16,
  },
  bracketTL: { top: 0, left: 0, borderTopWidth: 1, borderLeftWidth: 1 },
  bracketTR: { top: 0, right: 0, borderTopWidth: 1, borderRightWidth: 1 },
  bracketBL: { bottom: 0, left: 0, borderBottomWidth: 1, borderLeftWidth: 1 },
  bracketBR: { bottom: 0, right: 0, borderBottomWidth: 1, borderRightWidth: 1 },
  logo: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoMark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoDot: { width: 6, height: 6, borderRadius: 3 },
  logoText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 4.4,
  },
  series: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 20,
    alignItems: 'flex-end',
  },
  seriesLabel: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 4.5,
  },
  seriesCode: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 3.5,
  },
  qrWrap: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    zIndex: 20,
    alignItems: 'center',
  },

  /* typography */
  ambiance: {
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 5,
    textTransform: 'uppercase',
  },
  titleSerifXl: {
    fontFamily: fonts.serif,
    fontSize: 40,
    lineHeight: 38,
  },
  titleSerifLg: {
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 36,
  },
  titleItalic: {
    fontFamily: fonts.serifItalic,
  },
  titleBlack: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 48,
    lineHeight: 42,
    letterSpacing: -0.5,
    color: '#ffffff',
    fontWeight: '900',
  },
  titleBold: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 36,
    lineHeight: 36,
  },
  titleLight: {
    fontFamily: fonts.sans,
    fontSize: 34,
    lineHeight: 34,
    letterSpacing: 0.5,
    fontWeight: '300',
  },
  bodyMuted: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    maxWidth: 260,
  },
  quoteSerif: {
    fontFamily: fonts.serifItalic,
    fontSize: 12,
  },
  foil: { height: 1, width: 96, marginTop: 4 },
  centerFoil: { height: 1, width: 128, marginVertical: 10, alignSelf: 'center' },
  fullFoil: { height: 1, width: '100%', marginVertical: 8 },
  metaPad: { paddingRight: 96, gap: 2 },
  metaLabel: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 3.5,
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
  },
  metaValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    letterSpacing: 1.5,
    color: '#ffffff',
  },
  metaPlace: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
  },

  /* journee culturelle chips */
  jcChip: {
    position: 'absolute',
    top: 96,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 16,
    transform: [{ rotate: '12deg' }],
  },
  jcOrb: {
    position: 'absolute',
    top: 176,
    left: 32,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ff5fa2',
  },

  /* concours */
  cyanGrid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.3,
  },
  cyanGridH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(0,229,255,0.18)',
  },
  cyanGridV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(0,229,255,0.18)',
  },
  sphereWrap: {
    position: 'absolute',
    top: '28%',
    alignSelf: 'center',
    left: '50%',
    marginLeft: -88,
    width: 176,
    height: 176,
  },
  sphere: {
    width: 176,
    height: 176,
    borderRadius: 88,
  },
  sphereRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 88,
    borderWidth: 1,
    borderColor: 'rgba(103,232,249,0.4)',
  },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  pill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(34,211,238,0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  pillText: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 2,
    color: 'rgba(165,243,252,0.8)',
  },

  /* remise */
  spotlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  trophyWrap: {
    position: 'absolute',
    top: '14%',
    alignSelf: 'center',
    left: '50%',
    marginLeft: -110,
  },

  /* forum */
  statRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  statChip: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    padding: 8,
  },
  statNum: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: '#a5f3fc',
  },
  statLabel: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.4)',
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 16,
    marginTop: 8,
    paddingRight: 96,
  },
  avatarStack: { flexDirection: 'row' },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#06121f',
  },

  /* soutenance */
  parchmentLines: { ...StyleSheet.absoluteFillObject, opacity: 0.3 },
  parchmentLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(60,40,10,0.08)',
  },
  seal: {
    position: 'absolute',
    top: 96,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#8b1a1a',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  sealText: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 2,
    color: '#fef3c7',
  },
  columnsWrap: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -160,
    opacity: 0.5,
  },

  /* conference */
  auroraA: {
    position: 'absolute',
    top: -80,
    left: -80,
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: 'rgba(184,107,255,0.35)',
  },
  auroraB: {
    position: 'absolute',
    top: 160,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255,106,213,0.3)',
  },
  sunOrb: {
    position: 'absolute',
    top: '26%',
    left: '50%',
    marginLeft: -80,
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  horizon: {
    position: 'absolute',
    top: '40%',
    left: 0,
    right: 0,
    height: 1,
  },
  perspGrid: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 260,
  },
  speakerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  speakerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  speakerName: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    color: '#ffffff',
  },
  speakerOrg: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.5)',
  },

  /* portes ouvertes */
  doorShell: {
    position: 'absolute',
    left: 24,
    right: 24,
    top: 64,
    bottom: 128,
    borderTopLeftRadius: 160,
    borderTopRightRadius: 160,
    overflow: 'hidden',
    flexDirection: 'row',
    borderWidth: 2,
  },
  doorPanel: {
    flex: 1,
    position: 'relative',
  },
  doorKnob: {
    position: 'absolute',
    top: '50%',
    marginTop: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  doorLight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    marginLeft: -1,
    width: 2,
    backgroundColor: '#ffe9b0',
    shadowColor: '#ffdc8c',
    shadowOpacity: 0.8,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
  floorGlow: {
    position: 'absolute',
    bottom: 80,
    left: 40,
    right: 40,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,210,122,0.25)',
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
    borderColor: 'rgba(245,230,200,0.28)',
    backgroundColor: 'rgba(10,8,6,0.45)',
  },
  paletteRailLight: {
    borderColor: 'rgba(42,26,5,0.25)',
    backgroundColor: 'rgba(243,236,217,0.75)',
  },
  paletteHint: {
    fontFamily: fonts.sansMedium,
    fontSize: 8,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: 'rgba(245,230,200,0.78)',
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
    backgroundColor: '#f5e6c8',
  },
});
