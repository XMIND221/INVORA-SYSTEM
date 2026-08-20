import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  label: string;
  line: string;
  pct: number;
  accent?: string;
};

export function EventMissionProgress({ label, line, pct, accent = colors.gold }: Props) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.line}>{line}</Text>
      </View>
      <View style={styles.track}>
        <LinearGradient
          colors={[accent, `${accent}88`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${Math.min(100, Math.max(0, pct))}%` }]}
        />
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: spacing.sm },
  label: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground, flex: 1 },
  line: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  track: {
    height: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.surface3,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.sm },
}));
