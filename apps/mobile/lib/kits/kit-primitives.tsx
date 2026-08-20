import type { PropsWithChildren, ReactNode } from 'react';
import { useTheme } from '@/hooks/useTheme';
import type { TextProps } from 'react-native';
import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { InvoraKitPalette } from '@/lib/kits/meta';
import { KitLayoutProvider, useKitLayout } from '@/lib/kits/kit-tune-context';
import { PremiumTextureOverlay } from '@/lib/kits/premium-texture-overlay';
import type { StudioTune } from '@/lib/studio/studio-tune';
import { STUDIO_TUNE_DEFAULT, getColorPackMeta } from '@/lib/studio/studio-tune';
import { accentOn, paletteOn, type PaletteBgRole } from '@/lib/studio/palette-contrast';

export { paletteOn, accentOn, ensureReadable, layoutPaletteRoles } from '@/lib/studio/palette-contrast';
export type { PaletteBgRole } from '@/lib/studio/palette-contrast';
export const SERIF = 'PlayfairDisplay_400Regular_Italic';
export const SANS = 'Inter_400Regular';
export const SANS_MEDIUM = 'Inter_500Medium';

export function parseCoupleTitle(title: string): string[] {
  const m = title.match(/^(.+?)\s+(?:&|et)\s+(.+)$/i);
  return m ? [m[1].trim(), m[2].trim()] : [title];
}

export function formatEyebrow(date: string, location: string, sep: '·' | '|' = '·'): string {
  return `${date.toUpperCase()} ${sep} ${location.toUpperCase()}`;
}

type KitRootProps = PropsWithChildren<{
  width: number;
  height: number;
  palette: InvoraKitPalette;
  tune?: StudioTune;
  sx?: number;
  sy?: number;
  style?: object;
}>;

export function KitRoot({ width, height, palette, tune, sx = 1, sy = 1, style, children }: KitRootProps) {
  useTheme();
  const effectiveTune = tune ?? STUDIO_TUNE_DEFAULT;
  const packMeta = getColorPackMeta(effectiveTune.colorPackId);

  return (
    <KitLayoutProvider tune={effectiveTune} sx={sx} sy={sy}>
      <View style={[styles.root, { width, height, backgroundColor: palette.surface }, style]}>
        <PremiumTextureOverlay
          width={width}
          height={height}
          textureId={packMeta.textureId}
          textureKind={packMeta.textureKind}
          palette={palette}
          opacity={packMeta.textureOpacity}
        />
        {children}
      </View>
    </KitLayoutProvider>
  );
}

/** Titre éditorial — unités design 1080p, scale studio + réseaux */
export function KitDisplayText({
  size,
  style,
  children,
  ...rest
}: TextProps & { size: number }) {
  useTheme();
  const { sy, tune } = useKitLayout();
  const fontSize = size * sy * tune.textScale;
  return (
    <Text style={[{ fontSize, lineHeight: fontSize * 1.04 }, style]} {...rest}>
      {children}
    </Text>
  );
}

/** Meta date / lieu / labels — scale indépendant du titre */
export function KitMetaText({
  size,
  style,
  children,
  ...rest
}: TextProps & { size: number }) {
  useTheme();
  const { sy, tune } = useKitLayout();
  const fontSize = size * sy * tune.metaScale;
  return (
    <Text style={[{ fontSize, lineHeight: fontSize * 1.18 }, style]} {...rest}>
      {children}
    </Text>
  );
}

export function displayFontSize(base: number, sy: number, textScale: number): number {
  return base * sy * textScale;
}

export function metaFontSize(base: number, sy: number, metaScale: number): number {
  return base * sy * metaScale;
}

type CoverImageProps = {
  uri: string;
  style?: object;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
};

export function CoverImage({ uri, style, resizeMode = 'cover' }: CoverImageProps) {
  useTheme();
  return <Image source={{ uri }} resizeMode={resizeMode} style={[styles.cover, style]} />;
}

type CoupleTitleProps = {
  title: string;
  color: string;
  accentColor: string;
  top?: number;
  left?: number;
  right?: number;
  fontSize?: number;
  ampFontSize?: number;
  align?: 'center' | 'left';
  singleLine?: boolean;
};

