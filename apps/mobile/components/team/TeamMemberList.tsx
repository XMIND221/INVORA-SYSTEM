import { Alert, StyleSheet, Text, View } from 'react-native';
import { Badge, type BadgeTone } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { teamMissionOptionsForCategory } from '@/lib/team-presets';
import { deactivateTeamMember, reassignTeamMember } from '@/services/event-team.service';
import {
  TEAM_STATUS_LABELS,
  type TeamMemberRow,
  type TeamMemberStatus,
} from '@/types/event-team';
import { colors, fonts, radius, spacing, typography,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  members: TeamMemberRow[];
  categorySlug?: string;
  onChanged?: () => void;
  embedded?: boolean;
  limit?: number;
  /** Liste épurée — pas de groupes ni boutons par membre */
  simple?: boolean;
  readOnly?: boolean;
};

const STATUS_ORDER: TeamMemberStatus[] = ['active', 'invited', 'on_break', 'offline', 'departed', 'inactive'];

const STATUS_TONES: Partial<Record<TeamMemberStatus, BadgeTone>> = {
  active: 'success',
  invited: 'warning',
  on_break: 'pro',
  offline: 'neutral',
  departed: 'neutral',
  inactive: 'error',
};

const GROUP_LABELS: Partial<Record<TeamMemberStatus, string>> = {
  active: 'Présents',
  invited: 'En attente',
  on_break: 'En pause',
  offline: 'Hors ligne',
  departed: 'Partis',
  inactive: 'Inactifs',
};

function groupMembers(members: TeamMemberRow[]) {
  const groups = new Map<TeamMemberStatus, TeamMemberRow[]>();
  for (const member of members) {
    const list = groups.get(member.memberStatus) ?? [];
    list.push(member);
    groups.set(member.memberStatus, list);
  }
  return STATUS_ORDER.filter((status) => (groups.get(status)?.length ?? 0) > 0).map((status) => ({
    status,
    label: GROUP_LABELS[status] ?? TEAM_STATUS_LABELS[status],
    members: groups.get(status) ?? [],
  }));
}

export function TeamMemberList({ members, categorySlug, onChanged, embedded, limit, simple, readOnly }: Props) {
  useTheme();
  const hiddenCount = limit && members.length > limit ? members.length - limit : 0;
  const visibleMembers = limit ? members.slice(0, limit) : members;

  if (!members.length) {
    return (
      <Text style={styles.empty}>
        Aucun membre — ajoutez un scanner ou co-organisateur.
      </Text>
    );
  }

  if (simple) {
    return (
      <View style={[styles.wrap, embedded && styles.embedded]}>
        {visibleMembers.map((member) => (
          <View key={member.id} style={styles.simpleRow}>
            <View style={styles.simpleBody}>
              <Text style={styles.name}>{member.displayName ?? 'Sans nom'}</Text>
              <Text style={styles.meta}>{member.missionLabel}</Text>
            </View>
            <Badge
              label={TEAM_STATUS_LABELS[member.memberStatus]}
              tone={STATUS_TONES[member.memberStatus] ?? 'neutral'}
            />
          </View>
        ))}
        {hiddenCount > 0 ? (
          <Text style={styles.moreHint}>+ {hiddenCount} autre{hiddenCount > 1 ? 's' : ''}</Text>
        ) : null}
      </View>
    );
  }

  const displayGroups = groupMembers(visibleMembers);

  async function onReassign(member: TeamMemberRow) {
    const options = teamMissionOptionsForCategory(categorySlug);
    const currentIdx = options.findIndex((option) => option.mission === member.mission);
    const next = options[(currentIdx + 1) % options.length] ?? options[0];
    if (!next) return;
    try {
      await reassignTeamMember({ memberId: member.id, mission: next.mission });
      onChanged?.();
      Alert.alert('Mission mise à jour', `${member.displayName ?? 'Membre'} → ${next.label}`);
    } catch (error) {
      Alert.alert('Réassignation', error instanceof Error ? error.message : 'Erreur');
    }
  }

  async function onRemove(member: TeamMemberRow) {
    Alert.alert(
      'Retirer du staff',
      `Retirer ${member.displayName ?? 'ce membre'} de l'équipe ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Retirer',
          style: 'destructive',
          onPress: () => {
            void deactivateTeamMember(member.id)
              .then(() => onChanged?.())
              .catch((error) => Alert.alert('Erreur', error instanceof Error ? error.message : 'Erreur'));
          },
        },
      ],
    );
  }

  return (
    <View style={[styles.wrap, embedded && styles.embedded]}>
      {displayGroups.map((group) => (
        <View key={group.status} style={styles.group}>
          <Text style={styles.groupTitle}>
            {group.label} · {group.members.length}
          </Text>
          {group.members.map((member) => (
            <SurfaceCard key={member.id} elevated style={styles.card}>
              <View style={styles.header}>
                <View style={styles.nameBlock}>
                  <Text style={styles.name}>{member.displayName ?? 'Sans nom'}</Text>
                  <Text style={styles.meta}>
                    {member.missionLabel}
                    {member.teamLabel ? ` · ${member.teamLabel}` : ''}
                  </Text>
                </View>
                <Badge
                  label={TEAM_STATUS_LABELS[member.memberStatus]}
                  tone={STATUS_TONES[member.memberStatus] ?? 'neutral'}
                />
              </View>

              {member.badgeReference ? (
                <Text style={styles.badgeRef}>Badge {member.badgeReference}</Text>
              ) : null}
              {member.nextShift ? (
                <Text style={styles.shift}>
                  Poste {member.nextShift.postLabel} ·{' '}
                  {new Date(member.nextShift.startsAt).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              ) : null}
              {member.phone ? <Text style={styles.contact}>{member.phone}</Text> : null}

              {!readOnly ? (
              <View style={styles.actions}>
                <CtaButton
                  label="Changer rôle"
                  variant="secondary"
                  onPress={() => void onReassign(member)}
                  style={styles.btn}
                />
                <CtaButton
                  label="Retirer"
                  variant="secondary"
                  onPress={() => void onRemove(member)}
                  style={styles.btn}
                />
              </View>
              ) : null}
            </SurfaceCard>
          ))}
        </View>
      ))}
      {hiddenCount > 0 ? (
        <Text style={styles.moreHint}>+ {hiddenCount} autre{hiddenCount > 1 ? 's' : ''} membre{hiddenCount > 1 ? 's' : ''}</Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  embedded: { marginTop: 0 },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  group: { gap: spacing.sm },
  groupTitle: {
    ...typography.eyebrow,
  },
  card: {
    gap: spacing.xs,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  nameBlock: { flex: 1, minWidth: 0 },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.textPrimary },
  meta: { marginTop: 2, fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  badgeRef: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },
  shift: { fontFamily: fonts.sans, fontSize: 12, color: colors.textPrimary },
  contact: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xs },
  btn: { flex: 1 },
  moreHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.xs,
  },
  simpleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  simpleBody: { flex: 1, gap: 2 },
}));
