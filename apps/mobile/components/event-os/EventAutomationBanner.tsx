import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { EventAutomationItem } from '@/types/event-os';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const SEV_COLOR = { high: '#EF4444', medium: '#F59E0B', low: colors.mutedForeground };

export function EventAutomationBanner({ items }: { items: EventAutomationItem[] }) {
  useTheme();
  const router = useRouter();
  if (items.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Actions suggérées</Text>
      {items.slice(0, 3).map((item) => (
        <PressableClean
          key={item.id}
          style={styles.row}
          onPress={() => item.route && router.push(item.route as never)}
        >
          <View style={[styles.dot, { backgroundColor: SEV_COLOR[item.severity] }]} />
          <View style={styles.body}>
            <Text style={styles.label}>{item.label}</Text>
            <Text style={styles.detail}>{item.detail}</Text>
          </View>
        </PressableClean>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md },
  title: { fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.mutedForeground, fontFamily: fonts.sansMedium, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.xs },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  body: { flex: 1 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  detail: { marginTop: 2, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
}));
