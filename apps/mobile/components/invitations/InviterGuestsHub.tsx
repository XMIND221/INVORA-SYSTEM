import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AddGuestPanel } from '@/components/invitations/AddGuestPanel';
import { GuestListPanel } from '@/components/invitations/GuestListPanel';
import { CtaButton } from '@/components/ux/CtaButton';
import { buildInviterMission } from '@/lib/inviter-module-intelligence';
import { mesAccesHref } from '@/lib/mes-acces-routes';
import { participantTotals, loadParticipantRolesFromEvent } from '@/lib/access-types';
import { useQuery } from '@tanstack/react-query';
import { listEventGuests } from '@/services/inviter-guest.service';
import type { HubInvitationsData } from '@/types/hub-operations';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  data: HubInvitationsData | null | undefined;
  guestsAdded: number;
  onRefresh: () => void;
};

export function InviterGuestsHub({ eventId, data, guestsAdded, onRefresh }: Props) {
  useTheme();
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
  const remaining = Math.max(0, configuredPlaces - guestsAdded);

  function refreshGuests() {
    void guestsQuery.refetch();
    onRefresh();
  }

  if (configuredPlaces <= 0) {
    return (
      <View style={styles.blocked}>
        <Text style={styles.blockedTitle}>Configurez d&apos;abord les accès</Text>
        <Text style={styles.blockedHint}>
          Définissez Famille, VIP, Standard… dans Mes accès avant d&apos;ajouter des invités.
        </Text>
        <CtaButton
          label="Ouvrir Mes accès"
          variant="primary"
          onPress={() => router.push(mesAccesHref(eventId, { tab: 'guests' }) as never)}
        />
      </View>
    );
  }

  return (
    <>
      <Text style={styles.status}>
        {guests.length} inscrit{guests.length > 1 ? 's' : ''}
        {remaining > 0 ? ` · ${remaining} place${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''}` : ''}
        {mission.progressLine ? ` · ${mission.progressLine}` : ''}
      </Text>

      <AddGuestPanel eventId={eventId} onAdded={refreshGuests} compact registerOnly />

      {guests.length > 0 ? (
        <GuestListPanel guests={guests} quiet={guests.length < 8} />
      ) : null}
    </>
  );
}

const styles = createThemedStyles(() => ({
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
  status: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
}));
