import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { HubKpiGrid } from '@/components/experience-hub/HubKpiGrid';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import { CtaButton } from '@/components/ux/CtaButton';
import { useExperienceHub } from '@/hooks/useExperienceHub';
import { formatFcfa } from '@/lib/format-fcfa';
import { spacing } from '@/constants/theme';

/** Wallet de l'expérience — accès, QR et encaissements depuis la Mother Card */
export default function ExperienceWalletScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const hub = useExperienceHub(id);
  const event = hub.event;
  const universe = event?.universe === 'vendre' ? 'vendre' : 'inviter';
  const eventId = String(id ?? '');

  if (event?.universe === 'inviter') {
    return <Redirect href={`/(tabs)/evenements/${eventId}/participants` as never} />;
  }

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="wallet"
      universe={universe}
      title={universe === 'inviter' ? 'Accès & présences' : 'Revenus'}
      subtitle="Ops événement"
      eventTitle={event?.title ?? '…'}
      coverUrl={event?.coverUrl}
      isLoading={hub.isLoading}
      isError={hub.isError || !event}
      error={hub.error}
      onRetry={() => void hub.refetch()}
    >
      {event ? (
        <>
          {hub.kpis ? <HubKpiGrid kpis={hub.kpis} universe={universe} /> : null}

          {event.universe === 'inviter' && hub.inviter ? (
            <HubModuleShell title="Invitations" isEmpty={false}>
              <HubStatRow>
                <HubStatPair label="Total accès" value={String(hub.inviter.totalAccess)} />
                <HubStatPair label="Utilisés" value={String(hub.inviter.used)} />
                <HubStatPair label="Restants" value={String(hub.inviter.remaining)} />
                <HubStatPair label="Taux" value={`${hub.inviter.usageRate}%`} />
              </HubStatRow>
              <CtaButton
                label="Voir les invitations"
                onPress={() => router.push(`/(tabs)/evenements/${event.id}/invitations`)}
                style={{ marginTop: spacing.sm }}
              />
            </HubModuleShell>
          ) : null}

          {event.universe === 'vendre' && hub.vendre ? (
            <HubModuleShell title="Billets" isEmpty={false}>
              <HubStatRow>
                <HubStatPair label="Vendus" value={String(hub.vendre.ticketsSold)} />
                <HubStatPair label="Encaissé" value={formatFcfa(hub.vendre.grossRevenueFcfa)} />
                <HubStatPair label="Net" value={formatFcfa(hub.vendre.organizerNetFcfa)} />
                <HubStatPair label="Types" value={String(hub.vendre.ticketTypesCount)} />
              </HubStatRow>
              <CtaButton
                label="Gérer la billetterie"
                onPress={() => router.push(`/(tabs)/evenements/${event.id}/billets`)}
                style={{ marginTop: spacing.sm }}
              />
            </HubModuleShell>
          ) : null}

          {hub.finance && event.universe === 'vendre' ? (
            <HubModuleShell title="Solde expérience" isEmpty={false}>
              <HubStatRow>
                <HubStatPair label="Revenus" value={formatFcfa(hub.finance.revenueFcfa)} />
                <HubStatPair label="Disponible" value={formatFcfa(hub.finance.availableFcfa)} />
                <HubStatPair label="En attente" value={formatFcfa(hub.finance.pendingFcfa)} />
              </HubStatRow>
              <CtaButton
                label="Voir les transactions"
                variant="secondary"
                onPress={() => router.push('/(tabs)/finance/transactions')}
                style={{ marginTop: spacing.sm }}
              />
              <CtaButton
                label="Tableau de bord Finance"
                variant="secondary"
                onPress={() => router.push('/(tabs)/finance')}
                style={{ marginTop: spacing.sm }}
              />
            </HubModuleShell>
          ) : null}
        </>
      ) : null}
    </HubScreenLayout>
  );
}
