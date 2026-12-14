import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { GuestAddActions } from '@/components/invitations/GuestAddActions';
import { GuestCapacityPanel } from '@/components/invitations/GuestCapacityPanel';
import { GuestListPanel } from '@/components/invitations/GuestListPanel';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { PressableClean } from '@/components/PressableClean';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import type { MesAccesRow } from '@/lib/mes-acces-hub';
import { feedback } from '@/lib/feedback';
import { hapticLight, hapticSuccess } from '@/lib/haptics';
import {
  creditHoldSucceeded,
  creditHoldUserMessage,
  reserveEventCredits,
} from '@/services/credit-reservation.service';
import { buildShareableClaimUrl } from '@/lib/public-claim-url';
import { distributeInvitationsNow } from '@/services/distribution.service';
import { listEventGuests, type EventGuestListItem } from '@/services/inviter-guest.service';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import { useTheme } from '@/hooks/useTheme';

type HubMode = 'liste' | 'ajouter' | 'types';

type Props = {
  eventId: string;
  eventTitle: string;
  rows: MesAccesRow[];
  categorySlug?: string;
  readOnly?: boolean;
  onRefresh: () => void;
  /** Hub « Enregistrer les invités » → ouvrir le menu Ajouter contact. */
  openOnAdd?: boolean;
};

const MODE_OPTIONS: { value: HubMode; label: string }[] = [
  { value: 'liste', label: 'Liste' },
  { value: 'types', label: 'Types' },
];

