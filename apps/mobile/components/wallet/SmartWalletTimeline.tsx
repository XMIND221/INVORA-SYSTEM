import { StyleSheet, Text, View } from 'react-native';
import type { WalletTimelineEntry } from '@/services/wallet-activity.service';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const KIND_LABELS: Record<string, string> = {
  received: 'Pass reçu',
  opened: 'Pass ouvert',
  shared: 'Pass partagé',
  downloaded: 'Pass téléchargé',
  calendar_added: 'Ajout calendrier',
  used: 'Pass utilisé',
  expired: 'Pass expiré',
};

export function SmartWalletTimeline({ entries }: { entries: WalletTimelineEntry[] }) {
  useTheme();
  if (entries.length === 0) return null;

  return (
    <View style={styles.wrap}>
      {entries.map((e) => (
        <View key={e.id} style={styles.row}>
          <View style={styles.dot} />
          <View style={styles.body}>
            <Text style={styles.label}>{KIND_LABELS[e.kind] ?? e.kind}</Text>
            <Text style={styles.at}>
              {e.at ? new Date(e.at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.foreground,
    marginTop: 6,
  },
  body: { flex: 1, paddingBottom: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  at: { marginTop: 2, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
}));
