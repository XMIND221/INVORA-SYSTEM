/**
 * Revenus (établissement) — ce que le lieu a encaissé, en clair.
 * En-tête compact, chiffres sur une ligne fine, détail en liste serrée.
 * Montants issus des règlements payés (aucune estimation).
 */
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { formatFcfa } from '@/lib/format-fcfa';
import { professionalApplicationService } from '@/services/professional-application.service';
import { fetchVenueRevenueBreakdown, type VenueRevenueBreakdown } from '@/services/venue-commerce.service';
import { fetchVendreHubSummary } from '@/services/experience-hub.service';
import type { VendreHubSummary } from '@/types/experience-hub';
import { fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  LUX,
  VenueCard,
  VenueChip,
  VenueGuideEmpty,
  VenueHead,
  VenueRow,
  VenueScroll,
  VenueStatLine,
} from '@/components/professional/venue/VenueUi';

const F = (n: number) => formatFcfa(n).replace(/FCFA/gi, 'F');

export function VenueRevenueWorkspace() {
  useTheme();
  const router = useRouter();
  const [breakdown, setBreakdown] = useState<VenueRevenueBreakdown | null | undefined>(undefined);
  const [hub, setHub] = useState<VendreHubSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      const app = await professionalApplicationService.myApplication();
      if (!app?.venueEventId) {
        setBreakdown(null);
        setHub(null);
        return;
      }
      const [rev, summary] = await Promise.all([
        fetchVenueRevenueBreakdown(app.venueEventId),
        fetchVendreHubSummary(app.venueEventId).catch(() => null),
      ]);
      setBreakdown(rev);
      setHub(summary);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger les revenus.');
      setBreakdown(undefined);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (breakdown === undefined && !error) return <LoadingState message="Chargement des revenus…" />;
  if (error) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger les revenus"
        description={error}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }
  if (!breakdown) {
    return (
      <EmptyState
        icon="business"
        title="Aucun établissement"
        description="Créez d’abord votre établissement pour suivre vos revenus."
      />
    );
  }

  const empty = breakdown.paidCount === 0 && (hub?.ticketsSold ?? 0) === 0;

  return (
    <VenueScroll refreshing={refreshing} onRefresh={() => void onRefresh()}>
      <VenueHead
        kicker="REVENUS"
        title={empty ? 'Pas encore de vente' : F(breakdown.venueNetTotalFcfa)}
        meta={
          empty
            ? 'Sans abonnement · vous gardez 100 % du prix'
            : `Net pour vous · ${breakdown.paidCount} paiement${breakdown.paidCount > 1 ? 's' : ''}`
        }
      />

      {empty ? (
        <VenueGuideEmpty
          icon="wallet-outline"
          title="Vos revenus s’afficheront ici"
          hint="Dès le premier accès payé. Les frais de service sont payés par le visiteur, pas par vous."
        >
          <VenueChip
            label="Voir mes accès"
            icon="arrow-forward"
            on
            onPress={() => router.push('/(tabs)/compte/professionnel/etablissement/offres' as never)}
          />
        </VenueGuideEmpty>
      ) : (
        <>
          <VenueStatLine
            items={[
              { label: 'Vendus', value: String(hub?.ticketsSold ?? breakdown.paidCount) },
              { label: 'Scannés', value: hub ? String(hub.ticketsUsed) : '—' },
              { label: 'Prix encaissés', value: F(breakdown.ticketPriceTotalFcfa) },
            ]}
          />
          <VenueCard kicker="DÉTAIL">
            <VenueRow title="Prix de vos accès" right={<Text style={styles.num}>{F(breakdown.ticketPriceTotalFcfa)}</Text>} />
            <VenueRow
              title="Frais de service"
              meta="Payés par le visiteur, gardés par INVORA"
              right={<Text style={styles.muted}>{F(breakdown.invoraCommissionTotalFcfa)}</Text>}
            />
            <VenueRow
              title="Frais de paiement"
              meta="Pris en charge par INVORA"
              right={
                <Text style={styles.muted}>
                  {breakdown.paytechFeeTotalFcfa != null ? F(breakdown.paytechFeeTotalFcfa) : '—'}
                </Text>
              }
            />
            <VenueRow title="Net pour vous" right={<Text style={styles.net}>{F(breakdown.venueNetTotalFcfa)}</Text>} last />
          </VenueCard>
        </>
      )}

      {empty ? null : <Text style={styles.foot}>Présence gratuite · sans abonnement · 100 % du prix pour vous</Text>}
    </VenueScroll>
  );
}

const styles = createThemedStyles(() => ({
  num: { fontFamily: fonts.monoSemiBold, fontSize: 13, color: LUX.ivory },
  muted: { fontFamily: fonts.monoSemiBold, fontSize: 12.5, color: LUX.muted },
  net: { fontFamily: fonts.monoSemiBold, fontSize: 14, color: LUX.gold },
  foot: { fontFamily: fonts.sans, fontSize: 11, color: LUX.muted, textAlign: 'center', marginTop: 4 },
}));
