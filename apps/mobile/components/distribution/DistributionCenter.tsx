import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Text, View } from 'react-native';
import { MotherCardShareCapture } from '@/components/distribution/MotherCardShareCapture';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { mesAccesHref } from '@/lib/mes-acces-routes';
import { useInviterDistributionShare } from '@/hooks/useInviterDistributionShare';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';
import { DistributionInvoiceSheet } from '@/components/distribution/DistributionInvoiceSheet';
import { creditGateMessage, creditHoldPlainMessage, formatCredits, scannerSeatQuantity } from '@/lib/invora-credits';
import { seatingInvoiceLine } from '@/lib/seating-plan-option';
import { invoraCardPropsFromLive } from '@/lib/invora-card/build-props-from-live';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import { feedback } from '@/lib/feedback';
import { hapticLight } from '@/lib/haptics';
import {
  guestFirstName,
  openWhatsAppToPhone,
  whatsAppClaimBlockReason,
  whatsAppLinkConfigWarning,
  whatsAppPhoneDigits,
} from '@/lib/whatsapp-share';
import { isWhatsAppCloudReady } from '@/lib/invora-integrations';
import { isGuestEmail } from '@/lib/inviter-engine';
import type { OfficialCardContext } from '@/lib/official-card/prepare-official-card';
import {
  creditHoldSucceeded,
  creditHoldUserMessage,
  releaseEventCreditReservation,
  reserveEventCredits,
} from '@/services/credit-reservation.service';
import {
  distributeInvitationsNow,
  listDistributionQueue,
  markInvitationsDistributed,
} from '@/services/distribution.service';
import { fetchInviterDistributionStats } from '@/services/inviter-distribution-stats.service';
import { seatingBlocksDistribution } from '@/lib/seating-plan-option';
import { fetchEventSeatingConfig } from '@/services/seating-plan.service';
import { loadParticipantRolesFromEvent, participantTotals } from '@/lib/access-types';
import { publicClaimUrlConfigHint } from '@/lib/public-claim-url';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]!.slice(0, 1)}${parts[parts.length - 1]!.slice(0, 1)}`.toUpperCase();
}

type Props = {
  eventId: string;
  eventTitle: string;
  accessCode?: string;
  eventSlug?: string;
  coverUri?: string | null;
  card?: InvoraCardProps;
  officialContext?: OfficialCardContext;
  readOnly?: boolean;
  onRefresh?: () => void;
};

/**
 * Cloud Meta si branché ; sinon WhatsApp s’ouvre sur le téléphone (en attendant le paiement Meta).
 */
export function DistributionCenter({
  eventId,
  eventTitle,
  accessCode,
  eventSlug,
  coverUri,
  card,
  officialContext,
  readOnly = false,
  onRefresh,
}: Props) {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { balance, isLoading: creditsLoading, refetch: refetchCredits } = useInvoraCredits();
  const [busy, setBusy] = useState(false);
  const [invoiceGuestId, setInvoiceGuestId] = useState<string | null>(null);

  const previewCard = useMemo(
    () =>
      card ??
      invoraCardPropsFromLive({
        title: eventTitle,
        universe: 'inviter',
        mode: 'communication',
        eventId,
        eventSlug,
        coverUri,
      }),
    [card, eventTitle, eventId, eventSlug, coverUri],
  );

  const distributionShare = useInviterDistributionShare({
    eventId,
    eventTitle,
    eventSlug,
    coverUri,
    card: previewCard,
    officialContext,
    recipientCount: 1,
  });

  const queueQuery = useQuery({
    queryKey: ['distribution-queue', eventId],
    queryFn: () => listDistributionQueue(eventId),
    enabled: !!eventId,
  });

  const creditStatsQuery = useQuery({
    queryKey: ['distribution-credit-stats', eventId],
    queryFn: () => fetchInviterDistributionStats(eventId),
    enabled: !!eventId,
    staleTime: 10_000,
  });

  const rolesQuery = useQuery({
    queryKey: ['event-access-roles', eventId],
    queryFn: () => loadParticipantRolesFromEvent(eventId),
    enabled: !!eventId,
    staleTime: 10_000,
  });

  const seatingOptionQuery = useQuery({
    queryKey: ['event-seating-option', eventId],
    queryFn: () => fetchEventSeatingConfig(eventId),
    enabled: !!eventId,
    staleTime: 10_000,
  });

  async function seatingDistributionBlock(): Promise<string | null> {
    const row = seatingOptionQuery.data ?? (await fetchEventSeatingConfig(eventId));
    return seatingBlocksDistribution(row?.option ?? { choice: 'unset', paymentStatus: 'none', paymentTransactionId: null, paidAt: null, configured: false });
  }

  const allGuestCards = useMemo(
    () => (queueQuery.data?.cards ?? []).filter((c) => c.kind === 'guest'),
    [queueQuery.data?.cards],
  );

  const pendingGuests = useMemo(() => {
    const list = allGuestCards.filter((c) => c.pending);
    return accessCode ? list.filter((c) => c.accessTypeCode === accessCode) : list;
  }, [allGuestCards, accessCode]);

  const readyGuests = useMemo(
    () =>
      pendingGuests.filter(
        (g) => whatsAppPhoneDigits(g.phone ?? '') || isGuestEmail(g.email),
      ),
    [pendingGuests],
  );
  const missingContact = pendingGuests.filter(
    (g) => !whatsAppPhoneDigits(g.phone ?? '') && !isGuestEmail(g.email),
  );

  const sentCount = useMemo(() => {
    const list = accessCode
      ? allGuestCards.filter((c) => c.accessTypeCode === accessCode)
      : allGuestCards;
    return Math.max(0, list.length - pendingGuests.length);
  }, [allGuestCards, accessCode, pendingGuests.length]);

  const pendingCount = pendingGuests.length;
  const totalGuests = pendingCount + sentCount;

  async function refreshAll() {
    await Promise.all([queueQuery.refetch(), creditStatsQuery.refetch(), refetchCredits()]);
    onRefresh?.();
    void queryClient.invalidateQueries({ queryKey: ['hub-invitations', eventId] });
    void queryClient.invalidateQueries({ queryKey: ['event-guests', eventId] });
  }

  async function ensureCreditsForSend(needed: number): Promise<boolean> {
    const fresh = await Promise.race([
      refetchCredits(),
      new Promise<typeof balance>((resolve) => setTimeout(() => resolve(balance), 4000)),
    ]);
    const stats = await Promise.race([
      fetchInviterDistributionStats(eventId),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000)),
    ]);
    const held = stats?.creditsHeld ?? 0;
    const cover = fresh.remaining + held;
    if (cover >= Math.max(1, needed)) return true;
    const gate = creditGateMessage({
      remaining: cover,
      needed: Math.max(1, needed),
    });
    Alert.alert(gate.title, gate.body, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Recharger', onPress: () => router.push('/(tabs)/compte/credits' as never) },
    ]);
    return false;
  }

  const phoneGuests = useMemo(
    () => readyGuests.filter((g) => whatsAppPhoneDigits(g.phone ?? '')),
    [readyGuests],
  );
  const nextPhoneGuest = phoneGuests[0] ?? null;

  async function sendPersonalWhatsApp(guest: (typeof readyGuests)[number]) {
    const blocked = whatsAppClaimBlockReason(distributionShare.claimUrl);
    if (blocked) throw new Error(blocked);
    const phone = guest.phone ?? '';
    const opened = await openWhatsAppToPhone(phone, distributionShare.message);
    if (!opened) {
      throw new Error('WhatsApp ne s’ouvre pas. Installez l’app puis réessayez.');
    }
    feedback.success(`WhatsApp ouvert · ${guestFirstName(guest.displayName, guest.firstName)}`);
    void markInvitationsDistributed(eventId, [guest.id])
      .then(() => refreshAll())
      .catch(() => undefined);
  }

  async function sendOfficialWhatsApp(guest: (typeof readyGuests)[number]) {
    let result: { queued: number; sent: number; failed: number };
    try {
      result = await Promise.race([
        distributeInvitationsNow(eventId, [guest.id], {
          claimUrl: distributionShare.claimUrl,
          channels: ['whatsapp'],
        }),
        new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('cloud-timeout')), 25000);
        }),
      ]);
    } catch (error) {
      void refreshAll();
      if (error instanceof Error && error.message === 'cloud-timeout') {
        throw new Error('L’envoi WhatsApp Business est trop long. Réessayez.');
      }
      throw error;
    }
    void refreshAll();
    if (result.sent <= 0) {
      throw new Error('WhatsApp Business n’a pas pu envoyer. Réessayez dans un instant.');
    }
    feedback.success(
      `Envoyé par Invora · ${guestFirstName(guest.displayName, guest.firstName)}`,
    );
  }

  async function sendGuestWhatsApp(guest: (typeof readyGuests)[number]) {
    const seatingBlock = await seatingDistributionBlock();
    if (seatingBlock) {
      Alert.alert('Distribution en attente', seatingBlock);
      return;
    }
    if (isWhatsAppCloudReady()) {
      await sendOfficialWhatsApp(guest);
      return;
    }
    await sendPersonalWhatsApp(guest);
  }

  function openInvoice(guestId: string) {
    const blocked = whatsAppClaimBlockReason(distributionShare.claimUrl);
    if (blocked) {
      Alert.alert('Lien invité', blocked);
      return;
    }
    hapticLight();
    setInvoiceGuestId(guestId);
  }

  async function distributeAll() {
    if (!nextPhoneGuest) {
      feedback.error(
        'Ajoutez le numéro WhatsApp de l’invité. L’email n’envoie pas — ce n’est pas WhatsApp.',
      );
      return;
    }
    openInvoice(nextPhoneGuest.id);
  }

  async function sendAfterPayment() {
    const guest = phoneGuests.find((row) => row.id === invoiceGuestId) ?? nextPhoneGuest;
    setInvoiceGuestId(null);
    if (!guest) return;
    setBusy(true);
    try {
      if (!(await ensureCreditsForSend(1))) return;
      await sendGuestWhatsApp(guest);
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Distribution impossible');
    } finally {
      setBusy(false);
    }
  }

  async function syncEventReservation() {
    hapticLight();
    setBusy(true);
    try {
      const roles = await loadParticipantRolesFromEvent(eventId);
      const places = participantTotals(roles).guestTotal;
      const target = Math.max(places, pendingCount, creditStatsQuery.data?.creditsConsumedOnEvent ?? 0);
      if (target <= 0) {
        feedback.error('Configurez d’abord les places invités.');
        return;
      }
      const result = await reserveEventCredits(eventId, target);
      if (!creditHoldSucceeded(result)) {
        const holdError = creditHoldUserMessage(result, target);
        if (result.reason === 'insufficient_credits') {
          Alert.alert(
            'Crédits insuffisants',
            `Il manque ${formatCredits(result.needed ?? 0)} crédit${(result.needed ?? 0) > 1 ? 's' : ''} pour couvrir ${target} place${target > 1 ? 's' : ''}.`,
            [
              { text: 'Annuler', style: 'cancel' },
              { text: 'Recharger', onPress: () => router.push('/(tabs)/compte/credits' as never) },
            ],
          );
        } else {
          feedback.error(holdError ?? 'Impossible de bloquer les crédits.');
        }
        return;
      }
      feedback.success(
        result.unchanged
          ? 'Crédits déjà à jour'
          : `On bloque ${formatCredits(result.held ?? result.reserved ?? target)} crédit${(result.held ?? result.reserved ?? target) > 1 ? 's' : ''}`,
      );
      await refreshAll();
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Crédits impossibles à bloquer');
    } finally {
      setBusy(false);
    }
  }

  async function releaseReservation() {
    setBusy(true);
    try {
      const result = await releaseEventCreditReservation(eventId);
      if (!result.ok) {
        feedback.error('Impossible de libérer les crédits.');
        return;
      }
      feedback.success(
        result.released > 0
          ? `${result.released} crédit${result.released > 1 ? 's' : ''} libéré${result.released > 1 ? 's' : ''}`
          : 'Aucun crédit à libérer',
      );
      await refreshAll();
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Libération impossible');
    } finally {
      setBusy(false);
    }
  }

  const listLoading = queueQuery.isLoading;
  const listError = queueQuery.isError;
  const waLinkWarning =
    whatsAppLinkConfigWarning(distributionShare.claimUrl) ??
    distributionShare.claimUrlHint ??
    publicClaimUrlConfigHint();
  const eventHeld = creditStatsQuery.data?.creditsHeld ?? 0;
  const eventReserved = creditStatsQuery.data?.creditsReserved ?? 0;
  const coverCredits = balance.remaining + eventHeld;
  const creditsOk = !creditsLoading && coverCredits > 0;
  const creditsShortForQueue =
    !creditsLoading && creditsOk && readyGuests.length > 0 && coverCredits < readyGuests.length;
  const needsReservationSync =
    !creditsLoading && eventReserved <= 0 && (pendingCount > 0 || balance.remaining > 0);
  const progress = totalGuests > 0 ? sentCount / totalGuests : 0;
  const nextName = nextPhoneGuest
    ? guestFirstName(nextPhoneGuest.displayName, nextPhoneGuest.firstName)
    : '';
  const seatingLine = seatingInvoiceLine(
    seatingOptionQuery.data?.option ?? {
      choice: 'unset',
      paymentStatus: 'none',
      paymentTransactionId: null,
      paidAt: null,
      configured: false,
    },
  );
  const invoiceGuest = phoneGuests.find((row) => row.id === invoiceGuestId) ?? null;
  const ctaLabel =
    phoneGuests.length === 0
      ? 'Un numéro WhatsApp est requis'
      : `Envoyer à ${nextName} via WhatsApp`;
  const noGuestsYet = !listLoading && !listError && totalGuests === 0;
  const allSent = !listLoading && totalGuests > 0 && pendingCount === 0;

  return (
    <View style={styles.wrap}>
      <MotherCardShareCapture
        ref={distributionShare.captureRef}
        card={previewCard}
        officialContext={officialContext}
        variant="hidden"
      />

      <View style={styles.intro}>
        <Text style={styles.introTitle}>Envoyer les invitations</Text>
        <Text style={styles.introHint}>
          {noGuestsYet
            ? 'Personne n’est encore sur la liste. Enregistrez d’abord les invités, puis revenez ici pour WhatsApp.'
            : allSent
              ? 'Chaque personne enregistrée a été contactée. Vous pouvez encore copier le code ou le message.'
              : isWhatsAppCloudReady()
                ? 'Un invité à la fois : le bouton Voir mon accès part dans WhatsApp. L’email ne part pas d’ici.'
                : 'Un invité à la fois : WhatsApp s’ouvre sur votre téléphone. Ce n’est pas un envoi groupé.'}
        </Text>
      </View>

      {!noGuestsYet ? (
        <View style={styles.kpiRow}>
          <View style={styles.kpi}>
            <Text style={styles.kpiValue}>{String(sentCount)}</Text>
            <Text style={styles.kpiLabel}>Envoyées</Text>
          </View>
          <View style={styles.kpi}>
            <Text style={[styles.kpiValue, pendingCount > 0 && styles.kpiAccent]}>
              {String(pendingCount)}
            </Text>
            <Text style={styles.kpiLabel}>À envoyer</Text>
          </View>
          <View style={styles.kpi}>
            <Text style={[styles.kpiValue, missingContact.length > 0 && styles.kpiWarn]}>
              {String(missingContact.length)}
            </Text>
            <Text style={styles.kpiLabel}>Sans WhatsApp</Text>
          </View>
        </View>
      ) : null}

      {!noGuestsYet && totalGuests > 0 ? (
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
      ) : null}

      <View style={[styles.creditBanner, (!creditsOk || creditsShortForQueue) && styles.creditBannerWarn]}>
        <Text style={styles.creditBannerTxt}>
          {creditsLoading
            ? 'Vérification crédits…'
            : !creditsOk
              ? 'Aucun crédit — rechargez pour envoyer.'
              : creditsShortForQueue
                ? `${formatCredits(coverCredits)} crédit${coverCredits > 1 ? 's' : ''} pour ${readyGuests.length} envoi${readyGuests.length > 1 ? 's' : ''}.`
                : eventHeld > 0
                  ? creditHoldPlainMessage(eventHeld, balance.remaining)
                  : `${formatCredits(balance.remaining)} crédit${balance.remaining > 1 ? 's' : ''} · 1 à l’ouverture de la carte`}
        </Text>
        {(!creditsOk || creditsShortForQueue) && !creditsLoading ? (
          <PressableClean onPress={() => router.push('/(tabs)/compte/credits' as never)} pressedOpacity={0.85}>
            <Text style={styles.creditBannerCta}>Recharger</Text>
          </PressableClean>
        ) : null}
      </View>

      {readOnly ? (
        <Text style={styles.hint}>Événement clôturé — les envois sont désactivés.</Text>
      ) : noGuestsYet ? (
        <CtaButton
          label="Enregistrer un invité"
          variant="braise"
          onPress={() => router.push(mesAccesHref(eventId, { tab: 'guests' }) as never)}
        />
      ) : allSent ? (
        <Text style={styles.doneTxt}>Tout est parti.</Text>
      ) : (
        <CtaButton
          label={ctaLabel}
          variant="whatsapp"
          onPress={() => void distributeAll()}
          loading={busy}
          disabled={busy || creditsLoading || phoneGuests.length === 0 || Boolean(waLinkWarning)}
        />
      )}

      {waLinkWarning ? <Text style={styles.waWarningText}>{waLinkWarning}</Text> : null}

      {listLoading ? (
        <ActivityIndicator color={colors.gold} style={styles.loader} />
      ) : listError ? (
        <Text style={styles.hint}>Impossible de charger qui doit recevoir l’invitation.</Text>
      ) : noGuestsYet ? null : (
        <View style={styles.list}>
          {readyGuests.length > 0 ? (
            <Text style={styles.sectionLabel}>
              À envoyer · {readyGuests.length}
            </Text>
          ) : null}
          {readyGuests.map((guest) => {
            const canWa = Boolean(whatsAppPhoneDigits(guest.phone ?? '')) && !waLinkWarning;
            const name = guest.displayName || 'Invité';
            return (
              <PressableClean
                key={guest.id}
                style={styles.guestRow}
                disabled={busy || !canWa}
                onPress={() => {
                  if (!canWa) return;
                  openInvoice(guest.id);
                }}
                pressedOpacity={canWa ? 0.85 : 1}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarTxt}>{initials(name)}</Text>
                </View>
                <View style={styles.guestText}>
                  <Text style={styles.guestName} numberOfLines={1}>
                    {name}
                  </Text>
                  <Text style={styles.guestMeta} numberOfLines={1}>
                    {[
                      guest.accessLabel,
                      whatsAppPhoneDigits(guest.phone ?? '') ? guest.phone : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                </View>
                {canWa ? (
                  <Text style={styles.guestWaCta}>Envoyer</Text>
                ) : isGuestEmail(guest.email) ? (
                  <Text style={styles.guestMeta}>WhatsApp requis</Text>
                ) : null}
              </PressableClean>
            );
          })}

          {missingContact.length > 0 ? (
            <>
              <Text style={styles.sectionLabel}>Sans WhatsApp · {missingContact.length}</Text>
              <Text style={styles.hint}>
                Ajoutez leur numéro dans Invités → Ajouter contact, puis revenez envoyer.
              </Text>
              {missingContact.map((guest) => (
                <View key={guest.id} style={[styles.guestRow, styles.guestRowError]}>
                  <View style={styles.avatarMuted}>
                    <InvoraIcon name="alert-circle" size={16} color={colors.destructive} />
                  </View>
                  <View style={styles.guestText}>
                    <Text style={styles.guestName} numberOfLines={1}>
                      {guest.displayName}
                    </Text>
                    <Text style={styles.guestMeta}>Numéro manquant — pas d’envoi possible</Text>
                  </View>
                </View>
              ))}
            </>
          ) : null}
        </View>
      )}

      <Text style={styles.sectionLabel}>Aussi</Text>
      <View style={styles.moreRow}>
        <PressableClean
          onPress={() => {
            const code = (distributionShare.claimSecret ?? '').trim();
            if (!code) {
              feedback.error('Code secret indisponible');
              return;
            }
            hapticLight();
            void Clipboard.setStringAsync(code);
            feedback.success('Code secret copié');
          }}
          disabled={busy || distributionShare.secretLoading}
          pressedOpacity={0.85}
        >
          <Text style={styles.moreTxt}>Copier le code secret</Text>
        </PressableClean>
        <PressableClean
          onPress={() => {
            hapticLight();
            void Clipboard.setStringAsync(distributionShare.message).then(() => {
              feedback.success('Invitation copiée');
            });
          }}
          disabled={busy || distributionShare.secretLoading}
          pressedOpacity={0.85}
        >
          <Text style={styles.moreTxt}>Copier le texte WhatsApp</Text>
        </PressableClean>
        {!readOnly && needsReservationSync ? (
          <PressableClean onPress={() => void syncEventReservation()} disabled={busy} pressedOpacity={0.85}>
            <Text style={styles.moreTxt}>Bloquer les crédits</Text>
          </PressableClean>
        ) : null}
        {!readOnly && eventHeld > 0 ? (
          <PressableClean
            onPress={() =>
              Alert.alert(
                'Libérer les crédits ?',
                `${eventHeld} crédit${eventHeld > 1 ? 's' : ''} redeviendront disponibles.`,
                [
                  { text: 'Annuler', style: 'cancel' },
                  { text: 'Libérer', style: 'destructive', onPress: () => void releaseReservation() },
                ],
              )
            }
            disabled={busy}
            pressedOpacity={0.85}
          >
            <Text style={styles.moreTxt}>Libérer les crédits</Text>
          </PressableClean>
        ) : null}
      </View>

      <DistributionInvoiceSheet
        visible={invoiceGuestId != null}
        eventId={eventId}
        eventTitle={eventTitle}
        guestName={invoiceGuest ? guestFirstName(invoiceGuest.displayName, invoiceGuest.firstName) : nextName}
        invitationCount={Math.max(phoneGuests.length, invoiceGuestId ? 1 : 0)}
        scannerQty={scannerSeatQuantity(rolesQuery.data)}
        coverCredits={coverCredits}
        seatingLine={seatingLine}
        seatingBlock={seatingBlocksDistribution(
          seatingOptionQuery.data?.option ?? {
            choice: 'unset',
            paymentStatus: 'none',
            paymentTransactionId: null,
            paidAt: null,
            configured: false,
          },
        )}
        onClose={() => setInvoiceGuestId(null)}
        onCreditsSettled={async () => {
          await refreshAll();
        }}
        onSeatingSettled={async () => {
          await seatingOptionQuery.refetch();
          await refreshAll();
        }}
        onDistribute={() => void sendAfterPayment()}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  intro: { gap: 4 },
  introTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  introHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  kpi: { flex: 1, gap: 2 },
  kpiValue: {
    fontFamily: fonts.display,
    fontSize: 28,
    letterSpacing: -0.6,
    color: colors.textPrimary,
  },
  kpiAccent: { color: colors.accentText },
  kpiWarn: { color: colors.warning },
  kpiLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  doneTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.success,
  },
  sectionLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${colors.accentText}22`,
  },
  avatarMuted: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${colors.destructive}18`,
  },
  avatarTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.accentText,
  },
  barTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    overflow: 'hidden',
    marginTop: spacing.xs,
  },
  barFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#25D366',
  },
  creditBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: `${colors.gold}55`,
    backgroundColor: colors.accentSubtle,
  },
  creditBannerWarn: {
    borderColor: `${colors.destructive}66`,
    backgroundColor: `${colors.destructive}14`,
  },
  creditBannerTxt: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.foreground,
  },
  creditBannerCta: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.goldSoft,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  waWarningText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textPrimary,
  },
  moreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  moreTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.goldSoft,
  },
  loader: { marginTop: spacing.sm },
  list: { gap: spacing.xs },
  guestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  guestRowError: {
    borderColor: `${colors.destructive}66`,
  },
  guestText: { flex: 1, minWidth: 0, gap: 2 },
  guestName: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  guestMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  guestWaCta: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: '#25D366',
  },
}));
