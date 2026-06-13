import { StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import type { ScannerTempSession } from '@/services/scanner-temp-session.service';
import { SCAN_LEVEL_OPTIONS } from '@/types/event-scanner';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  session: ScannerTempSession;
  onScan: () => void;
  onDisconnect: () => void;
};

export function StaffScannerMission({ session, onScan, onDisconnect }: Props) {
  const levelLabel =
    SCAN_LEVEL_OPTIONS.find((o) => o.level === session.scanLevel)?.label ?? 'Scanner';
  const stats = session.stats;

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>Mission active</Text>
      <Text style={styles.title}>{session.eventTitle}</Text>
      <Text style={styles.meta}>
        {levelLabel} · {session.gateLabel ?? session.gateCode}
      </Text>
      {session.shareCode ? <Text style={styles.code}>Code {session.shareCode}</Text> : null}

      {stats ? (
        <View style={styles.stats}>
          <Stat label="Validés" value={String(stats.scansToday)} />
          <Stat label="Refusés" value={String(stats.denied)} />
        </View>
      ) : null}

      <CtaButton label="Scanner" onPress={onScan} style={{ marginTop: spacing.md }} />
      <CtaButton label="Déconnexion" variant="ghost" onPress={onDisconnect} style={{ marginTop: spacing.xs }} />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  title: {
    marginTop: spacing.xs,
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    color: colors.foreground,
  },
  meta: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  code: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.foreground,
  },
  stats: {
    marginTop: spacing.md,
    flexDirection: 'row',
    gap: spacing.lg,
  },
  stat: { alignItems: 'center' },
  statValue: { fontFamily: fonts.sansSemiBold, fontSize: 22, color: colors.foreground },
  statLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
});
