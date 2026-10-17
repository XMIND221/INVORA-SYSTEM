import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { AddGuestPanel } from '@/components/invitations/AddGuestPanel';
import { GuestCapacityPanel } from '@/components/invitations/GuestCapacityPanel';
import { GuestListPanel } from '@/components/invitations/GuestListPanel';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { SegmentedControl } from '@/components/ux/SegmentedControl';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import type { MesAccesRow } from '@/lib/mes-acces-hub';
import { hapticLight, hapticSelection, hapticSuccess } from '@/lib/haptics';
import { listEventGuests } from '@/services/inviter-guest.service';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type HubMode = 'liste' | 'ajouter' | 'types';

type Props = {
  eventId: string;
  eventTitle: string;
  rows: MesAccesRow[];
  categorySlug?: string;
  readOnly?: boolean;
  onRefresh: () => void;
  /** Hub « Enregistrer les invités » → ouvrir le formulaire, pas Types / liste vide. */
  openOnAdd?: boolean;
};

const MODE_OPTIONS: { value: HubMode; label: string }[] = [
  { value: 'liste', label: 'Liste' },
  { value: 'ajouter', label: 'Ajouter' },
  { value: 'types', label: 'Types' },
];

/**
 * Hub Invités — 3 modes exclusifs :
 * Liste (invités) | Ajouter (formulaire) | Types (quotas).
 */
