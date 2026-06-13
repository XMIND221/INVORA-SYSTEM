import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { formatTrustTime, type TrustSignal } from '@/lib/trust-layer';
import { colors, fonts, radius, spacing } from '@/constants/theme';

const ICONS: Record<TrustSignal['icon'], keyof typeof Ionicons.glyphMap> = {
  scan: 'scan-outline',
  mail: 'mail-open-outline',
  people: 'people-outline',
  refresh: 'refresh-outline',
  share: 'share-social-outline',
  ticket: 'ticket-outline',
};

type Props = {
  signals: TrustSignal[];
};

export function TrustActivityStrip({ signals }: Props) {
  if (signals.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Activité en direct</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {signals.map((signal, i) => (
          <View key={signal.id} style={[styles.card, i > 0 && { marginLeft: spacing.sm }]}>
            <Ionicons name={ICONS[signal.icon]} size={16} color={colors.foreground} />
            <Text style={styles.label}>{signal.label}</Text>
            <Text style={styles.detail} numberOfLines={1}>
              {signal.detail}
            </Text>
            {signal.at ? (
              <Text style={styles.time}>{formatTrustTime(signal.at)}</Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  title: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  row: { paddingVertical: spacing.xs },
  card: {
    width: 148,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: 4,
  },
  label: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.foreground },
  detail: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  time: { fontFamily: fonts.sans, fontSize: 10, color: colors.mutedForeground, marginTop: 2 },
});
