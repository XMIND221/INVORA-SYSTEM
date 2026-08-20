import { Redirect, useLocalSearchParams, type Href } from 'expo-router';
import { useMemo } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AccesIntelligentHub } from '@/components/acces/AccesIntelligentHub';
import { ParametresWorkspace } from '@/components/event-hub/ParametresWorkspace';
import { PreparerWorkspace } from '@/components/event-hub/PreparerWorkspace';
import { CollaboratorsHubPanel } from '@/components/event-hub/CollaboratorsHubPanel';
import { CommunicationWorkspace } from '@/components/event-hub/CommunicationWorkspace';
import { DistributionCenter } from '@/components/distribution/DistributionCenter';
import { InviterSuiviWorkspace } from '@/components/distribution/InviterSuiviWorkspace';
import { SupportGenerationCenter } from '@/components/supports/SupportGenerationCenter';
import { JourJWorkspace } from '@/components/event-hub/JourJWorkspace';
import { OrganizerEventScannerWorkspace } from '@/components/scanner/OrganizerEventScannerWorkspace';
import { EquipeWorkspace } from '@/components/team/EquipeWorkspace';
import { MesAccesInviterDetail } from '@/components/mes-acces/MesAccesInviterDetail';
import { MobileShell } from '@/components/invora/MobileShell';
import { ModuleScreen } from '@/components/invora/ModuleScreen';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { ErrorState, LoadingState } from '@/components/invora/States';
import { EmptyState } from '@/components/states/EmptyState';
import { Kpi } from '@/components/ux/Kpi';
import { colors, fonts,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { loadParticipantRolesFromEvent } from '@/lib/access-types';
import { fcfa } from '@/lib/invora-mock';
import { mesAccesRowsInviter } from '@/lib/mes-acces-hub';
import { useExperienceHub } from '@/hooks/useExperienceHub';
import { useHubModuleGuard } from '@/hooks/useHubModuleGuard';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoraEventView } from '@/hooks/useInvoraEventView';
import { studioHubModuleLabel } from '@/lib/hub-module-copy';
import { invoraCardPropsFromLive } from '@/lib/invora-card/build-props-from-live';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import { fetchHubEventSettings, fetchHubInvitationsSafe } from '@/services/hub-operations.service';
import { fetchInviterDistributionStats, fetchInviterCardRecoveries } from '@/services/inviter-distribution-stats.service';
import { loadEventOperations } from '@/services/event-collaborators.service';
import { parseEventCreateMetadata } from '@/lib/event-create-metadata';

export {
  BilletsCreateScreen,
  BilletsDetailScreen,
  BilletsScreen,
  ParticipantsScreen,
  PartenairesScreen,
  WalletEventScreen,
} from './event-modules-part2';

const PAD = 20;

function useEventParams() {
  const { id, code, typeId } = useLocalSearchParams<{
    id: string;
    code?: string;
    typeId?: string;
  }>();
  const eventId = String(id ?? '');
  const { event, isLoading, isError, refetch } = useInvoraEventView(eventId || undefined);
  const ev = (suffix: string) => `/(tabs)/evenements/${eventId}${suffix}` as Href;
  return {
    eventId,
    event,
    code: code ? String(code) : undefined,
    typeId: typeId ? String(typeId) : undefined,
    ev,
    isLoading,
    isError,
    refetch,
  };
}

function EventUnavailable({
  isLoading,
  refetch,
}: {
  isLoading: boolean;
  refetch: () => unknown;
}) {
  if (isLoading) {
    return (
      <MobileShell>
        <LoadingState variant="hub" />
      </MobileShell>
    );
  }
  return (
    <MobileShell>
      <ErrorState message="Ã‰vÃ©nement introuvable ou accÃ¨s refusÃ©." onRetry={() => void refetch()} />
    </MobileShell>
  );
}