/**
 * Hub Invités — Liste | Types.
 * L’ajout de contacts se fait depuis la liste.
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
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<HubMode>(() => (rows.length === 0 ? 'types' : 'liste'));
  const [selectedCode, setSelectedCode] = useState<string | null>(rows[0]?.code ?? null);
  /** Évite de forcer Types juste après Enregistrer, le temps que `rows` se recharge. */
  const [pendingAfterSave, setPendingAfterSave] = useState(false);
  const [distributingGuestId, setDistributingGuestId] = useState<string | null>(null);
  const [distributingAll, setDistributingAll] = useState(false);
  const appliedAddIntent = useRef(false);
  /** L’utilisateur a choisi un onglet : on ne bascule plus automatiquement. */
  const userPicked = useRef(false);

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
    // Les types se chargent après l’ouverture : on revient sur la liste dès qu’ils arrivent.
    if (!userPicked.current && !readOnly) setMode((m) => (m === 'types' ? 'liste' : m));
    if (!appliedAddIntent.current && openOnAdd && !readOnly) {
      appliedAddIntent.current = true;
      setMode('liste');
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

  const pendingGuests = useMemo(
    () => guests.filter((g) => (g.status === 'created' || g.status === 'pending') && Boolean(g.phone?.trim())),
    [guests],
  );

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
    setMode('liste');
    refreshAll();
  }

  function openDistribution() {
    hapticLight();
    router.push(`/(tabs)/evenements/${eventId}/${INVITER_DISTRIBUTION_ROUTE}` as never);
  }

  async function handleDistributeAllWhatsApp() {
    if (distributingAll || distributingGuestId || readOnly) return;
    if (pendingGuests.length === 0) {
      Alert.alert(
        'Aucune invitation à envoyer',
        'Ajoutez un numéro WhatsApp aux invités en attente pour les distribuer.',
      );
      return;
    }

    hapticLight();
    setDistributingAll(true);
    try {
      const ids = pendingGuests.map((g) => g.id);
      const hold = await reserveEventCredits(eventId, ids.length);
      if (!creditHoldSucceeded(hold)) {
        const msg = creditHoldUserMessage(hold, ids.length);
        if (hold.reason === 'insufficient_credits') {
          Alert.alert('Crédits insuffisants', msg, [
            { text: 'Annuler', style: 'cancel' },
            {
              text: 'Acheter des crédits',
              onPress: () => router.push('/(tabs)/compte/credits' as never),
            },
          ]);
        } else {
          Alert.alert('Distribution', msg);
        }
        return;
      }

      const result = await distributeInvitationsNow(eventId, ids, {
        claimUrl: buildShareableClaimUrl(eventId),
        channels: ['whatsapp'],
      });
      await queryClient.invalidateQueries({ queryKey: ['invora-credit-wallet'] });
      refreshAll();
      if (result.sent > 0) {
        hapticSuccess();
        feedback.success(
          `${result.sent} invitation${result.sent > 1 ? 's' : ''} distribuée${result.sent > 1 ? 's' : ''} sur WhatsApp`,
        );
      } else {
        feedback.error('WhatsApp Business n’a pas pu envoyer. Réessayez dans un instant.');
      }
    } catch (error) {
      refreshAll();
      feedback.error(error instanceof Error ? error.message : 'Distribution impossible');
    } finally {
      setDistributingAll(false);
    }
  }

  async function handleDistributeGuest(guest: EventGuestListItem) {
    if (distributingGuestId || readOnly) return;
    if (!guest.phone?.trim()) {
      Alert.alert(
        'Numéro WhatsApp requis',
        `Ajoutez un numéro WhatsApp pour ${guest.guestName} avant de distribuer son invitation.`,
      );
      return;
    }

    hapticLight();
    setDistributingGuestId(guest.id);
    try {
      const hold = await reserveEventCredits(eventId, 1);
      if (!creditHoldSucceeded(hold)) {
        const msg = creditHoldUserMessage(hold, 1);
        if (hold.reason === 'insufficient_credits') {
          Alert.alert('Crédits insuffisants', msg, [
            { text: 'Annuler', style: 'cancel' },
            {
              text: 'Acheter des crédits',
              onPress: () => router.push('/(tabs)/compte/credits' as never),
            },
          ]);
        } else {
          Alert.alert('Distribution', msg);
        }
        return;
      }

      const result = await distributeInvitationsNow(eventId, [guest.id], {
        claimUrl: buildShareableClaimUrl(eventId),
        channels: ['whatsapp'],
      });
      await queryClient.invalidateQueries({ queryKey: ['invora-credit-wallet'] });
      refreshAll();
      if (result.sent > 0) {
        hapticSuccess();
        feedback.success(`Distribué par WhatsApp · ${guest.guestName}`);
      } else {
        feedback.error('WhatsApp Business n’a pas pu envoyer. Réessayez dans un instant.');
      }
    } catch (error) {
      refreshAll();
      feedback.error(error instanceof Error ? error.message : 'Distribution impossible');
    } finally {
      setDistributingGuestId(null);
    }
  }

  const modes = readOnly ? MODE_OPTIONS.filter((o) => o.value !== 'types') : MODE_OPTIONS;

  const distributeLabel =
    totals.toSend > 0
      ? `Distribuer · ${totals.toSend} à envoyer`
      : totals.issued > 0
        ? 'Distribuer les accès'
        : 'Ouvrir la distribution';

  const fill = totals.configured > 0 ? Math.min(1, totals.issued / totals.configured) : 0;
  const pill =
    rows.length === 0
      ? { label: 'À CONFIGURER', tone: GOLD }
      : totals.issued === 0
        ? { label: 'À REMPLIR', tone: GOLD }
        : totals.toSend > 0
          ? { label: `${totals.toSend} À ENVOYER`, tone: GOLD }
          : { label: 'TOUT EST PARTI', tone: GREEN };
  const hint =
    rows.length === 0
      ? 'D’abord les types d’accès (VIP, Famille…). Ensuite vous remplissez la liste.'
      : guests.length === 0
        ? 'Personne n’est encore enregistré. Ajoutez un contact, importez le carnet ou collez une liste.'
        : totals.toSend > 0
          ? `${totals.toSend} invitation${totals.toSend > 1 ? 's' : ''} pas encore envoyée${totals.toSend > 1 ? 's' : ''}.`
          : 'Toutes les invitations sont parties.';
  const bulkOff = pendingGuests.length === 0 || distributingAll || Boolean(distributingGuestId);

  return (
    <View style={styles.root}>
      <View style={styles.console}>
        <View style={styles.consoleHead}>
          <View style={styles.brand}>
            <Image source={INVORA_BRAND.symbole} style={styles.brandMark} resizeMode="contain" />
            <Text style={styles.brandTxt}>Liste d’invités</Text>
          </View>
          <View style={[styles.pill, { borderColor: `${pill.tone}66`, backgroundColor: `${pill.tone}1F` }]}>
            <View style={[styles.pillDot, { backgroundColor: pill.tone }]} />
            <Text style={[styles.pillTxt, { color: pill.tone }]}>{pill.label}</Text>
          </View>
        </View>

        <View style={styles.bigRow}>
          <Text style={styles.big}>{totals.issued.toLocaleString('fr-FR')}</Text>
          <Text style={styles.bigOf}>
            {totals.configured > 0 ? `/ ${totals.configured.toLocaleString('fr-FR')} places` : 'enregistrés'}
          </Text>
        </View>
        <Text style={styles.consoleHint}>{hint}</Text>

        {totals.configured > 0 ? (
          <View style={styles.track}>
            <View style={[styles.trackFill, { width: `${Math.round(fill * 100)}%` }]} />
          </View>
        ) : null}

        {rows.length > 0 ? (
          <View style={styles.stats}>
            <Kpi label="Enregistrés" value={String(totals.issued)} />
            <View style={styles.statSep} />
            <Kpi label="À envoyer" value={String(totals.toSend)} accent={totals.toSend > 0} />
            <View style={styles.statSep} />
            <Kpi label="Types" value={String(rows.length)} />
          </View>
        ) : null}
      </View>

      {modes.length > 1 ? (
        <View style={styles.tabs}>
          {modes.map((o) => {
            const on = o.value === mode;
            return (
              <PressableClean
                key={o.value}
                style={[styles.tab, on && styles.tabOn]}
                onPress={() => {
                  userPicked.current = true;
                  hapticLight();
                  changeMode(o.value);
                }}
                pressedOpacity={0.88}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
              >
                <Text style={[styles.tabTxt, on && styles.tabTxtOn]}>
                  {o.value === 'liste' ? `Liste${guests.length ? ` · ${guests.length}` : ''}` : `Types${rows.length ? ` · ${rows.length}` : ''}`}
                </Text>
              </PressableClean>
            );
          })}
        </View>
      ) : null}

      {mode === 'liste' ? (
        <View style={styles.modeBlock}>
          {rows.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.emptyTitle}>Aucun type d’accès</Text>
              <Text style={styles.emptyHint}>
                Activez Famille, VIP, Invité… dans Types avant d’enregistrer des noms.
              </Text>
              {!readOnly ? (
                <PressableClean style={styles.goldBtn} onPress={() => setMode('types')} pressedOpacity={0.9}>
                  <Text style={styles.goldBtnTxt}>Configurer les types</Text>
                </PressableClean>
              ) : null}
            </View>
          ) : (
            <>
              {!readOnly ? (
                <View style={styles.actions}>
                  <GuestAddActions
                    eventId={eventId}
                    defaultAccessCode={selected?.code}
                    initiallyOpen={openOnAdd || guests.length === 0}
                    onAdded={onGuestAdded}
                  />
                  <PressableClean
                    onPress={() => void handleDistributeAllWhatsApp()}
                    disabled={bulkOff}
                    pressedOpacity={0.86}
                    accessibilityRole="button"
                    accessibilityLabel={
                      pendingGuests.length > 0
                        ? `Distribuer ${pendingGuests.length} invitation${pendingGuests.length > 1 ? 's' : ''} sur WhatsApp`
                        : 'Tout est distribué'
                    }
                    accessibilityState={{ disabled: bulkOff }}
                    style={[styles.waBulkBtn, bulkOff && styles.waBulkBtnDim]}
                  >
                    <View style={styles.waIcon}>
                      {distributingAll ? (
                        <ActivityIndicator size="small" color="#25D366" />
                      ) : (
                        <InvoraIon name="logo-whatsapp" size={20} color="#25D366" />
                      )}
                    </View>
                    <View style={styles.waCopy}>
                      <Text style={styles.waBulkText} numberOfLines={1}>
                        {distributingAll
                          ? 'Envoi WhatsApp en cours…'
                          : pendingGuests.length > 0
                            ? 'Distribuer sur WhatsApp'
                            : 'Tout est distribué'}
                      </Text>
                      <Text style={styles.waBulkSub} numberOfLines={1}>
                        {pendingGuests.length > 0
                          ? `${pendingGuests.length} invité${pendingGuests.length > 1 ? 's' : ''} en attente`
                          : 'Aucun invité en attente'}
                      </Text>
                    </View>
                    <View style={styles.waBulkBadge}>
                      <Text style={styles.waBulkBadgeText}>{pendingGuests.length}</Text>
                    </View>
                  </PressableClean>
                </View>
              ) : null}

              <View style={styles.card}>
                <View style={styles.cardHead}>
                  <Text style={styles.cardKicker}>Invités enregistrés</Text>
                  <Text style={styles.cardCount}>{guests.length}</Text>
                </View>
                {guestsQuery.isLoading ? (
                  <Text style={styles.emptyHint}>Chargement de la liste…</Text>
                ) : guests.length === 0 ? (
                  <View style={styles.emptyBlock}>
                    <Text style={styles.emptyTitle}>La liste est vide</Text>
                    <Text style={styles.emptyHint}>
                      Enregistrez un nom et un WhatsApp. L’envoi se fait ensuite d’un geste.
                    </Text>
                  </View>
                ) : (
                  <GuestListPanel
                    guests={guests}
                    hideTitle
                    onDistributeGuest={readOnly ? undefined : (g) => void handleDistributeGuest(g)}
                    distributingGuestId={distributingGuestId}
                  />
                )}
              </View>
            </>
          )}

          {rows.length > 0 && totals.issued > 0 && !readOnly ? (
            <PressableClean style={styles.goldBtn} onPress={openDistribution} pressedOpacity={0.9}>
              <Text style={styles.goldBtnTxt}>{distributeLabel}</Text>
            </PressableClean>
          ) : null}
        </View>
      ) : null}

      {mode === 'types' && !readOnly ? (
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.cardKicker}>Types d’accès</Text>
          </View>
          <Text style={styles.typesLead}>Définissez les quantités par type, puis enregistrez.</Text>
          <GuestCapacityPanel eventId={eventId} categorySlug={categorySlug} compact onSaved={onQuotasSaved} />
        </View>
      ) : null}

      {readOnly && mode === 'liste' ? (
        <Text style={styles.emptyHint}>Événement clôturé — consultation uniquement.</Text>
      ) : null}
    </View>
  );
}

