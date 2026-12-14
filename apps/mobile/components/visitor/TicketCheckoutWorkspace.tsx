import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Alert, Linking, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { PaytechTestModeBanner } from '@/components/credits/PaytechTestModeBanner';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { Badge } from '@/components/ux/Badge';
import { BraiseText } from '@/components/ux/BraiseText';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmberHairline } from '@/components/ux/EmberHairline';
import { FadingRule } from '@/components/ux/FadingRule';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { TextField } from '@/components/ux/TextField';
import { VenueVisitorPass, VENUE_PASS_WIDTH } from '@/components/venue-visitor-pass/VenueVisitorPass';
import { useAuth } from '@/contexts/AuthContext';
import { formatFcfa } from '@/lib/format-fcfa';
import { visitorTotalFcfa } from '@/lib/vendre-pricing';
import {
  checkoutQuantityHint,
  peopleOnVenueTicketLabel,
  reservationPassDateIso,
} from '@/lib/buyer-identity';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { formatUserError } from '@/lib/user-error';
import { saveCheckoutBuyerProfile } from '@/services/profile.service';
import { checkoutPurchaseCtaLabel } from '@/lib/ticket-quantity';
import { truncateAfterPurchasePreview } from '@/lib/venue-public-profile';
import {
  basketCardCount,
  basketLinesFromSeats,
  basketSubtotalFcfa,
  clampSeats,
} from '@/lib/venue-basket';
import { parseEstablishmentType, venueVisitorLiveFromPublishedOffer } from '@/lib/venue-visitor-pass';
import {
  getVendrePricingQuote,
  initiateTicketPurchase,
  type VendrePricingQuote,
} from '@/services/ticket-checkout.service';
import {
  getPublishedVenue,
  listPublicTicketTypesForVenue,
  type PublicOffer,
} from '@/services/venue-discovery.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  useTheme();
  return (
    <View style={styles.field}>
      <SectionEyebrow mono style={styles.label}>
        {label}
      </SectionEyebrow>
      {children}
    </View>
  );
}

function availabilityBlock(offer: PublicOffer): string | null {
  const now = Date.now();
  if (offer.remaining != null && offer.remaining <= 0) return 'Épuisé';
  if (offer.saleStartsAt && new Date(offer.saleStartsAt).getTime() > now) {
    return `Ouvre le ${new Date(offer.saleStartsAt).toLocaleDateString('fr-FR')}`;
  }
  if (offer.saleEndsAt && new Date(offer.saleEndsAt).getTime() < now) {
    return 'Vente terminée';
  }
  return null;
}

