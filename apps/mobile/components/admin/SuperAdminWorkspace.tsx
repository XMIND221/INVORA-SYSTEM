import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, Text, View } from 'react-native';
import { AdminConsoleTabs } from '@/components/admin/AdminConsoleTabs';
import {
  AdminButton,
  AdminLoading,
  AdminProvider,
  useAdmin,
  useAdminLoad,
} from '@/components/admin/AdminKit';
import { AdminWebSheet } from '@/components/admin/AdminWebSheet';
import {
  AdminAccessControlSection,
  AdminEventsSection,
  AdminTicketsSection,
} from '@/components/admin/sections/AdminActivite';
import {
  AdminEstablishmentsSection,
  AdminOrganizersSection,
  AdminUsersSection,
} from '@/components/admin/sections/AdminComptes';
import {
  AdminCreditsSection,
  AdminFeesSection,
  AdminPayoutsSection,
  AdminTransactionsSection,
} from '@/components/admin/sections/AdminFinance';
import {
  AdminPartnersSection,
  AdminReferralApplicationsSection,
} from '@/components/admin/sections/AdminPartenaires';
import { AdminOverviewSection, AdminStatsSection } from '@/components/admin/sections/AdminPilotage';
import { AdminSupportSection } from '@/components/admin/sections/AdminSupport';
import {
  AdminSecuritySection,
  AdminSettingsSection,
  AdminSmsSection,
} from '@/components/admin/sections/AdminSysteme';
import type { AdminSpaceId } from '@/components/admin/sections/types';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { InvoraFineScrollView } from '@/components/ux/InvoraFineScrollView';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  HOSTED_WEB_ADMIN_URL,
  fetchIsSuperAdmin,
  loadConsoleCounters,
  logPlatformAdminLogin,
  type ConsoleCounters,
} from '@/services/platform-admin.service';

type View_ = { id: string; label: string; hint: string; badge?: (c: ConsoleCounters) => number };
type Space = { id: AdminSpaceId; label: string; views: View_[] };

/**
 * Sept espaces, dans l’ordre du parcours administrateur :
 * pilotage → comptes → activité → finance → partenaires → support → système.
 */
