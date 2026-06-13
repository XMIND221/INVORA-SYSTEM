import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import { AddGuestPanel } from '@/components/invitations/AddGuestPanel';
import { GuestCapacityPanel } from '@/components/invitations/GuestCapacityPanel';
import { CtaButton } from '@/components/ux/CtaButton';
import { HubToggleAction } from '@/components/ux/HubToggleAction';
import { buildInviterMission } from '@/lib/inviter-module-intelligence';
import { loadParticipantRolesFromEvent, participantTotals } from '@/lib/access-types';
import type { HubInvitationsData } from '@/types/hub-operations';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  eventId: string;
  eventTitle: string;
  slug: string;
  data: HubInvitationsData | null | undefined;
  guestsAdded: number;
  onRefresh: () => void;
};

const ACCENT = '#D4AF37';

export function InviterSmartHub({
  eventId,
  eventTitle,
  slug,
  data,
  guestsAdded,
  onRefresh,
}: Props) {
  const router = useRouter();
  const [showCapacity, setShowCapacity] = useState(false);

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  const roles = rolesQuery.data ?? [];
  const configuredPlaces = participantTotals(roles).guestTotal;
  const activeGuestTypes = roles.filter((r) => r.group === 'guest' && r.quantity > 0).length;
  const sent = data?.sent ?? 0;
  const pending = data?.pending ?? 0;
  const used = data?.used ?? 0;

  const mission = useMemo(
    () =>
      buildInviterMission({
        configuredPlaces,
        activeGuestTypes,
        guestsAdded,
        sent,
        pending,
        used,
        invitations: data,
      }),
    [configuredPlaces, activeGuestTypes, guestsAdded, sent, pending, used, data],
  );

  const phase = mission.phase;
  const capacityOpen = phase === 'configure' || showCapacity;
  const showAdd = phase === 'add_guests';

  function onMissionCta() {
    switch (phase) {
      case 'configure':
        setShowCapacity(true);
        break;
      case 'add_guests':
        setShowCapacity(false);
        break;
      case 'distribute':
        setShowCapacity(false);
        router.push(`/(tabs)/evenements/${eventId}/pass-digitaux` as never);
        break;
      case 'track':
        router.push(`/(tabs)/evenements/${eventId}/participants` as never);
        break;
    }
  }

  return (
    <>
      <View style={styles.mission}>
        <Text style={styles.step}>
          Étape {mission.stepNumber}/{mission.stepTotal} · {mission.stepLabel}
        </Text>
        <Text style={styles.headline}>{mission.headline}</Text>
        <Text style={styles.hint}>{mission.hint}</Text>

        <EventMissionProgress
          label={mission.progressLabel}
          line={mission.progressLine}
          pct={mission.progressPct}
          accent={ACCENT}
        />

        <CtaButton
          label={mission.ctaLabel}
          variant="primary"
          onPress={onMissionCta}
          style={{ marginTop: spacing.xs }}
        />

        {phase !== 'configure' ? (
          <HubToggleAction
            label="Modifier les capacités"
            summary={mission.capacitySummary}
            expanded={showCapacity}
            onPress={() => setShowCapacity((v) => !v)}
            icon="grid-outline"
            accent={ACCENT}
          />
        ) : null}
      </View>

      {capacityOpen ? (
        <GuestCapacityPanel eventId={eventId} compact onSaved={onRefresh} />
      ) : null}

      {showAdd ? <AddGuestPanel eventId={eventId} /> : null}

      {phase === 'distribute' ? (
        <View style={styles.distributeHint}>
          <Text style={styles.distributeHintText}>
            Vos invités sont prêts — ouvrez Distribution pour envoyer chaque carte (invités et
            équipe).
          </Text>
          <CtaButton
            label="Ouvrir la distribution"
            variant="secondary"
            onPress={() =>
              router.push(`/(tabs)/evenements/${eventId}/pass-digitaux` as never)
            }
          />
        </View>
      ) : null}

      {phase === 'track' ? (
        <View style={styles.trackRow}>
          <MiniStat label="Envoyées" value={String(sent)} />
          {data && data.opened > 0 ? (
            <MiniStat label="Ouverts" value={String(data.opened)} />
          ) : null}
          {data && data.claimed > 0 ? (
            <MiniStat label="Confirmés" value={String(data.claimed)} />
          ) : null}
          {used > 0 ? <MiniStat label="Scannés" value={String(used)} /> : null}
        </View>
      ) : null}
    </>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.miniStat}>
      <Text style={styles.miniValue}>{value}</Text>
      <Text style={styles.miniLabel}>{label}</Text>
    </View>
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
    gap: spacing.sm,
  },
  step: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  headline: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.foreground,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  distributeHint: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: `${ACCENT}44`,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  distributeHintText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  trackRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  miniStat: {
    flexGrow: 1,
    flexBasis: '30%',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    alignItems: 'center',
  },
  miniValue: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  miniLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
});
