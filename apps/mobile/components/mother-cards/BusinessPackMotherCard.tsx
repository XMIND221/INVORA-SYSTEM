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
  BusinessCardSpec,
  BusinessLayoutId,
  OfficialMotherCardMeta,
} from '@/lib/mother-cards/types';
import { fonts } from '@/constants/theme';
import { hapticSelection } from '@/lib/haptics';
import {
  OVERLAY_INK,
  OVERLAY_TEXT_SHADOW,
  OVERLAY_VEIL_FULL,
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

const DEFAULT_GOLD = '#f5d57a';
const SHELL = '#0a0a0f';
/** ZIP aspect-[9/16] */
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

function hexLuminance(hex: string): number {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function resolveTheme(card: OfficialMotherCardMeta, themeColor?: string | null) {
  const packAccent = card.business?.accent ?? card.palette[0]?.value ?? DEFAULT_GOLD;
  const match = card.palette.find(
    (p) => p.value.toLowerCase() === (themeColor ?? '').trim().toLowerCase(),
  );
  const selected = match?.value ?? packAccent;
  let accent = selected;
  if (hexLuminance(accent) < 0.18) {
    accent =
      card.palette.find((p) => {
        const L = hexLuminance(p.value);
        return L >= 0.35 && L <= 0.9;
      })?.value ?? packAccent;
  }
  return {
    accent,
    accent2: card.business?.accent2 ?? accent,
    selected,
    name: match?.name ?? card.palette[0]?.name ?? 'Thème',
  };
}

function displayTitle(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string {
  return live?.title?.trim() || card.business?.artisticTitle || card.category;
}

function Chip({ label, accent }: { label: string; accent: string }) {
  return (
    <View style={[styles.chip, { borderColor: hexAlpha(accent, 0.4), backgroundColor: hexAlpha(accent, 0.07) }]}>
      <Text style={styles.chipTxt}>{label}</Text>
    </View>
  );
}

function ChipRow({ labels, accent }: { labels: string[]; accent: string }) {
  return (
    <View style={styles.chipRow}>
      {labels.map((x) => (
        <Chip key={x} label={x} accent={accent} />
      ))}
    </View>
  );
}

function InvoraLogo({ accent }: { accent: string }) {
  return (
    <MotherCardInvoraMark
      size={40}
      variant="lockup"
      tint={accent}
      subtitle="Signature Series"
      style={styles.logo}
    />
  );
}

function InvoraQrSeal({ accent, code }: { accent: string; code: string }) {
  return (
    <View style={styles.qrSeal} pointerEvents="none">
      <View
        style={[
          styles.qrBox,
          {
            borderColor: hexAlpha(accent, 0.8),
            shadowColor: accent,
          },
        ]}
      >
        <InvoraSealQr serial={code} accent={accent} size={56} variant="scan" />
      </View>
      <Text style={[styles.qrCode, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>{code}</Text>
    </View>
  );
}

function InvoraFrame({ accent }: { accent: string }) {
  const c = { borderColor: hexAlpha(accent, 0.53) };
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.innerBorder} />
      <View style={[styles.bracket, styles.bracketTL, c]} />
      <View style={[styles.bracket, styles.bracketTR, c]} />
      <View style={[styles.bracket, styles.bracketBL, c]} />
      <View style={[styles.bracket, styles.bracketBR, c]} />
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
  spec: BusinessCardSpec;
  accent: string;
  accent2: string;
  title: string;
  category: string;
};

function LayoutMonolith({ accent, title, category, spec }: LayoutProps) {
  return (
    <View style={styles.artSafe}>
      <LinearGradient
        colors={['transparent', accent, 'transparent']}
        style={styles.monoLine}
      />
      <Text style={[styles.monoTitle, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>{title}</Text>
      <View style={styles.monoBottom}>
        <Text style={styles.catMuted}>{category}</Text>
        <Text style={styles.tagline}>{spec.tagline}</Text>
        <ChipRow labels={spec.ambiance} accent={accent} />
      </View>
    </View>
  );
}

function LayoutGala({ accent, title, spec }: LayoutProps) {
  return (
    <View style={[styles.artSafe, styles.centerCol]}>
      <Text style={[styles.ornament, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>◆ ◆ ◆</Text>
      <Text style={styles.catMuted}>Soirée Signature</Text>
      <Text style={[styles.galaTitle, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>{title}</Text>
      <LinearGradient
        colors={['transparent', accent, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.hairline}
      />
      <Text style={[styles.tagline, styles.centerTxt]}>{spec.tagline}</Text>
      <ChipRow labels={spec.ambiance} accent={accent} />
    </View>
  );
}

function LayoutSpotlight({ accent, title, category, spec }: LayoutProps) {
  return (
    <View style={styles.artSafe}>
      <LinearGradient
        colors={[hexAlpha(accent, 0.55), 'transparent']}
        style={styles.spotlightBeam}
      />
      <View style={styles.spotBottom}>
        <Text style={[styles.catAccent, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>{category}</Text>
        <Text style={[styles.spotTitle, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>{title}</Text>
        <Text style={styles.tagline}>{spec.tagline}</Text>
        <ChipRow labels={spec.ambiance} accent={accent} />
      </View>
    </View>
  );
}

function LayoutPodium({ accent, title, category, spec }: LayoutProps) {
  return (
    <View style={styles.artSafe}>
      <View style={styles.podiumCenter}>
        <View
          style={[
            styles.diamond,
            {
              borderColor: accent,
              shadowColor: accent,
            },
          ]}
        />
        <View style={styles.podiumText}>
          <Text style={[styles.catAccent, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>Keynote</Text>
          <Text style={styles.podiumTitle}>{title}</Text>
          <Text style={[styles.dash, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>—</Text>
          <Text style={styles.catMuted}>{category}</Text>
        </View>
      </View>
      <View style={styles.podiumFooter}>
        <Text style={styles.tagline}>{spec.tagline}</Text>
        <ChipRow labels={spec.ambiance} accent={accent} />
      </View>
    </View>
  );
}

function LayoutManuscript({ accent, title, category, spec }: LayoutProps) {
  return (
    <View style={styles.artSafe}>
      <View style={[styles.msHead, { borderBottomColor: hexAlpha(accent, 0.27) }]}>
        <Text style={styles.catMuted}>Chapitre · {category}</Text>
      </View>
      <Text style={[styles.msTitle, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>{title}</Text>
      <View style={styles.msQuote}>
        <Text style={[styles.dropCap, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>«</Text>
        <Text style={styles.msTagline}>{spec.tagline}</Text>
      </View>
      <View style={[styles.msFooter, { borderTopColor: hexAlpha(accent, 0.27) }]}>
        {spec.ambiance.map((x) => (
          <Text key={x} style={[styles.msItem, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>
            — {x}
          </Text>
        ))}
      </View>
    </View>
  );
}

function LayoutAtelier({ accent, accent2, title, category, spec }: LayoutProps) {
  return (
    <View style={[styles.artSafe, { gap: 10 }]}>
      <View style={styles.blueprint}>
        {Array.from({ length: 9 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.blueprintCell,
              {
                borderColor: hexAlpha(accent, 0.33),
                backgroundColor:
                  i % 3 === 0 ? hexAlpha(accent2, 0.15) : i % 5 === 0 ? hexAlpha(accent, 0.09) : 'transparent',
              },
            ]}
          />
        ))}
      </View>
      <Text style={[styles.atelierTitle, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>{title}_</Text>
      <Text style={[styles.tagline, { fontFamily: fonts.sans }]}>{spec.tagline}</Text>
      <View style={styles.atelierFooter}>
        <ChipRow labels={spec.ambiance} accent={accent} />
        <Text style={styles.catMuted}>{category}</Text>
      </View>
    </View>
  );
}

function LayoutLounge({ accent, title, spec }: LayoutProps) {
  return (
    <View style={styles.artSafe}>
      <View style={styles.loungeCenter}>
        <View style={[styles.ring, styles.ringSm, { borderColor: accent }]} />
        <View style={[styles.ring, styles.ringLg, { borderColor: accent }]} />
        <View style={[styles.infinity, { borderColor: hexAlpha(accent, 0.67) }]}>
          <Text style={[styles.infinityTxt, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>∞</Text>
        </View>
      </View>
      <View style={styles.connectRow}>
        <LinearGradient colors={['transparent', accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.connectLine} />
        <Text style={[styles.connectLabel, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>Connect</Text>
        <LinearGradient colors={[accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.connectLine} />
      </View>
      <Text style={styles.loungeTitle}>{title}</Text>
      <Text style={[styles.tagline, styles.centerTxt]}>{spec.tagline}</Text>
      <View style={styles.centerChips}>
        <ChipRow labels={spec.ambiance} accent={accent} />
      </View>
    </View>
  );
}

function LayoutVip({ accent, title, category, spec }: LayoutProps) {
  return (
    <View style={[styles.artSafe, styles.centerCol]}>
      <Text style={[styles.vipStar, { color: OVERLAY_INK, textShadowColor: 'rgba(0,0,0,0.8)' }]}>✦</Text>
      <Text style={styles.catMuted}>Accès Privé</Text>
      <Text style={[styles.vipTitle, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>{title}</Text>
      <Text style={styles.catMuted}>{category}</Text>
      <Text style={[styles.tagline, styles.centerTxt, { fontStyle: 'italic' }]}>{spec.tagline}</Text>
      <View style={styles.vipBottom}>
        <ChipRow labels={spec.ambiance} accent={accent} />
        <View style={styles.vipDivider}>
          <View style={[styles.vipHair, { backgroundColor: accent }]} />
          <Text style={[styles.vipDiamond, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>◆</Text>
          <View style={[styles.vipHair, { backgroundColor: accent }]} />
        </View>
      </View>
    </View>
  );
}

function LayoutAssembly({ accent, title, category, spec }: LayoutProps) {
  return (
    <View style={styles.artSafe}>
      <Text style={styles.catMuted}>{category}</Text>
      <View style={styles.dataGrid}>
        {Array.from({ length: 84 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.dataBar,
              {
                backgroundColor:
                  i % 9 === 0 ? accent : i % 4 === 0 ? hexAlpha(accent, 0.33) : hexAlpha(accent, 0.12),
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.statsRow}>
        {[
          { v: '96%', l: 'Quorum' },
          { v: '12', l: 'Motions' },
          { v: '2026', l: 'Session' },
        ].map((s) => (
          <View key={s.l} style={styles.statCell}>
            <Text style={[styles.statVal, { color: OVERLAY_INK, ...OVERLAY_TEXT_SHADOW }]}>{s.v}</Text>
            <Text style={styles.statLabel}>{s.l}</Text>
          </View>
        ))}
      </View>
      <View style={styles.assemblyBottom}>
        <Text style={styles.assemblyTitle}>{title}</Text>
        <Text style={styles.tagline}>{spec.tagline}</Text>
        <ChipRow labels={spec.ambiance} accent={accent} />
      </View>
    </View>
  );
}

function BusinessLayout(props: LayoutProps & { layoutId: BusinessLayoutId }) {
  switch (props.layoutId) {
    case 'gala':
      return <LayoutGala {...props} />;
    case 'spotlight':
      return <LayoutSpotlight {...props} />;
    case 'podium':
      return <LayoutPodium {...props} />;
    case 'manuscript':
      return <LayoutManuscript {...props} />;
    case 'atelier':
      return <LayoutAtelier {...props} />;
    case 'lounge':
      return <LayoutLounge {...props} />;
    case 'vip':
      return <LayoutVip {...props} />;
    case 'assembly':
      return <LayoutAssembly {...props} />;
    case 'monolith':
    default:
      return <LayoutMonolith {...props} />;
  }
}

/**
 * Mother Card officielle — pack Business & Professionnel (ZIP signature-cards).
 * Shell + 9 layouts — aucun redesign.
 */
export function BusinessPackMotherCard({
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
  const spec = card.business;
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

  const { accent, accent2, selected } = theme;
  const title = displayTitle(card, live);

  return (
    <View style={[styles.shell, { width, height }, style]}>
      {imageSource ? <Image source={imageSource} style={styles.fill} resizeMode="cover" /> : null}
      <LinearGradient
        colors={[...OVERLAY_VEIL_FULL]}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <BusinessLayout
        layoutId={spec.layoutId}
        spec={spec}
        accent={accent}
        accent2={accent2}
        title={title}
        category={card.category}
      />

      <InvoraFrame accent={accent} />
      <InvoraLogo accent={accent} />
      <InvoraQrSeal accent={accent} code={card.serial} />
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
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: SHELL,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  fill: { ...StyleSheet.absoluteFillObject },
  artSafe: {
    ...StyleSheet.absoluteFillObject,
    paddingTop: 64,
    paddingBottom: 96,
    paddingHorizontal: 20,
  },
  centerCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerBorder: {
    ...StyleSheet.absoluteFillObject,
    margin: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  bracket: { position: 'absolute', width: 16, height: 16 },
  bracketTL: { left: 12, top: 12, borderLeftWidth: 1, borderTopWidth: 1 },
  bracketTR: { right: 12, top: 12, borderRightWidth: 1, borderTopWidth: 1 },
  bracketBL: { left: 12, bottom: 12, borderLeftWidth: 1, borderBottomWidth: 1 },
  bracketBR: { right: 12, bottom: 12, borderRightWidth: 1, borderBottomWidth: 1 },
  logo: {
    position: 'absolute',
    left: 20,
    top: 20,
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
    backgroundColor: 'rgba(0,0,0,0.55)',
    shadowOpacity: 0.45,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  logoI: {
    fontFamily: fonts.serif,
    fontSize: 13,
  },
  logoWord: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 4.5,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.9)',
  },
  logoSeries: {
    marginTop: 3,
    fontFamily: fonts.sans,
    fontSize: 7.5,
    letterSpacing: 3.2,
    textTransform: 'uppercase',
  },
  qrSeal: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    zIndex: 30,
    alignItems: 'flex-end',
    gap: 6,
  },
  qrBox: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 6,
    backgroundColor: 'rgba(0,0,0,0.72)',
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  qrCode: {
    fontFamily: fonts.sansMedium,
    fontSize: 8.5,
    letterSpacing: 2.8,
    textTransform: 'uppercase',
  },
  paletteDock: {
    position: 'absolute',
    left: 16,
    bottom: 18,
    zIndex: 50,
    flexDirection: 'row',
    gap: 6,
  },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipTxt: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.85)',
  },
  catMuted: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 3.2,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.55)',
  },
  catAccent: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  tagline: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 16,
    color: 'rgba(255,255,255,0.72)',
    marginTop: 8,
  },
  centerTxt: { textAlign: 'center' },
  monoLine: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 2,
  },
  monoTitle: {
    position: 'absolute',
    right: 12,
    top: 8,
    fontFamily: fonts.serif,
    fontSize: 48,
    lineHeight: 42,
    textAlign: 'right',
    width: 56,
  },
  monoBottom: {
    position: 'absolute',
    left: 0,
    bottom: 8,
    maxWidth: '60%',
  },
  ornament: {
    fontSize: 20,
    letterSpacing: 6,
  },
  galaTitle: {
    marginTop: 10,
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 42,
    lineHeight: 44,
  },
  hairline: {
    marginTop: 14,
    height: 1,
    width: 96,
  },
  spotlightBeam: {
    position: 'absolute',
    left: '10%',
    right: '10%',
    top: -8,
    height: '45%',
    opacity: 0.7,
  },
  spotBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  spotTitle: {
    marginTop: 10,
    fontFamily: fonts.serif,
    fontSize: 42,
    lineHeight: 42,
    textTransform: 'uppercase',
    color: '#fff',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  podiumCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamond: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderWidth: 1,
    transform: [{ rotate: '45deg' }],
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
  podiumText: { alignItems: 'center', zIndex: 1 },
  podiumTitle: {
    marginTop: 6,
    fontFamily: fonts.serif,
    fontSize: 36,
    textTransform: 'uppercase',
    color: '#fff',
  },
  dash: { marginTop: 6, fontSize: 20 },
  podiumFooter: { maxWidth: '70%' },
  msHead: {
    borderBottomWidth: 1,
    paddingBottom: 10,
  },
  msTitle: {
    marginTop: 14,
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 32,
    lineHeight: 36,
  },
  msQuote: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  dropCap: {
    fontFamily: fonts.serif,
    fontSize: 40,
    lineHeight: 36,
    marginRight: 6,
  },
  msTagline: {
    flex: 1,
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.8)',
  },
  msFooter: {
    marginTop: 'auto',
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 4,
  },
  msItem: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
  },
  blueprint: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  blueprintCell: {
    width: '31%',
    aspectRatio: 1,
    borderWidth: 1,
    borderRadius: 2,
  },
  atelierTitle: {
    marginTop: 4,
    fontFamily: fonts.sansSemiBold,
    fontSize: 32,
    letterSpacing: -0.5,
    textTransform: 'uppercase',
  },
  atelierFooter: {
    marginTop: 'auto',
    gap: 6,
  },
  loungeCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
  },
  ringSm: { width: 130, height: 130 },
  ringLg: { width: 180, height: 180, opacity: 0.7 },
  infinity: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  infinityTxt: {
    fontFamily: fonts.serif,
    fontSize: 28,
  },
  connectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  connectLine: { flex: 1, height: 1 },
  connectLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  loungeTitle: {
    fontFamily: fonts.serif,
    fontSize: 32,
    color: '#fff',
    textAlign: 'center',
  },
  centerChips: { alignItems: 'center', marginTop: 4 },
  vipStar: {
    fontSize: 48,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  vipTitle: {
    marginTop: 6,
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 36,
    textAlign: 'center',
  },
  vipBottom: {
    marginTop: 'auto',
    alignItems: 'center',
    gap: 12,
  },
  vipDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  vipHair: { width: 48, height: 1 },
  vipDiamond: { fontSize: 16 },
  dataGrid: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
  },
  dataBar: {
    width: '7.5%',
    height: 8,
    borderRadius: 1,
  },
  statsRow: {
    marginTop: 14,
    flexDirection: 'row',
  },
  statCell: { flex: 1 },
  statVal: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
  },
  statLabel: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.55)',
    marginTop: 2,
  },
  assemblyBottom: { marginTop: 'auto' },
  assemblyTitle: {
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 36,
    textTransform: 'uppercase',
    color: '#fff',
  },
});
