import { useMemo } from 'react';
import {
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
import type { OfficialPackLiveFields } from '@/components/mother-cards/OfficialPackMotherCard';
import { MotherCardInvoraMark } from '@/components/mother-cards/MotherCardInvoraMark';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import type {
  OfficialMotherCardMeta,
  ReligionCardSpec,
  ReligionLayoutId,
} from '@/lib/mother-cards/types';
import { fonts } from '@/constants/theme';
import { hapticSelection } from '@/lib/haptics';
import {
  OVERLAY_INK,
  OVERLAY_TEXT_SHADOW,
  OVERLAY_VEIL_BOTTOM,
  overlayChrome,
} from '@/lib/mother-cards/overlay-contrast';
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

const GOLD = '#C9A24C';
const SHELL = '#1B120A';
const ASPECT = 16 / 9;
const MAX_H = { xs: 280, sm: 360, md: 460, lg: 560, hero: 640 } as const;

function hexAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function resolveTheme(card: OfficialMotherCardMeta, themeColor?: string | null) {
  const packAccent = card.religion?.accent ?? card.palette[1]?.value ?? GOLD;
  const match = card.palette.find(
    (p) => p.value.toLowerCase() === (themeColor ?? '').trim().toLowerCase(),
  );
  return {
    accent: match?.value ?? packAccent,
    selected: match?.value ?? packAccent,
  };
}

function displayTitle(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string {
  return live?.title?.trim() || card.category;
}

function displayTagline(card: OfficialMotherCardMeta): string {
  return card.religion?.tagline || card.tagline;
}

function InvoraLogo({ accent, serial }: { accent: string; serial: string }) {
  void accent;
  return <MotherCardInvoraMark size={40} variant="lockup" serial={serial} style={styles.logo} />;
}

function InvoraFooter({ accent, serial, index }: { accent: string; serial: string; index: string }) {
  return (
    <>
      <Text style={styles.familyCode}>RELIGIOUS · {index}</Text>
      <View style={styles.qrSeal} pointerEvents="none">
        <InvoraSealQr serial={serial} accent={accent} size={42} variant="scan" />
        <Text style={styles.seriesLabel}>INVORA · SERIES</Text>
      </View>
    </>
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
  if (!selectable || !onSelect) return null;
  return (
    <View style={styles.paletteDock}>
      {card.palette.slice(0, 4).map((p) => {
        const on = p.value.toLowerCase() === selected.toLowerCase();
        return (
          <Pressable
            key={p.value}
            onPress={() => {
              hapticSelection();
              onSelect(p.value, p.name);
            }}
            style={[
              styles.swatch,
              { backgroundColor: p.value },
              on && { borderColor: '#fff', borderWidth: 2 },
            ]}
          />
        );
      })}
    </View>
  );
}

type LayoutProps = {
  spec: ReligionCardSpec;
  accent: string;
  title: string;
  tagline: string;
};

function LayoutShaftBottom({ accent, title, tagline }: LayoutProps) {
  return (
    <LinearGradient
      colors={['transparent', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.95)']}
      locations={[0, 0.35, 1]}
      style={styles.shaft}
    >
      <Text style={[styles.monoGold, { color: OVERLAY_INK }, OVERLAY_TEXT_SHADOW]}>Mother Card</Text>
      <Text style={styles.titleCenter}>{title}</Text>
      <Text style={styles.tagItalic}>{tagline}</Text>
    </LinearGradient>
  );
}

function LayoutStageTopLeft({ title, tagline }: LayoutProps) {
  return (
    <View style={styles.stageRail}>
      <Text style={styles.stageTag}>{tagline}</Text>
      <Text style={styles.stageTitle}>{title}</Text>
    </View>
  );
}

function LayoutCandleCorner({ accent, title, tagline }: LayoutProps) {
  return (
    <View style={[styles.candle, { borderLeftColor: hexAlpha(accent, 0.5) }]}>
      <Text style={[styles.monoGold, { color: OVERLAY_INK }, OVERLAY_TEXT_SHADOW]}>Nuit · Veillée</Text>
      <Text style={styles.titleLeft}>{title}</Text>
      <Text style={styles.tagItalic}>{tagline}</Text>
    </View>
  );
}

function LayoutHorizonTop({ title, tagline }: LayoutProps) {
  return (
    <View style={styles.horizon}>
      <Text style={styles.horizonTitle}>{title}</Text>
      <Text style={styles.horizonTag}>{tagline}</Text>
    </View>
  );
}

function LayoutLanternSide({ accent, title, tagline }: LayoutProps) {
  return (
    <>
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.7)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.lanternRail}
      >
        <Text style={[styles.lanternRailTxt, { color: OVERLAY_INK }, OVERLAY_TEXT_SHADOW]}>◯ · Mawlid</Text>
      </LinearGradient>
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.9)']}
        style={styles.lanternBottom}
      >
        <Text style={styles.titleLeft}>{title}</Text>
        <Text style={[styles.tagItalic, { color: 'rgba(245,240,230,0.88)' }]}>{tagline}</Text>
      </LinearGradient>
    </>
  );
}

function LayoutTableSplit({ accent, title, tagline }: LayoutProps) {
  return (
    <View style={[styles.tableSplit, { borderColor: hexAlpha(accent, 0.4) }]}>
      <Text style={[styles.monoGold, { color: OVERLAY_INK }, OVERLAY_TEXT_SHADOW]}>Mother Card</Text>
      <Text style={styles.titleLeft}>{title}</Text>
      <Text style={styles.tagItalic}>{tagline}</Text>
    </View>
  );
}

function LayoutSkyBanner({ title, tagline }: LayoutProps) {
  return (
    <View style={styles.skyBanner}>
      <Text style={styles.skyTitle}>{title}</Text>
      <Text style={styles.skyTag}>{tagline}</Text>
    </View>
  );
}

function LayoutCircleCenter({ title, tagline }: LayoutProps) {
  return (
    <View style={styles.circleCenter}>
      <Text style={[styles.monoGold, { color: OVERLAY_INK }, OVERLAY_TEXT_SHADOW]}>— Cercle —</Text>
      <Text style={styles.circleTitle}>{title}</Text>
      <Text style={styles.tagItalic}>{tagline}</Text>
    </View>
  );
}

function ReligionLayout(props: LayoutProps & { layoutId: ReligionLayoutId }) {
  switch (props.layoutId) {
    case 'stage-top-left':
      return <LayoutStageTopLeft {...props} />;
    case 'candle-corner':
      return <LayoutCandleCorner {...props} />;
    case 'horizon-top':
      return <LayoutHorizonTop {...props} />;
    case 'lantern-side':
      return <LayoutLanternSide {...props} />;
    case 'table-split':
      return <LayoutTableSplit {...props} />;
    case 'sky-banner':
      return <LayoutSkyBanner {...props} />;
    case 'circle-center':
      return <LayoutCircleCenter {...props} />;
    case 'shaft-bottom':
    default:
      return <LayoutShaftBottom {...props} />;
  }
}

/**
 * Mother Card officielle — pack Religion & Spiritualité (ZIP divine-mother-cards).
 * 8 layouts ZIP — aucun redesign.
 */
export function ReligionPackMotherCard({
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
  const spec = card.religion;
  const theme = resolveTheme(card, themeColor);

  const sidePad = size === 'hero' ? 28 : 40;
  const maxW = Math.max(240, screenW - sidePad);
  const widthCap = size === 'xs' ? 200 : size === 'hero' ? maxW : size === 'lg' ? 340 : 300;
  let width = Math.min(maxW, widthCap);
  let height = width * ASPECT;
  const cap = maxHeight != null ? Math.min(MAX_H[size], maxHeight) : MAX_H[size];
  if (height > cap) {
    height = cap;
    width = height / ASPECT;
  }

  const imageSource = useMemo(
    (): ImageSourcePropType | undefined => packMotherCardImageSource(card.assetModule, imageUri),
    [card.assetModule, imageUri],
  );

  if (!spec) {
    return <View style={[styles.shell, { width, height }, style]} />;
  }

  const title = displayTitle(card, live);
  const tagline = displayTagline(card);

  return (
    <View style={[styles.shell, { width, height }, style]}>
      {imageSource ? <Image source={imageSource} style={styles.fill} resizeMode="cover" /> : null}
      <LinearGradient
        colors={[...OVERLAY_VEIL_BOTTOM]}
        locations={[0.45, 0.7, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['rgba(0,0,0,0.45)', 'transparent']}
        locations={[0, 0.35]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <ReligionLayout
        layoutId={spec.layoutId}
        spec={spec}
        accent={theme.accent}
        title={title}
        tagline={tagline}
      />
      <View style={styles.innerRing} pointerEvents="none" />
      <InvoraLogo accent={theme.accent} serial={card.serial} />
      <InvoraFooter accent={theme.accent} serial={card.serial} index={card.index} />
      <PaletteDock
        card={card}
        selected={theme.selected}
        selectable={themeSelectable}
        onSelect={onSelectTheme}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    alignSelf: 'center',
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: SHELL,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  fill: { ...StyleSheet.absoluteFillObject },
  innerRing: {
    ...StyleSheet.absoluteFillObject,
    margin: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  logo: {
    position: 'absolute',
    left: 16,
    top: 16,
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoMark: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GOLD,
  },
  logoI: {
    fontFamily: fonts.serif,
    fontSize: 14,
    color: SHELL,
  },
  logoWord: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 3.5,
    textTransform: 'uppercase',
  },
  logoSerial: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.55)',
  },
  familyCode: {
    position: 'absolute',
    left: 16,
    bottom: 20,
    zIndex: 30,
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.45)',
  },
  qrSeal: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    zIndex: 30,
    alignItems: 'flex-end',
    gap: 4,
  },
  seriesLabel: {
    fontFamily: fonts.sans,
    fontSize: 7,
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.55)',
  },
  paletteDock: {
    position: 'absolute',
    left: 14,
    bottom: 48,
    zIndex: 50,
    flexDirection: 'row',
    gap: 5,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  shaft: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 22,
    paddingBottom: 64,
    paddingTop: 80,
    alignItems: 'center',
    gap: 6,
  },
  monoGold: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 2.8,
    textTransform: 'uppercase',
  },
  titleCenter: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 30,
    color: '#fff',
    textAlign: 'center',
  },
  titleLeft: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 26,
    color: '#fff',
  },
  tagItalic: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 12,
    lineHeight: 16,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  stageRail: {
    position: 'absolute',
    right: 18,
    top: '50%',
    marginTop: -80,
    width: 36,
    alignItems: 'center',
    gap: 10,
  },
  stageTag: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    width: 120,
    transform: [{ rotate: '90deg' }],
  },
  stageTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: '#fff',
    width: 160,
    transform: [{ rotate: '90deg' }],
    marginTop: 70,
  },
  candle: {
    position: 'absolute',
    left: 18,
    top: '42%',
    maxWidth: '68%',
    borderLeftWidth: 1,
    paddingLeft: 14,
    gap: 6,
  },
  horizon: {
    position: 'absolute',
    top: 56,
    left: 22,
    right: 22,
    alignItems: 'center',
    gap: 6,
  },
  horizonTitle: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 28,
    color: '#2A3540',
    textAlign: 'center',
  },
  horizonTag: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 12,
    color: 'rgba(42,53,64,0.75)',
    textAlign: 'center',
  },
  lanternRail: {
    position: 'absolute',
    top: 56,
    bottom: 56,
    right: 0,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lanternRailTxt: {
    fontFamily: fonts.serif,
    fontSize: 12,
    transform: [{ rotate: '90deg' }],
    width: 90,
    textAlign: 'center',
  },
  lanternBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 22,
    paddingRight: 64,
    paddingBottom: 64,
    paddingTop: 56,
    gap: 6,
  },
  tableSplit: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '42%',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 4,
  },
  skyBanner: {
    position: 'absolute',
    left: 14,
    right: 14,
    top: 56,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.88)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4,
  },
  skyTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 24,
    color: '#1A2430',
  },
  skyTag: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 11,
    color: 'rgba(26,36,48,0.7)',
  },
  circleCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
    gap: 8,
  },
  circleTitle: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 30,
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
});
