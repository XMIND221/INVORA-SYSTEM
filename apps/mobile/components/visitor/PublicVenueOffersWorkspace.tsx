import { useCallback, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { VenueLocationSection } from '@/components/visitor/VenueLocationSection';
import { Badge } from '@/components/ux/Badge';
import { BraiseText } from '@/components/ux/BraiseText';
import { CtaButton } from '@/components/ux/CtaButton';
import { FadingRule } from '@/components/ux/FadingRule';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useVisitorLocation } from '@/hooks/useVisitorLocation';
import { formatFcfa } from '@/lib/format-fcfa';
import {
  getPublishedVenue,
  listPublicTicketTypesForVenue,
  type PublicOffer,
  type PublishedVenue,
} from '@/services/venue-discovery.service';
import { colors, fonts, spacing } from '@/constants/theme';

function OfferRow({
  offer,
  onBuy,
}: {
  offer: PublicOffer;
  onBuy: () => void;
}) {
  const availability =
    offer.quantity == null
      ? 'Disponible'
      : offer.remaining && offer.remaining > 0
        ? `${offer.remaining} restant(s)`
        : 'Épuisé';
  const soldOut = offer.quantity != null && (offer.remaining ?? 0) <= 0;

  return (
    <SurfaceCard elevated style={styles.card}>
      <View style={styles.cardTop}>
        <Badge
          label={offer.productKind === 'pass' ? 'PASS' : 'BILLET'}
          tone={offer.productKind === 'pass' ? 'accent' : 'neutral'}
        />
        <Badge
          label={availability}
          tone={soldOut ? 'error' : availability === 'Disponible' ? 'success' : 'warning'}
        />
      </View>
      <View style={styles.cardTitleRow}>
        <Text style={styles.cardTitle}>{offer.name}</Text>
        <Text style={styles.cardPrice}>
          {offer.priceFcfa === 0 ? 'Gratuit' : formatFcfa(offer.priceFcfa)}
        </Text>
      </View>
      {offer.description ? <Text style={styles.cardDesc}>{offer.description}</Text> : null}
      {offer.conditions ? <Text style={styles.cardMeta}>Conditions : {offer.conditions}</Text> : null}
      {offer.productKind === 'pass' && (offer.validFrom || offer.validUntil) ? (
        <Text style={styles.cardMeta}>
          Valable {offer.validFrom ? `du ${new Date(offer.validFrom).toLocaleDateString('fr-FR')} ` : ''}
          {offer.validUntil ? `au ${new Date(offer.validUntil).toLocaleDateString('fr-FR')}` : ''}
        </Text>
      ) : null}
      <CtaButton
        label={soldOut ? 'Épuisé' : 'Acheter'}
        onPress={onBuy}
        disabled={soldOut}
        variant={soldOut ? 'secondary' : 'primary'}
        style={styles.buyBtn}
      />
    </SurfaceCard>
  );
}

/** Lecture publique réelle — offres + localisation (Phase 1). */
export function PublicVenueOffersWorkspace() {
  const router = useRouter();
  const { eventId, title } = useLocalSearchParams<{ eventId: string; title?: string }>();
  const visitorLoc = useVisitorLocation({ autoRequest: true });
  const [offers, setOffers] = useState<PublicOffer[] | undefined>(undefined);
  const [venue, setVenue] = useState<PublishedVenue | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [rows, pub] = await Promise.all([
        listPublicTicketTypesForVenue(eventId),
        getPublishedVenue(eventId).catch(() => null),
      ]);
      setOffers(rows);
      setVenue(pub);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger les offres.');
    }
  }, [eventId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (offers === undefined && !error) {
    return <LoadingState message="Chargement des offres…" />;
  }

  if (error) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger les offres"
        description={error}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }

  const displayTitle = venue?.title || title || 'Établissement';

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <View style={styles.hero}>
        <BraiseText variant="overline" muted>
          Établissement
        </BraiseText>
        <BraiseText variant="h1">{displayTitle}</BraiseText>
        <FadingRule inset />
      </View>

      <VenueLocationSection
        title={displayTitle}
        address={venue?.locationAddress}
        city={venue?.city}
        locationLat={venue?.locationLat}
        locationLng={venue?.locationLng}
        visitorCoords={visitorLoc.coords}
      />

      <SectionHeader
        eyebrow="Offres"
        title="Billets & Pass"
        titleVariant="braise"
        monoEyebrow
      />

      {!offers || offers.length === 0 ? (
        <EmptyState
          icon="ticket"
          title="Aucune offre disponible"
          description="Cet établissement n'a pas encore publié de billet ou de pass."
        />
      ) : (
        <View style={styles.list}>
          {offers.map((offer) => (
            <OfferRow
              key={offer.id}
              offer={offer}
              onBuy={() =>
                router.push({
                  pathname: '/(tabs)/explorer/etablissement/checkout/[offerId]' as never,
                  params: { offerId: offer.id, eventId, title: displayTitle },
                } as never)
              }
            />
          ))}
        </View>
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
  list: { gap: spacing.cardGap },
  card: { gap: 8 },
  buyBtn: { marginTop: spacing.xs },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardTitle: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  cardPrice: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  cardDesc: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  cardMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
});
