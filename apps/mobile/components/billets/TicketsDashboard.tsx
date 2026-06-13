import { StyleSheet, Text, View } from 'react-native';
import { DistributionProgress } from '@/components/experience-hub/DistributionProgress';
import { HubStatPair } from '@/components/experience-hub/HubStatPair';
import { formatFcfa } from '@/lib/format-fcfa';
import { ticketingStatusLabel } from '@/lib/vendre-module-intelligence';
import type { HubBilletsData } from '@/types/hub-operations';
import { colors, fonts, radius, spacing } from '@/constants/theme';

const ACCENT = '#3B82F6';

type Props = {
  data: HubBilletsData;
};

export function TicketsDashboard({ data }: Props) {
  const { totalSold, totalCapacity, grossRevenueFcfa, ticketingStatus, types } = data;

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>Tableau principal</Text>

      <View style={styles.heroRow}>
        <View style={styles.heroStat}>
          <Text style={styles.heroLabel}>Billets vendus</Text>
          <Text style={styles.heroValue}>
            {totalSold}
            {totalCapacity > 0 ? ` / ${totalCapacity}` : ''}
          </Text>
        </View>
        <View style={styles.heroStat}>
          <Text style={styles.heroLabel}>Revenu total</Text>
          <Text style={styles.heroValue}>{formatFcfa(grossRevenueFcfa)}</Text>
        </View>
      </View>

      <View style={styles.statusBadge}>
        <Text style={styles.statusLabel}>Statut billetterie</Text>
        <Text style={styles.statusValue}>{ticketingStatusLabel(ticketingStatus)}</Text>
      </View>

      {types.length > 0 ? (
        <View style={styles.typesBlock}>
          {types.map((t) => (
            <DistributionProgress
              key={t.id}
              label={`${t.name}${!t.isActive ? ' · suspendu' : ''}`}
              current={t.sold}
              total={t.stock ?? Math.max(t.sold, 1)}
              accent={t.isActive ? ACCENT : colors.mutedForeground}
            />
          ))}
        </View>
      ) : null}

      {data.organizerNetFcfa > 0 ? (
        <View style={styles.netRow}>
          <HubStatPair label="Net organisateur" value={formatFcfa(data.organizerNetFcfa)} />
          <HubStatPair label="Commission INVORA" value={formatFcfa(data.invoraCommissionFcfa)} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  heroRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  heroStat: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
  },
  heroLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    marginBottom: 4,
  },
  heroValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.foreground,
  },
  statusBadge: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  statusLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  statusValue: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: ACCENT },
  typesBlock: { gap: spacing.xs },
  netRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
