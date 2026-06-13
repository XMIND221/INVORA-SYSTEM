import { useLocalSearchParams, useRouter, Redirect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, View } from 'react-native';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import { CtaButton } from '@/components/ux/CtaButton';
import { getOrganizerEventById } from '@/services/events.service';
import { fetchHubParticipants } from '@/services/hub-operations.service';
import { EMPTY_PRESETS } from '@/lib/empty-state-presets';
import { useAuth } from '@/contexts/AuthContext';
import { colors, fonts, radius, spacing } from '@/constants/theme';

function funnelStep(
  label: string,
  value: number,
  total: number,
  accent?: boolean,
): { label: string; value: string; pct: number; accent?: boolean } {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return { label, value: String(value), pct, accent };
}

export default function ExperienceParticipantsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const eventId = String(id ?? '');

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, eventId),
    enabled: !!user?.id && !!eventId,
  });

  const dataQuery = useQuery({
    queryKey: ['hub-participants', eventId],
    queryFn: () => fetchHubParticipants(eventId),
    enabled: !!eventId,
  });

  const event = eventQuery.data;

  if (event?.universe === 'vendre') {
    return <Redirect href={`/(tabs)/evenements/${eventId}/statistiques`} />;
  }

  const universe = 'inviter';
  const data = dataQuery.data;
  const guestRows = data?.rows.filter((r) => r.group === 'guest') ?? [];
  const teamRows = data?.rows.filter((r) => r.group === 'team') ?? [];

  const issued = data?.totalIssued ?? 0;
  const distributed = data?.totalDistributed ?? 0;
  const active = guestRows.reduce((s, r) => s + r.active, 0) + teamRows.reduce((s, r) => s + r.active, 0);
  const scanned = data?.totalScanned ?? 0;

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="participants"
      universe={universe}
      title="Participants"
      subtitle="Suivi & présence"
      eventTitle={event?.title ?? '…'}
      coverUrl={event?.coverUrl}
      isLoading={eventQuery.isLoading || dataQuery.isLoading}
      isError={eventQuery.isError || dataQuery.isError}
      error={eventQuery.error ?? dataQuery.error}
      onRetry={() => {
        void eventQuery.refetch();
        void dataQuery.refetch();
      }}
    >
      <View style={styles.mission}>
        <Text style={styles.missionTitle}>Suivi en direct</Text>
        <Text style={styles.missionHint}>
          Cet écran montre qui a reçu sa carte, l&apos;a activée et est entré.
          Pour envoyer les cartes, utilisez Distribution.
        </Text>
        {universe === 'inviter' ? (
          <CtaButton
            label="Ouvrir la distribution"
            variant="secondary"
            onPress={() =>
              router.push(`/(tabs)/evenements/${eventId}/pass-digitaux` as never)
            }
            style={{ marginTop: spacing.xs }}
          />
        ) : null}
      </View>

      {data && issued > 0 ? (
        <HubModuleShell title="Parcours global" isEmpty={false}>
          <HubStatRow>
            <HubStatPair label="Enregistrés" value={String(issued)} />
            <HubStatPair label="Distribués" value={String(distributed)} />
            <HubStatPair label="Activés" value={String(active)} />
            <HubStatPair label="Scannés" value={String(scanned)} />
          </HubStatRow>
          <View style={styles.funnel}>
            {[funnelStep('Enregistrés', issued, issued, true), funnelStep('Distribués', distributed, issued), funnelStep('Activés', active, issued), funnelStep('Scannés', scanned, issued)].map(
              (step) => (
                <View key={step.label} style={styles.funnelRow}>
                  <Text style={styles.funnelLabel}>{step.label}</Text>
                  <View style={styles.funnelTrack}>
                    <View
                      style={[
                        styles.funnelFill,
                        { width: `${step.pct}%` },
                        step.accent && styles.funnelFillAccent,
                      ]}
                    />
                  </View>
                  <Text style={styles.funnelValue}>{step.value}</Text>
                </View>
              ),
            )}
          </View>
        </HubModuleShell>
      ) : null}

      {data && guestRows.some((r) => r.issued > 0) ? (
        <RoleTrackingBlock title="Invités" rows={guestRows.filter((r) => r.issued > 0)} />
      ) : null}

      {data && teamRows.some((r) => r.issued > 0) ? (
        <RoleTrackingBlock title="Équipe" rows={teamRows.filter((r) => r.issued > 0)} />
      ) : null}

      {data && issued === 0 ? (
        <HubModuleShell title="Aucun participant" isEmpty={false}>
          <Text style={styles.empty}>{EMPTY_PRESETS.participants.description}</Text>
          <CtaButton
            label={universe === 'vendre' ? 'Ouvrir les billets' : 'Ajouter des invités'}
            onPress={() =>
              router.push(
                `/(tabs)/evenements/${eventId}/${universe === 'vendre' ? 'billets' : 'invitations'}` as never,
              )
            }
            style={{ marginTop: spacing.sm }}
          />
        </HubModuleShell>
      ) : null}
    </HubScreenLayout>
  );
}

function RoleTrackingBlock({
  title,
  rows,
}: {
  title: string;
  rows: {
    code: string;
    label: string;
    issued: number;
    distributed: number;
    active: number;
    scanned: number;
  }[];
}) {
  return (
    <HubModuleShell title={title} isEmpty={false}>
      {rows.map((r) => (
        <View key={r.code} style={styles.roleRow}>
          <View style={styles.roleHead}>
            <Text style={styles.roleLabel}>{r.label}</Text>
            <Text style={styles.roleCount}>{r.issued} personne{r.issued > 1 ? 's' : ''}</Text>
          </View>
          <Text style={styles.roleDetail}>
            {r.distributed} distribué{r.distributed > 1 ? 's' : ''} · {r.active} activé
            {r.active > 1 ? 's' : ''} · {r.scanned} scanné{r.scanned > 1 ? 's' : ''}
          </Text>
        </View>
      ))}
    </HubModuleShell>
  );
}

const styles = StyleSheet.create({
  mission: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  missionTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.foreground,
  },
  missionHint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  funnel: { marginTop: spacing.md, gap: spacing.sm },
  funnelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  funnelLabel: {
    width: 88,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  funnelTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  funnelFill: {
    height: '100%',
    backgroundColor: colors.mutedForeground,
    borderRadius: 3,
  },
  funnelFillAccent: { backgroundColor: '#D4AF37' },
  funnelValue: {
    width: 28,
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.foreground,
    textAlign: 'right',
  },
  roleRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  roleHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roleLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  roleCount: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  roleDetail: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: 4,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    lineHeight: 20,
  },
});
