import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { FavoriteToggleButton } from '@/components/visitor/FavoriteToggleButton';
import { PressableClean } from '@/components/PressableClean';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { useFavorites, type FavoriteItem } from '@/hooks/useFavorites';
import { useVisitorLocation } from '@/hooks/useVisitorLocation';
import { distanceLabelBetween, isValidGeoPoint } from '@/lib/geo-distance';
import { buildInAppClaimPath } from '@/lib/public-claim-url';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Tab = 'venues' | 'events';

function FavoriteRow({
  item,
  distanceLabel,
  onOpen,
}: {
  item: FavoriteItem;
  distanceLabel?: string | null;
  onOpen: () => void;
}) {
  return (
    <PressableClean
      style={styles.row}
      onPress={onOpen}
      pressedOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={item.title}
    >
      {item.coverUrl ? (
        <Image source={{ uri: item.coverUrl }} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, styles.thumbEmpty]} />
      )}
      <View style={styles.copy}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {[
            distanceLabel,
            item.city || item.locationAddress,
            item.startsAt
              ? new Date(item.startsAt).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'short',
                })
              : null,
          ]
            .filter(Boolean)
            .join(' · ') || '—'}
        </Text>
      </View>
      <FavoriteToggleButton eventId={item.eventId} title={item.title} />
    </PressableClean>
  );
}

/**
 * Mes favoris — établissements / événements (données réelles via list_my_favorites).
 */
export function FavoritesWorkspace() {
  useTheme();
  const router = useRouter();
  const { venues, events, isLoading, isRefreshing, refetch } = useFavorites();
  const visitorLoc = useVisitorLocation({ autoRequest: true });
  const [tab, setTab] = useState<Tab>('venues');

  const list = tab === 'venues' ? venues : events;

  const distanceFor = useMemo(() => {
    return (item: FavoriteItem) => {
      if (!visitorLoc.coords) return null;
      const p = {
        lat: item.locationLat ?? NaN,
        lng: item.locationLng ?? NaN,
      };
      if (!isValidGeoPoint(p)) return null;
      return distanceLabelBetween(visitorLoc.coords, p);
    };
  }, [visitorLoc.coords]);

  function openItem(item: FavoriteItem) {
    if (item.kind === 'venue') {
      router.push({
        pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
        params: { eventId: item.eventId, title: item.title },
      } as never);
      return;
    }
    router.push(buildInAppClaimPath(item.eventId) as never);
  }

  if (isLoading) {
    return <LoadingState message="Chargement des favoris…" />;
  }

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => void refetch()}
          tintColor={colors.gold}
        />
      }
    >
      <View style={styles.head}>
        <SectionEyebrow mono>Visiteur</SectionEyebrow>
        <Text style={styles.heading}>Mes favoris</Text>
      </View>

      <View style={styles.tabs}>
        <TabChip
          label={`Établissements (${venues.length})`}
          active={tab === 'venues'}
          onPress={() => setTab('venues')}
        />
        <TabChip
          label={`Événements (${events.length})`}
          active={tab === 'events'}
          onPress={() => setTab('events')}
        />
      </View>

      {list.length === 0 ? (
        <EmptyState
          icon="heart"
          title={tab === 'venues' ? 'Aucun établissement favori' : 'Aucun événement favori'}
          description={
            tab === 'venues'
              ? 'Enregistrez vos établissements préférés pour les retrouver rapidement.'
              : 'Ajoutez des événements à vos favoris pour les retrouver ici.'
          }
          actionLabel={tab === 'venues' ? 'Explorer' : undefined}
          onAction={tab === 'venues' ? () => router.push('/(tabs)/explorer' as never) : undefined}
        />
      ) : (
        <View style={styles.list}>
          {list.map((item) => (
            <FavoriteRow
              key={item.id}
              item={item}
              distanceLabel={distanceFor(item)}
              onOpen={() => openItem(item)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function TabChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={[styles.chip, active && styles.chipOn]}
      onPress={onPress}
      pressedOpacity={0.9}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
    >
      <Text style={[styles.chipTxt, active && styles.chipTxtOn]}>{label}</Text>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 120,
    gap: spacing.md,
  },
  head: { gap: spacing.xs },
  heading: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  chipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  chipTxtOn: { color: colors.accentText },
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
  },
  thumbEmpty: {},
  copy: { flex: 1, minWidth: 0, gap: 2 },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
}));
