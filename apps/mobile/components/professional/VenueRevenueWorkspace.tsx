import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { formatFcfa } from '@/lib/format-fcfa';
import { professionalApplicationService } from '@/services/professional-application.service';
import {
  fetchVenueRevenueBreakdown,
  type VenueRevenueBreakdown,
} from '@/services/venue-commerce.service';
import { fetchVendreHubSummary } from '@/services/experience-hub.service';
import { fetchOrganizerProfessionalPlan } from '@/services/finance.service';
import { ProfessionalPricingBanner } from '@/components/professional/ProfessionalPricingBanner';
import type { VendreHubSummary } from '@/types/experience-hub';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function Row({ label, value, hint }: { label: string; value: string; hint?: string }) {
  useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
      </View>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function VenueRevenueWorkspace() {
  useTheme();
  const [breakdown, setBreakdown] = useState<VenueRevenueBreakdown | null | undefined>(undefined);
  const [analytics, setAnalytics] = useState<VendreHubSummary | null>(null);
  const [planCode, setPlanCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [app, plan] = await Promise.all([
        professionalApplicationService.myApplication(),
        fetchOrganizerProfessionalPlan().catch(() => null),
      ]);
      setPlanCode(plan?.code ?? null);
      if (!app?.venueEventId) {
        setBreakdown(null);
        setAnalytics(null);
        return;
      }
      const [rev, hub] = await Promise.all([
        fetchVenueRevenueBreakdown(app.venueEventId),
        fetchVendreHubSummary(app.venueEventId),
      ]);
      setBreakdown(rev);
      setAnalytics(hub);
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

  if (breakdown === undefined && !error) {
    return <LoadingState message="Chargement des revenus…" />;
  }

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
        icon="stats"
        title="Aucun établissement"
        description="Créez d'abord votre établissement pour suivre vos revenus."
      />
    );
  }

  const empty = breakdown.paidCount === 0 && (analytics?.ticketsSold ?? 0) === 0;

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <SectionHeader
        eyebrow="Finance"
        title="Revenus"
        description="Montants issus de vos settlements réels — rien n'est inventé."
        titleVariant="braise"
        monoEyebrow
      />

      <ProfessionalPricingBanner planCode={planCode} planStatus={planCode ? 'active' : null} />

      {empty ? (
        <EmptyState
          icon="stats"
          title="Pas encore de revenus"
          description="Les montants apparaîtront dès les premières ventes payées."
        />
      ) : (
        <>
          <SurfaceCard elevated hairline style={styles.hero}>
            <Text style={styles.heroLabel}>Net établissement</Text>
            <Text style={styles.heroValue}>{formatFcfa(breakdown.venueNetTotalFcfa)}</Text>
            <Text style={styles.heroHint}>
              {breakdown.paidCount} règlement{breakdown.paidCount !== 1 ? 's' : ''} payé
              {breakdown.paidCount !== 1 ? 's' : ''}
            </Text>
          </SurfaceCard>

          <SectionHeader
            eyebrow="Répartition"
            title="Détail"
            titleVariant="braise"
            monoEyebrow
            style={styles.sectionHead}
          />
          <SurfaceCard elevated style={styles.card}>
            <Row label="Prix billets (hors frais)" value={formatFcfa(breakdown.ticketPriceTotalFcfa)} />
            <Row
              label="Frais visiteur"
              value={formatFcfa(breakdown.visitorFeeTotalFcfa)}
              hint="Payés par le visiteur"
            />
            <Row label="Chiffre d'affaires brut" value={formatFcfa(breakdown.grossTotalFcfa)} />
            <Row
              label="Commission INVORA"
              value={formatFcfa(breakdown.invoraCommissionTotalFcfa)}
              hint="Frais de service visiteur. Le lieu conserve le prix du billet."
            />
            {breakdown.paytechFeeTotalFcfa != null ? (
              <Row
                label="Frais PayTech"
                value={formatFcfa(breakdown.paytechFeeTotalFcfa)}
                hint={
                  breakdown.paytechFeeMissingCount > 0
                    ? `${breakdown.paytechFeeMissingCount} règlement(s) sans frais communiqué`
                    : undefined
                }
              />
            ) : (
              <Row
                label="Frais PayTech"
                value="Non communiqué"
                hint="Le prestataire n'a pas encore exposé ce montant"
              />
            )}
            <Row label="Net établissement" value={formatFcfa(breakdown.venueNetTotalFcfa)} />
          </SurfaceCard>

          {analytics ? (
            <>
              <SectionHeader
                eyebrow="Contrôle"
                title="Analytics billetterie"
                titleVariant="braise"
                monoEyebrow
                style={styles.sectionHead}
              />
              <SurfaceCard elevated style={styles.card}>
                <Row label="Billets vendus" value={String(analytics.ticketsSold)} />
                <Row label="Billets scannés" value={String(analytics.ticketsUsed)} />
                <Row label="Net (analytics)" value={formatFcfa(analytics.organizerNetFcfa)} />
              </SurfaceCard>
            </>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.sm,
  },
  hero: { gap: 4, marginBottom: spacing.md },
  heroLabel: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  heroValue: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 34,
    lineHeight: 38,
    color: colors.textPrimary,
  },
  heroHint: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  sectionHead: { marginTop: spacing.sm, marginBottom: spacing.sm },
  card: { gap: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  rowLabel: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textPrimary },
  rowHint: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },
  rowValue: { fontFamily: fonts.monoSemiBold, fontSize: 14, color: colors.textPrimary },
}));
