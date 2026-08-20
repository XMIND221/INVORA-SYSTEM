import { StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { BraiseText } from '@/components/ux/BraiseText';
import { terrainScannerRole } from '@/lib/scanner-terrain-roles';
import type { ScannerTempSession } from '@/services/scanner-temp-session.service';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  session: ScannerTempSession;
  onScan: () => void;
  onDisconnect: () => void;
};

export function StaffScannerMission({ session, onScan, onDisconnect }: Props) {
  useTheme();
  const role = terrainScannerRole(session.terrainRole);
  const stats = session.stats;
  const roleLabel = session.roleLabel ?? role.label;

  return (
    <SurfaceCard elevated style={styles.wrap}>
      <BraiseText variant="overline" muted>
        Mission scanner
      </BraiseText>
      <Text style={styles.title}>{session.eventTitle}</Text>
      <Text
        style={[styles.role, { color: role.accent }]}
        accessibilityLabel={`Rôle ${roleLabel}`}
      >
        {roleLabel}
      </Text>

      {stats ? (
        <Text
          style={styles.stats}
          accessibilityLabel={`${stats.scansToday} validés${stats.denied > 0 ? `, ${stats.denied} refus` : ''}`}
        >
          {stats.scansToday} validé{stats.scansToday > 1 ? 's' : ''}
          {stats.denied > 0 ? ` · ${stats.denied} refus` : ''}
        </Text>
      ) : (
        <Text style={styles.stats}>Prêt à contrôler les entrées</Text>
      )}

      <CtaButton label="Ouvrir le scanner" onPress={onScan} style={{ marginTop: spacing.md }} />
      <CtaButton label="Changer de code" variant="ghost" onPress={onDisconnect} />
    </SurfaceCard>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    letterSpacing: -0.3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  role: { marginTop: 2, fontFamily: fonts.sansSemiBold, fontSize: 15 },
  stats: {
    marginTop: spacing.sm,
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
}));
