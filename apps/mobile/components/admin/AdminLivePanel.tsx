import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { AdminConsoleTabs } from '@/components/admin/AdminConsoleTabs';
import { AdminInspectSheet } from '@/components/admin/AdminInspectSheet';
import { AdminTrendChart } from '@/components/admin/AdminTrendChart';
import { PressableClean } from '@/components/PressableClean';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { PARTICIPANT_ROLES } from '@/lib/access-types';
import { isWhatsAppCloudReady } from '@/lib/invora-integrations';
import { isPaytechConfigured, isPaytechTestMode } from '@/lib/paytech-env';
import { supabase } from '@/lib/supabase';
import {
  loadAdminLiveOps,
  type AdminLiveItem,
  type AdminLiveLine,
  type AdminLiveOps,
  type AdminSubscriptionDetail,
} from '@/services/platform-admin.service';

const LIVE_TABLES = [
  'platform_support_tickets',
  'organizer_subscriptions',
  'credit_wallets',
  'credit_transactions',
  'payment_transactions',
  'events',
] as const;

type Props = {
  onOpenWeb: () => void;
};

const SUBSCRIPTION_STATUS: Record<string, string> = {
  active: 'Actif',
  past_due: 'En retard',
  expired: 'Expiré',
  inactive: 'Inactif',
  cancelled: 'Annulé',
};

type ClaimPreview = {
  id: string;
  group: string;
  title: string;
  body: string;
};

const CLAIMS: ClaimPreview[] = [
  {
    id: 'come',
    group: 'Visiteur',
    title: 'Viens avec moi',
    body: 'Bouton du visiteur sur un lieu ou un événement. Le partage s’ouvre dans INVORA, sans navigateur et sans adresse affichée.',
  },
  {
    id: 'invitation',
    group: 'Invité',
    title: 'Claim invitation',
    body: 'Carte d’accès envoyée à l’invité. Il récupère son pass dans l’application.',
  },
  ...PARTICIPANT_ROLES.map((role) => ({
    id: role.code,
    group: role.group === 'guest' ? 'Invités' : 'Équipe',
    title: role.label,
    body:
      role.group === 'guest'
        ? `Claim ${role.label}. L’invité ouvre sa carte dans l’application.`
        : `Claim ${role.label}. L’accès équipe s’ouvre dans l’application.`,
  })),
];

function formatDay(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('fr-FR');
}

function KpiGrid({ rows }: { rows: AdminLiveLine[] }) {
  return (
    <View style={styles.grid}>
      {rows.map((row) => (
        <SurfaceCard key={row.label} flat style={styles.kpi}>
          <Text style={styles.kpiValue}>{row.value}</Text>
          <Text style={styles.kpiLabel}>{row.label}</Text>
        </SurfaceCard>
      ))}
    </View>
  );
}

