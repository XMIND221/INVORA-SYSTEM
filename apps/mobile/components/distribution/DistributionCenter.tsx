import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { MotherCardShareCapture } from '@/components/distribution/MotherCardShareCapture';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useInviterDistributionShare } from '@/hooks/useInviterDistributionShare';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';
import { buildShareMessage } from '@/lib/distribution-share';
import { creditGateMessage, formatCredits } from '@/lib/invora-credits';
import { invoraCardPropsFromLive } from '@/lib/invora-card/build-props-from-live';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import { feedback } from '@/lib/feedback';
import { hapticLight } from '@/lib/haptics';
import { guestFirstName, openWhatsAppToPhone, whatsAppLinkConfigWarning, whatsAppPhoneDigits } from '@/lib/whatsapp-share';
import { shareMotherCardInvitation } from '@/lib/mother-card-share';
import type { OfficialCardContext } from '@/lib/official-card/prepare-official-card';
import { releaseEventCreditReservation, reserveEventCredits } from '@/services/credit-reservation.service';
import { listDistributionQueue, markCardsDistributed } from '@/services/distribution.service';
import { fetchInviterDistributionStats } from '@/services/inviter-distribution-stats.service';
import { loadParticipantRolesFromEvent, participantTotals } from '@/lib/access-types';
import { publicClaimUrlConfigHint } from '@/lib/public-claim-url';
import type { DistributionCard } from '@/types/distribution';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  eventTitle: string;
  accessCode?: string;
  eventSlug?: string;
  coverUri?: string | null;
  card?: InvoraCardProps;
  officialContext?: OfficialCardContext;
  onRefresh?: () => void;
};

/**
 * Distribution — un envoi WhatsApp à la fois. Mother Card hors du flux principal.
 */
