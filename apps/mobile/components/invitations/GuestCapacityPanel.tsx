import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AccessConfigSection } from '@/components/create/AccessConfigSection';
import {
  CreateAccessAddSheet,
  type AccessCatalogBatchEntry,
} from '@/components/create/CreateAccessAddSheet';
import { ParticipantRoleCard } from '@/components/create/ParticipantRoleCard';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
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
import type { CreateAccessItem } from '@/lib/create-access-flow';
import { saveEventAccessGroupConfig } from '@/services/experience.service';
import {
  creditHoldSucceeded,
  creditHoldUserMessage,
  reserveEventCredits,
} from '@/services/credit-reservation.service';
import { fetchHubEventSettings } from '@/services/hub-operations.service';
import { formatAccessSaveError } from '@/lib/format-access-save-error';
import { formatCredits } from '@/lib/invora-credits';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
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
  const [addOpen, setAddOpen] = useState(false);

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

  const inactiveTemplates = allowedGuestTemplates.filter((t) => !configuredCodes.has(t.code));

  const batchCatalogItems: CreateAccessItem[] = inactiveTemplates.map((t) => ({
    code: t.code,
    name: t.label,
    custom: false,
    enabled: false,
    quota: 0,
    price: 0,
  }));

  const guestRoles = configuredGuests.map((saved) => {
    const template = allowedGuestTemplates.find((t) => t.code === saved.code);
    return template ? { ...template, ...saved, group: 'guest' as const } : saved;
  });

  const guestTotal = guestRoles.reduce((sum, role) => sum + role.quantity, 0);
  const activeTypes = guestRoles.filter((r) => r.quantity > 0).length;

  function updateGuestRole(code: string, patch: { quantity?: number }) {
    setRoles((prev) => patchAccessRole(prev, code, patch));
  }

  function activateRole(code: string, defaultQty: number) {
    updateGuestRole(code, { quantity: defaultQty || 1 });
  }

  function activateBatch(entries: AccessCatalogBatchEntry[], defaultQty: number) {
    const qty = Math.max(1, defaultQty);
    setRoles((prev) => {
      let next = prev;
      for (const entry of entries) {
        next = patchAccessRole(next, entry.code, { quantity: qty });
      }
      return next;
    });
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

      if (!creditHoldSucceeded(reserved)) {
        const holdError = creditHoldUserMessage(reserved, guestTotal);
        Alert.alert(
          reserved.reason === 'insufficient_credits' ? 'Capacités enregistrées' : 'Crédits non bloqués',
          reserved.reason === 'insufficient_credits'
            ? `${guestTotal} place${guestTotal > 1 ? 's' : ''} enregistrée${guestTotal > 1 ? 's' : ''}, mais il manque ${formatCredits(reserved.needed ?? 0)} crédit${(reserved.needed ?? 0) > 1 ? 's' : ''} pour les cartes. Rechargez pour couvrir tous les invités.`
            : holdError ?? 'Les places sont enregistrées, mais les crédits n’ont pas été bloqués.',
          reserved.reason === 'insufficient_credits'
            ? [
                { text: 'Plus tard', style: 'cancel' },
                {
                  text: 'Recharger',
                  onPress: () => router.push('/(tabs)/compte/credits' as never),
                },
              ]
            : [{ text: 'OK' }],
        );
        return;
      }

      const heldNote =
        reserved.held != null
          ? `\nOn bloque ${formatCredits(reserved.held)} crédit${(reserved.held ?? 0) > 1 ? 's' : ''} pour ces places.`
          : '';
      Alert.alert(
        'Capacités enregistrées',
        `${guestTotal} place${guestTotal > 1 ? 's' : ''} invité${guestTotal > 1 ? 's' : ''} enregistrée${guestTotal > 1 ? 's' : ''}.${heldNote}`,
      );
    } catch (e) {
      Alert.alert('Erreur', formatSaveError(e));
    } finally {
      setBusy(false);
    }
  }

  const loadFailed = rolesQuery.isError;

  const body = (
    <>
      {loadFailed ? (
        <Text style={styles.error}>
          Impossible de charger la config actuelle. Réessayez ou vérifiez votre connexion.
        </Text>
      ) : null}
      {savedFlash ? <Text style={styles.saved}>Enregistré</Text> : null}

      {compact ? (
        <View style={styles.compactList}>
          <Text style={styles.compactTotal}>
            {guestTotal} place{guestTotal > 1 ? 's' : ''}
            {activeTypes > 0 ? ` · ${activeTypes} type${activeTypes > 1 ? 's' : ''}` : ''}
          </Text>

          {guestRoles.map((role) => (
            <ParticipantRoleCard
              key={role.code}
              role={role}
              compact
              onActivate={() => activateRole(role.code, role.defaultQty || 1)}
              onIncrement={() => updateGuestRole(role.code, { quantity: role.quantity + 1 })}
              onDecrement={() =>
                updateGuestRole(role.code, { quantity: Math.max(0, role.quantity - 1) })
              }
              onSetQuantity={(quantity) => updateGuestRole(role.code, { quantity })}
            />
          ))}

          {inactiveTemplates.length > 0 ? (
            <CtaButton
              label="Créer un ou plusieurs accès"
              variant="secondary"
              onPress={() => setAddOpen(true)}
              style={{ marginTop: spacing.sm }}
            />
          ) : null}
        </View>
      ) : (
        <>
          <Text style={styles.hint}>
            Définissez le nombre de cartes souhaitées par type, puis appuyez sur Enregistrer.
            L&apos;équipe terrain se configure dans Équipe &amp; badges.
          </Text>
          <AccessConfigSection
            title={`Invités · ${guestTotal} place${guestTotal > 1 ? 's' : ''}`}
            subtitle="Types actifs — ajustez les quantités ou ajoutez d'autres types du catalogue."
            count={activeTypes}
          >
            {guestRoles.map((role) => (
              <ParticipantRoleCard
                key={role.code}
                role={role}
                compact={compact}
                onActivate={() => updateGuestRole(role.code, { quantity: role.defaultQty || 1 })}
                onIncrement={() => updateGuestRole(role.code, { quantity: role.quantity + 1 })}
                onDecrement={() =>
                  updateGuestRole(role.code, { quantity: Math.max(0, role.quantity - 1) })
                }
                onSetQuantity={(quantity) => updateGuestRole(role.code, { quantity })}
              />
            ))}
          </AccessConfigSection>

          {inactiveTemplates.length > 0 ? (
            <CtaButton
              label="Créer un ou plusieurs accès"
              variant="secondary"
              onPress={() => setAddOpen(true)}
            />
          ) : null}
        </>
      )}

      <CtaButton
        label={busy ? 'Enregistrement…' : compact ? 'Enregistrer' : 'Enregistrer les capacités'}
        variant={compact ? 'braise' : 'primary'}
        onPress={() => void onSave()}
        disabled={busy || rolesQuery.isLoading || loadFailed}
        style={{ marginTop: spacing.sm }}
      />

      <CreateAccessAddSheet
        visible={addOpen}
        availableItems={batchCatalogItems}
        onClose={() => setAddOpen(false)}
        onAddCatalog={(index, title) => {
          const item = batchCatalogItems[index];
          if (item) activateRole(item.code, 1);
        }}
        onAddCatalogBatch={activateBatch}
        onAddCustom={(title) => {
          const match = allowedGuestTemplates.find(
            (t) => t.label.trim().toLowerCase() === title.trim().toLowerCase(),
          );
          if (match) activateRole(match.code, match.defaultQty || 1);
        }}
        showDefaultQty
        initialDefaultQty={10}
      />
    </>
  );

  if (compact) {
    return <View style={styles.compactRoot}>{body}</View>;
  }

  return (
    <HubModuleShell title="Capacités par accès" isEmpty={false}>
      {body}
    </HubModuleShell>
  );
}

const styles = createThemedStyles(() => ({
  compactRoot: {
    gap: spacing.sm,
  },
  compactList: {
    gap: spacing.xs,
  },
  compactTotal: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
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
}));
