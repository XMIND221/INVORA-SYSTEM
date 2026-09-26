import { StyleSheet, View } from 'react-native';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';

type Props = {
  qrValue: string;
  accent: string;
  label?: string;
  s: (n: number) => number;
};

/** QR sceau INVORA — chrome or / faucon, modules non teintés. */
export function EssenceCardQrBadge({ qrValue, accent, label = 'INVORA · PASS', s }: Props) {
  const qrSize = Math.max(52, Math.round(s(84)));

  return (
    <View style={[styles.shell, { top: s(36), left: s(36) }]} pointerEvents="none">
      <InvoraSealQr value={qrValue} size={qrSize} accent={accent} variant="pass" label={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    position: 'absolute',
    alignItems: 'center',
  },
});
