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
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import type { OfficialPackLiveFields } from '@/components/mother-cards/OfficialPackMotherCard';
import { MotherCardInvoraMark } from '@/components/mother-cards/MotherCardInvoraMark';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import type {
  InstitutionnelCardSpec,
  InstitutionnelLayoutId,
  OfficialMotherCardMeta,
} from '@/lib/mother-cards/types';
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

const DEFAULT_GOLD = '#D4AF37';
const IVORY = '#F5EFE0';
const SHELL = '#0A0806';
/** ZIP aspect-[9/16] → height = width * (16/9) */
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
  const packAccent = card.institutionnel?.accent ?? card.palette[0]?.value ?? DEFAULT_GOLD;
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
  return { accent, selected, name: match?.name ?? card.palette[0]?.name ?? 'Thème' };
}

function displayTitle(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string {
  return live?.title?.trim() || card.institutionnel?.poeticTitle || card.category;
}

function displayItalic(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string | undefined {
  if (live?.title?.trim()) return undefined;
  return card.institutionnel?.poeticItalic;
}

/* ─── Shared chrome (ZIP InvoraBrand) ───────────────────────────────────── */

function CornerFrame({ accent }: { accent: string }) {
  const c = { borderColor: accent };
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.insetRing, { shadowColor: accent }]} />
      <View style={[styles.corner, styles.cornerTL, c]} />
      <View style={[styles.corner, styles.cornerTR, c]} />
      <View style={[styles.corner, styles.cornerBL, c]} />
      <View style={[styles.corner, styles.cornerBR, c]} />
    </View>
  );
}

function InvoraLogo({ accent }: { accent: string }) {
  void accent;
  return <MotherCardInvoraMark size={38} variant="lockup" style={styles.logo} />;
}

function InvoraSignature({ serial, accent }: { serial: string; accent: string }) {
  return (
    <View style={styles.signature} pointerEvents="none">
      <View style={styles.signatureText}>
        <Text style={styles.seriesLabel}>INVORA · Series</Text>
        <Text style={[styles.seriesCode, { color: OVERLAY_INK }]}>{serial}</Text>
      </View>
      <InvoraSealQr serial={serial} accent={accent} size={42} variant="scan" />
    </View>
  );
}

function LuxOverlay() {
  return (
    <>
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.55)']}
        locations={[0.55, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['transparent', 'rgba(255,230,170,0.12)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { opacity: 0.35 }]}
        pointerEvents="none"
      />
    </>
  );
}

function Bg({
  source,
  veil,
}: {
  source?: ImageSourcePropType;
  veil: [string, string, ...string[]];
}) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {source ? <Image source={source} style={styles.fill} resizeMode="cover" /> : null}
      <LinearGradient colors={veil} style={StyleSheet.absoluteFill} />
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
              on && { borderColor: IVORY, borderWidth: 2 },
            ]}
          />
        );
      })}
    </View>
  );
}

/* ─── Layouts ───────────────────────────────────────────────────────────── */

type LayoutProps = {
  spec: InstitutionnelCardSpec;
  accent: string;
  title: string;
  italic?: string;
  category: string;
  imageSource?: ImageSourcePropType;
  serial: string;
};

