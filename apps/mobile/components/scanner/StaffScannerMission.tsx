import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CtaButton } from '@/components/ux/CtaButton';
import { JourJLiveStrip } from '@/components/event-hub/JourJLiveStrip';
import type { ScannerTempSession } from '@/services/scanner-temp-session.service';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  session: ScannerTempSession;
  onScan: () => void;
  onDisconnect: () => void;
};

/** Mission agent — même langage visuel que le hub Jour J. */
export function StaffScannerMission({ session, onScan, onDisconnect }: Props) {
  useTheme();
  const stats = session.stats;
  const roleLabel = session.roleLabel ?? 'Sécurité';
  const entered = stats?.scansToday ?? 0;
  const denied = stats?.denied ?? 0;

  return (
    <View style={styles.wrap}>
      <JourJLiveStrip
        eyebrow="Agent · Terrain"
        metrics={[
          { value: entered, label: 'Entrées', tone: 'ok' },
          { value: denied, label: 'Refus', tone: denied > 0 ? 'bad' : 'muted' },
          { value: 'ON', label: 'Statut', tone: 'teal' },
        ]}
      />

      <LinearGradient
        colors={['rgba(124, 104, 156, 0.12)', 'rgba(42, 160, 150, 0.06)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <Text style={styles.eyebrow}>Mission scanner</Text>
        <Text style={styles.title} numberOfLines={2}>
          {session.eventTitle}
        </Text>
        <Text style={styles.role}>{roleLabel}</Text>
        <Text style={styles.hint}>
          {stats
            ? `${entered} validé${entered > 1 ? 's' : ''}${denied > 0 ? ` · ${denied} refus` : ''}`
            : 'Prêt à contrôler les entrées'}
        </Text>
      </LinearGradient>

      <CtaButton label="Scanner" variant="braise" onPress={onScan} />
      <CtaButton label="Changer de code" variant="ghost" onPress={onDisconnect} />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(124, 104, 156, 0.28)',
    padding: spacing.md,
    gap: spacing.xs,
    overflow: 'hidden',
  },
  eyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  role: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.accentSecondary,
  },
  hint: {
    marginTop: spacing.xs,
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
}));
