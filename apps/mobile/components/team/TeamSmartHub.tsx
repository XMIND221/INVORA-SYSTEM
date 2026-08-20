import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import { PressableClean } from '@/components/PressableClean';
import { buildTeamModuleSummary } from '@/lib/hub-module-copy';
import { TeamAnnouncementsPanel } from '@/components/team/TeamAnnouncementsPanel';
import { TeamBadgeCapacityPanel } from '@/components/team/TeamBadgeCapacityPanel';
import { TeamInvitePanel } from '@/components/team/TeamInvitePanel';
import { TeamJourneyBar } from '@/components/team/TeamJourneyBar';
import { TeamMemberList } from '@/components/team/TeamMemberList';
import { TeamOperatePanel } from '@/components/team/TeamOperatePanel';
import { CtaButton } from '@/components/ux/CtaButton';
import { loadParticipantRolesFromEvent, participantTotals } from '@/lib/access-types';
import { buildTeamMission } from '@/lib/team-module-intelligence';
import { UNIVERSE_ACCENT } from '@/lib/universe-journey-copy';
import { hapticLight } from '@/lib/haptics';
import type { TeamAnnouncement, TeamDashboard, TeamMemberRow } from '@/types/event-team';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';

type PanelId = 'badges' | 'invite' | 'members' | 'live' | 'announcements';

type Props = {
  eventId: string;
  universe: 'inviter' | 'vendre';
  dashboard: TeamDashboard | null | undefined;
  members: TeamMemberRow[];
  announcements: TeamAnnouncement[];
  onRefresh: () => void;
};

type QuickNavItem = {
  id: PanelId;
  label: string;
  icon: InvoraIconName;
  badge?: string;
};

export function TeamSmartHub({
  eventId,
  universe,
  dashboard,
  members,
  announcements,
  onRefresh,
}: Props) {
  useTheme();
  const router = useRouter();
  const [activePanel, setActivePanel] = useState<PanelId | null>(null);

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

  const phase = mission.phase;
  const badgesDone = badgesConfigured > 0;
  const inviteDone = membersInvited > 0;

  const moduleSummary = useMemo(
    () =>
      buildTeamModuleSummary({
        membersInvited,
        present,
        totalStaff,
        activeScanners: dashboard?.activeScanners,
        badgesConfigured,
        phase,
      }),
    [membersInvited, present, totalStaff, dashboard?.activeScanners, badgesConfigured, phase],
  );

  const quickNav: QuickNavItem[] = [
    { id: 'badges', label: 'Badges', icon: 'id-card', badge: String(badgesConfigured) },
    { id: 'invite', label: 'Inviter', icon: 'person-add', badge: membersInvited > 0 ? String(membersInvited) : undefined },
    { id: 'members', label: 'Équipe', icon: 'people', badge: membersInvited > 0 ? String(membersInvited) : undefined },
    ...(phase === 'operate' ? [{ id: 'live' as const, label: 'Live', icon: 'pulse' as const }] : []),
    {
      id: 'announcements',
      label: 'Infos',
      icon: 'megaphone',
      badge: announcements.length > 0 ? String(announcements.length) : undefined,
    },
  ];

  function togglePanel(id: PanelId) {
    hapticLight();
    setActivePanel((current) => (current === id ? null : id));
  }

  function onMissionCta() {
    switch (phase) {
      case 'configure_roles':
        setActivePanel('badges');
        break;
      case 'add_members':
        setActivePanel('invite');
        break;
      case 'distribute_access':
        router.push(`/(tabs)/evenements/${eventId}/equipe/distribute` as never);
        break;
      case 'operate':
        router.push(`/(tabs)/evenements/${eventId}/scanner-share` as never);
        break;
    }
  }

  return (
    <View style={styles.wrap}>
      <View style={[styles.hero, { borderColor: `${accent}44` }]}>
        <TeamJourneyBar
          phase={phase}
          accent={accent}
          badgesDone={badgesDone}
          inviteDone={inviteDone}
          compact
        />

        <Text style={styles.headline}>{moduleSummary.headline}</Text>
        <Text style={styles.hint} numberOfLines={2}>
          {moduleSummary.hint}
        </Text>

        <View style={styles.statsRow}>
          {moduleSummary.stats.map((stat) => (
            <View key={stat.label} style={styles.stat}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <EventMissionProgress
          label={mission.progressLabel}
          line={mission.progressLine}
          pct={mission.progressPct}
          accent={accent}
        />

        <CtaButton label={mission.ctaLabel} onPress={onMissionCta} />
      </View>

      {phase === 'operate' && dashboard && activePanel !== 'live' ? (
        <TeamOperatePanel eventId={eventId} dashboard={dashboard} accent={accent} compact />
      ) : null}

      <View style={styles.quickNav}>
        {quickNav.map((item) => {
          const active = activePanel === item.id;
          return (
            <PressableClean
              key={item.id}
              style={[styles.quickChip, active && { borderColor: accent, backgroundColor: `${accent}12` }]}
              onPress={() => togglePanel(item.id)}
              pressedOpacity={0.92}
            >
              <InvoraIcon name={item.icon} size={16} color={active ? accent : colors.mutedForeground} />
              <Text style={[styles.quickLabel, active && { color: colors.foreground }]}>{item.label}</Text>
              {item.badge ? <Text style={[styles.quickBadge, { color: accent }]}>{item.badge}</Text> : null}
            </PressableClean>
          );
        })}
      </View>

      {activePanel === 'badges' ? (
        <View style={styles.panel}>
          <TeamBadgeCapacityPanel eventId={eventId} compact embedded onSaved={onRefresh} />
        </View>
      ) : null}

      {activePanel === 'invite' ? (
        <View style={styles.panel}>
          <TeamInvitePanel eventId={eventId} onInvited={onRefresh} />
        </View>
      ) : null}

      {activePanel === 'members' ? (
        <View style={styles.panel}>
          <TeamMemberList members={members} onChanged={onRefresh} embedded limit={8} />
        </View>
      ) : null}

      {activePanel === 'live' && dashboard ? (
        <View style={styles.panel}>
          <TeamOperatePanel
            eventId={eventId}
            dashboard={dashboard}
            accent={accent}
            showOrgChart
          />
        </View>
      ) : null}

      {activePanel === 'announcements' ? (
        <View style={styles.panel}>
          <TeamAnnouncementsPanel
            eventId={eventId}
            announcements={announcements}
            onCreated={onRefresh}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm, paddingBottom: spacing.lg },
  hero: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  headline: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.foreground,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mutedForeground,
  },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1 },
  statValue: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  statLabel: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
  quickNav: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  quickLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
  quickBadge: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
  panel: { marginTop: spacing.xs },
}));
