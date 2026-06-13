import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { ParticipantRoleCard } from '@/components/create/ParticipantRoleCard';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
import { CtaButton } from '@/components/ux/CtaButton';
import {
  cloneParticipantRoles,
  loadParticipantRolesFromEvent,
  participantTotals,
  patchAccessRole,
  TEAM_ACCESS_TYPES,
  type AccessTypeItem,
} from '@/lib/access-types';
import { saveEventAccessGroupConfig } from '@/services/experience.service';
import { formatAccessSaveError } from '@/lib/format-access-save-error';
import { colors, fonts, spacing } from '@/constants/theme';

type Props = {
  eventId: string;
  compact?: boolean;
  onSaved?: () => void;
};

function formatSaveError(e: unknown): string {
  return formatAccessSaveError(e);
}

/** Grille Staff / Scanner / Sécurité… — nombre de badges souhaités par rôle. */
export function TeamBadgeCapacityPanel({ eventId, compact, onSaved }: Props) {
  const queryClient = useQueryClient();
  const [roles, setRoles] = useState<AccessTypeItem[]>(() => cloneParticipantRoles());
  const [busy, setBusy] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  useEffect(() => {
    if (rolesQuery.data) setRoles(rolesQuery.data);
  }, [rolesQuery.data]);

  const teamRoles = TEAM_ACCESS_TYPES.map((template) => {
    const saved = roles.find((r) => r.code === template.code);
    return saved ? { ...template, ...saved } : { ...template };
  });

  const teamTotal = participantTotals(roles).teamTotal;

  function updateTeamRole(code: string, patch: { quantity?: number }) {
    setRoles((prev) => patchAccessRole(prev, code, patch));
  }

  async function onSave() {
    if (teamTotal <= 0) {
      Alert.alert('Badges', 'Activez au moins un rôle équipe avec une quantité.');
      return;
    }

    setBusy(true);
    try {
      await saveEventAccessGroupConfig(eventId, 'team', roles);
      void queryClient.invalidateQueries({ queryKey: ['hub-participants', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['hub-badges', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['event-access-roles', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['event-team-members', eventId] });
      onSaved?.();
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2500);
      Alert.alert('Badges enregistrés', `${teamTotal} badge${teamTotal > 1 ? 's' : ''} enregistré${teamTotal > 1 ? 's' : ''}.`);
    } catch (e) {
      Alert.alert('Erreur', formatSaveError(e));
    } finally {
      setBusy(false);
    }
  }

  const loadFailed = rolesQuery.isError;

  return (
    <HubModuleShell
      title={`Équipe terrain · ${teamTotal} badge${teamTotal > 1 ? 's' : ''}`}
      isEmpty={false}
    >
      {!compact ? (
        <Text style={styles.hint}>
          Choisissez le nombre de badges par rôle, puis appuyez sur Enregistrer.
        </Text>
      ) : (
        <Text style={styles.hint}>
          Ajustez les quantités puis enregistrez — les changements ne sont pas automatiques.
        </Text>
      )}
      {loadFailed ? (
        <Text style={styles.error}>
          Impossible de charger la config actuelle. Réessayez ou vérifiez votre connexion.
        </Text>
      ) : null}
      {savedFlash ? <Text style={styles.saved}>Enregistré</Text> : null}
      <View style={styles.grid}>
        {teamRoles.map((role) => (
          <ParticipantRoleCard
            key={role.code}
            role={role}
            onActivate={() =>
              updateTeamRole(role.code, { quantity: role.defaultQty || 1 })
            }
            onIncrement={() => updateTeamRole(role.code, { quantity: role.quantity + 1 })}
            onDecrement={() =>
              updateTeamRole(role.code, { quantity: Math.max(0, role.quantity - 1) })
            }
          />
        ))}
      </View>
      <CtaButton
        label={busy ? 'Enregistrement…' : 'Enregistrer les badges'}
        variant={compact ? 'secondary' : 'primary'}
        onPress={() => void onSave()}
        disabled={busy || rolesQuery.isLoading || loadFailed}
        style={{ marginTop: spacing.sm }}
      />
    </HubModuleShell>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
    lineHeight: 18,
  },
  error: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.destructive,
    marginBottom: spacing.sm,
  },
  saved: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.success,
    marginBottom: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
});
