import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { Badge, type BadgeTone } from '@/components/ux/Badge';
import { Kpi } from '@/components/ux/Kpi';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { formatFcfa } from '@/lib/format-fcfa';
import { professionalApplicationService } from '@/services/professional-application.service';
import {
  fetchVenueSalesBundle,
  type VenueSaleRow,
  type VenueSalesBundle,
} from '@/services/venue-commerce.service';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function formatDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function statusMeta(status: string): { label: string; tone: BadgeTone } {
  if (status === 'paid') return { label: 'Payé', tone: 'success' };
  if (status === 'refunded') return { label: 'Remboursé', tone: 'warning' };
  return { label: status || '—', tone: 'neutral' };
}

function SaleCard({ sale }: { sale: VenueSaleRow }) {
  useTheme();
  const st = statusMeta(sale.status);
  return (
    <SurfaceCard elevated style={styles.saleCard}>
      <View style={styles.saleTop}>
        <SectionEyebrow mono style={styles.saleEyebrow}>
          {sale.productKind === 'pass' ? 'Pass' : sale.productKind === 'billet' ? 'Billet' : 'Vente'}
        </SectionEyebrow>
        <Badge label={st.label} tone={st.tone} />
      </View>
      <Text style={styles.saleTitle} numberOfLines={1}>
        {sale.productName ?? 'Produit'}
      </Text>
      <Text style={styles.saleMeta}>{formatDate(sale.at)}</Text>
      {sale.buyerLabel ? <Text style={styles.saleMeta}>Acheteur · {sale.buyerLabel}</Text> : null}
      {sale.reference ? <Text style={styles.saleRef}>Réf. · {sale.reference}</Text> : null}
      {sale.amountFcfa != null ? (
        <Text style={styles.saleAmount}>{formatFcfa(sale.amountFcfa)}</Text>
      ) : null}
    </SurfaceCard>
  );
}

export function VenueSalesWorkspace() {
  useTheme();
  const [bundle, setBundle] = useState<VenueSalesBundle | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      const app = await professionalApplicationService.myApplication();
      if (!app?.venueEventId) {
        setBundle(null);
        return;
      }
      const data = await fetchVenueSalesBundle(app.venueEventId);
      setBundle(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger les ventes.');
      setBundle(undefined);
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

  if (bundle === undefined && !error) {
    return <LoadingState message="Chargement des ventes…" />;
  }

  if (error) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger les ventes"
        description={error}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }

  if (!bundle) {
    return (
      <EmptyState
        icon="ticket"
        title="Aucun établissement"
        description="Créez d'abord votre établissement pour suivre les ventes."
      />
    );
  }

  const { analytics, sales, salesFromReportFallback } = bundle;

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <SectionHeader
        eyebrow="Activité"
        title="Ventes"
        description="Billets et pass réellement vendus pour votre établissement."
        titleVariant="braise"
        monoEyebrow
      />

      <View style={styles.statsRow}>
        <Kpi label="Billets vendus" value={analytics.ticketsSold} />
        <Kpi label="Chiffre d'affaires" value={formatFcfa(analytics.grossRevenueFcfa)} featured />
      </View>

      <SectionHeader
        eyebrow="Historique"
        title="Dernières ventes"
        titleVariant="braise"
        monoEyebrow
        style={styles.sectionHead}
      />
      {salesFromReportFallback ? (
        <Text style={styles.fallbackHint}>
          Affichage via règlements financiers — le détail produit n&apos;est pas disponible sur ces
          lignes.
        </Text>
      ) : null}

      {sales.length === 0 ? (
        <EmptyState
          icon="ticket"
          title="Pas encore de ventes"
          description="Dès qu'un visiteur achète un billet ou un pass, la vente apparaîtra ici."
        />
      ) : (
        sales.map((sale) => <SaleCard key={sale.id} sale={sale} />)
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
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  sectionHead: { marginTop: spacing.sm, marginBottom: spacing.sm },
  fallbackHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    lineHeight: 17,
  },
  saleCard: { gap: 4, marginBottom: spacing.sm },
  saleTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  saleEyebrow: { marginBottom: 0 },
  saleTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  saleMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  saleRef: { fontFamily: fonts.monoSemiBold, fontSize: 12, color: colors.textSecondary },
  saleAmount: {
    marginTop: 4,
    fontFamily: fonts.monoSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
}));