export function TicketCheckoutWorkspace() {
  useTheme();
  const { width: winW } = useWindowDimensions();
  const router = useRouter();
  const { user, profile, refreshProfile } = useAuth();
  const { eventId: eventIdParam, offerId, title } = useLocalSearchParams<{
    eventId: string;
    offerId?: string;
    title?: string;
  }>();
  const eventId = Array.isArray(eventIdParam) ? eventIdParam[0] : eventIdParam;

  const [offers, setOffers] = useState<PublicOffer[] | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [seatsById, setSeatsById] = useState<Record<string, number>>({});
  const [quotes, setQuotes] = useState<Record<string, VendrePricingQuote>>({});
  const [buyerName, setBuyerName] = useState(profile?.full_name ?? '');
  const [buyerPhone, setBuyerPhone] = useState(profile?.phone ?? '');
  const [buyerEmail, setBuyerEmail] = useState(profile?.email ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const venueQuery = useQuery({
    queryKey: ['checkout-published-venue', eventId],
    queryFn: () => getPublishedVenue(eventId),
    enabled: Boolean(eventId),
    staleTime: 30_000,
  });

  const load = useCallback(async () => {
    try {
      setError(null);
      const rows = await listPublicTicketTypesForVenue(eventId);
      setOffers(rows);
      setSeatsById((prev) => {
        const next = { ...prev };
        for (const offer of rows) {
          if (next[offer.id] == null) {
            const preselect = offerId && offer.id === String(offerId) ? 1 : 0;
            next[offer.id] = clampSeats(preselect, offer.remaining);
          } else {
            next[offer.id] = clampSeats(next[offer.id] ?? 0, offer.remaining);
          }
        }
        return next;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger les offres.');
    }
  }, [eventId, offerId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const lines = useMemo(
    () => basketLinesFromSeats(offers ?? [], seatsById),
    [offers, seatsById],
  );
  const cards = basketCardCount(lines);
  const subtotal = basketSubtotalFcfa(lines);

  useEffect(() => {
    if (lines.length === 0) {
      setQuotes({});
      return;
    }
    let cancelled = false;
    void Promise.all(
      lines.map((line) =>
        getVendrePricingQuote(line.priceFcfa, line.seats, eventId).then((q) => [line.ticketTypeId, q] as const),
      ),
    )
      .then((pairs) => {
        if (cancelled) return;
        const next: Record<string, VendrePricingQuote> = {};
        for (const [id, q] of pairs) next[id] = q;
        setQuotes(next);
      })
      .catch(() => {
        if (!cancelled) setQuotes({});
      });
    return () => {
      cancelled = true;
    };
  }, [lines, eventId]);

  const visitorFee = lines.reduce((sum, line) => {
    const q = quotes[line.ticketTypeId];
    return sum + (q ? q.visitorFeeFcfa * line.seats : 0);
  }, 0);
  const total = lines.reduce((sum, line) => {
    const q = quotes[line.ticketTypeId];
    return sum + (q ? q.clientTotalFcfa : line.priceFcfa * line.seats);
  }, 0);
  const isFree = lines.length > 0 && lines.every((l) => l.priceFcfa === 0);
  const venue = venueQuery.data;

  const previewLives = useMemo(() => {
    if (!venue || !offers) return [];
    return offers.map((offer) =>
      venueVisitorLiveFromPublishedOffer({
        establishmentType: parseEstablishmentType(venue.establishmentType),
        venueName: venue.title || title || 'Établissement',
        coverUri: venue.coverUrl,
        venueLogoUri: venue.logoUrl,
        offerName: offer.name,
        location: [venue.locationAddress, venue.city].filter(Boolean).join(' · ') || undefined,
        phone: venue.contactPhone,
        email: venue.contactEmail,
        website: venue.website,
        priceLabel: offer.priceFcfa === 0 ? 'ENTRÉE LIBRE' : formatFcfa(offer.priceFcfa),
        holderName: buyerName.trim() || profile?.full_name || 'Visiteur',
        dateAt: reservationPassDateIso({
          eventStartsAt: venue.startsAt,
        }),
        peopleLabel: peopleOnVenueTicketLabel(Math.max(1, seatsById[offer.id] ?? 0), offer.name),
      }),
    );
  }, [buyerName, offers, profile?.full_name, seatsById, title, venue]);

  const canBuy =
    lines.length > 0 &&
    buyerName.trim().length > 1 &&
    buyerPhone.trim().length > 5 &&
    !!user;

  const ctaLabel = useMemo(
    () =>
      checkoutPurchaseCtaLabel({
        quantity: Math.max(1, cards),
        free: isFree,
        submitting,
      }),
    [cards, isFree, submitting],
  );

  const payLock = useRef(false);

  async function handleContinue() {
    if (payLock.current || !canBuy || lines.length === 0) return;
    payLock.current = true;
    setSubmitError(null);
    setSubmitting(true);
    try {
      if (user?.id) {
        await saveCheckoutBuyerProfile(user.id, {
          fullName: buyerName.trim(),
          phone: buyerPhone.trim(),
        }).catch(() => undefined);
        await refreshProfile().catch(() => undefined);
      }
      const eventUuid = venue?.id ?? eventId;
      const session = await initiateTicketPurchase({
        eventId: eventUuid,
        ticketTypeId: lines[0]!.ticketTypeId,
        quantity: cards,
        lines: lines.map((l) => ({ ticketTypeId: l.ticketTypeId, seats: l.seats })),
        buyerName: buyerName.trim(),
        buyerPhone: buyerPhone.trim(),
        buyerEmail: buyerEmail.trim() || undefined,
      });

      const qtyParam = `qty=${encodeURIComponent(String(cards))}`;
      const eventParam = eventUuid ? `&eventId=${encodeURIComponent(eventUuid)}` : '';
      if (session.free) {
        router.replace(`/billets/achat/success?free=1&${qtyParam}${eventParam}` as never);
        return;
      }

      if (!session.checkoutUrl) throw new Error('Aucune page de paiement reçue.');
      const canOpen = await Linking.canOpenURL(session.checkoutUrl);
      if (!canOpen) throw new Error('Impossible d’ouvrir la page de paiement Bictorys.');
      await Linking.openURL(session.checkoutUrl);

      router.replace(
        `/billets/achat/success?attempt=${encodeURIComponent(session.paymentAttemptId ?? '')}&${qtyParam}${eventParam}` as never,
      );
    } catch (e) {
      payLock.current = false;
      setSubmitting(false);
      const message = formatUserError(e, 'payment');
      setSubmitError(message);
      Alert.alert('Paiement impossible', message);
    }
  }

  function goLogin() {
    const qs = new URLSearchParams();
    if (eventId) qs.set('eventId', String(eventId));
    if (title) qs.set('title', String(title));
    const redirect = `/(tabs)/explorer/etablissement/checkout${
      qs.toString() ? `?${qs.toString()}` : ''
    }`;
    void savePostAuthParams({ redirect }).then(() => {
      router.push('/auth/enter' as never);
    });
  }

  if (offers === undefined && !error) {
    return <LoadingState message="Chargement des offres…" />;
  }

  if (error || !offers) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Offres indisponibles"
        description={error ?? "Aucune offre n'est plus disponible à la vente."}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }

  const buyable = offers.filter((o) => !availabilityBlock(o));
  const passW = VENUE_PASS_WIDTH.sm;
  const slideGap = 12;
  const slideInterval = passW + slideGap;

  return (
    <View style={styles.body}>
      {title ? (
        <View style={styles.hero}>
          <BraiseText variant="overline" muted>
            Établissement
          </BraiseText>
          <BraiseText variant="h1">{title}</BraiseText>
          <FadingRule inset />
        </View>
      ) : null}

      {isFree ? null : <PaytechTestModeBanner context="tickets" />}

      {previewLives.length > 0 ? (
        <View style={styles.passPreview}>
          <SectionHeader
            eyebrow="Tes cartes"
            title="Un type, une carte"
            titleVariant="braise"
            monoEyebrow
          />
          <BraiseText variant="bodySmall" muted>
            Glisse pour voir chaque offre. QR au verso après l’achat — ici c’est un aperçu.
          </BraiseText>
          <ScrollView
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            snapToInterval={slideInterval}
            decelerationRate="fast"
            snapToAlignment="start"
            contentContainerStyle={[styles.slides, { paddingRight: Math.max(24, winW - passW - 24) }]}
          >
            {offers.map((offer, i) => (
              <View key={offer.id} style={[styles.slide, { width: passW, marginRight: slideGap }]}>
                <VenueVisitorPass live={previewLives[i]!} size="sm" />
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {offers.map((offer) => {
        const blocked = availabilityBlock(offer);
        const seats = seatsById[offer.id] ?? 0;
        const maxed = clampSeats(seats + 1, offer.remaining) === seats;
        const kindTone =
          blocked || (offer.remaining != null && offer.remaining <= 0)
            ? 'error'
            : offer.priceFcfa === 0
              ? 'success'
              : offer.productKind === 'pass'
                ? 'accent'
                : 'pro';
        return (
          <SurfaceCard
            key={offer.id}
            elevated
            hairline
            style={[
              styles.offerCard,
              offer.productKind === 'pass' ? styles.offerCardPass : styles.offerCardEntry,
              offer.priceFcfa === 0 && !blocked ? styles.offerCardFree : null,
              blocked ? styles.offerCardBlocked : null,
            ]}
          >
            <Badge
              label={
                blocked
                  ? blocked
                  : offer.productKind === 'pass'
                    ? 'PASS'
                    : offer.priceFcfa === 0
                      ? 'GRATUIT'
                      : 'ENTRÉE'
              }
              tone={kindTone}
            />
            <BraiseText variant="h3">{offer.name}</BraiseText>
            <BraiseText variant="price" style={styles.offerPrice}>
              {offer.priceFcfa === 0
                ? 'Gratuit'
                : `${formatFcfa(visitorTotalFcfa(offer.priceFcfa))} / personne`}
            </BraiseText>
            {blocked ? (
              <Text style={styles.blockedText}>{blocked}</Text>
            ) : (
              <Field label="Personnes">
                <View style={styles.qtyRow}>
                  <PressableClean
                    style={[styles.qtyBtn, seats <= 0 && styles.qtyBtnDisabled]}
                    onPress={() =>
                      setSeatsById((s) => ({
                        ...s,
                        [offer.id]: clampSeats((s[offer.id] ?? 0) - 1, offer.remaining),
                      }))
                    }
                    pressedOpacity={0.85}
                    disabled={seats <= 0}
                    accessibilityLabel={`Diminuer ${offer.name}`}
                  >
                    <Text style={styles.qtyGlyph}>−</Text>
                  </PressableClean>
                  <Text style={styles.qtyValue}>{seats}</Text>
                  <PressableClean
                    style={[styles.qtyBtn, maxed && styles.qtyBtnDisabled]}
                    onPress={() =>
                      setSeatsById((s) => ({
                        ...s,
                        [offer.id]: clampSeats((s[offer.id] ?? 0) + 1, offer.remaining),
                      }))
                    }
                    pressedOpacity={0.85}
                    disabled={maxed}
                    accessibilityLabel={`Augmenter ${offer.name}`}
                  >
                    <Text style={styles.qtyGlyph}>+</Text>
                  </PressableClean>
                  {offer.quantity != null ? (
                    <Text style={styles.qtyRemaining}>{offer.remaining} restant(s)</Text>
                  ) : null}
                </View>
              </Field>
            )}
          </SurfaceCard>
        );
      })}
      {buyable.length === 0 ? (
        <View style={styles.blockedBox} accessibilityRole="alert">
          <InvoraIcon name="alert-circle" size={16} color={colors.danger} />
          <Text style={styles.blockedText}>Aucune offre n’est actuellement réservable.</Text>
        </View>
      ) : (
        <>
          <SurfaceCard elevated style={styles.summaryCard}>
            <SectionHeader
              eyebrow="Récapitulatif"
              title="Montant"
              titleVariant="braise"
              monoEyebrow
            />
            <EmberHairline />
            {!isFree ? (
              <View style={[styles.summaryRow, styles.summaryTotalRow]}>
                <Text style={styles.summaryTotalLabel}>Vous payez</Text>
                <Text style={styles.summaryTotalValue}>
                  {Object.keys(quotes).length === lines.length
                    ? formatFcfa(total)
                    : '…'}
                </Text>
              </View>
            ) : null}
            {lines.map((line) => (
              <View key={line.ticketTypeId} style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  {line.offerName} · {peopleOnVenueTicketLabel(line.seats, line.offerName)}
                </Text>
                <Text style={styles.summaryValue}>
                  {line.priceFcfa === 0 ? 'Gratuit' : formatFcfa(line.priceFcfa * line.seats)}
                </Text>
              </View>
            ))}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Cartes / QR</Text>
              <Text style={styles.summaryValue}>{cards}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Prix du billet</Text>
              <Text style={styles.summaryValue}>
                {subtotal === 0 ? 'Gratuit' : formatFcfa(subtotal)}
              </Text>
            </View>
            {!isFree ? (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Frais de service 10 %</Text>
                <Text style={styles.summaryValue}>
                  {Object.keys(quotes).length === lines.length ? formatFcfa(visitorFee) : '…'}
                </Text>
              </View>
            ) : null}
            {isFree ? (
              <View style={[styles.summaryRow, styles.summaryTotalRow]}>
                <Text style={styles.summaryTotalLabel}>Total</Text>
                <Text style={styles.summaryTotalValue}>Gratuit</Text>
              </View>
            ) : null}
            <Text style={styles.multiHint}>
              {checkoutQuantityHint(Math.max(1, cards), lines[0]?.seats)}
            </Text>
          </SurfaceCard>

          <SectionHeader
            eyebrow="Acheteur"
            title="Vos coordonnées"
            titleVariant="braise"
            monoEyebrow
          />
          <BraiseText variant="bodySmall" muted>
            Ces infos figurent sur chaque carte. Une carte par type, avec le nombre de personnes.
          </BraiseText>
          <TextField label="Nom complet" value={buyerName} onChangeText={setBuyerName} />
          <TextField
            label="Téléphone"
            value={buyerPhone}
            onChangeText={setBuyerPhone}
            keyboardType="phone-pad"
          />
          <TextField
            label="Email (optionnel)"
            value={buyerEmail}
            onChangeText={setBuyerEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {!user ? (
            <>
              <Text style={styles.authNote}>
                Créez un compte ou connectez-vous pour enregistrer votre nom et recevoir la carte.
              </Text>
              <CtaButton label="Se connecter" variant="secondary" onPress={goLogin} />
            </>
          ) : null}
          {submitError ? (
            <Text style={styles.error} accessibilityRole="alert">
              {submitError}
            </Text>
          ) : null}

          {venueQuery.data?.afterPurchaseInvora?.trim() ? (
            <PressableClean
              style={styles.afterPurchaseStrip}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
                  params: { eventId: eventId! },
                })
              }
              pressedOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel="En savoir plus sur l’accès après achat"
            >
              <InvoraIcon name="scan" size={16} color={colors.accent} />
              <Text style={styles.afterPurchaseTxt} numberOfLines={2}>
                {truncateAfterPurchasePreview(venueQuery.data.afterPurchaseInvora)}
              </Text>
              <Text style={styles.afterPurchaseLink}>En savoir plus</Text>
            </PressableClean>
          ) : null}

          <CtaButton
            label={user ? ctaLabel : 'Connectez-vous pour acheter'}
            onPress={() => {
              if (!user) {
                goLogin();
                return;
              }
              void handleContinue();
            }}
            disabled={user ? !canBuy || submitting : false}
            loading={submitting}
          />
        </>
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.md,
  },
  hero: { gap: 6 },
  offerCard: { gap: 8, borderLeftWidth: 4, borderLeftColor: colors.accent2 },
  offerCardEntry: { borderLeftColor: colors.accent2, backgroundColor: colors.accent2Subtle },
  offerCardPass: { borderLeftColor: colors.accent, backgroundColor: colors.accentSubtle },
  offerCardFree: { borderLeftColor: colors.success, backgroundColor: colors.successSubtle },
  offerCardBlocked: { borderLeftColor: colors.danger, backgroundColor: colors.errorSubtle },
  passPreview: { gap: 10, marginHorizontal: -spacing.screenGutter },
  slides: { paddingHorizontal: spacing.screenGutter, alignItems: 'flex-start' },
  slide: { alignItems: 'center' },
  offerPrice: { marginTop: 4 },
  blockedBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: `${colors.danger}55`,
    backgroundColor: `${colors.danger}15`,
  },
  blockedText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textPrimary,
  },
  field: { marginBottom: 0 },
  label: { marginBottom: spacing.xs },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  qtyBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceInteractive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnDisabled: { opacity: 0.4 },
  qtyGlyph: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  qtyValue: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 18,
    color: colors.textPrimary,
    minWidth: 28,
    textAlign: 'center',
  },
  qtyRemaining: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: spacing.sm,
  },
  summaryCard: { gap: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary, flex: 1, paddingRight: 8 },
  summaryValue: { fontFamily: fonts.monoMedium, fontSize: 13, color: colors.textPrimary },
  summaryTotalRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: 10,
    marginTop: 2,
  },
  summaryTotalLabel: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  summaryTotalValue: { fontFamily: fonts.monoSemiBold, fontSize: 16, color: colors.accent },
  multiHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
    marginTop: 4,
  },
  authNote: { fontFamily: fonts.sans, fontSize: 13, color: colors.warning, lineHeight: 18 },
  error: { fontFamily: fonts.sans, fontSize: 13, color: colors.danger, lineHeight: 18 },
  afterPurchaseStrip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.accentSubtle,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.accent2,
  },
  afterPurchaseTxt: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text,
  },
  afterPurchaseLink: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.accent,
    alignSelf: 'center',
  },
}));
