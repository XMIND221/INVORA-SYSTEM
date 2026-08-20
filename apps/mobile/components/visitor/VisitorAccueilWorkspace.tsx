import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { RefreshControl, ScrollView, Share, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { EmptyState } from '@/components/states/EmptyState';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { ExplorerVenueCard } from '@/components/visitor/ExplorerVenueCard';
import { InvoraSpaceModeBadge } from '@/components/visitor/InvoraSpaceModeBadge';
import { VisitorEntryCarousel } from '@/components/visitor/VisitorEntryCarousel';
import { useAuth } from '@/contexts/AuthContext';
import { useGuestPasses } from '@/hooks/useGuestPasses';
import { useWalletWithOfflineFallback } from '@/hooks/useWalletAccesses';
import { isRealExplorerVenue } from '@/lib/explorer-ui';
import { listVisitorAccueilCards, listVisitorHomeCards } from '@/lib/visitor-accueil';
import { VISITOR_CLAIM_HREF } from '@/lib/visitor-passes';
import { toScannableQr } from '@/lib/qr-payload';
import { isRpcMissing } from '@/lib/supabase-errors';
import {
  clampPartySize,
  partyPlacesLabel,
  partySizeChoices,
} from '@/lib/visitor-party';
import { shareComeWithMe } from '@/lib/visitor-share';
import { feedback } from '@/lib/feedback';
import { openWhatsAppWithMessage } from '@/lib/whatsapp-share';
import {
  armTicketPartyEntry,
  buildPackSeatShareUrl,
  fetchTicketPartyPack,
} from '@/services/ticket-party.service';
import { listPublishedVenues } from '@/services/venue-discovery.service';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Accueil visiteur — passes réels + lieux publiés. Jamais de simulation. */
export function VisitorAccueilWorkspace() {
  useTheme();
  const router = useRouter();
  const { profile, user } = useAuth();
  const wallet = useWalletWithOfflineFallback();
  const guestPasses = useGuestPasses();
  const accesses = wallet.data ?? [];
  const guests = guestPasses.data ?? [];

  const first =
    profile?.full_name?.trim().split(/\s+/)[0] ??
    user?.email?.split('@')[0] ??
    null;

  const [refreshing, setRefreshing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [partySize, setPartySize] = useState(1);
  const [armedQr, setArmedQr] = useState<string | null>(null);
  const [arming, setArming] = useState(false);
  const [shareToken, setShareToken] = useState<string | null>(null);

  const venuesQuery = useQuery({
    queryKey: ['visitor-accueil-venues'],
    queryFn: () => listPublishedVenues({ limit: 8 }),
    staleTime: 30_000,
  });

  const refetchWallet = wallet.refetch;
  const refetchGuests = guestPasses.refetch;
  const refetchVenues = venuesQuery.refetch;

  useFocusEffect(
    useCallback(() => {
      void refetchWallet();
      void refetchGuests();
      void refetchVenues();
    }, [refetchWallet, refetchGuests, refetchVenues]),
  );

  const liveCards = useMemo(
    () => listVisitorHomeCards(accesses, guests),
    [accesses, guests],
  );
  const cards = useMemo(
    () => listVisitorAccueilCards(accesses, guests),
    [accesses, guests],
  );
  const venues = useMemo(
    () => (venuesQuery.data ?? []).filter(isRealExplorerVenue),
    [venuesQuery.data],
  );
  const hasLive = liveCards.length > 0;
  const active = cards[Math.min(activeIndex, Math.max(0, cards.length - 1))] ?? null;
  const remaining = active?.remainingSeats ?? 0;
  const showParty = !!active && remaining > 0 && active.passKind === 'ticket';
  const choices = showParty ? partySizeChoices(remaining) : remaining > 0 ? [1] : [];
  const canArm = remaining > 0 && !!active && !active.isSimulation;

  useEffect(() => {
    setActiveIndex((i) => (i >= cards.length ? 0 : i));
  }, [cards.length]);

  useEffect(() => {
    setArmedQr(null);
    setPartySize(1);
    setShareToken(null);
  }, [active?.id]);

  async function onRefresh() {
    setRefreshing(true);
    try {
      await Promise.all([wallet.refetch(), guestPasses.refetch(), venuesQuery.refetch()]);
    } finally {
      setRefreshing(false);
    }
  }

  function open(route: string) {
    router.push(route as never);
  }

  function openVenue(eventId: string, title: string) {
    router.push({
      pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
      params: { eventId, title },
    } as never);
  }

  async function onReadyToEnter() {
    if (!active || !canArm) return;
    const size = clampPartySize(partySize, remaining);
    if (size < 1) {
      feedback.info('Plus de place sur cette carte.');
      return;
    }
    const classicQr = toScannableQr(active.qrValue);

    if (active.passKind === 'invitation') {
      if (!classicQr) {
        feedback.error('QR invitation introuvable.');
        return;
      }
      setArmedQr(classicQr);
      return;
    }

    if (size === 1 && classicQr) {
      setArmedQr(classicQr);
      return;
    }

    if (!active.eventId) {
      feedback.error('Carte incomplète.');
      return;
    }
    setArming(true);
    try {
      const armed = await armTicketPartyEntry(active.eventId, size);
      const partyQr = toScannableQr(armed.qrPayload);
      if (!partyQr) throw new Error('arm_failed');
      setArmedQr(partyQr);
      setShareToken(armed.shareToken);
      feedback.success(
        size > 1
          ? `Verrouillé · ${size} personnes · 90 secondes`
          : 'Verrouillé · 90 secondes',
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (/party_insufficient_seats/i.test(msg)) {
        feedback.error('Pas assez de places restantes.');
      } else if (isRpcMissing(error) && classicQr) {
        setArmedQr(classicQr);
        feedback.info('Un scan = une place. Le verrou groupe n’est pas encore actif.');
      } else if (classicQr && size === 1) {
        setArmedQr(classicQr);
      } else {
        feedback.error('Impossible de verrouiller. Réessaie.');
      }
    } finally {
      setArming(false);
    }
  }

  async function onComeWithMe() {
    if (!active?.comeShare) {
      feedback.info('Récupère ta carte pour inviter à cet événement.');
      return;
    }
    const result = await shareComeWithMe(active.comeShare, active.forbiddenSecrets);
    if (result === 'blocked') {
      feedback.error('Partage bloqué : données privées détectées.');
      return;
    }
    if (result === 'unavailable') {
      feedback.error('Partage indisponible sur cet appareil.');
    }
  }

  async function ensureShareToken(): Promise<string | null> {
    if (shareToken) return shareToken;
    if (!active?.eventId || active.isSimulation) return null;
    try {
      const pack = await fetchTicketPartyPack(active.eventId);
      if (pack?.shareToken) {
        setShareToken(pack.shareToken);
        return pack.shareToken;
      }
    } catch {
      /* ignore */
    }
    return null;
  }

  async function onGiveSeat() {
    if (!active || active.isSimulation) {
      feedback.info('Sur une vraie carte, tu détaches une place.');
      return;
    }
    if (remaining <= 1) {
      feedback.info('Il te faut plus d’une place pour en donner une.');
      return;
    }
    const token = await ensureShareToken();
    if (!token) {
      feedback.error('Partage indisponible pour l’instant.');
      return;
    }
    const url = buildPackSeatShareUrl(token);
    const message = [
      `🎟️ Je te file une place pour ${active.title}.`,
      '',
      'Si tu as INVORA, ouvre le lien. Sinon viens avec moi à la porte : je montre ma carte.',
      '',
      url,
    ].join('\n');
    const opened = await openWhatsAppWithMessage(message);
    if (!opened) {
      try {
        await Share.share({ message, title: `Place — ${active.title}` });
      } catch {
        feedback.error('Partage indisponible sur cet appareil.');
      }
    }
  }

  const primaryLabel = armedQr
    ? 'QR prêt — 90 s'
    : remaining > 1
      ? `Prêt à entrer · ${clampPartySize(partySize, remaining)}`
      : 'Prêt à entrer';

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
      refreshControl={
        <RefreshControl
          refreshing={refreshing || wallet.isRefetching}
          onRefresh={() => void onRefresh()}
          tintColor={colors.gold}
        />
      }
    >
      <View style={styles.switchRow}>
        <InvoraSpaceModeBadge tourId="space-switch" />
      </View>

      <Text style={styles.kicker}>Carte d’entrée</Text>
      <Text style={styles.hello}>{first ? `Bonjour ${first}` : 'Bonjour'}</Text>
      {hasLive && cards.length > 1 ? (
        <Text style={styles.simLead}>Tes événements — glisse pour changer.</Text>
      ) : null}

      {hasLive ? (
        <>
          <VisitorEntryCarousel
            cards={cards}
            activeIndex={activeIndex}
            onActiveIndex={setActiveIndex}
            armedQr={armedQr}
            onOpenCard={(card) => {
              if (armedQr) return;
              open(card.ctaRoute);
            }}
          />

          <View style={styles.list}>
            <SectionHeader
              eyebrow="Tes cartes"
              title="Mes événements"
              titleVariant="braise"
              monoEyebrow
            />
            {cards.map((card, i) => {
              const on = i === activeIndex;
              const meta =
                card.remainingSeats > 1
                  ? `${card.remainingSeats} places`
                  : card.support || '1 place';
              return (
                <PressableClean
                  key={card.id}
                  style={[styles.listRow, on && styles.listRowOn]}
                  onPress={() => {
                    setActiveIndex(i);
                    setArmedQr(null);
                  }}
                  pressedOpacity={0.9}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={card.title}
                >
                  <View style={styles.listCopy}>
                    <Text style={styles.listTitle} numberOfLines={1}>
                      {card.title}
                    </Text>
                    <Text style={styles.listMeta} numberOfLines={1}>
                      {meta}
                    </Text>
                  </View>
                  {on ? <Text style={styles.listNow}>Carte</Text> : null}
                </PressableClean>
              );
            })}
          </View>

          {showParty && choices.length > 0 ? (
            <View style={styles.party}>
              <Text style={styles.partyLabel}>
                Personnes qui passent avec toi · {partyPlacesLabel(remaining)}
              </Text>
              <View style={styles.chips}>
                {choices.map((n) => {
                  const on = n === clampPartySize(partySize, remaining);
                  return (
                    <PressableClean
                      key={n}
                      style={[styles.chip, on && styles.chipOn]}
                      onPress={() => {
                        setPartySize(n);
                        setArmedQr(null);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      accessibilityLabel={`${n} personne${n > 1 ? 's' : ''}`}
                    >
                      <Text style={[styles.chipTxt, on && styles.chipTxtOn]}>{n}</Text>
                    </PressableClean>
                  );
                })}
              </View>
            </View>
          ) : null}

          <CtaButton
            label={primaryLabel}
            variant="braise"
            loading={arming}
            onPress={() => void onReadyToEnter()}
          />

          <CtaButton label="Viens avec moi" variant="glass" onPress={() => void onComeWithMe()} />

          {remaining > 1 ? (
            <CtaButton
              label="Donner une place"
              variant="secondary"
              onPress={() => void onGiveSeat()}
            />
          ) : null}

          <PressableClean onPress={() => open(VISITOR_CLAIM_HREF)} pressedOpacity={0.85}>
            <Text style={styles.other}>Autre invitation</Text>
          </PressableClean>
        </>
      ) : (
        <>
          <EmptyState
            icon="ticket"
            title="Aucun pass pour l’instant"
            description="Achète un billet ou récupère une invitation. Rien n’est inventé ici."
          />
          <CtaButton
            label="Explorer les lieux"
            variant="braise"
            onPress={() => open('/(tabs)/explorer')}
          />
          <CtaButton
            label="Récupérer ma carte"
            variant="glass"
            onPress={() => open(VISITOR_CLAIM_HREF)}
          />
        </>
      )}

      {venues.length > 0 ? (
        <View style={styles.venues}>
          <SectionHeader
            eyebrow="Découvrir"
            title="Lieux à découvrir"
            titleVariant="braise"
            monoEyebrow
            action={
              <PressableClean
                style={styles.seeAll}
                onPress={() => open('/(tabs)/explorer')}
                pressedOpacity={0.7}
              >
                <Text style={styles.seeAllText}>Tout voir</Text>
                <InvoraIcon name="chevron-forward" size={13} color={colors.accentText} />
              </PressableClean>
            }
          />
          {venues.map((venue) => (
            <ExplorerVenueCard
              key={venue.id}
              venue={venue}
              onPress={() => openVenue(venue.id, venue.title)}
            />
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
    gap: spacing.md,
  },
  switchRow: {
    paddingTop: spacing.sm,
    alignItems: 'flex-start',
  },
  kicker: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.goldSoft,
    marginTop: spacing.sm,
  },
  hello: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.textSecondary,
  },
  simLead: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: -spacing.sm,
  },
  party: { gap: spacing.sm },
  partyLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minWidth: 44,
    height: 44,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  chipOn: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  chipTxtOn: {
    color: colors.textOnAccent,
  },
  other: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.goldSoft,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
  list: {
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  listRowOn: {
    borderColor: colors.goldSoft,
    backgroundColor: colors.accentSubtle,
  },
  listCopy: { flex: 1, minWidth: 0, gap: 2 },
  listTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  listMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  listNow: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.goldSoft,
  },
  venues: { gap: spacing.sm, marginTop: spacing.sm },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.accentText,
  },
}));
