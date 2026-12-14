/**
 * Statistiques (établissement) — ventes, accès et entrées sur une période.
 * En-tête compact + périodes en pastilles, chiffres sur une ligne fine,
 * mini-graphique des ventes, liste serrée par accès. Données réelles uniquement.
 */
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { useEventAnalytics } from '@/hooks/useEventAnalytics';
import { formatFcfa } from '@/lib/format-fcfa';
import {
  ANALYTICS_PERIOD_LABEL,
  ANALYTICS_PERIODS,
  fillRatePercent,
  formatAnalyticsDay,
  formatFillRate,
  formatOfferStatus,
  salesSeriesA11y,
  type AnalyticsPeriod,
  type AnalyticsSalesDay,
} from '@/lib/event-analytics';
import { fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  LUX,
  VenueCard,
  VenueChip,
  VenueGuideEmpty,
  VenueHead,
  VenuePill,
  VenueRow,
  VenueScroll,
  VenueStatLine,
} from '@/components/professional/venue/VenueUi';

function SalesBars({ series, period }: { series: AnalyticsSalesDay[]; period: AnalyticsPeriod }) {
  const max = Math.max(0, ...series.map((d) => d.sold));
  if (series.length === 0 || max === 0) {
    return <Text style={styles.none}>Aucune vente sur cette période.</Text>;
  }
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={salesSeriesA11y(series, period)}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityElementsHidden>
        <View style={styles.bars}>
          {series.map((d) => (
            <View key={d.day} style={styles.barCol}>
              <Text style={styles.barVal}>{d.sold || ''}</Text>
              <View style={[styles.bar, { height: Math.max(3, Math.round((d.sold / max) * 64)) }]} />
              <Text style={styles.barLbl} numberOfLines={1}>
                {formatAnalyticsDay(d.day)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

export function EventAnalyticsWorkspace({ eventId }: { eventId: string }) {
  useTheme();
  const router = useRouter();
  const [period, setPeriod] = useState<AnalyticsPeriod>('7d');
  const [refreshing, setRefreshing] = useState(false);
  const analytics = useEventAnalytics(eventId, period);

  async function onRefresh() {
    setRefreshing(true);
    await analytics.refresh();
    setRefreshing(false);
  }

  if (!analytics.authenticated) return <ErrorState message="Connectez-vous pour voir vos statistiques." />;
  if (analytics.loading) return <LoadingState message="Chargement des statistiques…" variant="stats" skeleton />;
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
        title="Statistiques introuvables"
        description="Ce lieu n’existe pas ou ne vous appartient pas."
      />
    );
  }

  const data = analytics.data;
  const fill = data.capacityKnown ? fillRatePercent(data.ticketsSold, data.capacityTotal) : null;
  const entryRate = fillRatePercent(data.ticketsUsed, data.ticketsSold);
  const showRevenue = data.hasRevenue && data.organizerNetFcfa != null;

  return (
    <VenueScroll refreshing={refreshing} onRefresh={() => void onRefresh()}>
      <VenueHead kicker="STATISTIQUES" title={data.title} meta={ANALYTICS_PERIOD_LABEL[period]} />

      <View style={styles.chips} accessibilityRole="tablist">
        {ANALYTICS_PERIODS.map((p) => (
          <VenueChip key={p} label={ANALYTICS_PERIOD_LABEL[p]} on={p === period} onPress={() => setPeriod(p)} />
        ))}
      </View>

      <VenueStatLine
        items={[
          { label: 'Vendus', value: String(data.ticketsSold) },
          showRevenue
            ? { label: 'Revenus', value: formatFcfa(data.organizerNetFcfa ?? 0).replace(/FCFA/gi, 'F') }
            : { label: 'Restants', value: data.ticketsRemaining == null ? '∞' : String(data.ticketsRemaining) },
          { label: 'Entrées', value: entryRate == null ? '—' : formatFillRate(entryRate) },
        ]}
      />

      {data.ticketsSold === 0 && data.offers.length === 0 ? (
        <VenueGuideEmpty
          icon="bar-chart-outline"
          title="Les chiffres arrivent avec vos premiers accès"
          hint="Créez un accès : ventes, entrées et revenus s’afficheront ici."
        >
          <VenueChip
            label="Créer un accès"
            icon="add"
            on
            onPress={() => router.push('/(tabs)/compte/professionnel/etablissement/offres' as never)}
          />
        </VenueGuideEmpty>
      ) : (
        <>
          <VenueCard kicker="VENTES PAR JOUR">
            <SalesBars series={data.salesByDay} period={data.period} />
          </VenueCard>

          <VenueCard
            kicker="PAR ACCÈS"
            aside={fill != null ? <Text style={styles.aside}>Remplissage {formatFillRate(fill)}</Text> : null}
          >
            {data.offers.length === 0 ? (
              <Text style={styles.none}>Aucun accès créé.</Text>
            ) : (
              data.offers.map((o, i) => (
                <VenueRow
                  key={o.id}
                  icon="ticket-outline"
                  title={o.name}
                  meta={[
                    o.priceFcfa <= 0 ? 'Gratuit' : formatFcfa(o.priceFcfa),
                    o.quantity != null ? `${o.soldCount}/${o.quantity} vendus` : `${o.soldCount} vendus`,
                  ].join(' · ')}
                  right={<VenuePill label={formatOfferStatus(o).toUpperCase()} tone={o.isActive ? 'ok' : 'off'} />}
                  last={i === data.offers.length - 1}
                />
              ))
            )}
          </VenueCard>

          {data.ticketsSold > 0 || data.ticketsRefunded > 0 ? (
            <VenueCard kicker="ENTRÉES">
              <VenueRow icon="checkmark-circle-outline" title="Validés au scanner" right={<Text style={styles.num}>{data.ticketsUsed}</Text>} />
              <VenueRow
                icon="time-outline"
                title="Pas encore venus"
                right={<Text style={styles.num}>{Math.max(0, data.ticketsSold - data.ticketsUsed)}</Text>}
                last={data.ticketsRefunded === 0}
              />
              {data.ticketsRefunded > 0 ? (
                <VenueRow icon="return-down-back-outline" title="Remboursés" right={<Text style={styles.num}>{data.ticketsRefunded}</Text>} last />
              ) : null}
            </VenueCard>
          ) : null}
        </>
      )}
    </VenueScroll>
  );
}

const styles = createThemedStyles(() => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  none: { fontFamily: fonts.sans, fontSize: 12.5, color: LUX.muted, paddingVertical: 6 },
  aside: { fontFamily: fonts.monoSemiBold, fontSize: 10, color: LUX.muted },
  num: { fontFamily: fonts.monoSemiBold, fontSize: 13, color: LUX.ivory },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, paddingTop: 4 },
  barCol: { width: 30, alignItems: 'center', gap: 3 },
  bar: { width: 14, borderRadius: 4, backgroundColor: LUX.goldBright },
  barVal: { fontFamily: fonts.monoSemiBold, fontSize: 9, color: LUX.muted },
  barLbl: { fontFamily: fonts.sans, fontSize: 9, color: LUX.muted },
}));
