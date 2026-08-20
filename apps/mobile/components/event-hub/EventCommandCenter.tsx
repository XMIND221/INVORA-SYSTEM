/**
 * @deprecated Hub live = MotherCardHubWorkspace. Ne pas réintégrer sans revue produit.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { DistributionProgress } from '@/components/experience-hub/DistributionProgress';
import type { EventBlockage } from '@/lib/event-hub-os';
import type { UnifiedEventStatus } from '@/lib/event-status-unified';
import { lifecycleStatusColor } from '@/lib/event-status-engine';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  unified: UnifiedEventStatus;
  nextActionLabel: string;
  onNextAction: () => void;
  blockage: EventBlockage | null;
  accent?: string;
  distribution?: { label: string; current: number; total: number };
};

export function EventCommandCenter({
  unified,
  nextActionLabel,
  onNextAction,
  blockage,
  accent = '#D4AF37',
  distribution,
}: Props) {
  useTheme();
  const phaseColor = lifecycleStatusColor(unified.phase);

  return (
    <View style={styles.shell}>
      <View style={[styles.phaseBadge, { borderColor: phaseColor }]}>
        <Text style={[styles.phaseTxt, { color: phaseColor }]}>{unified.badgeLabel}</Text>
      </View>

      <Text style={styles.headline}>{unified.headline}</Text>
      {unified.subline ? <Text style={styles.subline}>{unified.subline}</Text> : null}

      {unified.showReadinessBar ? (
        <>
          <View style={styles.readinessRow}>
            <Text style={styles.readinessLabel}>Progression</Text>
            <Text style={styles.readinessScore}>{unified.readinessScore}%</Text>
          </View>
          <View style={styles.track}>
            <LinearGradient
              colors={[accent, `${accent}66`]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.fill, { width: `${Math.min(100, unified.readinessScore)}%` }]}
            />
          </View>
        </>
      ) : null}

      {blockage ? (
        <View style={styles.blockage}>
          <InvoraIcon name="alert-circle" size={16} color="#EF4444" />
          <Text style={styles.blockageTxt}>{blockage.message}</Text>
        </View>
      ) : null}

      {distribution && distribution.total > 0 && unified.phase === 'distribution' ? (
        <DistributionProgress
          label={distribution.label}
          current={distribution.current}
          total={distribution.total}
          accent={accent}
        />
      ) : null}

      <CtaButton label={nextActionLabel} onPress={onNextAction} style={{ marginTop: spacing.sm }} />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  phaseBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  phaseTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  headline: { fontFamily: fonts.sansMedium, fontSize: 16, color: colors.foreground },
  subline: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  readinessRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  readinessLabel: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  readinessScore: { fontFamily: fonts.sansMedium, fontSize: 18, color: colors.foreground },
  track: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 3 },
  blockage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: 'rgba(239,68,68,0.08)',
  },
  blockageTxt: { flex: 1, fontFamily: fonts.sans, fontSize: 12, color: '#EF4444', lineHeight: 18 },
}));