function Feed({ rows, empty }: { rows: AdminLiveItem[]; empty: string }) {
  if (rows.length === 0) return <Text style={styles.muted}>{empty}</Text>;
  return (
    <View style={styles.feed}>
      {rows.slice(0, 5).map((row, index) => (
        <View key={`${row.title}-${index}`} style={styles.feedRow}>
          <View style={styles.feedMark} />
          <View style={styles.feedCopy}>
            <Text style={styles.feedTitle} numberOfLines={1}>
              {row.title}
            </Text>
            <Text style={styles.muted} numberOfLines={1}>
              {row.detail}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function AdminLivePanel({ onOpenWeb }: Props) {
  useTheme();
  const [ops, setOps] = useState<AdminLiveOps | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [subsOpen, setSubsOpen] = useState(false);
  const [subscription, setSubscription] = useState<AdminSubscriptionDetail | null>(null);
  const [claimsOpen, setClaimsOpen] = useState(false);
  const [claim, setClaim] = useState<ClaimPreview | null>(null);
  const [pane, setPane] = useState<
    'etat' | 'courbes' | 'abonnements' | 'credits' | 'alertes' | 'flux' | 'claims'
  >('etat');

  const refresh = useCallback(async () => {
    try {
      const next = await loadAdminLiveOps();
      setOps(next);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pilotage indisponible.');
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), 15000);
    let channel = supabase.channel('invora-admin-live');
    for (const table of LIVE_TABLES) {
      channel = channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        () => void refresh(),
      );
    }
    channel.subscribe((status) => setLive(status === 'SUBSCRIBED'));
    return () => {
      clearInterval(timer);
      void supabase.removeChannel(channel);
    };
  }, [refresh]);

  const paytech = !isPaytechConfigured()
    ? 'Hors ligne'
    : isPaytechTestMode()
      ? 'Test'
      : 'Production';
  const services = [
    { name: 'Supabase', state: live ? 'Direct' : '15 s', on: true },
    { name: 'PayTech', state: paytech, on: isPaytechConfigured() },
    { name: 'Meta', state: isWhatsAppCloudReady() ? 'Cloud' : 'Téléphone', on: isWhatsAppCloudReady() },
    { name: 'Resend', state: 'Serveur', on: true },
    { name: 'Termii', state: 'Serveur', on: true },
    { name: 'Claim', state: 'En ligne', on: true },
  ];

  return (
    <View style={styles.block}>
      <View style={styles.liveRow}>
        <View style={[styles.dot, { backgroundColor: live ? colors.success : colors.warning }]} />
        <Text style={styles.liveText}>{live ? 'Temps réel' : 'Synchronisation 15 s'}</Text>
      </View>

      <SurfaceCard elevated hairline>
        <Text style={styles.cardKicker}>Second poste</Text>
        <Text style={styles.cardTitle}>Administration</Text>
        <PressableClean style={styles.webBtn} pressedOpacity={0.88} onPress={onOpenWeb}>
          <Text style={styles.webBtnText}>Ouvrir</Text>
        </PressableClean>
      </SurfaceCard>

      <View style={styles.services}>
        {services.map((service) => (
          <View key={service.name} style={styles.service}>
            <View style={[styles.dotSm, { backgroundColor: service.on ? colors.success : colors.warning }]} />
            <Text style={styles.serviceName}>{service.name}</Text>
            <Text style={styles.serviceState}>{service.state}</Text>
          </View>
        ))}
      </View>

      <AdminConsoleTabs
        wrap
        tone="secondary"
        tabs={[
          { id: 'etat', label: 'État' },
          { id: 'courbes', label: 'Courbes' },
          { id: 'abonnements', label: 'Abonnements' },
          { id: 'credits', label: 'Crédits' },
          { id: 'alertes', label: 'Alertes' },
          { id: 'flux', label: 'Flux' },
          { id: 'claims', label: 'Claims' },
        ]}
        value={pane}
        onChange={setPane}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!ops && !error ? <ActivityIndicator color={colors.accent} style={styles.loader} /> : null}

      {ops && pane === 'etat' ? (
        <>
          <Text style={styles.section}>Plateforme</Text>
          <KpiGrid rows={ops.platform} />
        </>
      ) : null}

      {ops && pane === 'courbes' ? (
        <View style={styles.charts}>
          {ops.charts.some((chart) => chart.points.some((point) => point.value > 0)) ? (
            ops.charts.map((chart) => (
              <AdminTrendChart
                key={chart.title}
                title={chart.title}
                points={chart.points}
                color={chart.color}
              />
            ))
          ) : (
            <Text style={styles.muted}>Pas encore de volume sur 30 jours.</Text>
          )}
        </View>
      ) : null}

      {ops && pane === 'abonnements' ? (
        <PressableClean pressedOpacity={0.9} onPress={() => setSubsOpen(true)}>
          <KpiGrid rows={ops.subscriptions} />
          <Text style={styles.muted}>Toucher pour le détail des formules.</Text>
        </PressableClean>
      ) : null}

      {ops && pane === 'credits' ? <KpiGrid rows={ops.credits} /> : null}

      {ops && pane === 'alertes' ? (
        <SurfaceCard flat>
          <Feed rows={ops.alerts} empty="Aucune alerte ouverte." />
        </SurfaceCard>
      ) : null}

      {ops && pane === 'flux' ? (
        <SurfaceCard flat>
          <Text style={styles.feedHead}>Paiements</Text>
          <Feed rows={ops.payments} empty="Aucun paiement." />
          <Text style={styles.feedHead}>Utilisateurs</Text>
          <Feed rows={ops.users} empty="Aucun utilisateur." />
          <Text style={styles.feedHead}>Événements</Text>
          <Feed rows={ops.events} empty="Aucun événement." />
        </SurfaceCard>
      ) : null}

      {ops && pane === 'claims' ? (
        <View>
          {CLAIMS.map((item) => (
            <PressableClean
              key={item.id}
              style={styles.claimRow}
              pressedOpacity={0.86}
              onPress={() => {
                setClaim(item);
                setClaimsOpen(true);
              }}
            >
              <Text style={styles.feedTitle}>{item.title}</Text>
              <Text style={styles.muted}>{item.group}</Text>
            </PressableClean>
          ))}
        </View>
      ) : null}

      <AdminInspectSheet
        visible={subsOpen}
        title={subscription ? subscription.plan : 'Abonnements'}
        onClose={() => {
          setSubsOpen(false);
          setSubscription(null);
        }}
        onBack={subscription ? () => setSubscription(null) : undefined}
      >
        {subscription ? (
          <>
            <Text style={styles.feedTitle}>{SUBSCRIPTION_STATUS[subscription.status] ?? subscription.status}</Text>
            <Text style={styles.muted}>Formule {subscription.plan}</Text>
            <Text style={styles.muted}>Depuis le {formatDay(subscription.since)}</Text>
            <Text style={styles.muted}>Mis à jour le {formatDay(subscription.updated)}</Text>
          </>
        ) : ops?.subscriptionRows.length ? (
          ops.subscriptionRows.map((row) => (
            <PressableClean key={row.id} style={styles.claimRow} pressedOpacity={0.86} onPress={() => setSubscription(row)}>
              <Text style={styles.feedTitle}>{row.plan}</Text>
              <Text style={styles.muted}>{SUBSCRIPTION_STATUS[row.status] ?? row.status}</Text>
            </PressableClean>
          ))
        ) : (
          <Text style={styles.muted}>Aucun abonnement enregistré.</Text>
        )}
      </AdminInspectSheet>

      <AdminInspectSheet
        visible={claimsOpen}
        title={claim ? claim.title : 'Claims'}
        onClose={() => {
          setClaimsOpen(false);
          setClaim(null);
        }}
        onBack={claim ? () => setClaim(null) : undefined}
      >
        {claim ? (
          <SurfaceCard flat>
            <Text style={styles.cardKicker}>{claim.group}</Text>
            <Text style={styles.cardTitle}>{claim.title}</Text>
            <Text style={styles.muted}>{claim.body}</Text>
          </SurfaceCard>
        ) : (
          CLAIMS.map((item) => (
            <PressableClean key={item.id} style={styles.claimRow} pressedOpacity={0.86} onPress={() => setClaim(item)}>
              <Text style={styles.feedTitle}>{item.title}</Text>
              <Text style={styles.muted}>{item.group}</Text>
            </PressableClean>
          ))
        )}
      </AdminInspectSheet>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  block: { gap: spacing.sm, marginTop: spacing.sm },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotSm: { width: 6, height: 6, borderRadius: 3 },
  liveText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  cardKicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  cardTitle: {
    marginTop: 4,
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  webBtn: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.textPrimary,
  },
  webBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.background },
  services: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  service: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  serviceName: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  serviceState: { fontFamily: fonts.sans, fontSize: 11, color: colors.textSecondary },
  section: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpi: { width: '47%', gap: 2, paddingVertical: 4 },
  kpiValue: { fontFamily: fonts.sansSemiBold, fontSize: 22, color: colors.textPrimary },
  kpiLabel: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  error: { fontFamily: fonts.sans, fontSize: 14, color: colors.error },
  loader: { marginVertical: spacing.md },
  muted: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  feed: { gap: 10 },
  feedHead: {
    marginTop: 8,
    marginBottom: 2,
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.textPrimary,
  },
  feedRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  feedMark: {
    width: 3,
    height: 28,
    borderRadius: 2,
    marginTop: 2,
    backgroundColor: colors.accent,
  },
  feedCopy: { flex: 1, gap: 1 },
  feedTitle: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textPrimary },
  charts: { gap: 10 },
  claimRow: {
    paddingVertical: 12,
    gap: 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
}));