function LayoutCeremonie({ spec, accent, title, category, imageSource, serial }: LayoutProps) {
  return (
    <View style={styles.fill}>
      <Bg
        source={imageSource}
        veil={['rgba(0,0,0,0.55)', 'rgba(0,0,0,0.4)', 'rgba(0,0,0,0.95)']}
      />
      <View style={[styles.axis, { backgroundColor: hexAlpha(accent, 0.45) }]} />
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: 12 }).map((_, k) => (
          <Line
            key={k}
            x1="50%"
            y1="0"
            x2={`${8 + k * 7}%`}
            y2="100%"
            stroke={accent}
            strokeWidth={0.4}
            opacity={0.25}
          />
        ))}
      </Svg>
      <CornerFrame accent={accent} />
      <View style={styles.ceremonieBody}>
        <Text style={[styles.volMono, { color: OVERLAY_INK }]}>Vol · {spec.vol}</Text>
        <View style={[styles.hairline, { backgroundColor: accent }]} />
        <View style={styles.ceremonieSealWrap}>
          <View style={[styles.sealOuter, { borderColor: accent }]}>
            <View style={[styles.sealInner, { borderColor: accent }]}>
              <Text style={[styles.sealLetter, { color: OVERLAY_INK }]}>{spec.sealLetter ?? 'P'}</Text>
            </View>
          </View>
          <Text style={styles.subMuted}>{spec.subtitle}</Text>
        </View>
        <Text style={styles.titleCenter}>{title}</Text>
        <Text style={[styles.catMono, { color: OVERLAY_INK }]}>{category}</Text>
        <Text style={styles.blurbCenter}>{spec.blurb}</Text>
        <Text style={[styles.motto, { color: OVERLAY_INK }]}>{spec.motto}</Text>
      </View>
      <LuxOverlay />
      <InvoraLogo accent={accent} />
      <InvoraSignature serial={serial} accent={accent} />
    </View>
  );
}

