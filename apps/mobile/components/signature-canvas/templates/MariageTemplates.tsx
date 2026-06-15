import type { ReactElement, ReactNode } from 'react';
import { ImageBackground, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BotanicalStems,
  DiamondDivider,
  GoldDoubleFrame,
  KenteBand,
} from '@/components/signature-canvas/ornaments/SignatureOrnaments';
import { InvoraPhoto } from '@/components/signature-canvas/primitives/InvoraPhoto';
import {
  EyebrowText,
  MetaCaps,
  SignatureHeadline,
} from '@/components/signature-canvas/primitives/SignatureTypography';
import type { ArtDirection, SignatureCanvasProps } from '@/lib/signature-canvas/types';
import { fonts } from '@/constants/theme';

function CanvasRoot({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  return <View style={{ width, height, overflow: 'hidden' }}>{children}</View>;
}

/** 01 · Voile d'Or — arche dorée, photo voûte centrale */
function GoldenVeilArchTemplate({ artDirection, composed, width, height }: SignatureCanvasProps) {
  const { palette } = artDirection;
  const photoW = width * 0.54;
  return (
    <CanvasRoot width={width} height={height}>
      <LinearGradient colors={[palette.ink, palette.surface, palette.ink]} style={StyleSheet.absoluteFill} />
      <GoldDoubleFrame width={width} height={height} palette={palette} />
      <View style={styles.centerCol}>
        <EyebrowText text={composed.eyebrow} color={palette.primary} size={9} />
        <InvoraPhoto uri={composed.photoUri} width={photoW} height={photoW * 0.72} mode="arch" />
        {artDirection.badge ? (
          <View style={styles.badgeRow}>
            <DiamondDivider width={width * 0.45} color={palette.primary} />
            <Text style={[styles.badge, { color: palette.primary }]}>{artDirection.badge}</Text>
            <DiamondDivider width={width * 0.45} color={palette.primary} />
          </View>
        ) : null}
        <SignatureHeadline headline={composed.headline} palette={palette} size="medium" />
        <MetaCaps text={composed.meta} color={`${palette.text}BB`} />
      </View>
    </CanvasRoot>
  );
}

/** 02 · Héritage — parchemin, portrait ovale */
function HeritageParchmentTemplate({ artDirection, composed, width, height }: SignatureCanvasProps) {
  const { palette } = artDirection;
  const oval = Math.min(width * 0.48, height * 0.32);
  return (
    <CanvasRoot width={width} height={height}>
      <LinearGradient colors={['#FFFCF7', palette.surface, '#F5EDE0']} style={StyleSheet.absoluteFill} />
      <View style={[styles.parchmentBorder, { borderColor: `${palette.ink}22` }]} />
      <View style={styles.centerCol}>
        <Text style={[styles.parchmentEyebrow, { color: palette.ink }]}>{composed.eyebrow}</Text>
        <InvoraPhoto uri={composed.photoUri} width={oval} height={oval * 1.25} mode="oval" />
        <SignatureHeadline headline={composed.headline} palette={{ ...palette, text: palette.ink }} size="large" />
        <MetaCaps text={composed.meta} color={`${palette.ink}99`} />
        <View style={[styles.waxSeal, { borderColor: palette.primary }]}>
          <Text style={[styles.waxText, { color: palette.primary }]}>♥</Text>
        </View>
      </View>
    </CanvasRoot>
  );
}

/** 03 · Passeport — split magazine, photo colonne gauche */
function MagazineSplitTemplate({ artDirection, composed, width, height }: SignatureCanvasProps) {
  const { palette } = artDirection;
  const photoW = width * 0.56;
  return (
    <CanvasRoot width={width} height={height}>
      <View style={styles.splitRow}>
        <InvoraPhoto uri={composed.photoUri} width={photoW} height={height} mode="left-column" />
        <View style={[styles.splitPanel, { width: width - photoW, backgroundColor: palette.ink }]}>
          <View style={[styles.goldStripe, { backgroundColor: palette.primary }]} />
          <Text style={styles.kitMark}>PASS · {String(artDirection.kitIndex).padStart(2, '0')}</Text>
          <SignatureHeadline
            headline={composed.headline}
            palette={{ ...palette, text: '#FAFAFA' }}
            size="medium"
            align="left"
            accentLine2
          />
          <MetaCaps text={composed.meta} color={palette.primary} />
          <Text style={[styles.splitTag, { color: '#94A3B8' }]}>{composed.subline}</Text>
        </View>
      </View>
    </CanvasRoot>
  );
}

/** 04 · Jardin — botanique, grande arche */
function EternalGardenTemplate({ artDirection, composed, width, height }: SignatureCanvasProps) {
  const { palette } = artDirection;
  const photoW = width * 0.58;
  return (
    <CanvasRoot width={width} height={height}>
      <LinearGradient colors={[palette.surface, '#FFFBEB', palette.surface]} style={StyleSheet.absoluteFill} />
      <BotanicalStems width={width} height={height} palette={palette} />
      <View style={styles.centerCol}>
        <Text style={[styles.scriptTag, { color: palette.primary, fontSize: 17 }]}>{composed.subline}</Text>
        <InvoraPhoto uri={composed.photoUri} width={photoW} height={photoW * 0.7} mode="arch" />
        <SignatureHeadline headline={composed.headline} palette={palette} size="large" accentLine2 />
        <MetaCaps text={composed.meta} color={palette.ink} />
      </View>
    </CanvasRoot>
  );
}

/** 05 · Noir — portrait plein cadre, texte sur photo */
function NoirSilhouetteTemplate({ artDirection, composed, width, height }: SignatureCanvasProps) {
  const { palette } = artDirection;
  return (
    <CanvasRoot width={width} height={height}>
      <InvoraPhoto
        uri={composed.photoUri}
        width={width}
        height={height}
        mode="full-bleed"
        overlay={['transparent', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.82)']}
      />
      <View style={[styles.hairline, { backgroundColor: palette.primary, top: 40 }]} />
      <View style={styles.noirCopy}>
        <EyebrowText text={composed.eyebrow} color={`${palette.text}AA`} size={8} />
        <SignatureHeadline headline={composed.headline} palette={palette} size="hero" />
        <View style={[styles.hairlineThin, { backgroundColor: `${palette.text}44` }]} />
        <MetaCaps text={composed.meta} color={`${palette.text}CC`} />
        <Text style={[styles.scriptTag, { color: palette.primary }]}>{composed.subline}</Text>
      </View>
      <View style={[styles.hairline, { backgroundColor: palette.primary, bottom: 40, top: undefined }]} />
    </CanvasRoot>
  );
}

/** 06 · Kente — couronnement, photo encadrée or */
function KenteCoronationTemplate({ artDirection, composed, width, height }: SignatureCanvasProps) {
  const { palette } = artDirection;
  const band = [palette.primary, palette.accent, palette.ink, palette.accent, palette.primary];
  const photoW = width * 0.76;
  const photoH = height * 0.42;
  return (
    <CanvasRoot width={width} height={height}>
      <LinearGradient colors={[palette.ink, palette.surface, palette.ink]} style={StyleSheet.absoluteFill} />
      <KenteBand width={width} colors={band} />
      <View style={styles.kenteBody}>
        <EyebrowText text={composed.eyebrow} color={palette.accent} />
        <View style={[styles.goldPhotoFrame, { borderColor: palette.accent }]}>
          <InvoraPhoto uri={composed.photoUri} width={photoW} height={photoH} mode="rect" borderRadius={4} />
        </View>
        <SignatureHeadline headline={composed.headline} palette={{ ...palette, text: palette.accent }} size="hero" />
        {artDirection.badge ? (
          <Text style={[styles.badge, { color: palette.primary }]}>{artDirection.badge}</Text>
        ) : null}
        <MetaCaps text={composed.meta} color={palette.text} />
      </View>
      <KenteBand width={width} colors={band} />
    </CanvasRoot>
  );
}

/** 07 · Bohème — story immersive, photo héro plein écran */
function BohoDuskStoryTemplate({ artDirection, composed, width, height }: SignatureCanvasProps) {
  const { palette } = artDirection;
  return (
    <CanvasRoot width={width} height={height}>
      <InvoraPhoto
        uri={composed.photoUri}
        width={width}
        height={height}
        mode="story-hero"
        overlay={['transparent', 'rgba(45,27,46,0.2)', 'rgba(26,16,40,0.88)']}
      />
      <BotanicalStems width={width} height={height} palette={{ ...palette, primary: palette.accent, accent: palette.primary }} />
      <View style={styles.storyInner}>
        <Text style={styles.storyLabel}>STORY · INVORA</Text>
        <SignatureHeadline headline={composed.headline} palette={{ ...palette, text: '#FFF' }} size="large" />
        <MetaCaps text={composed.meta || composed.eyebrow} color={`${palette.text}DD`} />
        <Text style={[styles.scriptTag, { color: palette.primary }]}>{composed.subline}</Text>
      </View>
    </CanvasRoot>
  );
}

/** 08 · Cristal — portrait glacé, panneau verre */
function CrystalLoungeTemplate({ artDirection, composed, width, height }: SignatureCanvasProps) {
  const { palette } = artDirection;
  const photoW = width * 0.68;
  const photoH = height * 0.44;
  return (
    <CanvasRoot width={width} height={height}>
      <LinearGradient colors={[palette.ink, palette.surface, '#0E7490']} style={StyleSheet.absoluteFill} />
      <View style={styles.crystalBody}>
        <View style={[styles.iceGlow, { shadowColor: palette.primary, borderColor: `${palette.primary}66` }]}>
          <InvoraPhoto uri={composed.photoUri} width={photoW} height={photoH} mode="rect" borderRadius={12} />
        </View>
        <View style={[styles.frostPanel, { borderColor: `${palette.primary}44` }]}>
          <EyebrowText text={composed.eyebrow} color={palette.primary} size={9} />
          <SignatureHeadline headline={composed.headline} palette={palette} size="medium" />
          <MetaCaps text={composed.meta} color={palette.text} />
        </View>
      </View>
    </CanvasRoot>
  );
}

/** 09 · Sunset — pass chaleureux, médaillon photo */
function SunsetEmbraceTemplate({ artDirection, composed, width, height }: SignatureCanvasProps) {
  const { palette } = artDirection;
  const circle = width * 0.42;
  return (
    <CanvasRoot width={width} height={height}>
      <LinearGradient colors={[palette.primary, palette.surface, palette.ink]} style={StyleSheet.absoluteFill} />
      <View style={[styles.sunCircleWrap, { top: height * 0.08, right: width * 0.06 }]}>
        <View style={[styles.sunCircleRing, { borderColor: palette.accent }]}>
          <InvoraPhoto uri={composed.photoUri} width={circle} height={circle} mode="circle" />
        </View>
      </View>
      <View style={styles.passCardLeft}>
        <Text style={styles.kitMark}>PASS · INVORA</Text>
        <SignatureHeadline headline={composed.headline} palette={{ ...palette, text: '#FFF' }} size="medium" align="left" />
        <MetaCaps text={composed.meta} color="#FFE4E6" />
        <Text style={[styles.splitTag, { color: '#FECACA' }]}>{composed.subline}</Text>
        <View style={[styles.passStripe, { backgroundColor: palette.accent }]} />
      </View>
    </CanvasRoot>
  );
}

/** 10 · Cinéma — affiche monument, photo héro haut */
function CinemaLegacyTemplate({ artDirection, composed, width, height }: SignatureCanvasProps) {
  const { palette } = artDirection;
  const photoH = height * 0.78;
  return (
    <CanvasRoot width={width} height={height}>
      <ImageBackground source={{ uri: composed.photoUri }} style={{ width, height: photoH }} resizeMode="cover">
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)', '#000']} style={[styles.cinemaGrad, { height: photoH * 0.55 }]} />
      </ImageBackground>
      <View style={{ flex: 1, backgroundColor: '#000' }} />
      <View style={styles.cinemaCopy}>
        <EyebrowText text={artDirection.badge ?? composed.eyebrow} color={palette.primary} size={10} />
        <SignatureHeadline headline={composed.headline} palette={{ ...palette, text: '#FFF' }} size="hero" accentLine2 />
        <Text style={styles.cinemaCredit}>
          {composed.meta.toUpperCase() || composed.eyebrow} · {composed.subline}
        </Text>
      </View>
    </CanvasRoot>
  );
}

const styles = StyleSheet.create({
  centerCol: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 36, gap: 10 },
  badgeRow: { alignItems: 'center', gap: 6, marginVertical: 4 },
  badge: { fontFamily: fonts.sansMedium, fontSize: 10, letterSpacing: 3, textTransform: 'uppercase' },
  scriptTag: { fontFamily: fonts.serif, fontSize: 14, fontStyle: 'italic', textAlign: 'center' },
  parchmentBorder: {
    ...StyleSheet.absoluteFillObject,
    margin: 28,
    borderWidth: 1,
    borderRadius: 4,
  },
  parchmentEyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  waxSeal: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  waxText: { fontSize: 14 },
  splitRow: { flex: 1, flexDirection: 'row' },
  splitPanel: { padding: 24, justifyContent: 'center', gap: 10 },
  goldStripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  kitMark: { fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 2, color: '#64748B', textTransform: 'uppercase' },
  splitTag: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 18 },
  hairline: { position: 'absolute', left: 36, right: 36, height: 1.5 },
  hairlineThin: { width: 64, height: 1, marginVertical: 12 },
  noirCopy: { position: 'absolute', bottom: 48, left: 32, right: 32, alignItems: 'center', gap: 6 },
  kenteBody: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 14 },
  goldPhotoFrame: { borderWidth: 3, padding: 6, borderRadius: 6 },
  storyInner: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 36, paddingBottom: 72, gap: 8 },
  storyLabel: { fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 2, color: '#FFFFFF88', textTransform: 'uppercase' },
  crystalBody: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 16 },
  iceGlow: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 4,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  frostPanel: {
    width: '88%',
    borderWidth: 1,
    borderRadius: 10,
    padding: 20,
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
  },
  sunCircleWrap: { position: 'absolute', zIndex: 2 },
  sunCircleRing: { borderWidth: 3, borderRadius: 999, padding: 4 },
  passCardLeft: {
    position: 'absolute',
    bottom: 32,
    left: 28,
    width: '55%',
    gap: 8,
  },
  passStripe: { height: 3, borderRadius: 2, marginTop: 12, width: '50%' },
  cinemaGrad: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  cinemaCopy: { position: 'absolute', bottom: 40, left: 28, right: 28, alignItems: 'center', gap: 6 },
  cinemaCredit: {
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#AAA',
    textTransform: 'uppercase',
    textAlign: 'center',
    marginTop: 8,
  },
});

export function renderMariageTemplate(
  templateId: ArtDirection['templateId'],
  props: SignatureCanvasProps,
): ReactElement {
  switch (templateId) {
    case 'golden-veil-arch':
      return <GoldenVeilArchTemplate {...props} />;
    case 'heritage-parchment':
      return <HeritageParchmentTemplate {...props} />;
    case 'magazine-split':
      return <MagazineSplitTemplate {...props} />;
    case 'eternal-garden':
      return <EternalGardenTemplate {...props} />;
    case 'noir-silhouette':
      return <NoirSilhouetteTemplate {...props} />;
    case 'kente-coronation':
      return <KenteCoronationTemplate {...props} />;
    case 'boho-dusk-story':
      return <BohoDuskStoryTemplate {...props} />;
    case 'crystal-lounge':
      return <CrystalLoungeTemplate {...props} />;
    case 'sunset-embrace':
      return <SunsetEmbraceTemplate {...props} />;
    case 'cinema-legacy':
      return <CinemaLegacyTemplate {...props} />;
    default:
      return <GoldenVeilArchTemplate {...props} />;
  }
}
