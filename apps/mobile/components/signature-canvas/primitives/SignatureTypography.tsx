import { Image, StyleSheet, Text, View } from 'react-native';
import type { ComposedHeadline, SignaturePalette } from '@/lib/signature-canvas/types';
import { fonts } from '@/constants/theme';

type Props = {
  headline: ComposedHeadline;
  palette: SignaturePalette;
  size?: 'hero' | 'large' | 'medium';
  align?: 'center' | 'left';
  accentLine2?: boolean;
};

export function SignatureHeadline({
  headline,
  palette,
  size = 'large',
  align = 'center',
  accentLine2 = false,
}: Props) {
  const titleSize = size === 'hero' ? 72 : size === 'large' ? 56 : 42;
  const lineHeight = titleSize * 1.05;

  if (headline.mode === 'single') {
    return (
      <Text
        style={[
          styles.single,
          {
            color: palette.text,
            fontSize: titleSize,
            lineHeight,
            textAlign: align,
          },
        ]}
        numberOfLines={3}
        adjustsFontSizeToFit
        minimumFontScale={0.5}
      >
        {headline.text}
      </Text>
    );
  }

  return (
    <View style={[styles.couple, align === 'center' && styles.centered]}>
      <Text
        style={[styles.name, { color: palette.text, fontSize: titleSize, lineHeight, textAlign: align }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.55}
      >
        {headline.line1}
      </Text>
      <Text style={[styles.connector, { color: palette.primary, textAlign: align }]}>
        {headline.connector}
      </Text>
      <Text
        style={[
          styles.name,
          {
            color: accentLine2 ? palette.primary : palette.text,
            fontSize: titleSize,
            lineHeight,
            textAlign: align,
          },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.55}
      >
        {headline.line2}
      </Text>
    </View>
  );
}

type PhotoProps = {
  uri: string;
  width: number;
  height: number;
  borderRadius?: number;
  arch?: boolean;
};

/** @deprecated Préférer InvoraPhoto — photo obligatoire, sans placeholder */
export function SignaturePhoto({ uri, width, height, borderRadius = 0, arch = false }: PhotoProps) {
  if (arch) {
    return (
      <View style={{ width, height: height + width * 0.12, alignItems: 'center', overflow: 'hidden' }}>
        <View
          style={{
            width,
            height: width * 1.12,
            borderBottomLeftRadius: width,
            borderBottomRightRadius: width,
            overflow: 'hidden',
          }}
        >
          <Image source={{ uri }} style={{ width, height: width * 1.12 }} resizeMode="cover" />
        </View>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={{ width, height, borderRadius }}
      resizeMode="cover"
    />
  );
}

export function EyebrowText({ text, color, size = 11 }: { text: string; color: string; size?: number }) {
  return (
    <Text style={[styles.eyebrow, { color, fontSize: size }]} numberOfLines={2}>
      {text}
    </Text>
  );
}

export function MetaCaps({ text, color }: { text: string; color: string }) {
  if (!text) return null;
  return (
    <Text style={[styles.meta, { color }]} numberOfLines={2}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  couple: { gap: 4 },
  centered: { alignItems: 'center' },
  name: { fontFamily: fonts.serif, letterSpacing: 1 },
  connector: { fontFamily: fonts.serif, fontSize: 28, fontStyle: 'italic', marginVertical: 2 },
  single: { fontFamily: fonts.serif, letterSpacing: 0.5 },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  meta: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
});
