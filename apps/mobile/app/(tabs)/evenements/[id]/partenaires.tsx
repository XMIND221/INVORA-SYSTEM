import { useLocalSearchParams, Redirect, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { HubActionList } from '@/components/experience-hub/HubActionList';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import { CtaButton } from '@/components/ux/CtaButton';
import { getOrganizerEventById } from '@/services/events.service';
import { fetchEventPartnerSummary } from '@/services/experience-partner.service';
import { formatFcfa } from '@/lib/format-fcfa';
import { EMPTY_PRESETS } from '@/lib/empty-state-presets';
import { useAuth } from '@/contexts/AuthContext';
import { spacing } from '@/constants/theme';

export default function EventPartenairesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const eventId = String(id ?? '');

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, eventId),
    enabled: !!user?.id && !!eventId,
  });

  const partnerQuery = useQuery({
    queryKey: ['event-partner-summary', eventId],
    queryFn: () => fetchEventPartnerSummary(eventId),
    enabled: !!eventId,
  });

  const event = eventQuery.data;
  const partners = partnerQuery.data;
  const universe = event?.universe === 'vendre' ? 'vendre' : 'inviter';

  if (universe === 'inviter') {
    return <Redirect href={`/(tabs)/evenements/${eventId}` as never} />;
  }

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="partenaires"
      universe={universe}
      title="Partenaires"
      subtitle="Commissions"
      eventTitle={event?.title ?? '…'}
      coverUrl={event?.coverUrl}
      isLoading={eventQuery.isLoading || partnerQuery.isLoading}
      isError={eventQuery.isError || partnerQuery.isError}
      error={eventQuery.error ?? partnerQuery.error}
      onRetry={() => {
        void eventQuery.refetch();
        void partnerQuery.refetch();
      }}
    >
      {partners ? (
        <>
          {(partners.activePartners > 0 || partners.commissionsFcfa > 0) ? (
            <HubModuleShell title="État" isEmpty={false}>
              <HubStatRow>
                {partners.activePartners > 0 ? (
                  <HubStatPair label="Actifs" value={String(partners.activePartners)} />
                ) : null}
                {partners.commissionsFcfa > 0 ? (
                  <HubStatPair label="Commissions" value={formatFcfa(partners.commissionsFcfa)} />
                ) : null}
              </HubStatRow>
            </HubModuleShell>
          ) : null}

          <HubActionList
            title="Campagnes"
            items={partners.campaigns.map((c) => ({
              id: c.campaignCode,
              label: c.campaignCode,
              value: String(c.conversions),
              impact: formatFcfa(c.commissionFcfa),
              nextAction: c.conversions > 0 ? 'Suivre' : undefined,
            }))}
            emptyPreset={EMPTY_PRESETS.partenaires}
            onEmptyAction={() => router.push('/public/partner' as never)}
          />
        </>
      ) : null}

      <CtaButton
        label="Retour aperçu"
        variant="secondary"
        onPress={() => router.push(`/(tabs)/evenements/${eventId}`)}
        style={{ marginTop: spacing.md }}
      />
    </HubScreenLayout>
  );
}

