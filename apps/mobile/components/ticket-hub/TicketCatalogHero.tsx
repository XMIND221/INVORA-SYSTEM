import { StyleSheet, Text, View } from 'react-native';
import { TicketStockProgress } from '@/components/experience-hub/TicketStockProgress';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import { CtaButton } from '@/components/ux/CtaButton';
import { formatFcfa } from '@/lib/format-fcfa';
import { ticketingStatusLabel, type VendreMission } from '@/lib/vendre-module-intelligence';
import type { HubBilletsData } from '@/types/hub-operations';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const ACCENT = '#3B82F6';

type Props = {
  data: HubBilletsData;
  mission: VendreMission;
  compactMission?: boolean;
  onPrimaryAction: () => void;
  onSecondaryLink?: () => void;
  secondaryLinkLabel?: string;
};

export function TicketCatalogHero({
  data,
  mission,
  compactMission,
  onPrimaryAction,
  onSecondaryLink,
  secondaryLinkLabel,
}: Props) {
  useTheme();
  const { totalSold, totalCapacity, grossRevenueFcfa, types, ticketingStatus } = data;

  return (
    <View style={styles.wrap}>
      {!compactMission ? (
        <>
          <Text style={styles.step}>
            Étape {mission.stepNumber}/{mission.stepTotal} · {mission.stepLabel}
          </Text>
          <Text style={styles.headline}>{mission.headline}</Text>
          <Text style={styles.hint}>{mission.hint}</Text>
          <EventMissionProgress
            label={mission.progressLabel}
            line={mission.progressLine}
            pct={mission.progressPct}
            accent={ACCENT}
          />
        </>
      ) : (
        <View style={styles.compactRow}>
          <Text style={styles.compactHeadline}>{mission.headline}</Text>
          <Text style={styles.compactMeta}>{mission.progressLine}</Text>
        </View>
      )}

      <View style={styles.kpiRow}>
        <View style={styles.kpiCell}>
          <Text style={styles.kpiLabel}>Billets vendus</Text>
          <Text style={styles.kpiValue}>
            {totalSold}
            {totalCapacity > 0 ? ` / ${totalCapacity}` : ''}
          </Text>
        </View>
        <View style={styles.kpiCell}>
          <Text style={styles.kpiLabel}>Revenu total</Text>
          <Text style={styles.kpiValue}>{formatFcfa(grossRevenueFcfa)}</Text>
        </View>
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Statut billetterie</Text>
        <Text style={styles.statusValue}>{ticketingStatusLabel(ticketingStatus)}</Text>
      </View>

      {types.length > 0 && totalCapacity > 0 ? (
        <TicketStockProgress
          label="Global"
          current={totalSold}
          total={totalCapacity}
          accent={ACCENT}
          footerLabel="places vendues"
        />
      ) : null}

      <CtaButton label={mission.ctaLabel} variant="primary" onPress={onPrimaryAction} />
      {onSecondaryLink && secondaryLinkLabel ? (
        <Text style={styles.link} onPress={onSecondaryLink}>
          {secondaryLinkLabel}
        </Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  step: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  headline: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.foreground,
  },
  hint: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.mutedForeground },
  compactRow: { gap: 2 },
  compactHeadline: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  compactMeta: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  kpiRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  kpiCell: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
  },
  kpiLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  kpiValue: { fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.foreground, marginTop: 2 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  statusValue: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: ACCENT },
  link: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: ACCENT,
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
}));
