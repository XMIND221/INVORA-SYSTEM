import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { Badge, type BadgeTone } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { formatFcfa } from '@/lib/format-fcfa';
import { professionalApplicationService } from '@/services/professional-application.service';
import { listTicketTypes, type TicketTypeRecord } from '@/services/ticket-types.service';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function formatDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

function offerStatusLabel(offer: TicketTypeRecord): { label: string; tone: BadgeTone } {
  if (!offer.isActive) return { label: 'Brouillon', tone: 'neutral' };
  if (offer.remaining === 0) return { label: 'Épuisé', tone: 'warning' };
  if (offer.saleEndsAt && new Date(offer.saleEndsAt).getTime() < Date.now()) {
    return { label: 'Vente terminée', tone: 'warning' };
  }
  return { label: 'Publié', tone: 'success' };
}

function OfferCard({ offer, onPress }: { offer: TicketTypeRecord; onPress: () => void }) {
  const status = offerStatusLabel(offer);
  const availability =
    offer.quantity == null
      ? 'Illimité'
      : `${offer.remaining ?? 0} / ${offer.quantity} restants`;
  const period =
    offer.saleStartsAt || offer.saleEndsAt
      ? `Vente ${offer.saleStartsAt ? `du ${formatDate(offer.saleStartsAt)} ` : ''}${offer.saleEndsAt ? `au ${formatDate(offer.saleEndsAt)}` : ''}`
      : null;

  return (
    <SurfaceCard elevated onPress={onPress} style={styles.card}>
      <View style={styles.cardTop}>
        <Badge
          label={offer.productKind === 'pass' ? 'PASS' : 'BILLET'}
          tone={offer.productKind === 'pass' ? 'accent' : 'neutral'}
        />
        <Badge label={status.label} tone={status.tone} />
      </View>
      <View style={styles.cardTitleRow}>
        <Text style={styles.cardTitle} numberOfLines={1}>{offer.name}</Text>
        <Text style={styles.cardPrice}>{offer.priceFcfa === 0 ? 'Gratuit' : formatFcfa(offer.priceFcfa)}</Text>
      </View>
      <Text style={styles.cardMeta}>{availability}</Text>
      {period ? <Text style={styles.cardMeta}>{period}</Text> : null}
    </SurfaceCard>
  );
}

type Props = {
  /** Si fourni, utilisé directement — saute la résolution "mon établissement
   * professionnel" pour permettre la réutilisation sur un événement classique. */
  eventId?: string;
  onCreatePress?: () => void;
  onOfferPress?: (offerId: string) => void;
};

export function VenueOffersWorkspace({ eventId: eventIdProp, onCreatePress, onOfferPress }: Props = {}) {
  useTheme();
  const router = useRouter();
  const [eventId, setEventId] = useState<string | null | undefined>(undefined);
  const [offers, setOffers] = useState<TicketTypeRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      let resolved = eventIdProp ?? null;
      if (!resolved) {
        const app = await professionalApplicationService.myApplication();
        resolved = app?.venueEventId ?? null;
      }
      if (!resolved) {
        setEventId(null);
        return;
      }
      setEventId(resolved);
      const rows = await listTicketTypes(resolved);
      setOffers(rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger vos offres.');
    }
  }, [eventIdProp]);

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

  if (eventId === undefined && !error) {
    return <LoadingState message="Chargement de vos offres…" />;
  }

  if (error) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger vos offres"
        description={error}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }

  if (eventId === null) {
    return eventIdProp ? (
      <EmptyState icon="alert-circle" title="Événement introuvable" description="Impossible de charger cet événement." />
    ) : (
      <EmptyState
        icon="alert-circle"
        title="Aucun établissement"
        description="Créez d'abord votre établissement pour proposer des billets ou pass."
      />
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <SectionHeader
        eyebrow="Catalogue"
        title="Mes offres"
        description="Billets et pass de votre établissement."
        titleVariant="braise"
        monoEyebrow
        style={styles.sectionHead}
      />
      <CtaButton
        label="Créer un billet ou un pass"
        variant="pro"
        onPress={
          onCreatePress ?? (() => router.push('/(tabs)/compte/professionnel/etablissement/offres/creer' as never))
        }
        icon={<InvoraIcon name="add" size={18} color={colors.textOnAccent} />}
      />

      {offers.length === 0 ? (
        <EmptyState
          icon="ticket"
          title="Aucune offre pour l'instant"
          description="Créez votre premier billet ou pass pour commencer à vendre l'accès à votre établissement."
        />
      ) : (
        <View style={styles.list}>
          {offers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onPress={() =>
                onOfferPress
                  ? onOfferPress(offer.id)
                  : router.push(`/(tabs)/compte/professionnel/etablissement/offres/${offer.id}` as never)
              }
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.md,
  },
  sectionHead: { marginBottom: spacing.xs },
  list: { gap: spacing.sm },
  card: {
    gap: 6,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  cardTitle: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.textPrimary },
  cardPrice: { fontFamily: fonts.monoSemiBold, fontSize: 14, color: colors.textPrimary },
  cardMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
}));
