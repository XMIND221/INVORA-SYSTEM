import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import type { EventInsight } from '@/types/event-os';
import { colors, fonts, radius, spacing } from '@/constants/theme';

const ICON: Record<EventInsight['type'], { name: keyof typeof Ionicons.glyphMap; color: string }> = {
  success: { name: 'checkmark-circle-outline', color: '#22C55E' },
  warning: { name: 'warning-outline', color: '#F59E0B' },
  info: { name: 'information-circle-outline', color: '#3B82F6' },
  action: { name: 'flash-outline', color: '#8B5CF6' },
};

export function EventInsightsPanel({ insights }: { insights: EventInsight[] }) {
  if (insights.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Insights INVORA</Text>
      {insights.map((insight) => {
        const icon = ICON[insight.type];
        return (
          <View key={insight.id} style={styles.card}>
            <Ionicons name={icon.name} size={18} color={icon.color} />
            <View style={styles.body}>
              <Text style={styles.cardTitle}>{insight.title}</Text>
              <Text style={styles.cardBody}>{insight.body}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  title: { fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.mutedForeground, fontFamily: fonts.sansMedium, marginBottom: spacing.sm },
  card: { flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  body: { flex: 1 },
  cardTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  cardBody: { marginTop: 4, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, lineHeight: 18 },
});
