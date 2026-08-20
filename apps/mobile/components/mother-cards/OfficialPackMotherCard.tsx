import { useEffect, useMemo, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { MotherCardInvoraMark } from '@/components/mother-cards/MotherCardInvoraMark';
import type { OfficialMotherCardMeta } from '@/lib/mother-cards';
import { resolveMotherCopy } from '@/lib/mother-cards/copy-templates';
import { fonts, radius } from '@/constants/theme';
import {
  isUserPickedMotherCardCover,
  packMotherCardImageSource,
} from '@/lib/mother-cards/resolve-asset-uri';
import {
  OVERLAY_INK,
  OVERLAY_TEXT_SHADOW,
  resolveMotherOverlay,
  sampleCoverLuminance,
  type MotherOverlayChrome,
} from '@/lib/mother-cards/overlay-contrast';

export type OfficialPackLiveFields = {
  title?: string | null;
  subtitle?: string | null;
  categorySlug?: string | null;
  celebrantName1?: string | null;
  celebrantName2?: string | null;
  dateLabel?: string | null;
  timeLabel?: string | null;
  location?: string | null;
  /** @deprecated Prefer dateLabel / timeLabel / celebrant* */
  organizer?: string | null;
};

type Props = {
  card: OfficialMotherCardMeta;
  /** Image de fond — pack officiel ou photo personnalisée. */
  imageUri: string;
  /** Infos événement (étapes création) — remplacent le texte catalogue sur la carte. */
  live?: OfficialPackLiveFields;
  /** Hex thème actif (accent chrome). Défaut = palette[0]. */
  themeColor?: string | null;
  /** @deprecated Pastilles palette retirées de la Mother Card. */
  themeSelectable?: boolean;
  /** @deprecated Pastilles palette retirées de la Mother Card. */
  onSelectTheme?: (color: string, name: string) => void;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero';
  /** Plafond hauteur (ex. zone disponible étape Publier). */
  maxHeight?: number;
  /** Affiche le QR décoratif (défaut true). */
  showQr?: boolean;
  style?: StyleProp<ViewStyle>;
};

const IVORY = OVERLAY_INK;
const GOLD = '#C9A24B';
const MAX_H = { xs: 240, sm: 320, md: 420, lg: 560, hero: 640 } as const;

/** Compat Fast Refresh — délègue aux templates Mother. */
function liveHeadline(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string {
  return resolveMotherCopy(card, live).headline;
}

/** Compat Fast Refresh — délègue aux templates Mother (jamais date·lieu). */
function liveDetail(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string {
  return resolveMotherCopy(card, live).detail;
}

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

function resolveTheme(
  card: OfficialMotherCardMeta,
  themeColor?: string | null,
): {
  /** Pastille choisie (identité thème). */
  accent: string;
  /** Accent chrome — suit la pastille ; lift uniquement si quasi noir. */
  contentAccent: string;
  /** Voile de lisibilité — toujours le ton le plus sombre du pack. */
  deep: string;
  name: string;
} {
  const fallback = card.palette[0]?.value ?? GOLD;
  const deep =
    [...card.palette].sort((a, b) => hexLuminance(a.value) - hexLuminance(b.value))[0]
      ?.value ?? '#1a1208';
  const match = card.palette.find(
    (p) => p.value.toLowerCase() === (themeColor ?? '').trim().toLowerCase(),
  );
  const accent = match?.value ?? fallback;
  const name = match?.name ?? card.palette[0]?.name ?? 'Thème';

  // Quasi-noir seulement → remonter, sinon la pastille choisie s'applique telle quelle
  let contentAccent = accent;
  if (hexLuminance(accent) < 0.18) {
    const readable =
      card.palette.find((p) => hexLuminance(p.value) >= 0.4 && hexLuminance(p.value) <= 0.88) ??
      card.palette.find((p) => hexLuminance(p.value) >= 0.4);
    contentAccent = readable?.value ?? GOLD;
  }

  return { accent, contentAccent, deep, name };
}

function BrandLogo({ accent }: { accent: string }) {
  void accent;
  return <MotherCardInvoraMark size={38} variant="lockup" style={styles.logoRow} />;
}

function QRSignature({ serial, accent }: { serial: string; accent: string }) {
  return <InvoraSealQr serial={serial} accent={accent} size={36} label={false} />;
}

function Badge({ accent, label }: { accent: string; label: string }) {
  return (
    <View
      style={[
        styles.badge,
        {
          borderColor: 'rgba(245,240,230,0.45)',
          backgroundColor: 'rgba(0,0,0,0.45)',
        },
      ]}
    >
      <View style={[styles.badgeDot, { backgroundColor: accent }]} />
      <Text style={[styles.badgeText, { color: IVORY }, OVERLAY_TEXT_SHADOW]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function CardComposition({
  card,
  contentAccent,
  live,
  ink,
}: {
  card: OfficialMotherCardMeta;
  contentAccent: string;
  live?: OfficialPackLiveFields;
  ink?: string;
}) {
  // Prefer resolveMotherCopy; liveHeadline/liveDetail kept for Fast Refresh safety.
  const copy = resolveMotherCopy(card, live);
  const headline = copy.headline || liveHeadline(card, live);
  const detail = copy.detail || liveDetail(card, live);
  const meta = copy.meta?.trim() || '';
  const badgeLabel = copy.badge;
  const textInk = ink ?? OVERLAY_INK;
  const textShadow = OVERLAY_TEXT_SHADOW;

  switch (card.layout) {
    case 'top-banner':
      return (
        <View style={styles.compTop} pointerEvents="box-none">
          <Badge accent={contentAccent} label={badgeLabel} />
          <Text style={[styles.titleLg, { color: textInk }, textShadow]} numberOfLines={3}>
            {headline}
          </Text>
          <Text style={[styles.tagline, { color: textInk }, textShadow]} numberOfLines={3}>
            {detail}
          </Text>
          {meta ? (
            <Text style={[styles.organizer, { color: textInk }, textShadow]} numberOfLines={3}>
              {meta}
            </Text>
          ) : null}
        </View>
      );

    case 'center-stage':
      return (
        <View style={styles.compCenter} pointerEvents="box-none">
          <Text style={[styles.indexHuge, { color: textInk }, textShadow]}>{card.index}</Text>
          <Text style={[styles.titleXl, { color: textInk }, textShadow]} numberOfLines={3}>
            {headline}
          </Text>
          <Text style={[styles.tagline, { color: textInk }, textShadow]} numberOfLines={3}>
            {detail}
          </Text>
          {meta ? (
            <Text style={[styles.organizer, { color: textInk }, textShadow]} numberOfLines={3}>
              {meta}
            </Text>
          ) : null}
          <Badge accent={contentAccent} label={badgeLabel} />
        </View>
      );

    case 'side-rail':
      return (
        <View style={styles.compSide} pointerEvents="box-none">
          <Badge accent={contentAccent} label={badgeLabel} />
          <Text style={[styles.titleMd, { color: textInk }, textShadow]} numberOfLines={4}>
            {headline}
          </Text>
          <Text style={[styles.taglineSm, { color: textInk }, textShadow]} numberOfLines={4}>
            {detail}
          </Text>
          {meta ? (
            <Text style={[styles.organizer, { color: textInk }, textShadow]} numberOfLines={3}>
              {meta}
            </Text>
          ) : null}
        </View>
      );

    case 'lower-third':
      return (
        <View style={styles.compLower} pointerEvents="box-none">
          <LinearGradient
            colors={['transparent', contentAccent]}
            style={styles.lowerLine}
            pointerEvents="none"
          />
          <Text style={[styles.titleLg, { color: textInk }, textShadow]} numberOfLines={3}>
            {headline}
          </Text>
          <Text style={[styles.taglineSm, { color: textInk }, textShadow]} numberOfLines={3}>
            {detail}
          </Text>
          {meta ? (
            <Text style={[styles.organizer, { color: textInk }, textShadow]} numberOfLines={3}>
              {meta}
            </Text>
          ) : null}
          <Badge accent={contentAccent} label={badgeLabel} />
        </View>
      );

    case 'bottom-left':
    default:
      return (
        <View style={styles.compBottomLeft} pointerEvents="box-none">
          <Badge accent={contentAccent} label={badgeLabel} />
          <Text style={[styles.titleLg, { color: textInk }, textShadow]} numberOfLines={3}>
            {headline}
          </Text>
          <Text style={[styles.tagline, { color: textInk }, textShadow]} numberOfLines={3}>
            {detail}
          </Text>
          {meta ? (
            <Text style={[styles.organizer, { color: textInk }, textShadow]} numberOfLines={3}>
              {meta}
            </Text>
          ) : null}
        </View>
      );
  }
}

function Veil({
  layout,
  overlay,
}: {
  layout: OfficialMotherCardMeta['layout'];
  overlay: MotherOverlayChrome;
}) {
  if (layout === 'top-banner') {
    return (
      <LinearGradient
        colors={[`rgba(0,0,0,${overlay.railStrength})`, 'rgba(0,0,0,0.35)', 'transparent']}
        locations={[0, 0.36, 0.68]}
        style={[StyleSheet.absoluteFill, { opacity: overlay.veilOpacity }]}
        pointerEvents="none"
      />
    );
  }
  if (layout === 'center-stage') {
    return (
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.72)', `rgba(0,0,0,${overlay.railStrength})`]}
        locations={[0.18, 0.72, 1]}
        style={[StyleSheet.absoluteFill, { opacity: overlay.veilOpacity }]}
        pointerEvents="none"
      />
    );
  }
  if (layout === 'side-rail') {
    return (
      <LinearGradient
        colors={[...overlay.veilColors]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        locations={[0, 0.4, 0.72]}
        style={[StyleSheet.absoluteFill, { opacity: overlay.veilOpacity }]}
        pointerEvents="none"
      />
    );
  }
  return (
    <LinearGradient
      colors={['transparent', 'rgba(0,0,0,0.4)', `rgba(0,0,0,${overlay.railStrength})`]}
      locations={[0.3, 0.62, 1]}
      style={[StyleSheet.absoluteFill, { opacity: overlay.veilOpacity }]}
      pointerEvents="none"
    />
  );
}

/**
 * Mother Card officielle du pack ZIP — composition signature INVORA
 * (logo · serial · layout · palette). Contenu via copy-templates ; contraste adaptatif.
 */
export function OfficialPackMotherCard({
  card,
  imageUri,
  live,
  themeColor,
  size = 'md',
  maxHeight,
  showQr = true,
  style,
}: Props) {
  const { width: screenW } = useWindowDimensions();
  const { accent, contentAccent, deep } = resolveTheme(card, themeColor);
  const [sampledL, setSampledL] = useState<number | null>(null);

  const userPhoto = isUserPickedMotherCardCover(imageUri);
  const packTone = card.education?.tone ?? null;

  useEffect(() => {
    let cancelled = false;
    setSampledL(null);
    void sampleCoverLuminance(imageUri).then((L) => {
      if (!cancelled && L != null) setSampledL(L);
    });
    return () => {
      cancelled = true;
    };
  }, [imageUri]);

  const overlay = useMemo(
    () =>
      resolveMotherOverlay({
        coverLuminance: sampledL,
        packTone,
        paletteDeepHex: deep,
        themeColor: themeColor ?? accent,
        userPhoto,
      }),
    [sampledL, packTone, deep, themeColor, accent, userPhoto],
  );

  const sidePad = size === 'hero' ? 28 : 40;
  const maxW = Math.max(240, screenW - sidePad);
  const widthCap = size === 'xs' ? 200 : size === 'hero' ? maxW : size === 'lg' ? 360 : 340;
  let width = Math.min(maxW, widthCap);
  let height = width * (16 / 9);
  const cap = maxHeight != null ? Math.min(MAX_H[size], maxHeight) : MAX_H[size];
  if (height > cap) {
    height = cap;
    width = height / (16 / 9);
  }

  if (!imageUri && card.assetModule == null) {
    return <View style={[styles.shell, { width, height }, style]} />;
  }

  const imageSource = packMotherCardImageSource(card.assetModule, imageUri);
  if (!imageSource) {
    return <View style={[styles.shell, { width, height }, style]} />;
  }

  return (
    <View
      style={[
        styles.shell,
        {
          width,
          height,
          shadowColor: contentAccent,
          borderColor: hexAlpha(contentAccent, 0.22),
        },
        style,
      ]}
    >
      <Image source={imageSource} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <Veil layout={card.layout} overlay={overlay} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.22)', `rgba(0,0,0,${Math.min(0.7, overlay.railStrength * 0.65)})`]}
        locations={[0.35, 0.7, 1]}
        style={[StyleSheet.absoluteFill, { opacity: overlay.veilOpacity }]}
        pointerEvents="none"
      />
      <View
        pointerEvents="none"
        style={[styles.frame, { borderColor: 'rgba(245,240,230,0.35)' }]}
      />

      <CardComposition
        card={card}
        contentAccent={contentAccent}
        live={live}
        ink={overlay.ink}
      />

      <View style={styles.brandTopLeft} pointerEvents="none">
        <BrandLogo accent={contentAccent} />
      </View>
      <Text
        style={[styles.serial, { color: hexAlpha(overlay.ink, 0.85) }, OVERLAY_TEXT_SHADOW]}
        pointerEvents="none"
      >
        {card.serial}
      </Text>
      {showQr ? (
        <View style={styles.brandBottomRight} pointerEvents="none">
          <QRSignature serial={card.serial} accent={contentAccent} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    alignSelf: 'center',
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: '#0a0a0a',
    borderWidth: 1,
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 16 },
    elevation: 8,
  },
  frame: {
    ...StyleSheet.absoluteFillObject,
    margin: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  brandTopLeft: {
    position: 'absolute',
    left: 16,
    top: 16,
    zIndex: 10,
  },
  serial: {
    position: 'absolute',
    right: 16,
    top: 18,
    zIndex: 10,
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: 'rgba(245,240,230,0.6)',
  },
  brandBottomRight: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    zIndex: 10,
  },
  paletteDock: {
    position: 'absolute',
    left: 14,
    bottom: 14,
    zIndex: 50,
    elevation: 12,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoText: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 4.5,
    textTransform: 'uppercase',
    color: IVORY,
    textShadowColor: 'rgba(0,0,0,0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
  },
  palette: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  paletteSelectable: { gap: 10 },
  paletteRail: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(245,240,230,0.28)',
    backgroundColor: 'rgba(10,8,6,0.45)',
  },
  paletteHint: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: 'rgba(245,240,230,0.78)',
  },
  swatch: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  swatchSelectable: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchActive: {
    borderWidth: 2.5,
    transform: [{ scale: 1.12 }],
  },
  swatchCheck: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: IVORY,
  },
  compTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 56,
  },
  compCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
  },
  compCenterPalette: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 24,
    alignItems: 'center',
  },
  compSide: {
    position: 'absolute',
    left: 22,
    right: 48,
    bottom: 28,
    maxWidth: '78%',
    gap: 10,
  },
  sideRailLabel: {
    position: 'absolute',
    right: -8,
    top: '38%',
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 3.2,
    textTransform: 'uppercase',
    color: 'rgba(245,240,230,0.7)',
    transform: [{ rotate: '90deg' }],
  },
  compLower: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
  lowerLine: { width: 1, height: 40 },
  compBottomLeft: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
    paddingRight: 80,
    gap: 8,
  },
  titleLg: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 36,
    color: IVORY,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  titleXl: {
    fontFamily: fonts.serif,
    fontSize: 40,
    lineHeight: 42,
    color: IVORY,
    textAlign: 'center',
  },
  titleMd: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 32,
    color: IVORY,
  },
  indexHuge: {
    fontFamily: fonts.serif,
    fontSize: 64,
    lineHeight: 68,
    opacity: 0.9,
  },
  tagline: {
    fontFamily: fonts.serifItalic,
    fontSize: 15,
    lineHeight: 20,
    color: 'rgba(245,240,230,0.8)',
  },
  taglineSm: {
    fontFamily: fonts.serifItalic,
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(245,240,230,0.8)',
  },
  organizer: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.4,
    color: 'rgba(245,240,230,0.72)',
  },
});