export function AccesIntelligentHub({
  eventId,
  eventTitle: _eventTitle,
  rows,
  categorySlug,
  readOnly = false,
  onRefresh,
  openOnAdd = false,
}: Props) {
  useTheme();
  const router = useRouter();
  const issuedTotal = rows.reduce((s, r) => s + r.issued, 0);
  const [mode, setMode] = useState<HubMode>(() =>
    rows.length === 0 ? 'types' : openOnAdd || issuedTotal === 0 ? 'ajouter' : 'liste',
  );
  const [selectedCode, setSelectedCode] = useState<string | null>(rows[0]?.code ?? null);
  /** Évite de forcer Types juste après Enregistrer, le temps que `rows` se recharge. */
  const [pendingAfterSave, setPendingAfterSave] = useState(false);
  const appliedAddIntent = useRef(false);

  useEffect(() => {
    if (rows.length === 0) {
      setSelectedCode(null);
      if (!pendingAfterSave) setMode('types');
      return;
    }
    if (pendingAfterSave) {
      setPendingAfterSave(false);
      return;
    }
    if (!selectedCode || !rows.some((r) => r.code === selectedCode)) {
      setSelectedCode(rows[0]!.code);
    }
    const noneIssued = rows.every((r) => r.issued === 0);
    if (!appliedAddIntent.current && (openOnAdd || noneIssued)) {
      appliedAddIntent.current = true;
      if (!readOnly) setMode('ajouter');
    }
  }, [rows, selectedCode, pendingAfterSave, openOnAdd, readOnly]);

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
    const configured = rows.reduce((s, r) => s + r.configured, 0);
    return {
      issued,
      sent,
      configured,
      toSend: Math.max(0, issued - sent),
    };
  }, [rows]);

  function changeMode(next: HubMode) {
    if (next !== 'types' && rows.length === 0 && !readOnly) {
      setMode('types');
      return;
    }
    setMode(next);
  }

  function refreshAll() {
    onRefresh();
    void guestsQuery.refetch();
  }

  function onGuestAdded() {
    hapticSuccess();
    setMode('liste');
    refreshAll();
  }

  function onQuotasSaved() {
    setPendingAfterSave(true);
    setMode('ajouter');
    refreshAll();
  }

  function openDistribution() {
    hapticLight();
    router.push(`/(tabs)/evenements/${eventId}/${INVITER_DISTRIBUTION_ROUTE}` as never);
  }

  const remaining = selected
    ? selected.configured > 0
      ? Math.max(0, selected.configured - selected.issued)
      : null
    : null;

  const modes = readOnly
    ? MODE_OPTIONS.filter((o) => o.value !== 'types' && o.value !== 'ajouter')
    : MODE_OPTIONS;

  const distributeLabel =
    totals.toSend > 0
      ? `Distribuer · ${totals.toSend} à envoyer`
      : totals.issued > 0
        ? 'Distribuer les accès'
        : 'Ouvrir la distribution';

  return (
    <View style={styles.root}>
      {!readOnly || modes.length > 1 ? (
        <SegmentedControl options={modes} value={mode} onChange={changeMode} />
      ) : null}

      {mode === 'liste' ? (
        <View style={styles.modeBlock}>
          <View style={styles.addIntro}>
            <Text style={styles.addTitle}>Vos invités</Text>
            <Text style={styles.addHint}>
              {rows.length === 0
                ? 'D’abord les types d’accès (VIP, Famille…). Ensuite vous remplissez la liste.'
                : guests.length === 0
                  ? 'Personne n’est encore enregistré. Passez par Ajouter : carnet, liste collée ou saisie.'
                  : totals.toSend > 0
                    ? `${totals.issued} sur la liste · ${totals.toSend} invitation${totals.toSend > 1 ? 's' : ''} pas encore envoyée${totals.toSend > 1 ? 's' : ''}.`
                    : `${totals.issued} personne${totals.issued > 1 ? 's' : ''} enregistrée${totals.issued > 1 ? 's' : ''}. Les invitations sont parties.`}
            </Text>
          </View>

          {rows.length > 0 ? (
            <View style={styles.kpiRow}>
              <Kpi label="Enregistrés" value={String(totals.issued)} />
              <Kpi
                label="Pas encore envoyé"
                value={String(totals.toSend)}
                accent={totals.toSend > 0}
              />
              <Kpi
                label="Places"
                value={totals.configured > 0 ? String(totals.configured) : '—'}
              />
            </View>
          ) : null}

          {rows.length === 0 ? (
            <View style={styles.emptyBlock}>
              <Text style={styles.emptyTitle}>Aucun type d’accès</Text>
              <Text style={styles.emptyHint}>
                Activez Famille, VIP, Invité… dans Types avant d’enregistrer des noms.
              </Text>
              {!readOnly ? (
                <CtaButton
                  label="Configurer les types"
                  variant="braise"
                  onPress={() => setMode('types')}
                />
              ) : null}
            </View>
          ) : guestsQuery.isLoading ? (
            <Text style={styles.emptyHint}>Chargement de la liste…</Text>
          ) : guests.length === 0 ? (
            <View style={styles.emptyBlock}>
              <Text style={styles.emptyTitle}>La liste est vide</Text>
              <Text style={styles.emptyHint}>
                Enregistrez un nom et un WhatsApp. L’envoi se fait ensuite dans Distribuer.
              </Text>
              {!readOnly ? (
                <CtaButton
                  label="Enregistrer un invité"
                  variant="braise"
                  onPress={() => setMode('ajouter')}
                />
              ) : null}
            </View>
          ) : (
            <GuestListPanel
              guests={guests}
              hideTitle
              onAddGuest={readOnly ? undefined : () => setMode('ajouter')}
            />
          )}

          {rows.length > 0 && totals.issued > 0 && !readOnly ? (
            <CtaButton label={distributeLabel} variant="braise" onPress={openDistribution} />
          ) : null}
        </View>
      ) : null}

      {mode === 'ajouter' && !readOnly ? (
        <View style={styles.modeBlock}>
          {rows.length === 0 ? (
            <View style={styles.emptyBlock}>
              <Text style={styles.emptyTitle}>Types requis</Text>
              <Text style={styles.emptyHint}>
                Activez au moins un type avant d’ajouter des invités.
              </Text>
              <CtaButton
                label="Configurer les types"
                variant="braise"
                onPress={() => setMode('types')}
              />
            </View>
          ) : (
            <>
              <View style={styles.addIntro}>
                <Text style={styles.addTitle}>Qui invitez-vous ?</Text>
                <Text style={styles.addHint}>
                  Choisissez le type d’accès, puis enregistrez la personne. Rien n’est envoyé ici.
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled
                contentContainerStyle={styles.chipRow}
              >
                {rows.map((row) => {
                  const on = selected?.code === row.code;
                  const left =
                    row.configured > 0 ? Math.max(0, row.configured - row.issued) : null;
                  return (
                    <PressableClean
                      key={row.code}
                      style={[styles.chip, on && styles.chipOn]}
                      onPress={() => {
                        hapticSelection();
                        setSelectedCode(row.code);
                      }}
                      pressedOpacity={0.9}
                    >
                      <Text style={[styles.chipLabel, on && styles.chipLabelOn]} numberOfLines={1}>
                        {row.label}
                      </Text>
                      {left != null ? (
                        <Text style={[styles.chipMeta, on && styles.chipMetaOn]}>
                          {left} place{left > 1 ? 's' : ''}
                        </Text>
                      ) : null}
                    </PressableClean>
                  );
                })}
              </ScrollView>

              {selected ? (
                <>
                  <Text style={styles.formLead}>
                    {remaining === 0
                      ? `${selected.label} — plus de place`
                      : remaining != null
                        ? `Enregistrement en ${selected.label} · ${remaining} place${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''}`
                        : `Enregistrement en ${selected.label}`}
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

                  {guestsForType.length > 0 ? (
                    <>
                      <View style={styles.listHead}>
                        <Text style={styles.listTitle}>
                          {selected.label} · {guestsForType.length}
                        </Text>
                        <PressableClean onPress={() => setMode('liste')} pressedOpacity={0.85}>
                          <Text style={styles.listLink}>Voir la liste</Text>
                        </PressableClean>
                      </View>
                      <GuestListPanel
                        guests={guestsForType.slice(0, 5)}
                        lockedFilter={selected.code}
                        quiet
                      />
                    </>
                  ) : (
                    <Text style={styles.emptyHint}>
                      Personne enregistrée en {selected.label} pour l’instant.
                    </Text>
                  )}

                  {totals.issued > 0 ? (
                    <CtaButton
                      label={
                        totals.toSend > 0
                          ? `Distribuer · ${totals.toSend} à envoyer`
                          : 'Distribuer les accès'
                      }
                      variant="braise"
                      onPress={openDistribution}
                    />
                  ) : null}
                </>
              ) : null}
            </>
          )}
        </View>
      ) : null}

      {mode === 'types' && !readOnly ? (
        <View style={styles.modeBlock}>
          <Text style={styles.typesLead}>
            Définissez les quantités par type, puis enregistrez.
          </Text>
          <GuestCapacityPanel
            eventId={eventId}
            categorySlug={categorySlug}
            compact
            onSaved={onQuotasSaved}
          />
        </View>
      ) : null}

      {readOnly && mode === 'liste' ? (
        <Text style={styles.emptyHint}>Événement clôturé — consultation uniquement.</Text>
      ) : null}
    </View>
  );
}

function Kpi({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <View style={styles.kpi}>
      <Text style={[styles.kpiValue, accent && styles.kpiValueAccent]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    gap: spacing.md,
  },
  modeBlock: {
    gap: spacing.md,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  kpi: {
    flex: 1,
    gap: 2,
  },
  kpiValue: {
    fontFamily: fonts.display,
    fontSize: 28,
    letterSpacing: -0.6,
    color: colors.textPrimary,
  },
  kpiValueAccent: {
    color: colors.accentText,
  },
  kpiLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingRight: spacing.sm,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    alignItems: 'flex-start',
  },
  chipOn: {
    borderBottomColor: colors.accentText,
  },
  chipLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  chipLabelOn: {
    fontFamily: fonts.sansSemiBold,
    color: colors.accentText,
  },
  addIntro: { gap: 4 },
  addTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  addHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  chipMeta: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
  chipMetaOn: {
    color: colors.accentText,
  },
  formLead: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  listHead: {
    marginTop: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  listTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    flex: 1,
  },
  listLink: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.accentText,
  },
  typesLead: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  emptyBlock: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  emptyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  emptyHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
}));
