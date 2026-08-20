import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AccessConfigSection } from '@/components/create/AccessConfigSection';
import { ParticipantRoleCard } from '@/components/create/ParticipantRoleCard';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import {
  activeTeamRoles,
  cloneParticipantRoles,
  loadParticipantRolesFromEvent,
  participantTotals,
  patchAccessRole,
  TEAM_ACCESS_TYPES,
  type AccessTypeItem,
} from '@/lib/access-types';
import { saveEventAccessGroupConfig } from '@/services/experience.service';
import { formatAccessSaveError } from '@/lib/format-access-save-error';
import { teamCodesForCategory, teamPanelTitleForCategory, teamRoleLabelForCategory } from '@/lib/team-presets';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  categorySlug?: string;
  compact?: boolean;
  embedded?: boolean;
  onSaved?: () => void;
};

function formatSaveError(e: unknown): string {
  return formatAccessSaveError(e);
}

/** Badges équipe — Staff, Scanner, Sécurité… (liste lisible, pas grille icônes). */
export function TeamBadgeCapacityPanel({ eventId, categorySlug, compact, embedded, onSaved }: Props) {
  useTheme();
  const queryClient = useQueryClient();
  const [roles, setRoles] = useState<AccessTypeItem[]>(() => cloneParticipantRoles());
  const [busy, setBusy] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  useEffect(() => {
    if (rolesQuery.data) setRoles(rolesQuery.data);
  }, [rolesQuery.data]);

  const allowedCodes = useMemo(() => new Set(teamCodesForCategory(categorySlug)), [categorySlug]);

  const configuredTeam = activeTeamRoles(roles).map((saved) => {
    const template = TEAM_ACCESS_TYPES.find((t) => t.code === saved.code);
    const merged = template ? { ...template, ...saved } : saved;
    return {
      ...merged,
      label: teamRoleLabelForCategory(merged.code, categorySlug, merged.label),
    };
  });
  const configuredCodes = new Set(configuredTeam.map((r) => r.code));

  const catalogTemplates = TEAM_ACCESS_TYPES.filter((template) => allowedCodes.has(template.code))
    .map((template) => {
      const saved = roles.find((role) => role.code === template.code);
      const merged = saved ? { ...template, ...saved } : { ...template };
      return {
        ...merged,
        label: teamRoleLabelForCategory(merged.code, categorySlug, merged.label),
      };
    })
    .filter((t) => !configuredCodes.has(t.code));

  const teamRoles = [
    ...configuredTeam,
    ...(showCatalog ? catalogTemplates : []),
  ];

  const teamTotal = participantTotals(roles).teamTotal;
  const activeTypes = configuredTeam.length;

  function updateTeamRole(code: string, patch: { quantity?: number }) {
    setRoles((prev) => patchAccessRole(prev, code, patch));
  }

  async function onSave() {
    if (teamTotal <= 0) {
      Alert.alert('Badges', 'Activez au moins un rôle avec une quantité.');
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
      Alert.alert('Badges enregistrés', `${teamTotal} badge${teamTotal > 1 ? 's' : ''} staff enregistré${teamTotal > 1 ? 's' : ''}.`);
    } catch (e) {
      Alert.alert('Erreur', formatSaveError(e));
    } finally {
      setBusy(false);
    }
  }

  const loadFailed = rolesQuery.isError;

  const content = (
    <>
      <Text style={styles.hint}>
        {teamPanelTitleForCategory(categorySlug)} — ajustez les quotas puis enregistrez.
      </Text>
      {loadFailed ? (
        <Text style={styles.error}>
          Impossible de charger la config actuelle. Réessayez ou vérifiez votre connexion.
        </Text>
      ) : null}
      {savedFlash ? <Text style={styles.saved}>Enregistré</Text> : null}

      <AccessConfigSection
        title={`Rôles configurés · ${teamTotal} badge${teamTotal > 1 ? 's' : ''}`}
        subtitle="Staff · Scanner · Sécurité · Médias…"
        count={activeTypes}
        accent={colors.gold}
      >
        {teamRoles.map((role) => (
          <ParticipantRoleCard
            key={role.code}
            role={role}
            compact={compact || embedded}
            onActivate={() => updateTeamRole(role.code, { quantity: role.defaultQty || 1 })}
            onIncrement={() => updateTeamRole(role.code, { quantity: role.quantity + 1 })}
            onDecrement={() => updateTeamRole(role.code, { quantity: Math.max(0, role.quantity - 1) })}
            onSetQuantity={(quantity) => updateTeamRole(role.code, { quantity })}
          />
        ))}
      </AccessConfigSection>

      {!showCatalog && catalogTemplates.length > 0 ? (
        <PressableClean
          style={styles.catalogLink}
          onPress={() => setShowCatalog(true)}
          pressedOpacity={0.85}
        >
          <Text style={styles.catalogLinkTxt}>Ajouter un rôle depuis le catalogue</Text>
        </PressableClean>
      ) : null}

      <CtaButton
        label={busy ? 'Enregistrement…' : 'Enregistrer les badges'}
        variant={compact || embedded ? 'secondary' : 'primary'}
        onPress={() => void onSave()}
        disabled={busy || rolesQuery.isLoading || loadFailed}
        style={{ marginTop: spacing.sm }}
      />
    </>
  );

  if (embedded) {
    return <View style={styles.embedded}>{content}</View>;
  }

  return (
    <HubModuleShell
      title={`Équipe terrain · ${teamTotal} badge${teamTotal > 1 ? 's' : ''}`}
      isEmpty={false}
    >
      {content}
    </HubModuleShell>
  );
}

const styles = createThemedStyles(() => ({
  embedded: { gap: spacing.xs },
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
  catalogLink: { alignItems: 'center', paddingVertical: spacing.xs },
  catalogLinkTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
  },
}));