function LayoutInauguration({
  spec,
  accent,
  title,
  italic,
  category,
  imageSource,
  serial,
}: LayoutProps) {
  return (
    <View style={styles.fill}>
      <Bg
        source={imageSource}
        veil={['rgba(0,0,0,0.2)', 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0.95)']}
      />
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 400 600" pointerEvents="none">
        {Array.from({ length: 16 }).map((_, k) => {
          const a = k * 0.18;
          return (
            <Line
              key={k}
              x1={380}
              y1={40}
              x2={380 - Math.cos(a) * 800}
              y2={40 + Math.sin(a) * 800}
              stroke={accent}
              strokeWidth={0.4}
              opacity={0.4}
            />
          );
        })}
      </Svg>
      <View style={[styles.ribbon, { backgroundColor: hexAlpha(accent, 0.55) }]} />
      <CornerFrame accent={accent} />
      <View style={styles.inaugTopRight}>
        <Text style={[styles.volMono, { color: OVERLAY_INK }]}>Vol · {spec.vol}</Text>
        <Text style={[styles.volHuge, { color: OVERLAY_INK }]}>{spec.vol}</Text>
      </View>
      <View style={styles.inaugBottom}>
        <Text style={[styles.catMono, { color: OVERLAY_INK }]}>{category}</Text>
        <Text style={styles.titleXL}>
          {title}
          {italic ? <Text style={[styles.titleItalic, { color: OVERLAY_INK }]}>{`\n${italic}`}</Text> : null}
        </Text>
        <View style={[styles.hairlineWide, { backgroundColor: accent }]} />
        <Text style={styles.blurbLeft}>{spec.blurb}</Text>
        <Text style={[styles.motto, { color: OVERLAY_INK }]}>{spec.motto}</Text>
      </View>
      <LuxOverlay />
      <InvoraLogo accent={accent} />
      <InvoraSignature serial={serial} accent={accent} />
    </View>
  );
}

function LayoutDiplomatique({
  spec,
  accent,
  title,
  italic,
  category,
  imageSource,
  serial,
}: LayoutProps) {
  return (
    <View style={styles.fill}>
      <Bg
        source={imageSource}
        veil={['rgba(0,0,0,0.7)', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.92)']}
      />
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 400 600" pointerEvents="none">
        <Circle cx={200} cy={640} r={420} fill="none" stroke={accent} strokeWidth={0.5} opacity={0.35} />
        <Circle cx={200} cy={640} r={360} fill="none" stroke={accent} strokeWidth={0.5} opacity={0.35} />
        <Circle cx={200} cy={640} r={300} fill="none" stroke={accent} strokeWidth={0.5} opacity={0.35} />
      </Svg>
      <CornerFrame accent={accent} />
      <View style={styles.diploHeader}>
        <Text style={[styles.volRoman, { color: OVERLAY_INK }]}>— {spec.vol} —</Text>
        <View style={styles.diploStamp}>
          <View style={[styles.diploRect, { borderColor: accent }]} />
          <Text style={[styles.catMono, { color: OVERLAY_INK }]}>OCC · ORI</Text>
        </View>
      </View>
      <View style={styles.diploCenter}>
        <Text style={[styles.catMono, { color: OVERLAY_INK }]}>{spec.subtitle}</Text>
        <Text style={styles.titleCenter}>
          {title}
          {italic ? <Text style={[styles.titleItalic, { color: OVERLAY_INK }]}>{italic}</Text> : null}
        </Text>
        <View style={styles.diamondRow}>
          <View style={[styles.hairline, { backgroundColor: accent, width: 40 }]} />
          <View style={[styles.diamond, { backgroundColor: accent }]} />
          <View style={[styles.hairline, { backgroundColor: accent, width: 40 }]} />
        </View>
        <Text style={styles.blurbCenter}>{spec.blurb}</Text>
      </View>
      <View style={styles.diploFooter}>
        <Text style={styles.subMuted}>{category}</Text>
        <Text style={[styles.motto, { color: OVERLAY_INK }]}>{spec.motto}</Text>
      </View>
      <LuxOverlay />
      <InvoraLogo accent={accent} />
      <InvoraSignature serial={serial} accent={accent} />
    </View>
  );
}

function LayoutAdministrative({
  spec,
  accent,
  title,
  italic,
  category,
  imageSource,
  serial,
}: LayoutProps) {
  return (
    <View style={styles.fill}>
      <Bg
        source={imageSource}
        veil={['rgba(0,0,0,0.92)', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.9)']}
      />
      <View style={[styles.gridOverlay, { borderColor: hexAlpha(accent, 0.2) }]} />
      <CornerFrame accent={accent} />
      <View style={[styles.adminRail, { borderColor: hexAlpha(accent, 0.25) }]}>
        <Text style={[styles.railVol, { color: OVERLAY_INK }]}>{spec.vol}</Text>
        <Text style={styles.railLabel}>GOV · CONSEIL</Text>
        <View style={[styles.railDot, { borderColor: accent }]} />
      </View>
      <View style={[styles.adminStamp, { borderColor: accent }]}>
        <Text style={[styles.stampItalic, { color: OVERLAY_INK }]}>Approuvé</Text>
        <Text style={[styles.stampYear, { color: OVERLAY_INK }]}>2026</Text>
      </View>
      <View style={styles.adminContent}>
        <Text style={[styles.catMono, { color: OVERLAY_INK }]}>{category}</Text>
        <Text style={styles.titleRight}>
          {title}
          {italic ? <Text style={[styles.titleItalic, { color: OVERLAY_INK }]}>{italic}</Text> : null}
        </Text>
        <Text style={styles.blurbRight}>{spec.blurb}</Text>
        <View style={[styles.hairlineWide, { backgroundColor: accent, alignSelf: 'flex-end' }]} />
        <Text style={[styles.motto, { color: OVERLAY_INK, textAlign: 'right' }]}>{spec.motto}</Text>
      </View>
      <LuxOverlay />
      <InvoraLogo accent={accent} />
      <InvoraSignature serial={serial} accent={accent} />
    </View>
  );
}

function LayoutForum({
  spec,
  accent,
  title,
  italic,
  category,
  imageSource,
  serial,
}: LayoutProps) {
  return (
    <View style={styles.fill}>
      <Bg
        source={imageSource}
        veil={['rgba(0,0,0,0.9)', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.9)']}
      />
      <Svg
        style={styles.waveSvg}
        viewBox="0 0 400 220"
        preserveAspectRatio="none"
        pointerEvents="none"
      >
        {Array.from({ length: 7 }).map((_, k) => (
          <Path
            key={k}
            d={`M0 ${120 + k * 14} Q100 ${70 + k * 14} 200 ${120 + k * 14} T400 ${120 + k * 14}`}
            fill="none"
            stroke={accent}
            strokeWidth={0.6}
            opacity={0.5}
          />
        ))}
      </Svg>
      <CornerFrame accent={accent} />
      <View style={styles.forumQuote}>
        <View style={styles.forumQuoteHead}>
          <Text style={[styles.catMono, { color: OVERLAY_INK }]}>Forum · {spec.vol}</Text>
          <Text style={[styles.quoteMark, { color: OVERLAY_INK }]}>“</Text>
        </View>
        <Text style={styles.quoteBody}>{spec.blurb}</Text>
        <View style={[styles.hairline, { backgroundColor: accent, width: 64 }]} />
      </View>
      <View style={styles.forumTitle}>
        <Text style={[styles.catMono, { color: OVERLAY_INK }]}>{spec.subtitle}</Text>
        <Text style={styles.titleRight}>
          {title}
          {italic ? (
            <Text style={[styles.titleItalicBlock, { color: OVERLAY_INK }]}>{`\n${italic}`}</Text>
          ) : null}
        </Text>
        <Text style={styles.subMuted}>{category}</Text>
        <Text style={[styles.motto, { color: OVERLAY_INK, textAlign: 'right' }]}>{spec.motto}</Text>
      </View>
      <LuxOverlay />
      <InvoraLogo accent={accent} />
      <InvoraSignature serial={serial} accent={accent} />
    </View>
  );
}

function LayoutReception({
  spec,
  accent,
  title,
  category,
  imageSource,
  serial,
}: LayoutProps) {
  return (
    <View style={styles.fill}>
      <Bg
        source={imageSource}
        veil={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.75)', 'rgba(0,0,0,0.95)']}
      />
      <Svg style={styles.filigreeTop} viewBox="0 0 200 80" pointerEvents="none">
        <Path d="M10 60 Q60 10 100 40 Q140 70 190 20" stroke={accent} strokeWidth={0.7} fill="none" />
        <Path
          d="M10 70 Q60 20 100 50 Q140 80 190 30"
          stroke={accent}
          strokeWidth={0.4}
          fill="none"
          opacity={0.6}
        />
      </Svg>
      <View style={styles.crestWrap}>
        <Svg width={56} height={56} viewBox="0 0 64 64">
          <Path
            d="M32 4 L56 16 V36 C56 50 32 60 32 60 C32 60 8 50 8 36 V16 Z"
            stroke={accent}
            strokeWidth={1}
            fill="none"
          />
          <Path
            d="M32 18 L46 24 V36 C46 44 32 50 32 50 C32 50 18 44 18 36 V24 Z"
            stroke={accent}
            strokeWidth={0.6}
            fill="none"
          />
          <SvgText
            x={32}
            y={38}
            textAnchor="middle"
            fontSize={10}
            fill={accent}
            fontStyle="italic"
          >
            {spec.sealLetter ?? 'R'}
          </SvgText>
        </Svg>
      </View>
      <CornerFrame accent={accent} />
      <View style={styles.receptionTitle}>
        <Text style={[styles.catMono, { color: OVERLAY_INK }]}>{spec.subtitle}</Text>
        <Text style={[styles.titleAccueil, { color: OVERLAY_INK }]}>{title}</Text>
        <View style={[styles.hairline, { backgroundColor: accent, width: 80, alignSelf: 'center' }]} />
        <Text style={styles.blurbCenter}>{spec.blurb}</Text>
      </View>
      <View style={styles.receptionFooter}>
        <Text style={styles.subMuted}>{category}</Text>
        <Text style={[styles.motto, { color: OVERLAY_INK }]}>{spec.motto}</Text>
      </View>
      <LuxOverlay />
      <InvoraLogo accent={accent} />
      <InvoraSignature serial={serial} accent={accent} />
    </View>
  );
}

function InstitutionnelLayout(props: LayoutProps & { layoutId: InstitutionnelLayoutId }) {
  switch (props.layoutId) {
    case 'inauguration':
      return <LayoutInauguration {...props} />;
    case 'diplomatique':
      return <LayoutDiplomatique {...props} />;
    case 'administrative':
      return <LayoutAdministrative {...props} />;
    case 'forum':
      return <LayoutForum {...props} />;
    case 'reception':
      return <LayoutReception {...props} />;
    case 'ceremonie':
    default:
      return <LayoutCeremonie {...props} />;
  }
}

/**
 * Mother Card officielle — pack Institutionnel & Officiel (ZIP digital-aura).
 * 6 compositions distinctes — aucun redesign.
 */
export function InstitutionnelPackMotherCard({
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
  const spec = card.institutionnel;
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
  const italic = displayItalic(card, live);

  return (
    <View style={[styles.shell, { width, height }, style]}>
      <InstitutionnelLayout
        layoutId={spec.layoutId}
        spec={spec}
        accent={theme.accent}
        title={title}
        italic={italic}
        category={card.category}
        imageSource={imageSource}
        serial={card.serial}
      />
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
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: SHELL,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  fill: { ...StyleSheet.absoluteFillObject },
  insetRing: {
    ...StyleSheet.absoluteFillObject,
    margin: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  corner: {
    position: 'absolute',
    width: 22,
    height: 22,
  },
  cornerTL: { top: 18, left: 18, borderTopWidth: 1, borderLeftWidth: 1 },
  cornerTR: { top: 18, right: 18, borderTopWidth: 1, borderRightWidth: 1 },
  cornerBL: { bottom: 18, left: 18, borderBottomWidth: 1, borderLeftWidth: 1 },
  cornerBR: { bottom: 18, right: 18, borderBottomWidth: 1, borderRightWidth: 1 },
  logo: {
    position: 'absolute',
    top: 18,
    left: 18,
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoWord: {
    fontFamily: fonts.serif,
    fontSize: 12,
    letterSpacing: 5.2,
    textTransform: 'uppercase',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  signature: {
    position: 'absolute',
    right: 14,
    bottom: 14,
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  signatureText: { alignItems: 'flex-end', gap: 2, paddingBottom: 2 },
  seriesLabel: {
    fontFamily: fonts.sans,
    fontSize: 7,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: 'rgba(245,239,224,0.45)',
  },
  seriesCode: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 2,
  },
  paletteDock: {
    position: 'absolute',
    left: 14,
    bottom: 16,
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
  axis: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: 1,
    marginLeft: -0.5,
    opacity: 0.7,
  },
  ceremonieBody: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 56,
    paddingBottom: 88,
  },
  ceremonieSealWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  sealOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealLetter: {
    fontFamily: fonts.serif,
    fontSize: 28,
    fontStyle: 'italic',
  },
  volMono: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 4.8,
    textTransform: 'uppercase',
  },
  volHuge: {
    fontFamily: fonts.serif,
    fontSize: 48,
    fontStyle: 'italic',
    lineHeight: 52,
  },
  volRoman: {
    fontFamily: fonts.serif,
    fontSize: 22,
  },
  hairline: {
    height: 1,
    width: 40,
    marginTop: 10,
    marginBottom: 6,
  },
  hairlineWide: {
    height: 1,
    width: 96,
    marginVertical: 8,
  },
  titleCenter: {
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 38,
    color: IVORY,
    textAlign: 'center',
  },
  titleXL: {
    fontFamily: fonts.serif,
    fontSize: 40,
    lineHeight: 38,
    color: IVORY,
  },
  titleRight: {
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 36,
    color: IVORY,
    textAlign: 'right',
  },
  titleItalic: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
  },
  titleItalicBlock: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
  },
  titleAccueil: {
    fontFamily: fonts.serif,
    fontSize: 42,
    fontStyle: 'italic',
    lineHeight: 44,
    textAlign: 'center',
  },
  catMono: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 3.6,
    textTransform: 'uppercase',
    marginTop: 6,
  },
  subMuted: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 3.2,
    textTransform: 'uppercase',
    color: 'rgba(245,239,224,0.45)',
  },
  blurbCenter: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: 'rgba(245,239,224,0.7)',
    textAlign: 'center',
    marginTop: 10,
    maxWidth: 220,
  },
  blurbLeft: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: 'rgba(245,239,224,0.7)',
    maxWidth: 200,
  },
  blurbRight: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: 'rgba(245,239,224,0.7)',
    textAlign: 'right',
    alignSelf: 'flex-end',
    maxWidth: 200,
  },
  motto: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 13,
    marginTop: 10,
  },
  ribbon: {
    position: 'absolute',
    top: 40,
    left: -40,
    width: '140%',
    height: 28,
    transform: [{ rotate: '-18deg' }],
  },
  inaugTopRight: {
    position: 'absolute',
    top: 18,
    right: 18,
    alignItems: 'flex-end',
  },
  inaugBottom: {
    position: 'absolute',
    left: 22,
    right: 22,
    bottom: 78,
    gap: 4,
  },
  diploHeader: {
    position: 'absolute',
    top: 18,
    left: 110,
    right: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  diploStamp: { alignItems: 'flex-end', gap: 6 },
  diploRect: { width: 28, height: 42, borderWidth: 1 },
  diploCenter: {
    position: 'absolute',
    top: '38%',
    left: 22,
    right: 22,
    alignItems: 'center',
  },
  diamondRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  diamond: {
    width: 6,
    height: 6,
    transform: [{ rotate: '45deg' }],
  },
  diploFooter: {
    position: 'absolute',
    left: 22,
    right: 110,
    bottom: 28,
    gap: 4,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.2,
    borderWidth: StyleSheet.hairlineWidth,
  },
  adminRail: {
    position: 'absolute',
    top: 52,
    bottom: 78,
    left: 0,
    width: 48,
    borderRightWidth: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  railVol: {
    fontFamily: fonts.serif,
    fontSize: 22,
    transform: [{ rotate: '-90deg' }],
  },
  railLabel: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 3,
    color: 'rgba(245,239,224,0.45)',
    transform: [{ rotate: '-90deg' }],
    width: 90,
    textAlign: 'center',
  },
  railDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
  },
  adminStamp: {
    position: 'absolute',
    top: 18,
    right: 18,
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-8deg' }],
  },
  stampItalic: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 11,
  },
  stampYear: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 1.5,
  },
  adminContent: {
    position: 'absolute',
    left: 64,
    right: 22,
    bottom: 78,
    alignItems: 'flex-end',
    gap: 4,
  },
  waveSvg: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 140,
  },
  forumQuote: {
    position: 'absolute',
    top: 52,
    left: 24,
    right: 24,
    gap: 10,
  },
  forumQuoteHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quoteMark: {
    fontFamily: fonts.serif,
    fontSize: 42,
    fontStyle: 'italic',
    lineHeight: 42,
  },
  quoteBody: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 16,
    lineHeight: 22,
    color: 'rgba(245,239,224,0.85)',
    maxWidth: 220,
  },
  forumTitle: {
    position: 'absolute',
    left: 22,
    right: 22,
    bottom: 78,
    alignItems: 'flex-end',
    gap: 4,
  },
  filigreeTop: {
    position: 'absolute',
    top: 14,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -88,
    width: 176,
    height: 64,
    opacity: 0.7,
  },
  crestWrap: {
    position: 'absolute',
    top: 58,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -28,
  },
  receptionTitle: {
    position: 'absolute',
    top: '34%',
    left: 24,
    right: 24,
    alignItems: 'center',
    gap: 8,
  },
  receptionFooter: {
    position: 'absolute',
    left: 22,
    right: 110,
    bottom: 78,
    gap: 4,
  },
});
