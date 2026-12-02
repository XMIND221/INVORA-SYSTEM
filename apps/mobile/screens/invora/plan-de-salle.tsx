import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, type Href } from 'expo-router';
import { View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { ErrorState, LoadingState } from '@/components/invora/States';
import { SeatingClaimsStrip } from '@/components/seating-plan/SeatingClaimsStrip';
import { SeatingOptionBar } from '@/components/seating-plan/SeatingOptionBar';
import { SeatingPlannerNative } from '@/components/seating-plan/SeatingPlannerNative';
import { HubModuleGate } from '@/hooks/useHubModuleGuard';
import { useEventSeatingConfig } from '@/hooks/useEventSeatingConfig';
import { useInvoraEventView } from '@/hooks/useInvoraEventView';
import { useTheme } from '@/hooks/useTheme';
import { loadParticipantRolesFromEvent, type AccessTypeItem } from '@/lib/access-types';

const NO_ROLES: AccessTypeItem[] = [];

export function PlanDeSalleScreen() {
  useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const eventId = String(id ?? '');
  const { event, isLoading, refetch } = useInvoraEventView(eventId || undefined);
  const seating = useEventSeatingConfig(eventId);
  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
    staleTime: 15_000,
  });

  if (!event) {
    return (
      <MobileShell showTabs>
        {isLoading ? (
          <LoadingState variant="hub" />
        ) : (
          <ErrorState message="Événement introuvable ou accès refusé." onRetry={() => void refetch()} />
        )}
      </MobileShell>
    );
  }

  return (
    <MobileShell
      showTabs
      scroll={false}
      bg="inviter"
      header={<ScreenHeader back={`/(tabs)/evenements/${eventId}` as Href} eyebrow="Piloter" title="Plan de salle" />}
    >
      <View style={{ flex: 1, minHeight: 0 }}>
        <HubModuleGate eventId={eventId} module="plan-de-salle">
          {seating.loading || rolesQuery.isLoading ? (
            <LoadingState variant="hub" />
          ) : (
            <View style={{ flex: 1, minHeight: 0, gap: 8 }}>
              <SeatingOptionBar
                eventId={eventId}
                option={seating.option}
                onChoose={(choice) => void seating.choose(choice)}
                onPaid={() => {
                  void seating.refresh();
                }}
              />
              <SeatingClaimsStrip eventId={eventId} option={seating.option} />
              <SeatingPlannerNative
                key={eventId}
                eventId={eventId}
                initialConfig={seating.saved ?? undefined}
                initialReserved={seating.reservedAccess}
                accessRoles={rolesQuery.data ?? NO_ROLES}
                onConfigChange={seating.save}
              />
            </View>
          )}
        </HubModuleGate>
      </View>
    </MobileShell>
  );
}
