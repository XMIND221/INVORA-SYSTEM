import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TeamBadgeCapacityPanel } from '@/components/team/TeamBadgeCapacityPanel';
import { TeamInvitePanel } from '@/components/team/TeamInvitePanel';
import { TeamMemberList } from '@/components/team/TeamMemberList';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { loadParticipantRolesFromEvent } from '@/lib/access-types';
import { equipeBadgeRows, equipeTotals } from '@/lib/equipe-hub';
import { hapticLight } from '@/lib/haptics';
import { listTeamMembersSafe } from '@/services/event-team.service';
import type { TeamMission } from '@/types/event-team';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  categorySlug?: string;
  onRefresh: () => void;
  /** Masque le raccourci Jour J Mother Card (espace établissement). */
  hideJourJLink?: boolean;
};

export function EquipeWorkspace({ eventId, categorySlug, onRefresh, hideJourJLink }: Props) {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showBadges, setShowBadges] = useState(false);
  const [selectedMission, setSelectedMission] = useState<TeamMission | undefined>();

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  const membersQuery = useQuery({
    queryKey: ['team-members', eventId],
    queryFn: () => listTeamMembersSafe(eventId),
    enabled: !!eventId,
  });

  const members = membersQuery.data ?? [];
  const rows = useMemo(
    () => equipeBadgeRows(rolesQuery.data ?? [], members),
    [rolesQuery.data, members],
  );
  const totals = useMemo(() => equipeTotals(rows, members), [rows, members]);

  function afterChange() {
    onRefresh();
    void queryClient.invalidateQueries({ queryKey: ['team-members', eventId] });
    void queryClient.invalidateQueries({ queryKey: ['event-access-roles', eventId] });
    void membersQuery.refetch();
    void rolesQuery.refetch();
  }

  function openJourJ() {
    hapticLight();
    router.push(`/(tabs)/evenements/${eventId}/jour-j` as never);
  }

  function selectBadge(mission?: TeamMission) {
    hapticLight();
    setSelectedMission(mission);
  }

  return (
    <View style={styles.wrap}>
      <SectionHeader
        eyebrow="Équipe"
        title="Rôles terrain"
        titleVariant="braise"
        monoEyebrow
        description={
          hideJourJLink
            ? 'Enregistrez scanners, accueil et coordination pour votre établissement.'
            : 'Configurés à la création — enregistrez scanners, accueil et coordination ici.'
        }
      />

      {totals.registered > 0 ? (
        <Text style={styles.count}>
          {totals.registered} membre{totals.registered !== 1 ? 's' : ''} enregistré
          {totals.registered !== 1 ? 's' : ''}
        </Text>
      ) : null}

      {rows.length === 0 ? (
        <SurfaceCard elevated style={styles.empty}>
          <Text style={styles.emptyTitle}>Aucun badge configuré</Text>
          <PressableClean
            style={styles.emptyBtn}
            onPress={() => setShowBadges(true)}
            pressedOpacity={0.9}
          >
            <Text style={styles.emptyBtnTxt}>Définir les rôles</Text>
          </PressableClean>
        </SurfaceCard>
      ) : (
        <View style={styles.list}>
          {rows.map((row) => (
            <PressableClean
              key={row.code}
              style={[
                styles.row,
                selectedMission && row.defaultMission === selectedMission && styles.rowSelected,
              ]}
              onPress={() => selectBadge(row.defaultMission)}
              pressedOpacity={0.92}
            >
              <View style={[styles.dot, { backgroundColor: row.accent }]} />
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{row.label}</Text>
                <Text style={styles.rowMeta}>
                  {row.registered} enregistré{row.registered !== 1 ? 's' : ''} · quota {row.configured}
                </Text>
              </View>
              <InvoraIcon name="chevron-forward" size={16} color={colors.textMuted} />
            </PressableClean>
          ))}
        </View>
      )}

      <PressableClean
        style={styles.quotaLink}
        onPress={() => setShowBadges((v) => !v)}
        pressedOpacity={0.85}
      >
        <Text style={styles.quotaLinkTxt}>
          {showBadges ? 'Masquer les badges' : 'Ajuster les quotas badges'}
        </Text>
      </PressableClean>

      {showBadges ? (
        <TeamBadgeCapacityPanel
          eventId={eventId}
          categorySlug={categorySlug}
          compact
          embedded
          onSaved={afterChange}
        />
      ) : null}

      <View style={styles.section}>
        <SectionHeader
          eyebrow="Équipe"
          title="Ajouter un membre"
          titleVariant="braise"
          monoEyebrow
        />
        <TeamInvitePanel
          eventId={eventId}
          categorySlug={categorySlug}
          defaultMission={selectedMission}
          registerOnly
          compact
          simple
          onInvited={afterChange}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader
          eyebrow="Équipe"
          title="Membres enregistrés"
          titleVariant="braise"
          monoEyebrow
        />
        {members.length > 0 ? (
          <TeamMemberList
            members={members}
            categorySlug={categorySlug}
            simple
            embedded
            onChanged={afterChange}
          />
        ) : (
          <Text style={styles.emptyList}>Aucun membre — commencez par un scanner ou coordinateur.</Text>
        )}
      </View>

      {!hideJourJLink ? (
        <PressableClean style={styles.jourJRow} onPress={openJourJ} pressedOpacity={0.92}>
          <InvoraIcon name="qr-code" size={18} color={colors.accentSecondary} />
          <View style={styles.jourJBody}>
            <Text style={styles.jourJTitle}>Jour J · Scanner</Text>
            <Text style={styles.jourJMeta}>Équiper les postes et suivre les entrées</Text>
          </View>
          <InvoraIcon name="chevron-forward" size={16} color={colors.textMuted} />
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingBottom: spacing.lg },
  count: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  list: { gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  rowSelected: {
    borderColor: `${colors.accentSecondary}66`,
    backgroundColor: colors.accent2Subtle,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  rowBody: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  rowMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  quotaLink: { alignItems: 'center', paddingVertical: spacing.xs },
  quotaLinkTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textSecondary },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  emptyBtn: {
    paddingVertical: 8,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.accent2Subtle,
  },
  emptyBtnTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accent2Text },
  section: { gap: spacing.sm },
  emptyList: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  jourJRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  jourJBody: { flex: 1, gap: 2 },
  jourJTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  jourJMeta: { fontFamily: fonts.sans, fontSize: 11, color: colors.textSecondary },
}));
