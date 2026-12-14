import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { JourJTeamPanel } from '@/components/event-hub/JourJTeamPanel';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { INVORA_BRAND, INVORA_BRAND_COLORS } from '@/lib/invora-brand-assets';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  eventTitle?: string;
  entered: number;
  denied: number;
  agents: number;
  scannersOn: number;
  onOpenScanner: () => void;
  onRefresh: () => void;
  readOnly?: boolean;
  /** établissement = FALCON / INV-FAL — événement = Sécurité / INV-SEC */
  variant?: 'venue' | 'event';
};

const GOLD = INVORA_BRAND_COLORS.gold;

/**
 * Agents scanner — poste de contrôle (live + scanner) puis l’équipe d’agents.
 */
export function JourJView({
  eventId,
  eventTitle,
  entered,
  denied,
  agents,
  scannersOn,
  onOpenScanner,
  onRefresh,
  readOnly = false,
  variant = 'event',
}: Props) {
  useTheme();
  const status = readOnly
    ? { label: 'CLÔTURÉ', color: 'rgba(255,248,238,0.4)' }
    : scannersOn > 0
      ? { label: 'EN DIRECT', color: '#4CC38A' }
      : { label: 'PRÊT', color: GOLD };

  return (
    <View style={styles.wrap}>
      <View style={styles.console}>
        <LinearGradient
          colors={['#1A1F29', '#0E1218', '#07090D']}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <LinearGradient
          colors={['rgba(157,136,230,0.16)', 'transparent']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0.3, y: 0.7 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.consoleTop}>
          <View style={styles.brand}>
            <Image source={INVORA_BRAND.symbole} style={styles.seal} resizeMode="contain" accessible={false} />
            <Text style={styles.eyebrow}>Contrôle d’accès</Text>
          </View>
          <View style={styles.statusPill}>
            <View style={[styles.statusDot, { backgroundColor: status.color }]} />
            <Text style={styles.statusTxt}>{status.label}</Text>
          </View>
        </View>

        {eventTitle ? (
          <Text style={styles.eventTitle} numberOfLines={1}>
            {eventTitle}
          </Text>
        ) : null}

        <View style={styles.heroRow}>
          <Text style={styles.heroValue}>{entered}</Text>
          <Text style={styles.heroLabel}>
            {entered > 1 ? 'entrées validées' : 'entrée validée'}
            {'\n'}aujourd’hui
          </Text>
        </View>

        <View style={styles.stats}>
          <Stat value={denied} label="Refus" color={denied > 0 ? '#F0705A' : undefined} />
          <Stat value={agents} label="Agents" color={GOLD} first={false} />
          <Stat value={scannersOn} label="Actifs" color={scannersOn > 0 ? '#4CC38A' : undefined} first={false} />
        </View>

        {readOnly ? (
          <Text style={styles.readOnly}>Événement clôturé — le scan est désactivé.</Text>
        ) : (
          <PressableClean
            style={styles.scanBtn}
            onPress={onOpenScanner}
            pressedOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir le scanner"
          >
            <View style={styles.scanIcon}>
              <InvoraIcon name="scan" size={20} color={GOLD} />
            </View>
            <View style={styles.scanCopy}>
              <Text style={styles.scanTitle}>Ouvrir le scanner</Text>
              <Text style={styles.scanSub}>Caméra · validation instantanée</Text>
            </View>
            <InvoraIcon name="chevron-forward" size={18} color="#0B0E13" />
          </PressableClean>
        )}
      </View>

      <View style={styles.teamCard}>
        <JourJTeamPanel
          eventId={eventId}
          eventTitle={eventTitle}
          onRefresh={onRefresh}
          readOnly={readOnly}
          variant={variant}
        />
        <Text style={styles.teamHint}>
          Chaque agent reçoit un code pour scanner depuis son propre téléphone, sans compte.
        </Text>
      </View>
    </View>
  );
}

function Stat({
  value,
  label,
  color,
  first = true,
}: {
  value: number;
  label: string;
  color?: string;
  first?: boolean;
}) {
  return (
    <View style={[styles.stat, !first && styles.statSep]}>
      <Text style={[styles.statValue, color ? { color } : null]}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingTop: spacing.xs, paddingBottom: spacing.xl },
  console: {
    borderRadius: 28,
    overflow: 'hidden',
    padding: spacing.md,
    paddingTop: spacing.md + 2,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.32)',
    backgroundColor: INVORA_BRAND_COLORS.night950,
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  consoleTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  seal: { width: 24, height: 24 },
  eyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: GOLD,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusTxt: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 9,
    letterSpacing: 1.4,
    color: 'rgba(255,248,238,0.85)',
  },
  eventTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 26,
    color: 'rgba(255,248,238,0.96)',
  },
  heroRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  heroValue: {
    fontFamily: fonts.display,
    fontSize: 56,
    lineHeight: 58,
    color: '#4CC38A',
  },
  heroLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 17,
    color: 'rgba(255,248,238,0.62)',
    paddingBottom: 8,
  },
  stats: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  stat: { flex: 1, alignItems: 'center', gap: 2, paddingHorizontal: 4 },
  statSep: { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.08)' },
  statValue: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    color: 'rgba(255,248,238,0.92)',
  },
  statLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: 'rgba(255,248,238,0.5)',
  },
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: 20,
    backgroundColor: GOLD,
  },
  scanIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B0E13',
  },
  scanCopy: { flex: 1, gap: 1 },
  scanTitle: { fontFamily: fonts.sansBold, fontSize: 16, color: '#0B0E13' },
  scanSub: { fontFamily: fonts.sansMedium, fontSize: 12, color: 'rgba(11,14,19,0.65)' },
  readOnly: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: 'rgba(255,248,238,0.55)',
  },
  teamCard: {
    padding: spacing.md,
    paddingTop: spacing.sm,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.22)',
  },
  teamHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
}));
