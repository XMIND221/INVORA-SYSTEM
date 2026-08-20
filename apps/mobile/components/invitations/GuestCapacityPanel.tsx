import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { AccessConfigSection } from '@/components/create/AccessConfigSection';
import { ParticipantRoleCard } from '@/components/create/ParticipantRoleCard';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import {
  activeGuestRoles,
  cloneParticipantRoles,
  loadParticipantRolesFromEvent,
  patchAccessRole,
  type AccessTypeItem,
} from '@/lib/access-types';
import { guestRolesForCategory } from '@/lib/category-access-profiles';
import { normalizeCategorySlug, type CreativeCategorySlug } from '@/lib/creative-categories';
import { saveEventAccessGroupConfig } from '@/services/experience.service';
import { reserveEventCredits } from '@/services/credit-reservation.service';
import { fetchHubEventSettings } from '@/services/hub-operations.service';
import { formatAccessSaveError } from '@/lib/format-access-save-error';
import { formatCredits } from '@/lib/invora-credits';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useRouter } from 'expo-router';

type Props = {
  eventId: string;
  categorySlug?: CreativeCategorySlug | string | null;
  compact?: boolean;
  onSaved?: () => void;
};

function formatSaveError(e: unknown): string {
  return formatAccessSaveError(e);
}

/** Capacités invités — filtrées par sous-catégorie INVITER */
export function GuestCapacityPanel({ eventId, categorySlug, compact, onSaved }: Props) {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [roles, setRoles] = useState<AccessTypeItem[]>(() => cloneParticipantRoles());
  const [busy, setBusy] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  /** Catalogue complet visible — l'organisateur active les types voulus. */
  const [showCatalog, setShowCatalog] = useState(true);

  const settingsQuery = useQuery({
    queryKey: ['hub-settings', eventId],
    queryFn: () => fetchHubEventSettings(eventId),
    enabled: !!eventId && !categorySlug,
  });

  const resolvedCategory = normalizeCategorySlug(
    String(categorySlug ?? settingsQuery.data?.creativeCategory ?? 'entreprise'),
  );

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
  });

  useEffect(() => {
    if (rolesQuery.data) setRoles(rolesQuery.data);
  }, [rolesQuery.data]);

  const allowedGuestTemplates = guestRolesForCategory('inviter', resolvedCategory);

  const configuredGuests = activeGuestRoles(roles);
  const configuredCodes = new Set(configuredGuests.map((r) => r.code));

  const guestRoles = [
    ...configuredGuests.map((saved) => {
      const template = allowedGuestTemplates.find((t) => t.code === saved.code);
      return template ? { ...template, ...saved, group: 'guest' as const } : saved;
    }),
    ...(showCatalog
      ? allowedGuestTemplates
          .filter((t) => !configuredCodes.has(t.code))
          .map((template) => {
            const saved = roles.find((r) => r.code === template.code);
            return saved ? { ...template, ...saved, group: 'guest' as const } : { ...template };
          })
      : []),
  ];

  const guestTotal = guestRoles.reduce((sum, role) => sum + role.quantity, 0);
  const activeTypes = guestRoles.filter((r) => r.quantity > 0).length;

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
      void queryClient.invalidateQueries({ queryKey: ['invora-credit-wallet'] });
      void queryClient.invalidateQueries({ queryKey: ['distribution-credit-stats', eventId] });

      const reserved = await reserveEventCredits(eventId, guestTotal);
      onSaved?.();
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2500);

      if (!reserved.ok && reserved.reason === 'insufficient_credits') {
        Alert.alert(
          'Capacités enregistrées',
          `${guestTotal} place${guestTotal > 1 ? 's' : ''} enregistrée${guestTotal > 1 ? 's' : ''}, mais la réserve crédits est incomplète (manque ${formatCredits(reserved.needed ?? 0)}). Rechargez pour couvrir tous les claims.`,
          [
            { text: 'Plus tard', style: 'cancel' },
            {
              text: 'Recharger',
              onPress: () => router.push('/(tabs)/compte/credits' as never),
            },
          ],
        );
        return;
      }

      const heldNote =
        reserved.held != null
          ? `\nRéserve : ${formatCredits(reserved.held)} crédit${(reserved.held ?? 0) > 1 ? 's' : ''} en hold.`
          : '';
      Alert.alert(
        'Capacités enregistrées',
        `${guestTotal} place${guestTotal > 1 ? 's' : ''} invité${guestTotal > 1 ? 's' : ''} synchronisée${guestTotal > 1 ? 's' : ''} avec la réserve crédits.${heldNote}`,
      );
    } catch (e) {
      Alert.alert('Erreur', formatSaveError(e));
    } finally {
      setBusy(false);
    }
  }

  const loadFailed = rolesQuery.isError;

  return (
    <HubModuleShell title={compact ? 'Capacités invités' : 'Capacités par accès'} isEmpty={false}>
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

      <AccessConfigSection
        title={`Invités · ${guestTotal} place${guestTotal > 1 ? 's' : ''}`}
        subtitle="Tous les types sont listés — activez ceux que vous voulez (quantité > 0)."
        count={activeTypes}
      >
        {guestRoles.map((role) => (
          <ParticipantRoleCard
            key={role.code}
            role={role}
            compact={compact}
            onActivate={() => updateGuestRole(role.code, { quantity: role.defaultQty || 1 })}
            onIncrement={() => updateGuestRole(role.code, { quantity: role.quantity + 1 })}
            onDecrement={() => updateGuestRole(role.code, { quantity: Math.max(0, role.quantity - 1) })}
            onSetQuantity={(quantity) => updateGuestRole(role.code, { quantity })}
          />
        ))}
      </AccessConfigSection>

      {!showCatalog && allowedGuestTemplates.some((t) => !configuredCodes.has(t.code)) ? (
        <PressableClean
          style={styles.catalogLink}
          onPress={() => setShowCatalog(true)}
          pressedOpacity={0.85}
        >
          <Text style={styles.catalogLinkTxt}>Ajouter un type depuis le catalogue</Text>
        </PressableClean>
      ) : null}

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

const styles = createThemedStyles(() => ({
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
