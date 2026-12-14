import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const GOLD = colors.gold;

type Props = {
  priceFcfa: string;
  ticketQty: string;
  onPriceChange: (v: string) => void;
  onQtyChange: (v: string) => void;
};

export function VendreTicketPanel({ priceFcfa, ticketQty, onPriceChange, onQtyChange }: Props) {
  useTheme();
  return (
    <LinearGradient colors={['#1A1208', '#0A0804']} style={styles.shell}>
      <View style={[styles.rule, { backgroundColor: GOLD }]} />
      <Text style={styles.eyebrow}>Billetterie principale</Text>
      <Text style={styles.title}>Tarif & stock public</Text>
      <View style={styles.fields}>
        <View style={styles.field}>
          <Text style={styles.label}>Prix unitaire</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={priceFcfa}
              onChangeText={onPriceChange}
              placeholder="5000"
              placeholderTextColor="rgba(255,255,255,0.25)"
            />
            <Text style={styles.suffix}>FCFA</Text>
          </View>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Quantité</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={ticketQty}
            onChangeText={onQtyChange}
            placeholder="200"
            placeholderTextColor="rgba(255,255,255,0.25)"
          />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: `${GOLD}44`,
    padding: spacing.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  rule: { position: 'absolute', top: 0, left: 0, right: 0, height: 2 },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: '#C6CBD4',
  },
  title: {
    marginTop: 4,
    fontFamily: fonts.serif,
    fontSize: 20,
    color: '#FAFAF9',
    marginBottom: spacing.md,
  },
  fields: { flexDirection: 'row', gap: spacing.sm },
  field: { flex: 1, gap: 6 },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    color: '#F2EFEA',
    textAlign: 'left',
  },
  inputWrap: { position: 'relative' },
  input: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    paddingRight: 56,
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: '#FFF',
  },
  suffix: {
    position: 'absolute',
    right: spacing.sm,
    top: '50%',
    marginTop: -8,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: GOLD,
  },
});