export function CoupleTitle({
  title,
  color,
  accentColor,
  top,
  left = 0,
  right = 0,
  fontSize = 96,
  ampFontSize = 64,
  align = 'center',
  singleLine = false,
}: CoupleTitleProps) {
  useTheme();
  const { sy, tune } = useKitLayout();
  const names = parseCoupleTitle(title);
  const textAlign = align;
  const titleSize = fontSize * sy * tune.textScale;
  const ampSize = ampFontSize * sy * tune.textScale;
  return (
    <View style={{ position: 'absolute', top, left, right }}>
      {names.length === 2 && !singleLine ? (
        <View>
          <Text style={{ fontFamily: SERIF, color, fontSize: titleSize, lineHeight: titleSize * 1.04, textAlign }}>
            {names[0]}
          </Text>
          <Text
            style={{
              fontFamily: SERIF,
              color: accentColor,
              fontSize: ampSize,
              lineHeight: ampSize * 1.06,
              textAlign,
            }}
          >
            &
          </Text>
          <Text style={{ fontFamily: SERIF, color, fontSize: titleSize, lineHeight: titleSize * 1.04, textAlign }}>
            {names[1]}
          </Text>
        </View>
      ) : (
        <Text style={{ fontFamily: SERIF, color, fontSize: titleSize, lineHeight: titleSize * 1.04, textAlign }}>
          {title}
        </Text>
      )}
    </View>
  );
}

type EyebrowTextProps = {
  value: string;
  color: string;
  top?: number;
  bottom?: number;
  size?: number;
  tracking?: number;
  align?: 'center' | 'left' | 'right';
  left?: number;
  right?: number;
};

export function EyebrowText({
  value,
  color,
  top,
  bottom,
  size = 20,
  tracking = 6,
  align = 'center',
  left = 0,
  right = 0,
}: EyebrowTextProps) {
  useTheme();
  const { sy, tune, layoutPushY } = useKitLayout();
  const effectiveSize = size * sy * tune.metaScale;
  const effectiveTracking = tracking * sy;
  const push = top != null && top > 520 * sy ? layoutPushY : 0;
  const pull = bottom != null ? layoutPushY * 0.35 : 0;
  return (
    <Text
      style={{
        position: 'absolute',
        top: top != null ? top + push : undefined,
        bottom: bottom != null ? bottom + pull : undefined,
        left,
        right,
        textAlign: align,
        color,
        fontFamily: SANS_MEDIUM,
        fontSize: effectiveSize,
        letterSpacing: effectiveTracking,
      }}
    >
      {value}
    </Text>
  );
}

type FooterBlockProps = {
  locationAddress: string;
  organizer: string;
  palette: InvoraKitPalette;
  onBg?: PaletteBgRole;
  textColor?: string;
  accentColor?: string;
  bottom?: number;
};

export function FooterBlock({
  locationAddress,
  organizer,
  palette,
  onBg = 'surface',
  textColor,
  accentColor,
  bottom = 72,
}: FooterBlockProps) {
  useTheme();
  const { sy, tune, layoutPushY } = useKitLayout();
  const bodySize = 18 * sy * tune.metaScale;
  const orgSize = 14 * sy * tune.metaScale;
  const body = textColor ?? paletteOn(palette, onBg);
  const accent = accentColor ?? accentOn(palette, onBg);
  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: bottom + layoutPushY * 0.4,
        alignItems: 'center',
      }}
    >
      <Text style={{ fontFamily: SANS, color: body, fontSize: bodySize }}>{locationAddress}</Text>
      <Text
        style={{
          marginTop: 8,
          fontFamily: SANS_MEDIUM,
          color: accent,
          fontSize: orgSize,
          letterSpacing: 5,
        }}
      >
        {organizer.toUpperCase()}
      </Text>
    </View>
  );
}

type DoubleFrameProps = {
  palette: InvoraKitPalette;
  outerInset?: number;
  innerInset?: number;
};

export function DoubleFrame({ palette, outerInset = 60, innerInset = 80 }: DoubleFrameProps) {
  useTheme();
  const outerBorder = 3;
  const innerBorder = 1;
  return (
    <>
      <View
        pointerEvents="none"
        style={{ position: 'absolute', top: outerInset, left: outerInset, right: outerInset, bottom: outerInset, borderWidth: outerBorder, borderColor: palette.primary }}
      />
      <View
        pointerEvents="none"
        style={{ position: 'absolute', top: innerInset, left: innerInset, right: innerInset, bottom: innerInset, borderWidth: innerBorder, borderColor: palette.primary, opacity: 0.8 }}
      />
    </>
  );
}