function Kpi({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.kpi}>
      <Text style={[styles.kpiValue, accent && styles.kpiValueAccent]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

const GOLD = '#9D88E6';
const GREEN = '#4CC38A';
const NIGHT = '#0B0E13';
const CREAM = 'rgba(255,248,238,';

const styles = createThemedStyles(() => ({
  root: { gap: spacing.md },
  modeBlock: { gap: spacing.md },
  console: {
    gap: 10,
    padding: 18,
    borderRadius: 26,
    backgroundColor: NIGHT,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.34)',
  },
  consoleHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  brandMark: { width: 20, height: 20 },
  brandTxt: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: GOLD,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillTxt: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1 },
  bigRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 4 },
  big: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 48,
    lineHeight: 54,
    letterSpacing: -1.5,
    color: `${CREAM}0.97)`,
    fontVariant: ['tabular-nums'],
  },
  bigOf: { fontFamily: fonts.monoMedium, fontSize: 13, color: `${CREAM}0.55)` },
  consoleHint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: `${CREAM}0.68)` },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,248,238,0.1)',
    marginTop: 2,
  },
  trackFill: { height: '100%', borderRadius: 3, backgroundColor: GOLD },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,248,238,0.08)',
  },
  statSep: { width: 1, alignSelf: 'stretch', backgroundColor: 'rgba(255,248,238,0.08)' },
  kpi: { flex: 1, alignItems: 'center', gap: 2 },
  kpiValue: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    color: `${CREAM}0.95)`,
    fontVariant: ['tabular-nums'],
  },
  kpiValueAccent: { color: GOLD },
  kpiLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: `${CREAM}0.5)`,
  },
  tabs: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
    borderRadius: 999,
    backgroundColor: NIGHT,
  },
  tab: { flex: 1, minHeight: 40, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: GOLD },
  tabTxt: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: `${CREAM}0.7)` },
  tabTxtOn: { color: NIGHT, fontFamily: fonts.sansBold },
  actions: { gap: 10 },
  waBulkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingLeft: 10,
    paddingRight: 14,
    borderRadius: 20,
    backgroundColor: NIGHT,
    borderWidth: 1,
    borderColor: 'rgba(37,211,102,0.42)',
  },
  waBulkBtnDim: { opacity: 0.6 },
  waIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(37,211,102,0.14)',
  },
  waCopy: { flex: 1, minWidth: 0, gap: 1 },
  waBulkText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: `${CREAM}0.95)` },
  waBulkSub: { fontFamily: fonts.sans, fontSize: 12, color: `${CREAM}0.55)` },
  waBulkBadge: {
    minWidth: 28,
    height: 26,
    paddingHorizontal: 8,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#25D366',
  },
  waBulkBadgeText: { fontFamily: fonts.sansBold, fontSize: 12, color: '#08130C' },
  card: {
    gap: 10,
    padding: 14,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.26)',
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardKicker: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  cardCount: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 11,
    color: GOLD,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: NIGHT,
    overflow: 'hidden',
  },
  goldBtn: {
    minHeight: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: GOLD,
  },
  goldBtnTxt: { fontFamily: fonts.sansBold, fontSize: 15, color: NIGHT },
  typesLead: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  emptyBlock: { gap: spacing.sm, paddingVertical: spacing.sm },
  emptyTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  emptyHint: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
}));
