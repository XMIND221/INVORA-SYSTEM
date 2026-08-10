import { useCallback, useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { useAuth } from '@/contexts/AuthContext';
import { formatFcfa } from '@/lib/format-fcfa';
import {
  getVendrePricingQuote,
  initiateTicketPurchase,
  type VendrePricingQuote,
} from '@/services/ticket-checkout.service';
import { listPublicTicketTypesForVenue, type PublicOffer } from '@/services/venue-discovery.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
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
  if (offer.remaining != null && offer.remaining <= 0) return 'Cette offre est épuisée.';
  if (offer.saleStartsAt && new Date(offer.saleStartsAt).getTime() > now) {
    return `La vente ouvre le ${new Date(offer.saleStartsAt).toLocaleDateString('fr-FR')}.`;
  }
  if (offer.saleEndsAt && new Date(offer.saleEndsAt).getTime() < now) {
    return 'La vente de cette offre est terminée.';
  }
  return null;
}

export function TicketCheckoutWorkspace() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { eventId, offerId, title } = useLocalSearchParams<{
    eventId: string;
    offerId: string;
    title?: string;
  }>();

  const [offer, setOffer] = useState<PublicOffer | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [quote, setQuote] = useState<VendrePricingQuote | null>(null);
  const [buyerName, setBuyerName] = useState(profile?.full_name ?? '');
  const [buyerPhone, setBuyerPhone] = useState(profile?.phone ?? '');
  const [buyerEmail, setBuyerEmail] = useState(profile?.email ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const offers = await listPublicTicketTypesForVenue(eventId);
      const found = offers.find((o) => o.id === offerId);
      setOffer(found ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger cette offre.');
    }
  }, [eventId, offerId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useEffect(() => {
    if (!offer) return;
    if (offer.quantity != null) {
      setQuantity((q) => Math.min(q, Math.max(offer.remaining ?? 0, 1)));
    }
  }, [offer]);

  useEffect(() => {
    if (!offer) return;
    let cancelled = false;
    void getVendrePricingQuote(offer.priceFcfa, quantity, eventId)
      .then((q) => {
        if (!cancelled) setQuote(q);
      })
      .catch(() => {
        if (!cancelled) setQuote(null);
      });
    return () => {
      cancelled = true;
    };
  }, [offer, quantity, eventId]);

  const blockedReason = offer ? availabilityBlock(offer) : null;
  const canBuy =
    !!offer &&
    !blockedReason &&
    buyerName.trim().length > 1 &&
    buyerPhone.trim().length > 5 &&
    !!user;

  async function handleContinue() {
    if (!offer || !canBuy) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const session = await initiateTicketPurchase({
        eventId,
        ticketTypeId: offer.id,
        quantity,
        buyerName: buyerName.trim(),
        buyerPhone: buyerPhone.trim(),
        buyerEmail: buyerEmail.trim() || undefined,
      });

      if (session.free) {
        router.replace('/billets/achat/success?free=1' as never);
        return;
      }

      if (!session.checkoutUrl) throw new Error('Aucune page de paiement reçue.');
      const canOpen = await Linking.canOpenURL(session.checkoutUrl);
      if (!canOpen) throw new Error('Impossible d’ouvrir la page de paiement PayTech.');
      await Linking.openURL(session.checkoutUrl);

      router.replace(`/billets/achat/success?attempt=${encodeURIComponent(session.paymentAttemptId ?? '')}` as never);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Achat impossible.';
      setSubmitError(message);
      Alert.alert('Paiement impossible', message);
    } finally {
      setSubmitting(false);
    }
  }

  if (offer === undefined && !error) {
    return <LoadingState message="Chargement de l'offre…" />;
  }

  if (error || !offer) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Offre indisponible"
        description={error ?? "Cette offre n'est plus disponible à la vente."}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }

  const subtotal = offer.priceFcfa * quantity;
  const fees = quote ? quote.visitorFeeFcfa * quantity : null;
  const total = quote?.clientTotalFcfa ?? subtotal;

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      {title ? (
        <View style={styles.hero}>
          <BraiseText variant="overline" muted>
            Établissement
          </BraiseText>
          <BraiseText variant="h1">{title}</BraiseText>
          <FadingRule inset />
        </View>
      ) : null}

      <SurfaceCard elevated hairline style={styles.offerCard}>
        <Badge
          label={offer.productKind === 'pass' ? 'PASS' : 'BILLET'}
          tone={offer.productKind === 'pass' ? 'accent' : 'neutral'}
        />
        <BraiseText variant="h3">{offer.name}</BraiseText>
        {offer.description ? (
          <BraiseText variant="bodySmall" muted>
            {offer.description}
          </BraiseText>
        ) : null}
        <BraiseText variant="price" style={styles.offerPrice}>
          {offer.priceFcfa === 0 ? 'Gratuit' : `${formatFcfa(offer.priceFcfa)} / unité`}
        </BraiseText>
      </SurfaceCard>

      {blockedReason ? (
        <View style={styles.blockedBox} accessibilityRole="alert">
          <InvoraIcon name="alert-circle" size={16} color={colors.danger} />
          <Text style={styles.blockedText}>{blockedReason}</Text>
        </View>
      ) : (
        <>
          <Field label="Quantité">
            <View style={styles.qtyRow}>
              <PressableClean
                style={styles.qtyBtn}
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                pressedOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Diminuer la quantité"
              >
                <Text style={styles.qtyGlyph}>−</Text>
              </PressableClean>
              <Text style={styles.qtyValue} accessibilityLabel={`Quantité ${quantity}`}>
                {quantity}
              </Text>
              <PressableClean
                style={styles.qtyBtn}
                onPress={() =>
                  setQuantity((q) =>
                    offer.quantity != null ? Math.min(offer.remaining ?? q, q + 1) : Math.min(20, q + 1),
                  )
                }
                pressedOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Augmenter la quantité"
              >
                <Text style={styles.qtyGlyph}>+</Text>
              </PressableClean>
              {offer.quantity != null ? (
                <Text style={styles.qtyRemaining}>{offer.remaining} restant(s)</Text>
              ) : null}
            </View>
          </Field>

          <SurfaceCard elevated style={styles.summaryCard}>
            <SectionHeader
              eyebrow="Récapitulatif"
              title="Montant"
              titleVariant="braise"
              monoEyebrow
            />
            <EmberHairline />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Sous-total</Text>
              <Text style={styles.summaryValue}>{formatFcfa(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Frais de service</Text>
              <Text style={styles.summaryValue}>{fees != null ? formatFcfa(fees) : '…'}</Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotalRow]}>
              <Text style={styles.summaryTotalLabel}>Total à payer</Text>
              <Text style={styles.summaryTotalValue}>{formatFcfa(total)}</Text>
            </View>
          </SurfaceCard>

          <SectionHeader
            eyebrow="Acheteur"
            title="Vos coordonnées"
            titleVariant="braise"
            monoEyebrow
          />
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
            <Text style={styles.authNote}>Connectez-vous pour continuer votre achat.</Text>
          ) : null}
          {submitError ? (
            <Text style={styles.error} accessibilityRole="alert">
              {submitError}
            </Text>
          ) : null}

          <CtaButton
            label={submitting ? 'Préparation…' : 'Continuer vers le paiement'}
            onPress={() => void handleContinue()}
            disabled={!canBuy || submitting}
            loading={submitting}
          />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.md,
  },
  hero: { gap: 6 },
  offerCard: { gap: 8 },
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
  summaryLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  summaryValue: { fontFamily: fonts.monoMedium, fontSize: 13, color: colors.textPrimary },
  summaryTotalRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: 10,
    marginTop: 2,
  },
  summaryTotalLabel: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  summaryTotalValue: { fontFamily: fonts.monoSemiBold, fontSize: 16, color: colors.accent },
  authNote: { fontFamily: fonts.sans, fontSize: 13, color: colors.warning, lineHeight: 18 },
  error: { fontFamily: fonts.sans, fontSize: 13, color: colors.danger, lineHeight: 18 },
});
