import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { Badge } from '@/components/ux/Badge';
import { Kpi } from '@/components/ux/Kpi';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { FadingRule } from '@/components/ux/FadingRule';
import { useEventAnalytics } from '@/hooks/useEventAnalytics';
import { formatFcfa } from '@/lib/format-fcfa';
import {
  ANALYTICS_PERIOD_LABEL,
  ANALYTICS_PERIODS,
  fillRatePercent,
  formatAnalyticsDate,
  formatAnalyticsDay,
  formatFillRate,
  formatOfferStatus,
  offerSoldPercent,
  salesSeriesA11y,
  type AnalyticsOffer,
  type AnalyticsPeriod,
  type AnalyticsSalesDay,
  type EventAnalytics,
} from '@/lib/event-analytics';
import {
  formatOrganizerEventStatus,
  organizerStatusTone,
} from '@/lib/organizer-dashboard';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function PeriodChips({
  value,
  onChange,
}: {
  value: AnalyticsPeriod;
  onChange: (p: AnalyticsPeriod) => void;
}) {
  return (
    <View style={styles.chips} accessibilityRole="tablist">
      {ANALYTICS_PERIODS.map((p) => {
        const selected = p === value;
        return (
          <PressableClean
            key={p}
            onPress={() => onChange(p)}
            style={[styles.chip, selected && styles.chipOn]}
            pressedOpacity={0.9}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={ANALYTICS_PERIOD_LABEL[p]}
          >
            <Text style={[styles.chipTxt, selected && styles.chipTxtOn]}>
              {ANALYTICS_PERIOD_LABEL[p]}
            </Text>
          </PressableClean>
        );
      })}
    </View>
  );
}

