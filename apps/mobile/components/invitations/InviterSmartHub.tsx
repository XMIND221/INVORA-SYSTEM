/**
 * @deprecated Remplacé par PreparerWorkspace + DistributionCenter. Ne pas réintégrer sans revue produit.
 */
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AddGuestPanel } from '@/components/invitations/AddGuestPanel';
import { GuestListPanel } from '@/components/invitations/GuestListPanel';
import { InviterAccessHero } from '@/components/invitations/InviterAccessHero';
import { InviterStarterPack } from '@/components/invitations/InviterStarterPack';
import { GuestCapacityPanel } from '@/components/invitations/GuestCapacityPanel';
import { HubToggleAction } from '@/components/ux/HubToggleAction';
import { activeGuestRoles, loadParticipantRolesFromEvent, participantTotals } from '@/lib/access-types';
import { buildInviterMission } from '@/lib/inviter-module-intelligence';
import { mesAccesHref } from '@/lib/mes-acces-routes';
import { listGuestAccessTypes } from '@/services/inviter-guest.service';
import type { HubInvitationsData } from '@/types/hub-operations';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const ACCENT = '#D4AF37';

type Props = {
  eventId: string;
  data: HubInvitationsData | null | undefined;
  guestsAdded: number;
  onRefresh: () => void;
};

/** Hub Invitations — configurer types & quantités uniquement. */
export function InviterSmartHub({ eventId, data, guestsAdded, onRefresh }: Props) {
  useTheme();
  const router = useRouter();
  const [showEditor, setShowEditor] = useState(false);

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  const accessTypesQuery = useQuery({
    queryKey: ['guest-access-types', eventId],
    queryFn: () => listGuestAccessTypes(eventId),
    enabled: !!eventId,
  });

  const roles = rolesQuery.data ?? [];
  const configuredPlaces = participantTotals(roles).guestTotal;
  const activeGuestTypes = roles.filter((r) => r.group === 'guest' && r.quantity > 0).length;
  const activeCodes = roles.filter((r) => r.group === 'guest' && r.quantity > 0).map((r) => r.code);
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

  const accessRows = useMemo(() => {
    const fromQuery = accessTypesQuery.data ?? [];
    if (fromQuery.length > 0) return fromQuery;
    return activeGuestRoles(roles).map((r) => ({
      code: r.code,
      label: r.label,
      configured: r.quantity,
      issued: 0,
    }));
  }, [accessTypesQuery.data, roles]);

  const phase = mission.phase;
  const editorOpen = phase === 'configure' || showEditor;

  function onPrimaryAction() {
    switch (phase) {
      case 'configure':
        setShowEditor(true);
        break;
      case 'add_guests':
        router.push(mesAccesHref(eventId, { tab: 'guests' }) as never);
        break;
      case 'distribute':
        router.push(mesAccesHref(eventId, { tab: 'distribute' }) as never);
        break;
      case 'track':
        router.push(`/(tabs)/evenements/${eventId}/statistiques` as never);
        break;
    }
  }

  function secondaryLink() {
    if (phase === 'add_guests') {
      router.push(mesAccesHref(eventId, { tab: 'guests' }) as never);
    } else if (phase === 'distribute' || (phase === 'track' && sent === 0)) {
      router.push(mesAccesHref(eventId, { tab: 'distribute' }) as never);
    } else if (phase === 'track') {
      router.push(`/(tabs)/evenements/${eventId}/statistiques` as never);
    }
  }

  const secondaryLabel =
    phase === 'add_guests'
      ? 'Invités → ajouter la liste'
      : phase === 'distribute'
        ? 'Distribution → envoyer les cartes'
        : phase === 'track' && sent > 0
          ? 'Statistiques → voir le bilan'
          : undefined;

  return (
    <>
      <InviterAccessHero
        mission={mission}
        guestTotal={configuredPlaces}
        guestsAdded={guestsAdded}
        accessRows={accessRows}
        onPrimaryAction={onPrimaryAction}
        onSecondaryLink={secondaryLabel ? secondaryLink : undefined}
        secondaryLinkLabel={secondaryLabel}
      />

      {phase === 'configure' || activeGuestTypes < 4 ? (
        <InviterStarterPack eventId={eventId} activeCodes={activeCodes} onCreated={onRefresh} />
      ) : null}

      {phase !== 'configure' ? (
        <HubToggleAction
          label="Modifier les types & quantités"
          summary={mission.capacitySummary}
          expanded={showEditor}
          onPress={() => setShowEditor((v) => !v)}
          icon="grid"
          accent={ACCENT}
        />
      ) : null}

      {editorOpen ? (
        <GuestCapacityPanel eventId={eventId} compact onSaved={onRefresh} />
      ) : null}

      <View style={styles.typesPreview}>
        <Text style={styles.typesTitle}>Vos types configurés</Text>
        {accessRows
          .filter((r) => r.configured > 0)
          .map((row) => (
            <Text key={row.code} style={styles.typeLine}>
              {row.label} · {row.configured} place{row.configured > 1 ? 's' : ''}
              {row.issued > 0 ? ` · ${row.issued} assigné${row.issued > 1 ? 's' : ''}` : ''}
            </Text>
          ))}
        {activeGuestTypes === 0 ? (
          <Text style={styles.typeEmpty}>Aucun type configuré — utilisez le pack de démarrage.</Text>
        ) : null}
      </View>
    </>
  );
}

const styles = createThemedStyles(() => ({
  typesPreview: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  typesTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.xs,
  },
  typeLine: { fontFamily: fonts.sans, fontSize: 14, color: colors.foreground },
  typeEmpty: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
}));
