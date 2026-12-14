import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type MetricTone = 'ok' | 'bad' | 'warm' | 'teal' | 'muted';

export type JourJLiveMetric = {
  value: number | string;
  label: string;
  tone?: MetricTone;
};

type Props = {
  eyebrow?: string;
  metrics: JourJLiveMetric[];
};

/**
 * Bandeau live Jour J — braise / lagune (réutilisé scanner orga & agent).
 */
export function JourJLiveStrip({ eyebrow = 'Jour J · Terrain', metrics }: Props) {
  useTheme();

  return (
    <LinearGradient
      colors={['rgba(124, 104, 156, 0.18)', 'rgba(42, 160, 150, 0.08)', 'transparent']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <View style={styles.metrics}>
        {metrics.map((m, i) => (
          <View key={`${m.label}-${i}`} style={styles.metricCell}>
            {i > 0 ? <View style={styles.metricSep} /> : null}
            <View style={styles.metric}>
              <Text
                style={[
                  styles.metricValue,
                  m.tone === 'ok' && styles.toneOk,
                  m.tone === 'bad' && styles.toneBad,
                  m.tone === 'warm' && styles.toneWarm,
                  m.tone === 'teal' && styles.toneTeal,
                  m.tone === 'muted' && styles.toneMuted,
                ]}
              >
                {String(m.value)}
              </Text>
              <Text style={styles.metricLabel}>{m.label}</Text>
            </View>
          </View>
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = createThemedStyles(() => ({
  hero: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(124, 104, 156, 0.28)',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  eyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  metrics: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricCell: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  metric: { flex: 1, alignItems: 'center', gap: 2 },
  metricSep: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(124, 104, 156, 0.22)',
  },
  metricValue: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 22,
    color: colors.foreground,
  },
  metricLabel: {
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  toneOk: { color: colors.success },
  toneBad: { color: colors.destructive },
  toneWarm: { color: colors.accent },
  toneTeal: { color: colors.accentSecondary },
  toneMuted: { color: colors.mutedForeground },
}));