export function PreparerScreen() {
  useTheme();
  const { eventId, event, ev, isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const isInviter = event.universe === 'inviter';

  const opsQuery = useQuery({
    queryKey: ['event-operations', eventId],
    queryFn: () => loadEventOperations(eventId),
    enabled: !!eventId,
  });

  const settingsQuery = useQuery({
    queryKey: ['hub-settings', eventId],
    queryFn: () => fetchHubEventSettings(eventId),
    enabled: !!eventId,
  });

  const createMeta = useMemo(
    () => parseEventCreateMetadata(settingsQuery.data?.description),
    [settingsQuery.data?.description],
  );

  const managementMode = opsQuery.data?.managementMode ?? createMeta.managementMode ?? 'solo';
  const isCollaborative = managementMode === 'collaborative';
  const collaboratorCount = opsQuery.data?.collaborators.length ?? 0;
  const hub = useExperienceHub(eventId);

  return (
    <MobileShell
      bg={isInviter ? 'inviter' : 'vendre'}
      header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Préparer" />}
    >
      <PreparerWorkspace
        event={event}
        eventRecord={hub.event}
        hub={hub}
        ev={ev}
        isCollaborative={isCollaborative}
        collaboratorCount={collaboratorCount}
      />
    </MobileShell>
  );
}

export function JourJScreen() {
  useTheme();
  const { event, eventId, ev, isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const hub = useExperienceHub(eventId);
  const isInviter = event.universe === 'inviter';

  return (
    <MobileShell
      bg={isInviter ? 'inviter' : 'vendre'}
      header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Jour J" />}
    >
      <ScrollView
        contentContainerStyle={styles.mesAccesBody}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
        <JourJWorkspace
          event={event}
          eventRecord={hub.event}
          scanner={hub.scanner}
          onRefresh={refetch}
        />
      </ScrollView>
    </MobileShell>
  );
}

export function EventScannerScreen() {
  useTheme();
  const { event, eventId, ev, isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const isInviter = event.universe === 'inviter';

  return (
    <MobileShell
      bg={isInviter ? 'inviter' : 'vendre'}
      header={<ScreenHeader back={ev('/jour-j')} eyebrow="Jour J" title="Scanner" />}
      scroll={false}
    >
      <OrganizerEventScannerWorkspace eventId={eventId} eventTitle={event.title} />
    </MobileShell>
  );
}

export function StudioScreen() {
  useTheme();
  const { event, eventId, ev , isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const hub = useExperienceHub(eventId);
  const { user } = useAuth();
  const isInviter = event.universe === 'inviter';

  if (isInviter) {
    return <Redirect href={ev(`/${INVITER_DISTRIBUTION_ROUTE}`) as never} />;
  }

  return (
    <MobileShell
      bg={isInviter ? 'inviter' : 'vendre'}
      header={
        <ScreenHeader
          back={ev('')}
          eyebrow="Hub"
          title={studioHubModuleLabel(isInviter ? 'inviter' : 'vendre')}
        />
      }
    >
      <ScrollView
        contentContainerStyle={styles.mesAccesBody}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
        <CommunicationWorkspace
          event={event}
          eventSlug={hub.event?.slug}
          organizer={user?.user_metadata?.full_name as string | undefined}
        />
      </ScrollView>
    </MobileShell>
  );
}

export function SupportsScreen() {
  useTheme();
  const { event, eventId, ev , isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const hub = useExperienceHub(eventId);
  const { user } = useAuth();
  const isInviter = event.universe === 'inviter';

  const settingsQuery = useQuery({
    queryKey: ['hub-settings', eventId],
    queryFn: () => fetchHubEventSettings(eventId),
    enabled: !!eventId,
  });

  const categorySlug = (event.category || settingsQuery.data?.creativeCategory || 'gala') as CreativeCategorySlug;

  return (
    <MobileShell
      bg={isInviter ? 'inviter' : 'vendre'}
      header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Supports" />}
    >
      <ScrollView
        contentContainerStyle={styles.mesAccesBody}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
        <SupportGenerationCenter
          event={{
            id: eventId,
            slug: hub.event?.slug,
            title: event.title,
            description: settingsQuery.data?.description,
            startsAt: hub.event?.startsAt,
            location: event.location,
            locationAddress: settingsQuery.data?.locationAddress ?? undefined,
            coverUrl: event.coverUrl ?? hub.event?.coverUrl ?? settingsQuery.data?.coverUrl ?? null,
            categorySlug,
          }}
          coverUri={event.coverUrl ?? hub.event?.coverUrl ?? settingsQuery.data?.coverUrl ?? null}
          universe={isInviter ? 'inviter' : 'vendre'}
          organizer={(user?.user_metadata?.full_name as string | undefined) ?? undefined}
          dateLabel={event.dateLabel}
          categorySlug={categorySlug}
        />
      </ScrollView>
    </MobileShell>
  );
}

export function StatistiquesScreen() {
  useTheme();
  const { event, eventId, ev, isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const isInviter = event.universe === 'inviter';

  const statsQuery = useQuery({
    queryKey: ['inviter-distribution-stats', eventId],
    queryFn: () => fetchInviterDistributionStats(String(eventId)),
    enabled: isInviter && !!eventId,
    staleTime: 30_000,
  });
  const recoveriesQuery = useQuery({
    queryKey: ['inviter-card-recoveries', eventId],
    queryFn: () => fetchInviterCardRecoveries(String(eventId)),
    enabled: isInviter && !!eventId,
    staleTime: 30_000,
  });

  return (
    <MobileShell
      bg={isInviter ? 'inviter' : 'vendre'}
      header={
        <ScreenHeader
          back={ev('')}
          eyebrow={isInviter ? 'Hub' : 'Établissement'}
          title={isInviter ? 'Suivi' : 'Ventes'}
        />
      }
      style={styles.mesAccesBody}
    >
      {isInviter ? (
        <InviterSuiviWorkspace
          stats={statsQuery.data}
          recoveries={recoveriesQuery.data ?? []}
          loading={statsQuery.isLoading}
          onResetDone={() => {
            void recoveriesQuery.refetch();
          }}
        />
      ) : (
        <View style={styles.kpiRow}>
          <Kpi label="Vendus" value={String(event.ticketsSold ?? 0)} featured />
          <Kpi label="Scans" value={String(event.scansToday ?? 0)} />
          <Kpi
            label="Revenus"
            value={fcfa(event.grossRevenueFcfa ?? 0).replace(' FCFA', '')}
          />
        </View>
      )}
    </MobileShell>
  );
}

export function ScannerShareScreen() {
  useTheme();
  const { ev } = useEventParams();
  return <Redirect href={ev('/jour-j') as never} />;
}

export function ActiviteScreen() {
  useTheme();
  const { ev } = useEventParams();
  return <Redirect href={ev('/jour-j') as never} />;
}

export function ParametresScreen() {
  useTheme();
  const { eventId, event, ev, isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const { user } = useAuth();
  const back = event.universe === 'vendre' ? ev('') : ev('/preparer');

  return (
    <MobileShell
      bg={event.universe === 'inviter' ? 'inviter' : 'vendre'}
      header={<ScreenHeader back={back} eyebrow="Paramètres" title="Paramètres" />}
    >
      <ScrollView
        contentContainerStyle={styles.mesAccesBody}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
        <ParametresWorkspace
          eventId={eventId}
          organizerId={user?.id}
          onRefresh={refetch}
        />
      </ScrollView>
    </MobileShell>
  );
}

export function CollaborateursScreen() {
  useTheme();
  const { eventId, event, ev, isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isInviter = event.universe === 'inviter';

  const opsQuery = useQuery({
    queryKey: ['event-operations', eventId],
    queryFn: () => loadEventOperations(eventId),
    enabled: !!eventId,
  });

  const collaborators = opsQuery.data?.collaborators ?? [];
  const organizerName =
    (user?.user_metadata?.full_name as string | undefined)?.trim() || 'Organisateur';

  function onRefresh() {
    refetch();
    void opsQuery.refetch();
    void queryClient.invalidateQueries({ queryKey: ['event-operations', eventId] });
  }

  return (
    <MobileShell
      bg={isInviter ? 'inviter' : 'vendre'}
      header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Collaborateurs" />}
    >
      <ScrollView
        contentContainerStyle={styles.mesAccesBody}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
        <Text style={styles.collabIntro}>
          Co-organisateurs back-office â€” permissions limitÃ©es Ã  leur mission. L&apos;Ã©quipe terrain
          (scanners, accueil) se gÃ¨re dans Ã‰quipe.
        </Text>
        {opsQuery.isLoading ? (
          <LoadingState />
        ) : (
          <CollaboratorsHubPanel
            eventId={eventId}
            collaborators={collaborators}
            organizerName={organizerName}
            onRefresh={onRefresh}
            accent={colors.gold}
          />
        )}
      </ScrollView>
    </MobileShell>
  );
}

export function MesAccesScreen() {
  useTheme();
  const { eventId, event, ev, isLoading, refetch } = useEventParams();
  const isVendre = event?.universe === 'vendre';
  const hub = useExperienceHub(eventId);

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId && !isVendre,
  });

  const invitationsQuery = useQuery({
    queryKey: ['hub-invitations', eventId],
    queryFn: () => fetchHubInvitationsSafe(eventId),
    enabled: !!eventId && !isVendre,
  });

  const rows = useMemo(
    () => mesAccesRowsInviter(rolesQuery.data ?? [], invitationsQuery.data),
    [rolesQuery.data, invitationsQuery.data],
  );

  function onRefresh() {
    refetch();
    void rolesQuery.refetch();
    void invitationsQuery.refetch();
    hub.refetch();
  }

  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;

  /** Redirection VENDRE gérée par HubRouteGuard (mes-acces → billets). */
  if (isVendre) {
    return (
      <MobileShell bg="vendre" header={<ScreenHeader back={ev('')} eyebrow="Établissement" title="Offres" />}>
        <LoadingState />
      </MobileShell>
    );
  }

  if (isLoading && !event.title) {
    return (
      <MobileShell bg="inviter" header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Invités" />}>
        <LoadingState />
      </MobileShell>
    );
  }

  return (
    <MobileShell
      bg="inviter"
      keyboard
      header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Invités" />}
      style={styles.mesAccesBody}
    >
        <AccesIntelligentHub
          eventId={eventId}
          eventTitle={event.title || 'Événement'}
          rows={rows}
          categorySlug={event.category}
          onRefresh={onRefresh}
        />
    </MobileShell>
  );
}

function normAccessCode(code: string): string {
  return code.trim().toLowerCase();
}

export function MesAccesDetailScreen() {
  useTheme();
  const { eventId, event, code, ev, isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const hub = useExperienceHub(eventId);

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  const invitationsQuery = useQuery({
    queryKey: ['hub-invitations', eventId],
    queryFn: () => fetchHubInvitationsSafe(eventId),
    enabled: !!eventId,
  });

  const rows = useMemo(
    () => mesAccesRowsInviter(rolesQuery.data ?? [], invitationsQuery.data),
    [rolesQuery.data, invitationsQuery.data],
  );

  const row = rows.find((r) => normAccessCode(r.code) === normAccessCode(String(code ?? ''))) ?? rows[0];

  function onRefresh() {
    refetch();
    void rolesQuery.refetch();
    void invitationsQuery.refetch();
    hub.refetch();
  }

  if (!row) {
    return (
      <MobileShell bg="inviter" header={<ScreenHeader back={ev('/mes-acces')} eyebrow="Invités" title="Invités" />}>
        <Text style={styles.sub}>Aucun type d'accès configuré.</Text>
      </MobileShell>
    );
  }

  return (
    <MobileShell
      bg="inviter"
      keyboard
      header={<ScreenHeader back={ev('/mes-acces')} eyebrow="Invités" title={row.label} />}
      style={styles.mesAccesBody}
    >
      <MesAccesInviterDetail eventId={eventId} row={row} onRefresh={onRefresh} />
    </MobileShell>
  );
}

/** Ancien Ã©cran InvitÃ©s â†’ hub AccÃ¨s unifiÃ© (types + enregistrement + liste). */
export function InvitesScreen() {
  useTheme();
  const { ev } = useEventParams();
  return <Redirect href={ev('/mes-acces') as never} />;
}

function StatusPill({ status }: { status: 'claimed' | 'sent' | 'pending' }) {
  useTheme();
  const map = {
    claimed: { bg: 'rgba(34,197,94,0.15)', color: colors.success, label: 'RÃ©clamÃ©' },
    sent: { bg: 'rgba(59,130,246,0.15)', color: colors.vendreSoft, label: 'EnvoyÃ©' },
    pending: { bg: 'rgba(255,255,255,0.1)', color: colors.mutedForeground, label: 'En attente' },
  } as const;
  const s = map[status];
  return (
    <View style={[styles.pill, { backgroundColor: s.bg }]}>
      <Text style={[styles.pillText, { color: s.color }]}>{s.label}</Text>
    </View>
  );
}

export function InvitationsScreen() {
  useTheme();
  const { event, ev , isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  if (event.universe === 'inviter') {
    return <Redirect href={ev(`/${INVITER_DISTRIBUTION_ROUTE}`) as never} />;
  }
  return <Redirect href={ev('/mes-acces') as never} />;
}

export function PassDigitauxScreen() {
  useTheme();
  const { event, ev , isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  if (event.universe === 'inviter') {
    return <Redirect href={ev(`/${INVITER_DISTRIBUTION_ROUTE}`) as never} />;
  }
  return <Redirect href={ev('/mes-acces') as never} />;
}

export function EquipeScreen() {
  useTheme();
  const { eventId, event, ev, isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const isInviter = event.universe === 'inviter';

  return (
    <MobileShell
      bg={isInviter ? 'inviter' : 'vendre'}
      keyboard
      header={
        <ScreenHeader
          back={ev('')}
          eyebrow="Hub"
          title="Équipe"
        />
      }
      style={styles.mesAccesBody}
    >
      <EquipeWorkspace eventId={eventId} categorySlug={event.category} onRefresh={refetch} />
    </MobileShell>
  );
}

export function EquipeMembersScreen() {
  useTheme();
  const { ev } = useEventParams();
  return <Redirect href={ev('/equipe') as never} />;
}

export function EquipeRolesScreen() {
  useTheme();
  const { ev } = useEventParams();
  return <Redirect href={ev('/equipe') as never} />;
}

export function EquipeJournalScreen() {
  useTheme();
  const { ev } = useEventParams();
  return <Redirect href={ev('/equipe') as never} />;
}

export function EquipeDistributeScreen() {
  useTheme();
  const { ev } = useEventParams();
  return <Redirect href={ev('/equipe') as never} />;
}

export function BadgesScreen() {
  useTheme();
  const { event, ev , isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;

  return (
    <ModuleScreen
      title="Badges"
      back={ev('/preparer')}
      eyebrow="Configuration"
      intro="Badges staff et participants."
      rows={[
        {
          icon: 'badge',
          title: 'Badge staff',
          subtitle: 'ModÃ¨le officiel',
          href: ev('/badges'),
        },
        { icon: 'badge', title: 'Badge VIP', subtitle: 'DorÃ©', href: ev('/badges') },
        {
          icon: 'badge',
          title: 'Badge participant',
          subtitle: 'Standard',
          href: ev('/badges'),
        },
      ]}
    />
  );
}

export function DistributionScreen() {
  useTheme();
  const { eventId, event, ev, code, isLoading, refetch } = useEventParams();
  if (!event) return <EventUnavailable isLoading={isLoading} refetch={refetch} />;
  const isVendre = event.universe === 'vendre';
  const { loading: guardLoading, denied } = useHubModuleGuard(eventId, 'invitations', {
    universe: 'inviter',
    distribution: true,
  });
  const hub = useExperienceHub(eventId);
  const { user } = useAuth();
  const categorySlug = (event.category || 'gala') as CreativeCategorySlug;

  const card = useMemo(
    () =>
      invoraCardPropsFromLive({
        title: event.title,
        dateLabel: event.dateLabel,
        location: event.location,
        coverUri: event.coverUrl,
        coverUrl: event.coverUrl,
        categorySlug,
        categoryLabel: event.category,
        universe: 'inviter',
        mode: 'communication',
        eventId: event.id,
        eventSlug: hub.event?.slug ?? event.id,
        organizer: user?.user_metadata?.full_name as string | undefined,
      }),
    [event, categorySlug, hub.event?.slug, user?.user_metadata?.full_name],
  );

  if (isVendre) {
    return <Redirect href={ev('/studio') as never} />;
  }

  if (guardLoading) {
    return (
      <MobileShell bg="inviter" header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Distribution" />}>
        <LoadingState />
      </MobileShell>
    );
  }

  if (denied) {
    return (
      <MobileShell bg="inviter" header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Distribution" />}>
        <EmptyState
          icon="lock-closed"
          title="Accès restreint"
          description="Vous n'avez pas la permission d'accéder à la distribution pour cet événement."
        />
      </MobileShell>
    );
  }

  return (
    <MobileShell
      bg="inviter"
      header={<ScreenHeader back={ev('')} eyebrow="Hub" title="Distribution" />}
      style={styles.mesAccesBody}
    >
      <DistributionCenter
        eventId={eventId}
        eventTitle={event.title}
        accessCode={code}
        eventSlug={hub.event?.slug}
        coverUri={event.coverUrl}
        card={card}
        onRefresh={refetch}
      />
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  flex: { flex: 1, minWidth: 0 },
  list: { paddingHorizontal: PAD, paddingTop: 16, gap: 12 },
  padTop: { paddingHorizontal: PAD, paddingTop: 16 },
  name: { fontSize: 14, fontWeight: '600', color: colors.foreground },
  sub: { fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
  preparerBody: { padding: PAD, paddingBottom: 40, gap: 8 },
  preparerEyebrow: {
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  preparerIntro: { fontSize: 14, color: colors.mutedForeground, marginBottom: 4 },
  preparerPreview: { marginVertical: 12 },
  preparerMeta: {
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
    lineHeight: 20,
  },
  preparerMenu: { gap: 16, marginTop: 8 },
  preparerSection: { gap: 8 },
  preparerSectionLabel: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: 2,
  },
  preparerDesc: {
    fontSize: 12,
    color: colors.mutedForeground,
    lineHeight: 17,
    marginTop: 3,
  },
  preparerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mesAccesBody: { padding: PAD, paddingBottom: 40, gap: 12 },
  kpiRow: { flexDirection: 'row', gap: 12 },
  collabIntro: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  invitesListSection: { marginTop: 8, gap: 8 },
  activityCard: { paddingVertical: 12 },
  activityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  activityDot: {
    marginTop: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  activityText: { fontSize: 13, color: colors.foreground },
  activityTime: { fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
  accessRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ctaGlass: { fontFamily: fonts.sansSemiBold, fontSize: 15, fontWeight: '600', color: colors.foreground },
  ctaWhatsapp: { fontFamily: fonts.sansSemiBold, fontSize: 15, fontWeight: '600', color: '#fff' },
  detailHeader: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  codeEyebrow: {
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  codeValue: {
    marginTop: 2,
    fontFamily: fonts.serifItalic,
    fontSize: 24,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  quota: { marginTop: 8, fontSize: 12, color: colors.mutedForeground },
  btnRow: { marginTop: 16, flexDirection: 'row', gap: 8 },
  btnHalf: { flex: 1 },
  guestCard: { paddingVertical: 12 },
  guestRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  guestStatus: { fontSize: 11, color: colors.mutedForeground, textTransform: 'capitalize' },
  chips: { paddingHorizontal: PAD, paddingTop: 16, gap: 8 },
  chip: {
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    borderColor: colors.gold,
    backgroundColor: 'rgba(212,175,55,0.15)',
  },
  chipText: { fontSize: 13, color: colors.mutedForeground },
  chipTextActive: { color: colors.gold },
  inviteRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 13, fontWeight: '600', color: colors.foreground },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 10, fontWeight: '500' },
  coachPad: { paddingHorizontal: PAD, paddingTop: 12 },
  cardPad: { paddingHorizontal: PAD },
  ctaGrid: {
    paddingHorizontal: PAD,
    paddingTop: 20,
    flexDirection: 'row',
    gap: 12,
  },
  ctaHalf: { flex: 1 },
  moreWrap: { paddingTop: 12, alignItems: 'center' },
  moreBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  moreText: { fontSize: 13, color: colors.mutedForeground },
  ringWrap: { paddingTop: 24, alignItems: 'center' },
  metaSection: { paddingHorizontal: PAD, paddingTop: 24, gap: 8 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  metaLabel: {
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  metaValue: { fontSize: 14, fontWeight: '600', color: colors.foreground },
  metaCopy: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetList: { gap: 8, paddingBottom: 8 },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sheetIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetLabel: { fontSize: 14, color: colors.foreground },
}));
