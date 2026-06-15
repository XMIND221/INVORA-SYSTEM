import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AddGuestPanel } from '@/components/invitations/AddGuestPanel';
import { GuestListPanel } from '@/components/invitations/GuestListPanel';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import { CtaButton } from '@/components/ux/CtaButton';
import { PressableClean } from '@/components/PressableClean';
import { buildInviterMission } from '@/lib/inviter-module-intelligence';
import { participantTotals, loadParticipantRolesFromEvent } from '@/lib/access-types';
import { useQuery } from '@tanstack/react-query';
import { listEventGuests } from '@/services/inviter-guest.service';
import type { HubInvitationsData } from '@/types/hub-operations';
import { colors, fonts, radius, spacing } from '@/constants/theme';

const ACCENT = '#D4AF37';

type Props = {
  eventId: string;
  data: HubInvitationsData | null | undefined;
  guestsAdded: number;
  onRefresh: () => void;
};

export function InviterGuestsHub({ eventId, data, guestsAdded, onRefresh }: Props) {
  const router = useRouter();

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  const guestsQuery = useQuery({
    queryKey: ['event-guests', eventId],
    queryFn: () => listEventGuests(eventId),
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

  const guests = guestsQuery.data ?? [];

  function onImportSoon(kind: string) {
    Alert.alert('Bientôt disponible', `Import ${kind} — disponible dans une prochaine version.`);
  }

  function refreshGuests() {
    void guestsQuery.refetch();
    onRefresh();
  }

  if (configuredPlaces <= 0) {
    return (
      <View style={styles.blocked}>
        <Text style={styles.blockedTitle}>Configurez d&apos;abord les accès</Text>
        <Text style={styles.blockedHint}>
          Définissez Famille, VIP, Standard… dans Invitations avant d&apos;ajouter des invités.
        </Text>
        <CtaButton
          label="Ouvrir Invitations"
          variant="primary"
          onPress={() => router.push(`/(tabs)/evenements/${eventId}/invitations` as never)}
        />
      </View>
    );
  }

  return (
    <>
      <View style={styles.mission}>
        <Text style={styles.step}>Invités · {guests.length} enregistré{guests.length > 1 ? 's' : ''}</Text>
        <Text style={styles.headline}>
          {guests.length > 0 ? 'Votre liste est prête' : 'Ajoutez vos invités'}
        </Text>
        <Text style={styles.hint}>
          {configuredPlaces - guestsAdded > 0
            ? `${configuredPlaces - guestsAdded} place${configuredPlaces - guestsAdded > 1 ? 's' : ''} restante${configuredPlaces - guestsAdded > 1 ? 's' : ''}.`
            : 'Quota atteint pour certains types — augmentez les capacités si besoin.'}
        </Text>
        <EventMissionProgress
          label={mission.progressLabel}
          line={mission.progressLine}
          pct={mission.progressPct}
          accent={ACCENT}
        />
        {guestsAdded > 0 && pending === 0 && sent === 0 ? (
          <CtaButton
            label="Distribuer les cartes"
            variant="primary"
            onPress={() => router.push(`/(tabs)/evenements/${eventId}/pass-digitaux` as never)}
            style={{ marginTop: spacing.xs }}
          />
        ) : null}
      </View>

      <View style={styles.importRow}>
        <ImportChip label="CSV" onPress={() => onImportSoon('CSV')} />
        <ImportChip label="Excel" onPress={() => onImportSoon('Excel')} />
        <ImportChip label="Contacts" onPress={() => onImportSoon('contacts')} />
      </View>

      <AddGuestPanel eventId={eventId} onAdded={refreshGuests} />

      <GuestListPanel guests={guests} onAddGuest={() => undefined} />
    </>
  );
}

function ImportChip({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableClean style={styles.importChip} onPress={onPress} pressedOpacity={0.88}>
      <Text style={styles.importChipText}>Import {label}</Text>
    </PressableClean>
  );
}

const styles = StyleSheet.create({
  blocked: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  blockedTitle: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  blockedHint: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.mutedForeground },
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
  headline: { fontFamily: fonts.sansSemiBold, fontSize: 20, lineHeight: 26, color: colors.foreground },
  hint: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.mutedForeground },
  importRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.md },
  importChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: `${ACCENT}55`,
    backgroundColor: `${ACCENT}11`,
  },
  importChipText: { fontFamily: fonts.sansMedium, fontSize: 12, color: ACCENT },
});
