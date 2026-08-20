import { StyleSheet, Text, View } from 'react-native';
import { formatAccessStatus } from '@/lib/wallet-engine';
import type { WalletHistoryEntry } from '@invora-types/access';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function WalletHistoryList({ entries }: { entries: WalletHistoryEntry[] }) {
  useTheme();
  return (
    <View>
      {entries.map((e) => (
        <View key={e.id} style={styles.row}>
          <Text style={styles.title}>{e.eventTitle}</Text>
          <Text style={styles.meta}>
            {e.validation ?? formatAccessStatus(e.status)} · {e.accessTypeLabel}
          </Text>
          <Text style={styles.date}>
            {new Date(e.at).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  meta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
  date: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
}));
