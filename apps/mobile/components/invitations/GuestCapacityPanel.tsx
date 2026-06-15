import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { ParticipantRoleCard } from '@/components/create/ParticipantRoleCard';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
import { CtaButton } from '@/components/ux/CtaButton';
import {
  cloneParticipantRoles,
  inviterGuestRoleTemplates,
  loadParticipantRolesFromEvent,
  participantTotals,
  patchAccessRole,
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

/** Grille Standard / VIP / Presse… — nombre de cartes invités par type. */
export function GuestCapacityPanel({ eventId, compact, onSaved }: Props) {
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

  const guestRoles = inviterGuestRoleTemplates().map((template) => {
    const saved = roles.find((r) => r.code === template.code);
    return saved ? { ...template, ...saved } : { ...template };
  });

  const guestTotal = participantTotals(roles).guestTotal;

  function updateGuestRole(code: string, patch: { quantity?: number }) {
    setRoles((prev) => patchAccessRole(prev, code, patch));
  }

  async function onSave() {
    if (guestTotal <= 0) {
      Alert.alert('Capacités', 'Activez au moins un type invité avec une quantité.');
      return;
    }

    setBusy(true);
    try {
      await saveEventAccessGroupConfig(eventId, 'guest', roles);
      void queryClient.invalidateQueries({ queryKey: ['hub-participants', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['hub-invitations', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['event-access-roles', eventId] });
      onSaved?.();
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2500);
      Alert.alert('Capacités enregistrées', `${guestTotal} place${guestTotal > 1 ? 's' : ''} invité${guestTotal > 1 ? 's' : ''} enregistrée${guestTotal > 1 ? 's' : ''}.`);
    } catch (e) {
      Alert.alert('Erreur', formatSaveError(e));
    } finally {
      setBusy(false);
    }
  }

  const loadFailed = rolesQuery.isError;

  return (
    <HubModuleShell
      title={compact ? 'Capacités invités' : 'Capacités par accès'}
      isEmpty={false}
    >
      {!compact ? (
        <Text style={styles.hint}>
          Définissez le nombre de cartes souhaitées par type, puis appuyez sur Enregistrer.
          L&apos;équipe terrain se configure dans Équipe &amp; badges.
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
      <Text style={styles.section}>
        Invités · {guestTotal} place{guestTotal > 1 ? 's' : ''}
      </Text>
      <View style={styles.grid}>
        {guestRoles.map((role) => (
          <ParticipantRoleCard
            key={role.code}
            role={role}
            onActivate={() =>
              updateGuestRole(role.code, { quantity: role.defaultQty || 1 })
            }
            onIncrement={() => updateGuestRole(role.code, { quantity: role.quantity + 1 })}
            onDecrement={() =>
              updateGuestRole(role.code, { quantity: Math.max(0, role.quantity - 1) })
            }
          />
        ))}
      </View>
      <CtaButton
        label={busy ? 'Enregistrement…' : 'Enregistrer les capacités'}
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
  section: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
});
