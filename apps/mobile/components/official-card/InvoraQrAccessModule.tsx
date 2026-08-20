import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { fonts } from '@/constants/theme';

export type QrModuleMode = 'claim' | 'purchase';

type Props = {
  qrValue: string;
  mode: QrModuleMode;
  accent: string;
  text: string;
  s: (n: number) => number;
  align?: 'left' | 'center';
};

export function InvoraQrAccessModule({
  qrValue,
  mode,
  accent,
  text,
  s,
  align = 'left',
}: Props) {
  const title = mode === 'purchase' ? 'ACHETER' : 'ACCÈS';
  const subtitle =
    mode === 'purchase' ? 'Scanner · billetterie' : 'Scanner · confirmer téléphone';
  const secure = mode === 'purchase' ? 'INVORA TICKET' : 'INVORA SECURE';

  return (
    <View
      style={[
        styles.root,
        {
          bottom: s(168),
          left: align === 'left' ? s(40) : undefined,
          right: align === 'center' ? s(40) : undefined,
          alignSelf: align === 'center' ? 'center' : undefined,
          borderRadius: s(16),
          padding: s(14),
          borderColor: `${accent}AA`,
        },
      ]}
      pointerEvents="none"
    >
      <LinearGradient
        colors={['rgba(8,8,12,0.72)', 'rgba(8,8,12,0.55)']}
        style={[StyleSheet.absoluteFill, { borderRadius: s(16) }]}
      />
      <Text style={[styles.eyebrow, { color: accent, fontSize: s(14), letterSpacing: s(2) }]}>
        ◇ {secure}
      </Text>
      <View style={[styles.row, { marginTop: s(10), gap: s(14) }]}>
        <View
          style={[
            styles.qrFrame,
            {
              padding: s(8),
              borderRadius: s(10),
              borderColor: accent,
            },
          ]}
        >
          <QRCode value={qrValue} size={Math.round(s(96))} color="#0A0A0A" backgroundColor="#FAFAFA" />
        </View>
        <View style={styles.copy}>
          <Text style={[styles.title, { color: text, fontSize: s(20) }]}>{title}</Text>
          <Text style={[styles.sub, { color: text, fontSize: s(15), marginTop: s(4), opacity: 0.88 }]}>
            {subtitle}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    borderWidth: 1,
    overflow: 'hidden',
    minWidth: 280,
    maxWidth: 420,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qrFrame: {
    borderWidth: 1.5,
    backgroundColor: 'rgba(255,255,255,0.96)',
  },
  copy: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    letterSpacing: 1,
  },
  sub: {
    fontFamily: fonts.sans,
    lineHeight: 20,
  },
});
