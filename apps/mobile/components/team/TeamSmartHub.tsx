import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import { TeamAnnouncementsPanel } from '@/components/team/TeamAnnouncementsPanel';
import { TeamBadgeCapacityPanel } from '@/components/team/TeamBadgeCapacityPanel';
import { TeamInvitePanel } from '@/components/team/TeamInvitePanel';
import { TeamMemberList } from '@/components/team/TeamMemberList';
import { CtaButton } from '@/components/ux/CtaButton';
import { HubToggleAction } from '@/components/ux/HubToggleAction';
import { loadParticipantRolesFromEvent, participantTotals } from '@/lib/access-types';
import { buildTeamMission } from '@/lib/team-module-intelligence';
import type { TeamAnnouncement, TeamDashboard, TeamMemberRow } from '@/types/event-team';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  eventId: string;
  universe: 'inviter' | 'vendre';
  dashboard: TeamDashboard | null | undefined;
  members: TeamMemberRow[];
  announcements: TeamAnnouncement[];
  onRefresh: () => void;
};

export function TeamSmartHub({
  eventId,
  universe,
  dashboard,
  members,
  announcements,
  onRefresh,
}: Props) {
  const router = useRouter();
  const [showBadges, setShowBadges] = useState(false);
  const [showAnnouncements, setShowAnnouncements] = useState(false);

  const accent = universe === 'vendre' ? '#3B82F6' : '#D4AF37';

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  const roles = rolesQuery.data ?? [];
  const badgesConfigured = participantTotals(roles).teamTotal;
  const activeTeamTypes = roles.filter((r) => r.group === 'team' && r.quantity > 0).length;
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
  const badgesOpen = phase === 'configure_badges' || showBadges;
  const showInvite = phase === 'invite_staff';
  const showOperate = phase === 'operate';

  function onMissionCta() {
    switch (phase) {
      case 'configure_badges':
        setShowBadges(true);
        break;
      case 'invite_staff':
        setShowBadges(false);
        break;
      case 'operate':
        router.push(`/(tabs)/evenements/${eventId}/scanner-share` as never);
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
          accent={accent}
        />

        <CtaButton
          label={mission.ctaLabel}
          variant="primary"
          onPress={onMissionCta}
          style={{ marginTop: spacing.xs }}
        />

        {phase !== 'configure_badges' ? (
          <HubToggleAction
            label="Modifier les badges"
            summary={mission.badgeSummary}
            expanded={showBadges}
            onPress={() => setShowBadges((v) => !v)}
            icon="id-card-outline"
            accent={accent}
          />
        ) : null}
      </View>

      {badgesOpen ? (
        <TeamBadgeCapacityPanel eventId={eventId} compact onSaved={onRefresh} />
      ) : null}

      {showInvite ? <TeamInvitePanel eventId={eventId} onInvited={onRefresh} /> : null}

      {showOperate && totalStaff > 0 ? (
        <View style={styles.operate}>
          <HubStatRow>
            <HubStatPair label="Présents" value={String(present)} />
            <HubStatPair label="Effectif" value={String(totalStaff)} />
            <HubStatPair label="Scanners" value={String(dashboard?.activeScanners ?? 0)} />
          </HubStatRow>
        </View>
      ) : null}

      {membersInvited > 0 ? (
        <TeamMemberList members={members} onChanged={onRefresh} />
      ) : null}

      {announcements.length > 0 ? (
        <>
          <HubToggleAction
            label="Annonces équipe"
            summary={`${announcements.length} message${announcements.length > 1 ? 's' : ''}`}
            expanded={showAnnouncements}
            onPress={() => setShowAnnouncements((v) => !v)}
            icon="megaphone-outline"
            accent={accent}
          />
          {showAnnouncements ? (
            <TeamAnnouncementsPanel
              eventId={eventId}
              announcements={announcements}
              onCreated={onRefresh}
            />
          ) : null}
        </>
      ) : (
        <TeamAnnouncementsPanel
          eventId={eventId}
          announcements={announcements}
          onCreated={onRefresh}
        />
      )}

      {phase === 'operate' ? null : (
        <CtaButton
          label="Accès scanner équipe"
          variant="secondary"
          onPress={() => router.push(`/(tabs)/evenements/${eventId}/scanner-share` as never)}
          style={{ marginTop: spacing.md, marginBottom: spacing.lg }}
        />
      )}
    </>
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
  operate: { marginBottom: spacing.md },
});
