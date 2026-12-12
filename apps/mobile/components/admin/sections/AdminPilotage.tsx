import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import {
  AdminAsync,
  AdminCard,
  AdminKpis,
  AdminSectionTitle,
  fmtFcfa,
  fmtInt,
  useAdminLoad,
  type Kpi,
} from '@/components/admin/AdminKit';
import { AdminTrendChart } from '@/components/admin/AdminTrendChart';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { supabase } from '@/lib/supabase';
import {
  loadCreditSales,
  loadFinanceOverview,
  loadPlatformDashboard,
  type ConsoleCounters,
} from '@/services/platform-admin.service';
import type { AdminGo } from '@/components/admin/sections/types';

const LIVE_TABLES = [
  'platform_support_tickets',
  'professional_applications',
  'payment_transactions',
  'organizer_payout_requests',
  'referral_withdrawals',
  'referral_applications',
  'events',
] as const;

/** Synthèse : ce qui attend une décision, puis l’état de la plateforme. Mise à jour en temps réel. */
export function AdminOverviewSection({
  counters,
  countersError,
  go,
  onLiveChange,
}: {
  counters: ConsoleCounters | null;
  countersError: string | null;
  go: AdminGo;
  onLiveChange: () => void;
}) {
  useTheme();
  const [live, setLive] = useState(false);
  const [tick, setTick] = useState(0);
  const dashboard = useAdminLoad(loadPlatformDashboard, [tick], { keepPrevious: true });
  const sales = useAdminLoad(loadCreditSales, [tick], { keepPrevious: true });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const bump = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        setTick((v) => v + 1);
        onLiveChange();
      }, 800);
    };
    let channel = supabase.channel('invora-admin-console');
    for (const table of LIVE_TABLES) {
      channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, bump);
    }
    channel.subscribe((status) => setLive(status === 'SUBSCRIBED'));
    return () => {
      if (timer) clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [onLiveChange]);

  const todo: Kpi[] = counters
    ? [
        {
          label: 'Dossiers établissements',
          value: fmtInt(counters.professionals.pending),
          hint: 'en attente de validation',
          tone: counters.professionals.pending > 0 ? 'warning' : undefined,
          onPress: () => go('comptes', 'etablissements'),
        },
        {
          label: 'Retraits à traiter',
          value: fmtInt(counters.payouts.todo),
          hint: `${fmtInt(counters.payouts.approved)} validés à payer`,
          tone: counters.payouts.todo > 0 ? 'warning' : undefined,
          onPress: () => go('finance', 'retraits'),
        },
        {
          label: 'Réclamations ouvertes',
          value: fmtInt(counters.support.open + counters.support.inProgress),
          hint: counters.support.urgent > 0 ? `${fmtInt(counters.support.urgent)} urgentes` : 'aucune urgente',
          tone: counters.support.urgent > 0 ? 'danger' : counters.support.open > 0 ? 'warning' : undefined,
          onPress: () => go('support', 'reclamations'),
        },
        {
          label: 'Paiements en anomalie',
          value: fmtInt(counters.payments.anomalies),
          hint: `${fmtInt(counters.payments.pending)} en attente`,
          tone: counters.payments.anomalies > 0 ? 'danger' : undefined,
          onPress: () => go('finance', 'transactions'),
        },
        {
          label: 'Candidatures partenaires',
          value: fmtInt(counters.referral.applicationsPending),
          hint: 'parrainage, en attente',
          tone: counters.referral.applicationsPending > 0 ? 'warning' : undefined,
          onPress: () => go('partenaires', 'candidatures'),
        },
        {
          label: 'Événements suspendus',
          value: fmtInt(counters.events.suspended),
          hint: 'par l’administration',
          onPress: () => go('activite', 'evenements'),
        },
      ]
    : [];

  return (
    <View style={styles.wrap}>
      <View style={styles.liveRow}>
        <View style={[styles.dot, { backgroundColor: live ? colors.success : colors.textMuted }]} />
        <Text style={styles.liveText}>
          {live ? 'Temps réel actif : les chiffres se mettent à jour seuls' : 'Connexion temps réel en cours…'}
        </Text>
      </View>

      <AdminSectionTitle title="À traiter" hint="Touchez une carte pour ouvrir la file correspondante." />
      {countersError ? (
        <AdminCard>
          <Text style={styles.error}>{countersError}</Text>
        </AdminCard>
      ) : counters ? (
        <AdminKpis items={todo} />
      ) : (
        <Text style={styles.muted}>Chargement des files…</Text>
      )}

      <AdminSectionTitle title="Plateforme" hint="Totaux depuis l’ouverture." />
      <AdminAsync load={dashboard}>
        {(d) => (
          <AdminKpis
            items={[
              { label: 'Utilisateurs', value: fmtInt(d.usersTotal), onPress: () => go('comptes', 'utilisateurs') },
              {
                label: 'Organisateurs',
                value: counters ? fmtInt(counters.organizers) : '—',
                onPress: () => go('comptes', 'organisateurs'),
              },
              { label: 'Événements actifs', value: fmtInt(d.eventsActive), hint: `${fmtInt(d.eventsTotal)} au total` },
              { label: 'Invitations distribuées', value: fmtInt(d.invitationsDistributed) },
              { label: 'Crédits vendus', value: fmtInt(d.creditsSold), tone: 'gold' },
              { label: 'Crédits consommés', value: fmtInt(d.creditsConsumed) },
              { label: 'Crédits en portefeuilles', value: fmtInt(d.creditsInWallets) },
              { label: 'SMS envoyés', value: fmtInt(d.smsSent) },
            ]}
          />
        )}
      </AdminAsync>

      <AdminSectionTitle title="Ventes de crédits" hint="Achats INVITER, tous moyens de paiement." />
      <AdminAsync load={sales}>
        {(s) => (
          <AdminKpis
            columns={3}
            items={[
              { label: "Aujourd'hui", value: fmtFcfa(s.revenueTodayFcfa), hint: `${fmtInt(s.paymentsToday)} paiements`, tone: 'gold' },
              { label: 'Ce mois', value: fmtFcfa(s.revenueMonthFcfa), hint: `${fmtInt(s.paymentsMonth)} paiements`, tone: 'gold' },
              { label: 'Crédits ce mois', value: fmtInt(s.creditsSoldMonth), hint: `${fmtInt(s.failedMonth)} échecs` },
            ]}
          />
        )}
      </AdminAsync>
    </View>
  );
}

/** Statistiques : courbes des 30 derniers jours. */
export function AdminStatsSection() {
  useTheme();
  const dashboard = useAdminLoad(loadPlatformDashboard, []);
  const finance = useAdminLoad(() => loadFinanceOverview(30), []);

  return (
    <View style={styles.wrap}>
      <AdminSectionTitle title="Croissance" hint="30 derniers jours, jour par jour." />
      <AdminAsync load={dashboard}>
        {(d) => (
          <View style={styles.charts}>
            {d.trends.slice(0, 4).map((trend) => (
              <AdminTrendChart key={trend.title} title={trend.title} points={trend.points} color={trend.color} />
            ))}
          </View>
        )}
      </AdminAsync>

      <AdminSectionTitle title="Billetterie" hint="Ventes VENDRE réglées sur 30 jours." />
      <AdminAsync load={finance}>
        {(f) => (
          <View style={styles.charts}>
            {f.trends.map((trend) => (
              <AdminTrendChart key={trend.title} title={trend.title} points={trend.points} color={trend.color} />
            ))}
          </View>
        )}
      </AdminAsync>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 12 },
  charts: { gap: 10 },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  liveText: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  muted: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  error: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.error },
}));
