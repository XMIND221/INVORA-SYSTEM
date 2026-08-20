import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { AddGuestPanel } from '@/components/invitations/AddGuestPanel';
import { GuestCapacityPanel } from '@/components/invitations/GuestCapacityPanel';
import { GuestListPanel } from '@/components/invitations/GuestListPanel';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import type { MesAccesRow } from '@/lib/mes-acces-hub';
import { hapticLight, hapticSelection, hapticSuccess } from '@/lib/haptics';
import { listEventGuests } from '@/services/inviter-guest.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  eventTitle: string;
  rows: MesAccesRow[];
  categorySlug?: string;
  onRefresh: () => void;
};

/**
 * Invités — 1) types 2) ajouter 3) distribuer.
 */
export function AccesIntelligentHub({
  eventId,
  eventTitle: _eventTitle,
  rows,
  categorySlug,
  onRefresh,
}: Props) {
  useTheme();
  const router = useRouter();
  const [selectedCode, setSelectedCode] = useState<string | null>(rows[0]?.code ?? null);
  const [showQuotas, setShowQuotas] = useState(rows.length === 0);

  useEffect(() => {
    if (rows.length === 0) {
      setSelectedCode(null);
      setShowQuotas(true);
      return;
    }
    if (!selectedCode || !rows.some((r) => r.code === selectedCode)) {
      setSelectedCode(rows[0].code);
    }
  }, [rows, selectedCode]);

  const selected = useMemo(
    () => rows.find((r) => r.code === selectedCode) ?? null,
    [rows, selectedCode],
  );

  const guestsQuery = useQuery({
    queryKey: ['event-guests', eventId],
    queryFn: () => listEventGuests(eventId),
    enabled: !!eventId,
  });

  const guests = guestsQuery.data ?? [];
  const guestsForType = useMemo(() => {
    if (!selected) return [];
    const code = selected.code.toLowerCase();
    return guests.filter((g) => g.accessTypeCode.toLowerCase() === code);
  }, [guests, selected]);

  const totals = useMemo(() => {
    const issued = rows.reduce((s, r) => s + r.issued, 0);
    const sent = rows.reduce((s, r) => s + r.sent, 0);
    return {
      issued,
      toSend: Math.max(0, issued - sent),
    };
  }, [rows]);

  function selectType(code: string) {
    hapticSelection();
    setSelectedCode(code);
    setShowQuotas(false);
  }

  function refreshAll() {
    onRefresh();
    void guestsQuery.refetch();
  }

  function onGuestAdded() {
    hapticSuccess();
    refreshAll();
  }

  function openDistribution() {
    hapticLight();
    router.push(`/(tabs)/evenements/${eventId}/${INVITER_DISTRIBUTION_ROUTE}` as never);
  }

  function openQuotas() {
    hapticLight();
    setShowQuotas(true);
  }

  const remaining = selected
    ? selected.configured > 0
      ? Math.max(0, selected.configured - selected.issued)
      : null
    : null;

  const stepHint =
    rows.length === 0
      ? 'Étape 1 — Activez au moins un type d’accès'
      : totals.issued === 0
        ? 'Étape 2 — Ajoutez vos invités'
        : totals.toSend > 0
          ? `Étape 3 — Distribuez · ${totals.toSend} à envoyer`
          : 'Invités prêts — vous pouvez encore distribuer';

  return (
    <View style={styles.wrap}>
      <Text style={styles.stepHint}>{stepHint}</Text>

      {rows.length === 0 && !showQuotas ? (
        <PressableClean style={styles.emptyType} onPress={openQuotas} pressedOpacity={0.92}>
          <InvoraIcon name="add" size={22} color={colors.goldSoft} />
          <Text style={styles.emptyTypeTitle}>Activer VIP, Presse, Standard…</Text>
          <Text style={styles.emptyTypeHint}>Choisissez les types pour cet événement</Text>
        </PressableClean>
      ) : rows.length > 0 ? (
        <View style={styles.typeBlock}>
          <View style={styles.typeHead}>
            <Text style={styles.typeHeadLabel}>Type d’accès</Text>
            <PressableClean onPress={openQuotas} pressedOpacity={0.85} hitSlop={8}>
              <Text style={styles.typeHeadLink}>Gérer les types</Text>
            </PressableClean>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.typeRail}
          >
            {rows.map((row) => {
              const on = selected?.code === row.code;
              return (
                <PressableClean
                  key={row.code}
                  style={[styles.typeTile, on && styles.typeTileOn]}
                  onPress={() => selectType(row.code)}
                  pressedOpacity={0.92}
                >
                  <Text style={[styles.typeLabel, on && styles.typeLabelOn]} numberOfLines={1}>
                    {row.label}
                  </Text>
                  <Text style={styles.typeCount}>
                    {row.issued}
                    <Text style={styles.typeCountMuted}>
                      /{row.configured > 0 ? row.configured : '∞'}
                    </Text>
                  </Text>
                </PressableClean>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {showQuotas ? (
        <SurfaceCard elevated hairline style={styles.quotaBlock}>
          <View style={styles.quotaHead}>
            <Text style={styles.quotaTitle}>Types & quotas</Text>
            {rows.length > 0 ? (
              <PressableClean onPress={() => setShowQuotas(false)} pressedOpacity={0.85}>
                <Text style={styles.quotaClose}>Fermer</Text>
              </PressableClean>
            ) : null}
          </View>
          <Text style={styles.quotaLead}>
            Tous les types sont disponibles. Mettez une quantité pour activer un type, puis enregistrez.
          </Text>
          <GuestCapacityPanel
            eventId={eventId}
            categorySlug={categorySlug}
            compact
            onSaved={refreshAll}
          />
        </SurfaceCard>
      ) : null}

      {selected && !showQuotas ? (
        <View style={styles.formBlock}>
          <Text style={styles.formHint}>
            {remaining === 0
              ? `Quota plein pour ${selected.label}`
              : remaining === null
                ? `Ajouter un invité · ${selected.label}`
                : `${selected.label} · ${remaining} place${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''}`}
          </Text>
          <AddGuestPanel
            eventId={eventId}
            defaultAccessCode={selected.code}
            registerOnly
            compact
            embedded
            hideTitle
            hideTypeChips
            onAdded={onGuestAdded}
          />
          {guestsQuery.isLoading ? (
            <Text style={styles.emptyHint}>Chargement…</Text>
          ) : guestsForType.length === 0 ? (
            <Text style={styles.emptyHint}>Aucun invité en {selected.label} pour l’instant.</Text>
          ) : (
            <GuestListPanel guests={guestsForType} lockedFilter={selected.code} quiet />
          )}
        </View>
      ) : null}

      {rows.length > 0 && !showQuotas ? (
        <CtaButton
          label={
            totals.toSend > 0
              ? `Distribuer · ${totals.toSend} à envoyer`
              : totals.issued > 0
                ? 'Distribuer les accès'
                : 'Ouvrir la distribution'
          }
          variant="braise"
          onPress={openDistribution}
        />
      ) : null}

      {rows.length === 0 && !showQuotas ? (
        <CtaButton label="Configurer les types" variant="braise" onPress={openQuotas} />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  stepHint: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  typeBlock: { gap: spacing.xs },
  typeHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  typeHeadLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  typeHeadLink: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.goldSoft,
  },
  typeRail: {
    gap: spacing.sm,
    paddingVertical: 2,
    paddingRight: spacing.md,
  },
  typeTile: {
    minWidth: 88,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: 2,
  },
  typeTileOn: {
    borderColor: colors.gold,
    backgroundColor: `${colors.gold}18`,
  },
  typeLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  typeLabelOn: { color: colors.goldSoft },
  typeCount: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  typeCountMuted: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  emptyType: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  emptyTypeTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  emptyTypeHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  formBlock: { gap: spacing.sm },
  formHint: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  emptyHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
  quotaBlock: { gap: spacing.sm },
  quotaHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quotaTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  quotaClose: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textMuted,
  },
  quotaLead: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
}));
