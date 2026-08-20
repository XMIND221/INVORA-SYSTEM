import { StyleSheet, Text, View } from 'react-native';
import type { TicketHubAlert } from '@/lib/ticket-hub-alerts';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const TONE_COLOR: Record<TicketHubAlert['tone'], string> = {
  info: '#3B82F6',
  warning: '#F59E0B',
  success: '#22C55E',
};

type Props = {
  alerts: TicketHubAlert[];
};

export function TicketHubAlerts({ alerts }: Props) {
  useTheme();
  if (alerts.length === 0) return null;

  return (
    <View style={styles.wrap}>
      {alerts.map((alert) => (
        <View
          key={alert.id}
          style={[styles.row, { borderLeftColor: TONE_COLOR[alert.tone] }]}
        >
          <Text style={styles.text}>{alert.message}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.xs, marginBottom: spacing.md },
  row: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    padding: spacing.sm,
  },
  text: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.foreground },
}));
