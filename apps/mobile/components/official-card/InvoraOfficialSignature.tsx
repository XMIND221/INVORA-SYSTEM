import { Image, StyleSheet, Text, View } from 'react-native';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import { fonts } from '@/constants/theme';

type Props = {
  ambianceLabel: string;
  accent: string;
  text: string;
  s: (n: number) => number;
};

export function InvoraOfficialSignature({ ambianceLabel, accent, text, s }: Props) {
  void text;
  const markH = s(48);
  const markW = Math.round(markH * (1024 / 576));

  return (
    <View style={[styles.root, { bottom: s(44) }]} pointerEvents="none">
      <View style={[styles.rule, { width: s(72), backgroundColor: accent, marginBottom: s(8) }]} />
      <Image
        source={INVORA_BRAND.logoCompletBlanc}
        style={{ width: markW, height: markH, resizeMode: 'contain' }}
        accessible={false}
      />
      <Text
        style={[
          styles.amb,
          {
            color: accent,
            fontSize: s(16),
            letterSpacing: s(3),
            marginTop: s(6),
          },
        ]}
      >
        {ambianceLabel.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  rule: { height: 1, opacity: 0.85 },
  amb: {
    fontFamily: fonts.sans,
    opacity: 0.92,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
});
