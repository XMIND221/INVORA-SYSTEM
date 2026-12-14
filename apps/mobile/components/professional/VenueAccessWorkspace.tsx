/**
 * Accès (établissement) — billets et passes vendus aux visiteurs.
 * En-tête compact + bouton rond, ligne de chiffres fine, liste serrée.
 * Sans accès : suggestions du catalogue du type de lieu, ajoutables d'un geste
 * (le prix et le stock restent à définir par l'établissement — rien n'est inventé).
 */
import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { formatFcfa } from '@/lib/format-fcfa';
import { venueOfferCatalog } from '@/lib/venue-visitor-pass';
import { professionalApplicationService } from '@/services/professional-application.service';
import { listTicketTypes, type TicketTypeRecord } from '@/services/ticket-types.service';
import type { EstablishmentType } from '@/types/professional-application';
import { fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  LUX,
  VenueCard,
  VenueChip,
  VenueGuideEmpty,
  VenueHead,
  VenuePill,
  VenueRoundAction,
  VenueRow,
  VenueScroll,
  VenueStatLine,
} from '@/components/professional/venue/VenueUi';

const BASE = '/(tabs)/compte/professionnel/etablissement/offres';

type Filter = 'all' | 'live' | 'draft';

function status(offer: TicketTypeRecord): { label: string; tone: 'ok' | 'wait' | 'off'; live: boolean } {
  if (!offer.isActive) return { label: 'BROUILLON', tone: 'off', live: false };
  if (offer.remaining === 0) return { label: 'ÉPUISÉ', tone: 'wait', live: false };
  if (offer.saleEndsAt && new Date(offer.saleEndsAt).getTime() < Date.now()) {
    return { label: 'TERMINÉ', tone: 'wait', live: false };
  }
  return { label: 'EN VENTE', tone: 'ok', live: true };
}

export function VenueAccessWorkspace() {
  useTheme();
  const router = useRouter();
  const [eventId, setEventId] = useState<string | null | undefined>(undefined);
  const [type, setType] = useState<EstablishmentType>('autre');
  const [offers, setOffers] = useState<TicketTypeRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [picked, setPicked] = useState<string[]>([]);

  const load = useCallback(async () => {
    try {
      setError(null);
      const app = await professionalApplicationService.myApplication();
      setType(app?.establishmentType ?? 'autre');
      const id = app?.venueEventId ?? null;
      setEventId(id);
      if (id) setOffers(await listTicketTypes(id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger vos accès.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const suggestions = useMemo(() => venueOfferCatalog(type).slice(0, 4), [type]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  function create(preset?: string[]) {
    const q = preset && preset.length ? `?preset=${encodeURIComponent(preset.join(','))}` : '';
    router.push(`${BASE}/lot${q}` as never);
  }

  if (eventId === undefined && !error) return <LoadingState message="Chargement de vos accès…" />;
  if (error) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger vos accès"
        description={error}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }
  if (eventId === null) {
    return (
      <EmptyState
        icon="business"
        title="Aucun établissement"
        description="Créez d’abord votre établissement pour vendre des billets ou des passes."
        actionLabel="Créer mon établissement"
        onAction={() => router.push('/(tabs)/compte/professionnel/etablissement/creer' as never)}
      />
    );
  }

  const withStatus = offers.map((o) => ({ offer: o, st: status(o) }));
  const liveCount = withStatus.filter((x) => x.st.live).length;
  const sold = offers.reduce((sum, o) => sum + (o.soldCount ?? 0), 0);
  const shown = withStatus.filter((x) =>
    filter === 'all' ? true : filter === 'live' ? x.st.live : !x.offer.isActive,
  );

  return (
    <VenueScroll refreshing={refreshing} onRefresh={() => void onRefresh()}>
      <VenueHead
        kicker="BILLETS & PASSES"
        title="Vos accès"
        meta={
          offers.length
            ? `${offers.length} accès · ${liveCount} en vente`
            : 'Ce que les visiteurs peuvent acheter'
        }
        right={<VenueRoundAction icon="add" label="Créer un accès" onPress={() => create()} />}
      />

      {offers.length === 0 ? (
        <VenueGuideEmpty
          icon="ticket-outline"
          title="Créez votre premier accès"
          hint="Choisissez un ou plusieurs types, vous fixerez ensuite le prix et le stock."
        >
          <View style={styles.chips}>
            {suggestions.map((opt) => (
              <VenueChip
                key={opt.code}
                label={opt.label}
                icon={picked.includes(opt.code) ? 'checkmark' : 'add'}
                on={picked.includes(opt.code)}
                onPress={() =>
                  setPicked((p) => (p.includes(opt.code) ? p.filter((c) => c !== opt.code) : [...p, opt.code]))
                }
              />
            ))}
          </View>
          <View style={styles.guideFoot}>
            <Text style={styles.guideFootTxt} onPress={() => create()}>
              Autre type…
            </Text>
            {picked.length ? (
              <VenueChip
                label={`Continuer (${picked.length})`}
                icon="arrow-forward"
                on
                onPress={() => create(picked)}
              />
            ) : null}
          </View>
        </VenueGuideEmpty>
      ) : (
        <>
          <VenueStatLine
            items={[
              { label: 'En vente', value: String(liveCount), tone: liveCount ? 'ok' : 'default' },
              { label: 'Brouillons', value: String(offers.filter((o) => !o.isActive).length) },
              { label: 'Vendus', value: String(sold) },
            ]}
          />
          <View style={styles.chips}>
            {(
              [
                ['all', 'Tous'],
                ['live', 'En vente'],
                ['draft', 'Brouillons'],
              ] as const
            ).map(([id, label]) => (
              <VenueChip key={id} label={label} on={filter === id} onPress={() => setFilter(id)} />
            ))}
          </View>
          <VenueCard>
            {shown.length === 0 ? (
              <Text style={styles.none}>Aucun accès dans ce filtre.</Text>
            ) : (
              shown.map(({ offer, st }, i) => (
                <VenueRow
                  key={offer.id}
                  icon={offer.productKind === 'pass' ? 'albums-outline' : 'ticket-outline'}
                  title={offer.name}
                  meta={[
                    offer.priceFcfa === 0 ? 'Gratuit' : formatFcfa(offer.priceFcfa),
                    offer.quantity == null ? 'illimité' : `${offer.remaining ?? 0}/${offer.quantity} restants`,
                    offer.soldCount ? `${offer.soldCount} vendus` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                  right={<VenuePill label={st.label} tone={st.tone} />}
                  onPress={() => router.push(`${BASE}/${offer.id}` as never)}
                  last={i === shown.length - 1}
                />
              ))
            )}
          </VenueCard>
        </>
      )}
    </VenueScroll>
  );
}

const styles = createThemedStyles(() => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  guideFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 34 },
  guideFootTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },
  none: { fontFamily: fonts.sans, fontSize: 12.5, color: LUX.muted, paddingVertical: 8 },
}));