export function DistributionCenter({
  eventId,
  eventTitle,
  accessCode,
  eventSlug,
  coverUri,
  card,
  officialContext,
  onRefresh,
}: Props) {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { balance, isLoading: creditsLoading, refetch: refetchCredits } = useInvoraCredits();
  const [busy, setBusy] = useState(false);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);

  useEffect(() => {
    setSkippedIds([]);
  }, [eventId]);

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

  const shareOpts = {
    officialClaimUrl: distributionShare.claimUrl,
    claimSecret: distributionShare.claimSecret,
  };

  const allGuestCards = useMemo(
    () => (queueQuery.data?.cards ?? []).filter((c) => c.kind === 'guest'),
    [queueQuery.data?.cards],
  );

  const pendingGuests = useMemo(() => {
    const list = allGuestCards.filter((c) => c.pending);
    return accessCode ? list.filter((c) => c.accessTypeCode === accessCode) : list;
  }, [allGuestCards, accessCode]);

  const sentCount = useMemo(() => {
    const list = accessCode
      ? allGuestCards.filter((c) => c.accessTypeCode === accessCode)
      : allGuestCards;
    return Math.max(0, list.length - pendingGuests.length);
  }, [allGuestCards, accessCode, pendingGuests.length]);

  const queue = useMemo(
    () => pendingGuests.filter((g) => !skippedIds.includes(g.id)),
    [pendingGuests, skippedIds],
  );

  const current = queue[0] ?? null;
  const pendingCount = pendingGuests.length;
  const totalGuests = pendingCount + sentCount;
  const step = Math.min(sentCount + 1, Math.max(totalGuests, 1));

  async function refreshAll() {
    await Promise.all([queueQuery.refetch(), creditStatsQuery.refetch(), refetchCredits()]);
    onRefresh?.();
    void queryClient.invalidateQueries({ queryKey: ['hub-invitations', eventId] });
    void queryClient.invalidateQueries({ queryKey: ['event-guests', eventId] });
  }

  async function shareMotherCard(channel: 'whatsapp' | 'native' = 'whatsapp') {
    if (!(await ensureCreditsForSend(1))) return;
    hapticLight();
    setBusy(true);
    try {
      await shareMotherCardInvitation({
        imageUri: await distributionShare.resolveImageUri(),
        message: distributionShare.message,
        title: `Invitation — ${eventTitle}`,
        channel,
      });
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Partage impossible');
    } finally {
      setBusy(false);
    }
  }

  async function ensureCreditsForSend(needed: number): Promise<boolean> {
    const fresh = await refetchCredits();
    const stats = await fetchInviterDistributionStats(eventId);
    const held = stats?.creditsHeld ?? 0;
    const cover = fresh.remaining + held;
    if (cover >= Math.max(1, needed)) return true;
    const gate = creditGateMessage({
      remaining: cover,
      needed: Math.max(1, needed),
    });
    Alert.alert(gate.title, gate.body, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Recharger',
        onPress: () => router.push('/(tabs)/compte/credits' as never),
      },
    ]);
    return false;
  }

  function confirmReleaseReservation() {
    const held = creditStatsQuery.data?.creditsHeld ?? 0;
    if (held <= 0) return;
    Alert.alert(
      'Libérer la réserve ?',
      `${held} crédit${held > 1 ? 's' : ''} redeviendront disponibles. Les invités non réclamés ne seront plus couverts par ce hold.`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Libérer', style: 'destructive', onPress: () => void releaseReservation() },
      ],
    );
  }

  async function releaseReservation() {
    setBusy(true);
    try {
      const result = await releaseEventCreditReservation(eventId);
      if (!result.ok) {
        feedback.error('Impossible de libérer la réserve.');
        return;
      }
      feedback.success(
        result.released > 0
          ? `${result.released} crédit${result.released > 1 ? 's' : ''} libéré${result.released > 1 ? 's' : ''}`
          : 'Aucune réserve à libérer',
      );
      await refreshAll();
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Libération impossible');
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
      if (!result.ok && result.reason === 'insufficient_credits') {
        Alert.alert(
          'Crédits insuffisants',
          `Il manque ${formatCredits(result.needed ?? 0)} crédit${(result.needed ?? 0) > 1 ? 's' : ''} pour couvrir ${target} place${target > 1 ? 's' : ''}.`,
          [
            { text: 'Annuler', style: 'cancel' },
            {
              text: 'Recharger',
              onPress: () => router.push('/(tabs)/compte/credits' as never),
            },
          ],
        );
        return;
      }
      feedback.success(
        result.unchanged
          ? 'Réserve déjà à jour'
          : `Réserve synchronisée · ${formatCredits(result.held ?? result.reserved ?? target)} en hold`,
      );
      await refreshAll();
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Réserve impossible');
    } finally {
      setBusy(false);
    }
  }

  async function sendToGuest(guest: DistributionCard) {
    hapticLight();
    const phone = guest.phone?.trim() ?? '';
    if (!whatsAppPhoneDigits(phone)) {
      feedback.error('Pas de numéro WhatsApp pour cet invité.');
      return;
    }
    if (!(await ensureCreditsForSend(1))) return;

    const message = buildShareMessage(guest, eventTitle, shareOpts);
    setBusy(true);
    try {
      const opened = await openWhatsAppToPhone(phone, message);
      if (!opened) {
        feedback.error("WhatsApp n'est pas installé sur cet appareil.");
        return;
      }
      await markCardsDistributed(eventId, [guest]);
      await refreshAll();
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Envoi impossible');
    } finally {
      setBusy(false);
    }
  }

  async function copyInvitationPack() {
    hapticLight();
    await Clipboard.setStringAsync(distributionShare.message);
    feedback.success('Invitation copiée');
  }

  function skipGuest(guest: DistributionCard) {
    hapticLight();
    setSkippedIds((ids) => (ids.includes(guest.id) ? ids : [...ids, guest.id]));
  }

  function resumeSkipped() {
    hapticLight();
    setSkippedIds([]);
  }

  function confirmMarkRemainingSent() {
    if (pendingGuests.length === 0) return;
    hapticLight();
    const n = pendingGuests.length;
    Alert.alert(
      'Marquer comme envoyés ?',
      `Cochez seulement si vous avez déjà envoyé le message à ${n} invité${n > 1 ? 's' : ''} (liste de diffusion WhatsApp).`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Marquer', onPress: () => void markRemainingSent() },
      ],
    );
  }

  async function markRemainingSent() {
    setBusy(true);
    try {
      await markCardsDistributed(eventId, pendingGuests);
      setSkippedIds([]);
      await refreshAll();
      feedback.success(
        `${pendingGuests.length} invitation${pendingGuests.length > 1 ? 's' : ''} marquée${pendingGuests.length > 1 ? 's' : ''} envoyée${pendingGuests.length > 1 ? 's' : ''}`,
      );
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Mise à jour impossible');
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

  const currentName = current ? guestFirstName(current.displayName, current.firstName) : '';
  const currentHasPhone = current ? Boolean(whatsAppPhoneDigits(current.phone ?? '')) : false;
  const eventHeld = creditStatsQuery.data?.creditsHeld ?? 0;
  const eventReserved = creditStatsQuery.data?.creditsReserved ?? 0;
  const coverCredits = balance.remaining + eventHeld;
  const creditsOk = !creditsLoading && coverCredits > 0;
  const creditsShortForQueue =
    !creditsLoading && creditsOk && pendingCount > 0 && coverCredits < pendingCount;
  const needsReservationSync = !creditsLoading && eventReserved <= 0 && (pendingCount > 0 || balance.remaining > 0);

  return (
    <View style={styles.wrap}>
      <MotherCardShareCapture
        ref={distributionShare.captureRef}
        card={previewCard}
        officialContext={officialContext}
        variant="hidden"
      />

      <View style={styles.statusRow}>
        <Text style={styles.statusTxt}>
          {pendingCount} en attente
          {sentCount > 0 ? ` · ${sentCount} envoyé${sentCount > 1 ? 's' : ''}` : ''}
        </Text>
      </View>

      <View
        style={[
          styles.creditBanner,
          (!creditsOk || creditsShortForQueue) && styles.creditBannerWarn,
        ]}
      >
        <Text style={styles.creditBannerTxt}>
          {creditsLoading
            ? 'Vérification crédits…'
            : !creditsOk
              ? 'Aucune couverture — rechargez ou réservez des crédits pour cet événement.'
              : creditsShortForQueue
                ? `Couverture · ${formatCredits(coverCredits)} (${formatCredits(eventHeld)} réservés + ${formatCredits(balance.remaining)} dispo) pour ${pendingCount} en attente.`
                : eventHeld > 0
                  ? `Réserve événement · ${formatCredits(eventHeld)} · dispo wallet · ${formatCredits(balance.remaining)} · débit au claim`
                  : `Solde · ${formatCredits(balance.remaining)} · débit à la réclamation`}
        </Text>
        {(!creditsOk || creditsShortForQueue) && !creditsLoading ? (
          <PressableClean
            onPress={() => router.push('/(tabs)/compte/credits' as never)}
            pressedOpacity={0.85}
          >
            <Text style={styles.creditBannerCta}>Recharger</Text>
          </PressableClean>
        ) : null}
      </View>

      {needsReservationSync ? (
        <PressableClean
          style={styles.releaseRow}
          onPress={() => void syncEventReservation()}
          disabled={busy}
          pressedOpacity={0.88}
        >
          <Text style={[styles.releaseTxt, styles.syncTxt]}>
            Synchroniser la réserve crédits (événements sans hold)
          </Text>
        </PressableClean>
      ) : null}

      {eventHeld > 0 ? (
        <PressableClean
          style={styles.releaseRow}
          onPress={confirmReleaseReservation}
          disabled={busy}
          pressedOpacity={0.88}
        >
          <Text style={styles.releaseTxt}>
            Libérer la réserve non utilisée ({formatCredits(eventHeld)})
          </Text>
        </PressableClean>
      ) : null}

      {pendingCount > 0 && current ? (
        <View style={styles.sendBlock}>
          {currentHasPhone ? (
            <CtaButton
              label={`Envoyer à ${currentName} · ${step} / ${totalGuests}`}
              variant="whatsapp"
              onPress={() => void sendToGuest(current)}
              loading={busy}
              disabled={!creditsOk}
            />
          ) : (
            <CtaButton
              label={`Passer ${currentName}`}
              variant="secondary"
              onPress={() => skipGuest(current)}
              disabled={busy}
            />
          )}
          {currentHasPhone ? (
            <PressableClean
              style={styles.skipRow}
              onPress={() => skipGuest(current)}
              disabled={busy}
              pressedOpacity={0.88}
            >
              <Text style={styles.skipTxt}>Passer — numéro incorrect</Text>
            </PressableClean>
          ) : (
            <Text style={styles.skipTxt}>Ajoutez un numéro WhatsApp, ou passez.</Text>
          )}
        </View>
      ) : pendingCount > 0 ? (
        <View style={styles.sendBlock}>
          <Text style={styles.hint}>
            {skippedIds.length} invité{skippedIds.length > 1 ? 's' : ''} passé
            {skippedIds.length > 1 ? 's' : ''}
          </Text>
          <CtaButton label="Reprendre la file" variant="whatsapp" onPress={resumeSkipped} disabled={busy} />
        </View>
      ) : (
        <View style={styles.sendBlock}>
          <Text style={styles.hint}>Tout est envoyé. Vous pouvez encore partager le message.</Text>
          <CtaButton
            label="Partager sur WhatsApp"
            variant="whatsapp"
            onPress={() => void shareMotherCard('whatsapp')}
            loading={busy}
          />
        </View>
      )}

      {waLinkWarning ? (
        <Text style={styles.waWarningText}>{waLinkWarning}</Text>
      ) : null}

      {listLoading ? (
        <ActivityIndicator color={colors.gold} style={styles.loader} />
      ) : listError ? (
        <Text style={styles.hint}>Liste indisponible — tirez pour réessayer.</Text>
      ) : pendingCount === 0 ? null : (
        <View style={styles.list}>
          {pendingGuests.map((guest) => (
            <GuestRow
              key={guest.id}
              guest={guest}
              active={guest.id === current?.id}
              skipped={skippedIds.includes(guest.id)}
              onWhatsApp={() => void sendToGuest(guest)}
            />
          ))}
        </View>
      )}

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
          <Text style={styles.moreTxt}>Copier le code</Text>
        </PressableClean>
        <PressableClean
          onPress={() => void copyInvitationPack()}
          disabled={busy || distributionShare.secretLoading}
          pressedOpacity={0.85}
        >
          <Text style={styles.moreTxt}>Copier le message</Text>
        </PressableClean>
        {pendingCount > 0 ? (
          <PressableClean onPress={confirmMarkRemainingSent} disabled={busy} pressedOpacity={0.85}>
            <Text style={styles.moreTxt}>Marquer envoyés</Text>
          </PressableClean>
        ) : null}
        {pendingCount > 0 ? (
          <PressableClean
            onPress={() => void shareMotherCard('whatsapp')}
            disabled={busy}
            pressedOpacity={0.85}
          >
            <Text style={styles.moreTxt}>Image</Text>
          </PressableClean>
        ) : null}
      </View>
    </View>
  );
}

function GuestRow({
  guest,
  active,
  skipped,
  onWhatsApp,
}: {
  guest: DistributionCard;
  active: boolean;
  skipped: boolean;
  onWhatsApp: () => void;
}) {
  const hasPhone = Boolean(whatsAppPhoneDigits(guest.phone ?? ''));
  return (
    <View style={[styles.guestRow, active && styles.guestRowActive, skipped && styles.guestRowSkipped]}>
      <View style={styles.guestCopy}>
        <Text style={styles.guestName} numberOfLines={1}>
          {guest.displayName}
        </Text>
        <Text style={styles.guestMeta} numberOfLines={1}>
          {[guest.accessLabel, hasPhone ? guest.phone : 'sans numéro', skipped ? 'passé' : null]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </View>
      {hasPhone && !skipped ? (
        <PressableClean style={styles.waBtn} onPress={onWhatsApp} pressedOpacity={0.88}>
          <InvoraIcon name="share-whatsapp" size={18} color="#fff" />
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusTxt: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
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
  releaseRow: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  releaseTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
  syncTxt: {
    color: colors.goldSoft,
  },
  sendBlock: { gap: spacing.xs },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  skipRow: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  skipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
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
  guestRowActive: {
    borderColor: '#25D366',
  },
  guestRowSkipped: {
    opacity: 0.55,
  },
  guestCopy: { flex: 1, gap: 2, minWidth: 0 },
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
  waBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#25D366',
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