function SalesBars({
  series,
  period,
}: {
  series: AnalyticsSalesDay[];
  period: AnalyticsPeriod;
}) {
  useTheme();
  const max = Math.max(0, ...series.map((d) => d.sold));
  const a11y = salesSeriesA11y(series, period);
  if (series.length === 0 || max === 0) {
    return (
      <EmptyState
        icon="bar-chart"
        title="Aucune vente pour le moment"
        description="Les billets payés apparaîtront ici jour par jour."
      />
    );
  }

  return (
    <View
      style={styles.chart}
      accessible
      accessibilityRole="text"
      accessibilityLabel={a11y}
    >
      <Text style={styles.a11yHint}>{a11y}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={series.length > 10}
        accessibilityElementsHidden
      >
        <View style={[styles.bars, series.length > 10 && styles.barsWide]}>
          {series.map((d) => {
            const h = max > 0 ? Math.max(4, Math.round((d.sold / max) * 88)) : 4;
            return (
              <View key={d.day} style={[styles.barCol, series.length > 10 && styles.barColFixed]}>
                <View style={[styles.bar, { height: h }]} />
                <Text style={styles.barVal} numberOfLines={1}>
                  {d.sold}
                </Text>
                <Text style={styles.barLbl} numberOfLines={1}>
                  {formatAnalyticsDay(d.day)}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function OfferRow({ offer }: { offer: AnalyticsOffer }) {
  useTheme();
  const pct = offerSoldPercent(offer.soldCount, offer.quantity);
  const soldLabel =
    offer.quantity != null
      ? `${offer.soldCount} / ${offer.quantity} vendus`
      : `${offer.soldCount} vendu${offer.soldCount > 1 ? 's' : ''}`;
  const window =
    offer.saleStartsAt || offer.saleEndsAt
      ? [formatAnalyticsDate(offer.saleStartsAt), formatAnalyticsDate(offer.saleEndsAt)]
          .filter((x) => x !== '—')
          .join(' → ')
      : null;

  return (
    <SurfaceCard elevated style={styles.offerCard}>
      <View style={styles.offerTop}>
        <Text style={styles.offerName} numberOfLines={2}>
          {offer.name}
        </Text>
        <Badge label={formatOfferStatus(offer)} tone={offer.isActive ? 'pro' : 'neutral'} />
      </View>
      <Text style={styles.offerMeta}>
        {offer.priceFcfa <= 0 ? 'Gratuit' : formatFcfa(offer.priceFcfa)}
      </Text>
      <Text style={styles.offerSold}>{soldLabel}</Text>
      {pct != null ? <Text style={styles.offerPct}>{formatFillRate(pct)}</Text> : null}
      {offer.remaining != null ? (
        <Text style={styles.offerMeta}>{offer.remaining} restant{offer.remaining > 1 ? 's' : ''}</Text>
      ) : (
        <Text style={styles.offerMeta}>Capacité illimitée</Text>
      )}
      {window ? <Text style={styles.offerMeta}>Vente · {window}</Text> : null}
    </SurfaceCard>
  );
}

function AnalyticsBody({ data }: { data: EventAnalytics }) {
  useTheme();
  const fill = data.capacityKnown
    ? fillRatePercent(data.ticketsSold, data.capacityTotal)
    : null;
  const showRevenue = data.hasRevenue && data.organizerNetFcfa != null;
  const showEntries = data.ticketsSold > 0;
  const unused = Math.max(0, data.ticketsSold - data.ticketsUsed);
  const entryRate = fillRatePercent(data.ticketsUsed, data.ticketsSold);

  return (
    <>
      <View style={styles.kpiRow}>
        <Kpi label="Vendus" value={String(data.ticketsSold)} featured />
        <Kpi
          label="Restants"
          value={data.ticketsRemaining == null ? null : String(data.ticketsRemaining)}
        />
      </View>
      <View style={styles.kpiRow}>
        <Kpi label="Remplissage" value={formatFillRate(fill)} />
        {showRevenue ? (
          <Kpi label="Net" value={formatFcfa(data.organizerNetFcfa ?? 0)} />
        ) : (
          <Kpi label="Offres actives" value={String(data.offersActive)} />
        )}
      </View>
      {data.isFree ? (
        <Text style={styles.hint}>Événement gratuit — aucun revenu à afficher.</Text>
      ) : null}
      {!data.capacityKnown ? (
        <Text style={styles.hint}>Capacité totale inconnue — le taux de remplissage n’est pas affiché.</Text>
      ) : null}

      <SectionHeader
        eyebrow="Ventes"
        title="Évolution des ventes"
        titleVariant="braise"
        monoEyebrow
      />
      <SalesBars series={data.salesByDay} period={data.period} />

      <SectionHeader
        eyebrow="Offres"
        title="Performance des billets"
        titleVariant="braise"
        monoEyebrow
      />
      {data.offers.length === 0 ? (
        <EmptyState
          icon="ticket"
          title="Aucune offre"
          description="Créez un billet pour suivre les ventes par offre."
        />
      ) : (
        <View style={styles.list}>
          {data.offers.map((o) => (
            <OfferRow key={o.id} offer={o} />
          ))}
        </View>
      )}

      {showEntries ? (
        <>
          <SectionHeader
            eyebrow="Scanner"
            title="Entrées"
            titleVariant="braise"
            monoEyebrow
          />
          <SurfaceCard elevated style={styles.block}>
            <Text style={styles.blockLine}>
              {data.ticketsSold} billet{data.ticketsSold > 1 ? 's' : ''} vendu
              {data.ticketsSold > 1 ? 's' : ''}
            </Text>
            <Text style={styles.blockLine}>
              {data.ticketsUsed} validé{data.ticketsUsed > 1 ? 's' : ''}
            </Text>
            <Text style={styles.blockLine}>
              {unused} non validé{unused > 1 ? 's' : ''}
            </Text>
            {entryRate != null ? (
              <Text style={styles.blockStrong}>{formatFillRate(entryRate)} validés</Text>
            ) : null}
          </SurfaceCard>
        </>
      ) : null}

      {data.ticketsRefunded > 0 ? (
        <>
          <SectionHeader
            eyebrow="Remboursements"
            title="Annulations"
            titleVariant="braise"
            monoEyebrow
          />
          <SurfaceCard elevated style={styles.block}>
            <Text style={styles.blockLine}>
              {data.ticketsRefunded} billet{data.ticketsRefunded > 1 ? 's' : ''} remboursé
              {data.ticketsRefunded > 1 ? 's' : ''}
            </Text>
            <Text style={styles.hint}>
              Ces billets ne sont pas comptés dans les ventes.
            </Text>
          </SurfaceCard>
        </>
      ) : null}

      <SectionHeader eyebrow="État" title="Événement" titleVariant="braise" monoEyebrow />
      <SurfaceCard elevated style={styles.block}>
        <View style={styles.badgeRow}>
          <Badge
            label={formatOrganizerEventStatus(data.status)}
            tone={organizerStatusTone(data.status)}
          />
          {data.isFree ? <Badge label="Gratuit" tone="neutral" /> : null}
        </View>
        <FadingRule inset />
        <Text style={styles.blockLine}>Date · {formatAnalyticsDate(data.startsAt)}</Text>
        <Text style={styles.blockLine}>
          Période de vente ·{' '}
          {data.saleStartsAt || data.saleEndsAt
            ? `${formatAnalyticsDate(data.saleStartsAt)} → ${formatAnalyticsDate(data.saleEndsAt)}`
            : 'Non définie'}
        </Text>
        <Text style={styles.blockLine}>
          Offres · {data.offersActive} active{data.offersActive > 1 ? 's' : ''}
          {data.offersTotal > 0 ? ` / ${data.offersTotal}` : ''}
        </Text>
      </SurfaceCard>
    </>
  );
}

export function EventAnalyticsWorkspace({ eventId }: { eventId: string }) {
  useTheme();
  const [period, setPeriod] = useState<AnalyticsPeriod>('7d');
  const [refreshing, setRefreshing] = useState(false);
  const analytics = useEventAnalytics(eventId, period);

  async function onRefresh() {
    setRefreshing(true);
    await analytics.refresh();
    setRefreshing(false);
  }

  if (!analytics.authenticated) {
    return (
      <ErrorState message="Connectez-vous pour voir les statistiques de votre événement." />
    );
  }

  if (analytics.loading) {
    return <LoadingState message="Chargement des statistiques…" variant="stats" skeleton />;
  }

  if (analytics.error) {
    return (
      <ErrorState
        message={analytics.errorMessage ?? 'Impossible de charger les statistiques.'}
        onRetry={() => void analytics.refresh()}
      />
    );
  }

  if (analytics.notFound || !analytics.data) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Événement introuvable"
        description="Cet événement n’existe pas ou ne vous appartient pas."
      />
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <View style={styles.identity}>
        <SectionEyebrow mono>Analytics</SectionEyebrow>
        <Text style={styles.title} accessibilityRole="header">
          {analytics.data.title}
        </Text>
      </View>
      <PeriodChips value={period} onChange={setPeriod} />
      <AnalyticsBody data={analytics.data} />
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: 64,
    gap: spacing.md,
  },
  identity: { gap: 4 },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  chipOn: {
    borderColor: colors.accent2Text,
    backgroundColor: colors.accent2Subtle,
  },
  chipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  chipTxtOn: { color: colors.accent2Text },
  kpiRow: { flexDirection: 'row', gap: spacing.cardGap },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  list: { gap: spacing.sm },
  chart: { gap: spacing.sm },
  a11yHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    minHeight: 120,
    width: '100%',
  },
  barsWide: { width: undefined },
  barCol: { flex: 1, alignItems: 'center', gap: 4, minWidth: 0 },
  barColFixed: { flex: 0, width: 28 },
  bar: {
    width: '70%',
    maxWidth: 18,
    borderRadius: 4,
    backgroundColor: colors.accent2Text,
    minHeight: 4,
  },
  barVal: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    color: colors.textMuted,
  },
  barLbl: {
    fontFamily: fonts.sans,
    fontSize: 9,
    color: colors.textMuted,
  },
  offerCard: { gap: 4 },
  offerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  offerName: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  offerMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  offerSold: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  offerPct: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  block: { gap: 8 },
  blockLine: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  blockStrong: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
}));
