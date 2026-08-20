import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import { HubModuleSummary } from '@/components/event-hub/HubModuleSummary';
import { PressableClean } from '@/components/PressableClean';
import { TeamJourneyBar } from '@/components/team/TeamJourneyBar';
import { CtaButton } from '@/components/ux/CtaButton';
import { loadParticipantRolesFromEvent, participantTotals } from '@/lib/access-types';
import { buildTeamModuleSummary } from '@/lib/hub-module-copy';
import { hapticLight } from '@/lib/haptics';
import { buildTeamMission } from '@/lib/team-module-intelligence';
import { UNIVERSE_ACCENT } from '@/lib/universe-journey-copy';
import type { TeamAnnouncement, TeamDashboard, TeamMemberRow } from '@/types/event-team';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  universe: 'inviter' | 'vendre';
  dashboard: TeamDashboard | null | undefined;
  members: TeamMemberRow[];
  announcements: TeamAnnouncement[];
};

type Tile = {
  route: string;
  label: string;
  subtitle: string;
  icon: InvoraIconName;
};

export function TeamHubIndex({ eventId, universe, dashboard, members, announcements }: Props) {
  useTheme();
  const router = useRouter();
  const accent = UNIVERSE_ACCENT[universe];

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  const roles = rolesQuery.data ?? [];
  const badgesConfigured = participantTotals(roles).teamTotal;
  const activeTeamTypes = roles.filter((role) => role.group === 'team' && role.quantity > 0).length;
  const membersInvited = members.length;
  const present = dashboard?.present ?? 0;
  const totalStaff = dashboard?.totalStaff ?? membersInvited;

  const mission = useMemo(
    () =>
      buildTeamMission({
        badgesConfigured,
        activeTeamTypes,
        membersInvited,
        present,
        totalStaff,
        universe,
      }),
    [badgesConfigured, activeTeamTypes, membersInvited, present, totalStaff, universe],
  );

  const moduleSummary = useMemo(
    () =>
      buildTeamModuleSummary({
        membersInvited,
        present,
        totalStaff,
        activeScanners: dashboard?.activeScanners,
        badgesConfigured,
        phase: mission.phase,
      }),
    [membersInvited, present, totalStaff, dashboard?.activeScanners, badgesConfigured, mission.phase],
  );

  const tiles: Tile[] = [
    {
      route: 'roles',
      label: 'Rôles',
      subtitle: `${badgesConfigured} badge${badgesConfigured !== 1 ? 's' : ''}`,
      icon: 'id-card',
    },
    {
      route: 'members',
      label: 'Membres',
      subtitle: `${membersInvited} invité${membersInvited !== 1 ? 's' : ''}`,
      icon: 'people',
    },
    {
      route: 'distribute',
      label: 'Distribuer',
      subtitle: 'Liens staff · QR',
      icon: 'share-social',
    },
    {
      route: 'journal',
      label: 'Jour J',
      subtitle: `${announcements.length} info${announcements.length !== 1 ? 's' : ''}`,
      icon: 'megaphone',
    },
  ];

  function openTile(route: string) {
    hapticLight();
    router.push(`/(tabs)/evenements/${eventId}/equipe/${route}` as never);
  }

  function onMissionCta() {
    switch (mission.phase) {
      case 'configure_roles':
        openTile('roles');
        break;
      case 'add_members':
        openTile('members');
        break;
      case 'distribute_access':
        openTile('distribute');
        break;
      case 'operate':
        router.push(`/(tabs)/evenements/${eventId}/scanner-share` as never);
        break;
    }
  }

  return (
    <View style={styles.wrap}>
      <HubModuleSummary
        headline={moduleSummary.headline}
        hint={moduleSummary.hint}
        stats={moduleSummary.stats}
      />

      <View style={[styles.hero, { borderColor: `${accent}44` }]}>
        <TeamJourneyBar
          phase={mission.phase}
          accent={accent}
          badgesDone={badgesConfigured > 0}
          inviteDone={membersInvited > 0}
          distributeDone={present > 0}
          compact
        />
        <EventMissionProgress
          label={mission.progressLabel}
          line={mission.progressLine}
          pct={mission.progressPct}
          accent={accent}
        />
        <CtaButton label={mission.ctaLabel} onPress={onMissionCta} />
      </View>

      <Text style={styles.sectionLabel}>Modules équipe</Text>
      <View style={styles.grid}>
        {tiles.map((tile) => (
          <PressableClean
            key={tile.route}
            style={styles.tile}
            onPress={() => openTile(tile.route)}
            pressedOpacity={0.92}
          >
            <InvoraIcon name={tile.icon} size={20} color={accent} />
            <Text style={styles.tileTitle}>{tile.label}</Text>
            <Text style={styles.tileSub} numberOfLines={1}>
              {tile.subtitle}
            </Text>
          </PressableClean>
        ))}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingBottom: spacing.lg },
  hero: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  sectionLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    width: '48%',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 4,
    minHeight: 96,
  },
  tileTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  tileSub: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
}));