type ArchPhotoFrameProps = {
  uri: string;
  top: number;
  left: number;
  width: number;
  height: number;
  ringColor?: string;
  style?: object;
};

export function ArchPhotoFrame({
  uri,
  top,
  left,
  width,
  height,
  ringColor,
  style,
}: ArchPhotoFrameProps) {
  useTheme();
  const borderW = ringColor ? 3 : 0;
  return (
    <View
      style={[
        {
          position: 'absolute',
          top,
          left,
          width,
          height,
          borderTopLeftRadius: width / 2,
          borderTopRightRadius: width / 2,
          overflow: 'hidden',
          borderWidth: borderW,
          borderColor: ringColor,
        },
        style,
      ]}
    >
      <CoverImage uri={uri} />
    </View>
  );
}

type OvalPhotoFrameProps = {
  uri: string;
  top: number;
  left: number;
  width: number;
  height: number;
  ringColor?: string;
  style?: object;
};

export function OvalPhotoFrame({
  uri,
  top,
  left,
  width,
  height,
  ringColor,
  style,
}: OvalPhotoFrameProps) {
  useTheme();
  const borderW = ringColor ? 3 : 0;
  return (
    <View
      style={[
        {
          position: 'absolute',
          top,
          left,
          width,
          height,
          borderRadius: 9999,
          overflow: 'hidden',
          borderWidth: borderW,
          borderColor: ringColor,
        },
        style,
      ]}
    >
      <CoverImage uri={uri} />
    </View>
  );
}

type KenteVerticalBandsProps = {
  left?: number;
  right?: number;
  width?: number;
  top?: number;
  bottom?: number;
  primary: string;
  accent: string;
  count?: number;
  dividerColor?: string;
};

export function KenteVerticalBands({
  left,
  right,
  width = 96,
  top = 0,
  bottom = 0,
  primary,
  accent,
  count = 24,
  dividerColor = '#FFFFFF',
}: KenteVerticalBandsProps) {
  useTheme();
  const colors = Array.from({ length: count }, (_, i) => (i % 2 === 0 ? primary : accent));
  const dividerW = 2;
  return (
    <View style={{ position: 'absolute', top, bottom, left, right, width, overflow: 'hidden' }}>
      {colors.map((c, i) => (
        <View key={`${left ?? right}-kente-v-${i}`} style={{ flex: 1, backgroundColor: c, borderBottomWidth: dividerW, borderBottomColor: dividerColor }} />
      ))}
    </View>
  );
}

type KenteHorizontalBandsProps = {
  top?: number;
  bottom?: number;
  height?: number;
  left?: number;
  right?: number;
  primary: string;
  accent: string;
  count?: number;
  dividerColor?: string;
};

export function KenteHorizontalBands({
  top,
  bottom,
  height = 80,
  left = 0,
  right = 0,
  primary,
  accent,
  count = 18,
  dividerColor = '#FFFFFF',
}: KenteHorizontalBandsProps) {
  useTheme();
  const colors = Array.from({ length: count }, (_, i) => (i % 2 === 0 ? primary : accent));
  const dividerW = 2;
  return (
    <View style={{ position: 'absolute', top, bottom, left, right, height, flexDirection: 'row', overflow: 'hidden' }}>
      {colors.map((c, i) => (
        <View key={`kente-h-${i}`} style={{ flex: 1, backgroundColor: c, borderRightWidth: dividerW, borderRightColor: dividerColor }} />
      ))}
    </View>
  );
}

type BottomGradientOverlayProps = {
  height: number;
  colorTop?: string;
  colorBottom: string;
  opacity?: number;
  children?: ReactNode;
};

export function BottomGradientOverlay({
  height,
  colorTop = 'transparent',
  colorBottom,
  opacity = 1,
  children,
}: BottomGradientOverlayProps) {
  useTheme();
  return (
    <LinearGradient
      colors={[colorTop, colorBottom]}
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height, opacity }}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'relative',
    overflow: 'hidden',
  },
  cover: {
    width: '100%',
    height: '100%',
  },
});

export { LinearGradient };
