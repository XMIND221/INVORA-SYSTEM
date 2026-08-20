import { StyleSheet, Text, View } from 'react-native';
import { ScannableQr } from '@/lib/invora-signature-library/signature-primitives';
import { fonts } from '@/constants/theme';

type Props = {
  qrValue: string;
  accent: string;
  label?: string;
  s: (n: number) => number;
};

/** QR scannable standard — fond blanc, modules noirs (comme les supports signature). */
export function EssenceCardQrBadge({ qrValue, accent, label = 'INVORA · PASS', s }: Props) {
  const qrSize = Math.max(52, Math.round(s(84)));
  const pad = s(8);

  return (
    <View
      style={[
        styles.shell,
        {
          top: s(36),
          left: s(36),
          padding: pad,
          borderRadius: s(10),
          borderColor: `${accent}55`,
        },
      ]}
      pointerEvents="none"
    >
      <ScannableQr value={qrValue} size={qrSize} maxBox={qrSize + 12} />
      <Text style={[styles.label, { fontSize: s(9), letterSpacing: s(2.4), marginTop: s(6) }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    position: 'absolute',
    alignItems: 'center',
    backgroundColor: 'rgba(8,8,12,0.72)',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  label: {
    fontFamily: fonts.sansMedium,
    color: 'rgba(250,250,249,0.82)',
    textTransform: 'uppercase',
  },
});
