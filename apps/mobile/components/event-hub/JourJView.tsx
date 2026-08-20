import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { JourJEquipSheet } from '@/components/event-hub/JourJEquipSheet';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  universe: MotherCardUniverse;
  entered: number;
  denied: number;
  activeTeam: number;
  pendingTeam: number;
  onOpenScanner: () => void;
  onRefresh: () => void;
};

/**
 * Jour J — cockpit d’entrée : lancer le scan tech.
 */
export function JourJView({
  eventId,
  universe: _universe,
  entered,
  denied,
  activeTeam,
  pendingTeam,
  onOpenScanner,
  onRefresh,
}: Props) {
  useTheme();
  const [equipOpen, setEquipOpen] = useState(false);
  const hasActivity = entered > 0 || denied > 0;
  const rate =
    entered + denied > 0 ? Math.round((entered / (entered + denied)) * 100) : null;

  const teamHint =
    pendingTeam > 0
      ? `${pendingTeam} en attente · ${activeTeam} actif${activeTeam > 1 ? 's' : ''}`
      : activeTeam > 0
        ? `${activeTeam} téléphone${activeTeam > 1 ? 's' : ''} autorisé${activeTeam > 1 ? 's' : ''}`
        : 'Envoyer un code à votre staff';

  return (
    <View style={styles.wrap}>
      {pendingTeam > 0 ? (
        <PressableClean
          style={styles.pendingBanner}
          onPress={() => setEquipOpen(true)}
          pressedOpacity={0.92}
        >
          <InvoraIcon name="people" size={16} color={colors.warning} />
          <Text style={styles.pendingBannerTxt}>
            {pendingTeam} demande{pendingTeam > 1 ? 's' : ''} à valider
          </Text>
          <InvoraIcon name="chevron-forward" size={14} color={colors.warning} />
        </PressableClean>
      ) : null}

      <PressableClean style={styles.scanLaunch} onPress={onOpenScanner} pressedOpacity={0.94}>
        <LinearGradient
          colors={['#0A1A14', '#06120E', '#050505']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.scanLaunchInner}
        >
          <View style={styles.scanRing} />
          <View style={styles.scanRingOuter} />
          <View style={styles.scanIconWrap}>
            <InvoraIcon name="scan" size={36} color="#7BE8AE" />
          </View>
          <Text style={styles.scanEyebrow}>SYSTÈME SCAN</Text>
          <Text style={styles.scanTitle}>Ouvrir le scanner</Text>
          <Text style={styles.scanHint}>
            {hasActivity
              ? `${entered} validé${entered > 1 ? 's' : ''}${denied > 0 ? ` · ${denied} refus` : ''}${rate != null ? ` · ${rate}%` : ''}`
              : 'Cadrez le QR · validation instantanée'}
          </Text>
          <View style={styles.scanCta}>
            <Text style={styles.scanCtaTxt}>LANCER</Text>
            <InvoraIcon name="chevron-forward" size={16} color="#050505" />
          </View>
        </LinearGradient>
      </PressableClean>

      <View style={styles.kpiRow}>
        <View style={styles.kpi}>
          <Text style={styles.kpiValue}>{String(entered)}</Text>
          <Text style={styles.kpiLabel}>ENTRÉES</Text>
        </View>
        <View style={styles.kpi}>
          <Text style={[styles.kpiValue, denied > 0 && styles.kpiDenied]}>{String(denied)}</Text>
          <Text style={styles.kpiLabel}>REFUS</Text>
        </View>
        <View style={styles.kpi}>
          <Text style={styles.kpiValue}>{String(activeTeam)}</Text>
          <Text style={styles.kpiLabel}>ÉQUIPE</Text>
        </View>
      </View>

      <PressableClean
        style={styles.secondaryRow}
        onPress={() => setEquipOpen(true)}
        pressedOpacity={0.9}
      >
        <InvoraIcon name="people" size={18} color={colors.textSecondary} />
        <View style={styles.secondaryCopy}>
          <Text style={styles.secondaryTxt}>Équipe d’accueil</Text>
          <Text style={styles.secondaryHint}>{teamHint}</Text>
        </View>
        <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
      </PressableClean>

      <JourJEquipSheet
        visible={equipOpen}
        eventId={eventId}
        onClose={() => setEquipOpen(false)}
        onRefresh={onRefresh}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingTop: spacing.sm },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  pendingBannerTxt: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.warning,
  },
  scanLaunch: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(123,232,174,0.35)',
  },
  scanLaunchInner: {
    minHeight: 220,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  scanRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1,
    borderColor: 'rgba(123,232,174,0.22)',
  },
  scanRingOuter: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: 'rgba(123,232,174,0.1)',
  },
  scanIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(123,232,174,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(123,232,174,0.4)',
    marginBottom: 8,
  },
  scanEyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 2.4,
    color: 'rgba(123,232,174,0.8)',
  },
  scanTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: '#F5F5F5',
  },
  scanHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(245,245,245,0.62)',
    textAlign: 'center',
    marginBottom: 8,
  },
  scanCta: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: '#7BE8AE',
  },
  scanCtaTxt: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 12,
    letterSpacing: 1.6,
    color: '#050505',
  },
  kpiRow: { flexDirection: 'row', gap: spacing.sm },
  kpi: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  kpiValue: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 22,
    color: colors.foreground,
  },
  kpiDenied: { color: '#FF9384' },
  kpiLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    color: colors.textMuted,
  },
  secondaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  secondaryCopy: { flex: 1, gap: 2, minWidth: 0 },
  secondaryTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  secondaryHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
}));
