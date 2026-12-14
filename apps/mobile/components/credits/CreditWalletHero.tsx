import { Image, Text, View } from 'react-native';
import { fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import {
  creditHealthMessage,
  formatCredits,
  getCreditUsageStats,
  type InvoraCreditBalance,
} from '@/lib/invora-credits';

type Props = {
  balance: InvoraCreditBalance;
  loading?: boolean;
};

const GOLD = '#9D88E6';
const GREEN = '#4CC38A';
const AMBER = '#7C60BE';
const RED = '#7C689C';
const NIGHT = '#0B0E13';
const CREAM = 'rgba(255,248,238,';

/** Solde portefeuille — console sombre INVORA. */
export function CreditWalletHero({ balance, loading }: Props) {
  useTheme();
  const stats = getCreditUsageStats(balance);
  const healthMsg = creditHealthMessage(stats.health);

  if (loading) {
    return <View style={[styles.console, styles.skeleton]} />;
  }

  const urgent = stats.health === 'empty' || stats.health === 'low';
  const pill =
    stats.health === 'empty'
      ? { label: 'SOLDE VIDE', tone: RED }
      : stats.health === 'low'
        ? { label: 'SOLDE BAS', tone: AMBER }
        : { label: 'ACTIF', tone: GREEN };
  /** Part du solde acheté encore disponible. */
  const leftPct = Math.max(0, Math.min(100, Math.round(stats.remainingPct)));

  const metrics = [
    { label: 'Achetés', value: balance.purchased },
    { label: 'Réservés', value: balance.reserved },
    { label: 'Consommés', value: balance.used },
    { label: 'Disponibles', value: balance.remaining, gold: true },
  ];

  return (
    <View style={styles.console}>
      <View style={styles.head}>
        <View style={styles.brand}>
          <Image source={INVORA_BRAND.symbole} style={styles.brandMark} resizeMode="contain" />
          <Text style={styles.brandTxt}>Portefeuille crédits</Text>
        </View>
        <View style={[styles.pill, { borderColor: `${pill.tone}66`, backgroundColor: `${pill.tone}1F` }]}>
          <View style={[styles.pillDot, { backgroundColor: pill.tone }]} />
          <Text style={[styles.pillTxt, { color: pill.tone }]}>{pill.label}</Text>
        </View>
      </View>

      <Text style={styles.label}>Disponible</Text>
      <View style={styles.balanceRow}>
        <Text style={styles.balance}>{formatCredits(balance.remaining)}</Text>
        <Text style={styles.unit}>crédits</Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.trackFill, { width: `${leftPct}%` }, urgent && { backgroundColor: pill.tone }]} />
      </View>
      <View style={styles.trackLegend}>
        <Text style={styles.trackTxt}>{leftPct} % disponible</Text>
        <Text style={styles.trackTxt}>sur {formatCredits(stats.total)} achetés</Text>
      </View>

      <View style={styles.grid}>
        {metrics.map((m) => (
          <View key={m.label} style={styles.metric}>
            <Text style={[styles.metricValue, m.gold && styles.metricGold]}>{formatCredits(m.value)}</Text>
            <Text style={styles.metricLabel}>{m.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.note}>
        <Text style={[styles.noteTxt, urgent && { color: pill.tone }]}>
          {healthMsg ?? '1 crédit = 1 accès · réservé à la distribution, débité à l’ouverture de la carte.'}
        </Text>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  console: {
    gap: 8,
    padding: 18,
    borderRadius: 26,
    backgroundColor: NIGHT,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.34)',
  },
  skeleton: { height: 280, opacity: 0.55 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  brandMark: { width: 20, height: 20 },
  brandTxt: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: GOLD,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillTxt: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1 },
  label: { fontFamily: fonts.sansMedium, fontSize: 13, color: `${CREAM}0.6)` },
  balanceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  balance: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 60,
    lineHeight: 66,
    letterSpacing: -2,
    color: `${CREAM}0.97)`,
    fontVariant: ['tabular-nums'],
  },
  unit: { fontFamily: fonts.monoMedium, fontSize: 14, color: GOLD },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,248,238,0.1)',
    marginTop: 4,
  },
  trackFill: { height: '100%', borderRadius: 3, backgroundColor: GOLD },
  trackLegend: { flexDirection: 'row', justifyContent: 'space-between' },
  trackTxt: { fontFamily: fonts.monoMedium, fontSize: 11, color: `${CREAM}0.55)` },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: spacing.sm,
  },
  metric: {
    width: '48%',
    flexGrow: 1,
    gap: 2,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255,248,238,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,248,238,0.08)',
  },
  metricValue: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    color: `${CREAM}0.95)`,
    fontVariant: ['tabular-nums'],
  },
  metricGold: { color: GOLD },
  metricLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: `${CREAM}0.5)`,
  },
  note: {
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,248,238,0.08)',
  },
  noteTxt: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: `${CREAM}0.6)` },
}));
