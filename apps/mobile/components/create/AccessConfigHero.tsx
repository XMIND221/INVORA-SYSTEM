import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { invoraLightTheme } from '@/lib/invora-card/palette';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { ExperienceUniverse } from '@/types/experience-create';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const INVORA_GOLD = colors.gold;

type Props = {
  categoryLabel: string;
  categorySlug: CreativeCategorySlug | '';
  universe: ExperienceUniverse;
  guestTotal: number;
  teamTotal: number;
  activeGuestTypes: number;
  activeTeamTypes: number;
  isVendre: boolean;
  ticketQty?: number;
  revenueLabel?: string;
};

export function AccessConfigHero({
  categoryLabel,
  categorySlug,
  universe,
  guestTotal,
  teamTotal,
  activeGuestTypes,
  activeTeamTypes,
  isVendre,
  ticketQty = 0,
  revenueLabel,
}: Props) {
  useTheme();
  const theme = invoraLightTheme(categorySlug, universe ?? 'inviter');
  const total = isVendre ? ticketQty + teamTotal : guestTotal + teamTotal;
  const configuredTypes = activeGuestTypes + activeTeamTypes;
  const progress = Math.min(1, configuredTypes / Math.max(configuredTypes, 3));

  return (
    <LinearGradient
      colors={[`${theme.primary}EE`, theme.surface]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.shell}
    >
      <View style={[styles.goldRule, { backgroundColor: INVORA_GOLD }]} />
      <Text style={styles.eyebrow}>Configuration accès · {categoryLabel || 'Événement'}</Text>
      <Text style={styles.headline}>
        {isVendre ? 'Structure billetterie & équipe' : 'Capacités par type d\'accès'}
      </Text>
      <Text style={styles.hint}>
        {isVendre
          ? 'Définissez stock public, rôles premium et équipe terrain.'
          : 'Activez les types pertinents, ajustez les quantités — chaque accès génère une carte INVORA Light.'}
      </Text>

      <View style={styles.kpiRow}>
        {isVendre ? (
          <KpiCell label="Billets" value={String(ticketQty)} accent={theme.accent} />
        ) : (
          <KpiCell label="Invités" value={String(guestTotal)} accent={theme.accent} />
        )}
        <KpiCell label="Équipe" value={String(teamTotal)} accent="#8B5CF6" />
        <KpiCell label="Total" value={String(total)} accent={INVORA_GOLD} highlight />
      </View>

      <View style={styles.progressBlock}>
        <View style={styles.progressHead}>
          <Text style={styles.progressLabel}>Types actifs</Text>
          <Text style={styles.progressVal}>
            {configuredTypes} · {theme.ambianceLabel}
          </Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.max(8, progress * 100)}%`, backgroundColor: theme.accent }]} />
        </View>
      </View>

      {revenueLabel ? (
        <View style={styles.revenue}>
          <Text style={styles.revenueLabel}>Revenu potentiel</Text>
          <Text style={styles.revenueVal}>{revenueLabel}</Text>
        </View>
      ) : null}
    </LinearGradient>
  );
}

function KpiCell({
  label,
  value,
  accent,
  highlight,
}: {
  label: string;
  value: string;
  accent: string;
  highlight?: boolean;
}) {
  useTheme();
  return (
    <View style={[styles.kpi, highlight && styles.kpiHighlight]}>
      <Text style={[styles.kpiVal, highlight && { color: accent }]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
      <View style={[styles.kpiDot, { backgroundColor: accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: `${INVORA_GOLD}44`,
    padding: spacing.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  goldRule: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, opacity: 0.9 },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.55)',
  },
  headline: {
    marginTop: spacing.xs,
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: '#FAFAF9',
  },
  hint: {
    marginTop: spacing.xs,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.62)',
  },
  kpiRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  kpi: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: spacing.sm,
    minHeight: 72,
  },
  kpiHighlight: { borderColor: `${INVORA_GOLD}55` },
  kpiVal: { fontFamily: fonts.sansSemiBold, fontSize: 22, color: '#FFF' },
  kpiLabel: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.5)',
  },
  kpiDot: { position: 'absolute', top: spacing.sm, right: spacing.sm, width: 6, height: 6, borderRadius: 3 },
  progressBlock: { marginTop: spacing.md, gap: spacing.xs },
  progressHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontFamily: fonts.sansMedium, fontSize: 11, color: 'rgba(255,255,255,0.55)' },
  progressVal: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: 'rgba(255,255,255,0.85)' },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 2 },
  revenue: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  revenueLabel: { fontFamily: fonts.sans, fontSize: 12, color: 'rgba(255,255,255,0.55)' },
  revenueVal: { fontFamily: fonts.serif, fontSize: 18, color: INVORA_GOLD },
});
