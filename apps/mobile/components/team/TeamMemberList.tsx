import { Alert, StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { deactivateTeamMember, reassignTeamMember } from '@/services/event-team.service';
import {
  TEAM_MISSION_OPTIONS,
  TEAM_STATUS_LABELS,
  type TeamMemberRow,
} from '@/types/event-team';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  members: TeamMemberRow[];
  onChanged?: () => void;
};

export function TeamMemberList({ members, onChanged }: Props) {
  if (!members.length) {
    return <Text style={styles.empty}>Aucun membre pour le moment. Invitez votre première personne.</Text>;
  }

  async function onReassign(member: TeamMemberRow) {
    const currentIdx = TEAM_MISSION_OPTIONS.findIndex((m) => m.mission === member.mission);
    const next = TEAM_MISSION_OPTIONS[(currentIdx + 1) % TEAM_MISSION_OPTIONS.length];
    try {
      await reassignTeamMember({ memberId: member.id, mission: next.mission });
      onChanged?.();
      Alert.alert('Réassigné', `${member.displayName ?? 'Membre'} → ${next.label}`);
    } catch (e) {
      Alert.alert('Réassignation', e instanceof Error ? e.message : 'Erreur');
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
              .catch((e) => Alert.alert('Erreur', e instanceof Error ? e.message : 'Erreur'));
          },
        },
      ],
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Équipe ({members.length})</Text>
      {members.map((member) => (
        <View key={member.id} style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.name}>{member.displayName ?? 'Sans nom'}</Text>
            <Text style={styles.status}>{TEAM_STATUS_LABELS[member.memberStatus]}</Text>
          </View>
          <Text style={styles.meta}>{member.missionLabel} · {member.teamLabel ?? '—'}</Text>
          {member.phone ? <Text style={styles.meta}>{member.phone}</Text> : null}
          {member.badgeReference ? (
            <Text style={styles.badgeRef}>Badge · {member.badgeReference}</Text>
          ) : null}
          {member.nextShift ? (
            <Text style={styles.shift}>
              Prochain poste : {member.nextShift.postLabel} ·{' '}
              {new Date(member.nextShift.startsAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          ) : null}
          <View style={styles.actions}>
            <CtaButton
              label="Réassigner"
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
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.lg },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.text,
    flex: 1,
  },
  status: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.primary,
  },
  meta: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
  },
  shift: {
    marginTop: spacing.xs,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.text,
  },
  badgeRef: {
    marginTop: 4,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.primary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  btn: { flex: 1 },
});