const SPACES: Space[] = [
  {
    id: 'pilotage',
    label: 'Pilotage',
    views: [
      { id: 'synthese', label: 'Synthèse', hint: 'Ce qui attend une décision et l’état de la plateforme.' },
      { id: 'statistiques', label: 'Statistiques', hint: 'Évolution sur les 30 derniers jours.' },
    ],
  },
  {
    id: 'comptes',
    label: 'Comptes',
    views: [
      { id: 'utilisateurs', label: 'Utilisateurs', hint: 'Tous les comptes INVORA : suspendre ou réactiver.' },
      { id: 'organisateurs', label: 'Organisateurs', hint: 'Comptes qui créent des événements ou des lieux.' },
      {
        id: 'etablissements',
        label: 'Établissements',
        hint: 'Dossiers professionnels : valider, rejeter, demander un complément.',
        badge: (c) => c.professionals.pending,
      },
    ],
  },
  {
    id: 'activite',
    label: 'Activité',
    views: [
      { id: 'evenements', label: 'Événements', hint: 'Suspendre, rétablir ou archiver un événement.' },
      { id: 'billets', label: 'Billets & invitations', hint: 'Accès émis, invitations et billets, par état.' },
      { id: 'acces', label: 'Contrôle d’accès', hint: 'Scans aux entrées et alertes des scanners.' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    views: [
      {
        id: 'transactions',
        label: 'Transactions',
        hint: 'Paiements encaissés, en attente et en anomalie.',
        badge: (c) => c.payments.anomalies,
      },
      { id: 'frais', label: 'Commissions & frais', hint: 'Frais de service, commissions et sommes dues.' },
      {
        id: 'retraits',
        label: 'Retraits',
        hint: 'Demandes des organisateurs et des partenaires : approuver, rejeter, payer.',
        badge: (c) => c.payouts.todo + c.payouts.approved,
      },
      { id: 'credits', label: 'Crédits', hint: 'Journal des crédits et ajustement manuel.' },
    ],
  },
  {
    id: 'partenaires',
    label: 'Partenaires',
    views: [
      {
        id: 'candidatures',
        label: 'Candidatures',
        hint: 'Demandes pour devenir partenaire parrainage.',
        badge: (c) => c.referral.applicationsPending,
      },
      { id: 'partenaires', label: 'Partenaires', hint: 'Codes actifs, gains et coordonnées de versement.' },
    ],
  },
  {
    id: 'support',
    label: 'Support',
    views: [
      {
        id: 'reclamations',
        label: 'Réclamations',
        hint: 'Répondre aux utilisateurs et clôturer les demandes.',
        badge: (c) => c.support.open,
      },
    ],
  },
  {
    id: 'systeme',
    label: 'Système',
    views: [
      { id: 'parametres', label: 'Paramètres', hint: 'Session, règles de la plateforme et administration web.' },
      { id: 'securite', label: 'Sécurité & journaux', hint: 'Journal d’audit des actions d’administration.' },
      { id: 'sms', label: 'SMS', hint: 'Envois SMS et codes de connexion.' },
    ],
  },
];

export function SuperAdminWorkspace() {
  useTheme();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [webOpen, setWebOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetchIsSuperAdmin()
      .then((ok) => {
        if (cancelled) return;
        setAllowed(ok);
        if (ok) void logPlatformAdminLogin().catch(() => undefined);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setAllowed(false);
        setError(err instanceof Error ? err.message : 'Vérification des droits impossible.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (allowed == null) {
    return (
      <View style={styles.gate}>
        <AdminLoading label="Vérification des droits administrateur…" />
      </View>
    );
  }

  if (!allowed) {
    return (
      <View style={styles.gate}>
        <View style={styles.gateCard}>
          <InvoraIon name="lock-closed-outline" size={28} color={colors.gold} />
          <Text style={styles.gateTitle}>Accès réservé</Text>
          <Text style={styles.gateCopy}>
            Cet espace est réservé aux comptes administrateurs INVORA. Connectez-vous avec un compte
            disposant de la permission administrateur.
          </Text>
          {error ? <Text style={styles.gateError}>{error}</Text> : null}
          <AdminButton label="Ouvrir l’administration web" tone="ghost" icon="globe-outline" onPress={() => setWebOpen(true)} />
        </View>
        <AdminWebSheet url={webOpen ? HOSTED_WEB_ADMIN_URL : null} onClose={() => setWebOpen(false)} />
      </View>
    );
  }

  return (
    <AdminProvider>
      <AdminConsole />
    </AdminProvider>
  );
}

function AdminConsole() {
  useTheme();
  const { countersVersion, bumpCounters } = useAdmin();
  const [spaceId, setSpaceId] = useState<AdminSpaceId>('pilotage');
  const [viewId, setViewId] = useState('synthese');
  const [refreshKey, setRefreshKey] = useState(0);
  const counters = useAdminLoad(loadConsoleCounters, [countersVersion, refreshKey], { keepPrevious: true });
  const c = counters.data;

  const space = SPACES.find((item) => item.id === spaceId) ?? SPACES[0];
  const view = space.views.find((item) => item.id === viewId) ?? space.views[0];

  const go = useCallback((nextSpace: AdminSpaceId, nextView: string) => {
    setSpaceId(nextSpace);
    setViewId(nextView);
  }, []);

  const spaceTabs = useMemo(
    () =>
      SPACES.map((item) => ({
        id: item.id,
        label: item.label,
        badge: c ? item.views.reduce((sum, v) => sum + (v.badge?.(c) ?? 0), 0) : null,
      })),
    [c],
  );

  const viewTabs = space.views.map((item) => ({
    id: item.id,
    label: item.label,
    badge: c && item.badge ? item.badge(c) : null,
  }));

  const onChanged = bumpCounters;

  function renderView() {
    switch (view.id) {
      case 'synthese':
        return <AdminOverviewSection counters={c} countersError={counters.error} go={go} onLiveChange={bumpCounters} />;
      case 'statistiques':
        return <AdminStatsSection />;
      case 'utilisateurs':
        return <AdminUsersSection counters={c} />;
      case 'organisateurs':
        return <AdminOrganizersSection />;
      case 'etablissements':
        return <AdminEstablishmentsSection counters={c} onChanged={onChanged} />;
      case 'evenements':
        return <AdminEventsSection counters={c} />;
      case 'billets':
        return <AdminTicketsSection />;
      case 'acces':
        return <AdminAccessControlSection />;
      case 'transactions':
        return <AdminTransactionsSection counters={c} />;
      case 'frais':
        return <AdminFeesSection />;
      case 'retraits':
        return <AdminPayoutsSection counters={c} onChanged={onChanged} />;
      case 'credits':
        return <AdminCreditsSection />;
      case 'candidatures':
        return <AdminReferralApplicationsSection counters={c} onChanged={onChanged} />;
      case 'partenaires':
        return <AdminPartnersSection counters={c} go={go} />;
      case 'reclamations':
        return <AdminSupportSection counters={c} onChanged={onChanged} />;
      case 'parametres':
        return <AdminSettingsSection />;
      case 'securite':
        return <AdminSecuritySection />;
      case 'sms':
        return <AdminSmsSection />;
      default:
        return null;
    }
  }

  return (
    <View style={styles.console}>
      <View style={styles.chrome}>
        <AdminConsoleTabs
          tabs={spaceTabs}
          value={space.id}
          onChange={(id) => go(id, SPACES.find((item) => item.id === id)?.views[0]?.id ?? '')}
        />
        {space.views.length > 1 ? (
          <AdminConsoleTabs tone="secondary" tabs={viewTabs} value={view.id} onChange={(id) => setViewId(id)} />
        ) : null}
      </View>
      <InvoraFineScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        refreshControl={
          <RefreshControl
            refreshing={false}
            tintColor={colors.gold}
            onRefresh={() => setRefreshKey((k) => k + 1)}
          />
        }
      >
        <View style={styles.head}>
          <Text style={styles.kicker}>{space.label}</Text>
          <Text style={styles.title}>{view.label}</Text>
          <Text style={styles.hint}>{view.hint}</Text>
        </View>
        <View key={`${view.id}-${refreshKey}`}>{renderView()}</View>
      </InvoraFineScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  console: { flex: 1, minHeight: 0 },
  chrome: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(157,136,230,0.22)',
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  head: { gap: 2 },
  kicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  title: { fontFamily: fonts.sansBold, fontSize: 24, color: colors.textPrimary },
  hint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  gate: { flex: 1, padding: spacing.lg, justifyContent: 'center' },
  gateCard: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.35)',
    backgroundColor: colors.surface,
  },
  gateTitle: { fontFamily: fonts.sansBold, fontSize: 20, color: colors.textPrimary },
  gateCopy: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary, textAlign: 'center' },
  gateError: { fontFamily: fonts.sans, fontSize: 13, color: colors.error, textAlign: 'center' },
}));
