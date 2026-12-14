/**
 * Scanner (établissement) — valide les accès présentés par les visiteurs.
 * Le bouton de scan est au centre ; les chiffres du jour tiennent sur une ligne
 * fine ; l'historique est une liste serrée. Les événements ont leur propre scanner.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Animated, Easing, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { OrganizerScannerField } from '@/components/scanner/OrganizerScannerField';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { useAuth } from '@/contexts/AuthContext';
import { formatHistoryStatus } from '@/lib/scanner-display';
import { professionalApplicationService } from '@/services/professional-application.service';
import { getMyVenue } from '@/services/professional-venue.service';
import { fetchScannerHistory, fetchScannerLiveStats } from '@/services/scanner.service';
import type { OrganizerEventListItem } from '@/services/events.service';
import type { ScannerHistoryEntry } from '@invora-types/scanner';
import { fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  LUX,
  VenueCard,
  VenueChip,
  VenueHead,
  VenueRow,
  VenueScroll,
  VenueStatLine,
} from '@/components/professional/venue/VenueUi';

type Filter = 'all' | 'ok' | 'ko';

function isOk(e: ScannerHistoryEntry) {
  return e.status === 'validated' || e.displayStatus === 'VALID';
}

export function VenueScannerWorkspace() {
  useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const [venue, setVenue] = useState<OrganizerEventListItem | null | undefined>(undefined);
  const [scanOpen, setScanOpen] = useState(false);
  const [history, setHistory] = useState<ScannerHistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const pulse = useRef(new Animated.Value(0)).current;

  const eventId = venue?.id;

  const statsQuery = useQuery({
    queryKey: ['scanner-live-stats', eventId],
    queryFn: () => fetchScannerLiveStats(eventId!),
    enabled: !!eventId,
    refetchInterval: 10_000,
  });

  const loadMeta = useCallback(async () => {
    if (!user?.id) return;
    try {
      setError(null);
      const app = await professionalApplicationService.myApplication();
      if (!app?.venueEventId) {
        setVenue(null);
        return;
      }
      const v = await getMyVenue(user.id, app.venueEventId);
      setVenue(v);
      if (v) setHistory(await fetchScannerHistory(v.id, 40));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger le scanner.');
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void loadMeta();
    }, [loadMeta]),
  );

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  async function onRefresh() {
    setRefreshing(true);
    await loadMeta();
    await statsQuery.refetch();
    setRefreshing(false);
  }

  if (venue === undefined && !error) return <LoadingState message="Chargement du scanner…" />;
  if (error) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger le scanner"
        description={error}
        actionLabel="Réessayer"
        onAction={() => void loadMeta()}
      />
    );
  }
  if (!venue) {
    return (
      <EmptyState
        icon="scan"
        title="Aucun établissement"
        description="Créez d’abord votre établissement pour scanner les accès des visiteurs."
      />
    );
  }

  const stats = statsQuery.data;
  const entered = stats?.todayValidated ?? 0;
  const denied = stats?.todayDenied ?? 0;
  const liveLine = stats ? `AUJOURD’HUI · ${entered} validé(s) · ${denied} refusé(s)` : null;
  const shown = history.filter((e) => (filter === 'all' ? true : filter === 'ok' ? isOk(e) : !isOk(e)));
  const ring = {
    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
    transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }],
  };

  return (
    <VenueScroll refreshing={refreshing} onRefresh={() => void onRefresh()}>
      <VenueHead
        kicker="SCANNER"
        title={venue.title}
        meta="Vert : accès validé · Rouge : refusé"
        status={stats ? { label: 'EN DIRECT', tone: 'ok' } : null}
      />

      {scanOpen ? (
        <View style={styles.scanBlock}>
          <PressableClean
            style={styles.close}
            onPress={() => setScanOpen(false)}
            pressedOpacity={0.85}
            accessibilityRole="button"
          >
            <InvoraIon name="close" size={14} color={LUX.gold} />
            <Text style={styles.closeTxt}>Fermer la caméra</Text>
          </PressableClean>
          <OrganizerScannerField
            eventId={venue.id}
            eventTitle={venue.title}
            liveLine={liveLine}
            onValidated={() => void onRefresh()}
          />
        </View>
      ) : (
        <View style={styles.hero}>
          <Animated.View style={[styles.ring, ring]} pointerEvents="none" />
          <PressableClean
            onPress={() => setScanOpen(true)}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel="Scanner un accès"
          >
            <LinearGradient
              colors={[LUX.goldBright, LUX.goldBright]}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={styles.scanBtn}
            >
              <InvoraIon name="scan-outline" size={38} color={LUX.onGold} />
              <Text style={styles.scanTxt}>Scanner</Text>
            </LinearGradient>
          </PressableClean>
          <Text style={styles.heroHint}>Caméra ou code saisi à la main</Text>
        </View>
      )}

      <VenueStatLine
        items={[
          { label: 'Validés', value: String(entered), tone: entered ? 'ok' : 'default' },
          { label: 'Refusés', value: String(denied), tone: denied ? 'error' : 'default' },
          { label: 'Taux', value: stats ? `${stats.validationRate} %` : '—' },
        ]}
      />

      <VenueCard
        kicker="DERNIERS PASSAGES"
        aside={
          history.length ? (
            <View style={styles.filters}>
              {(
                [
                  ['all', 'Tout'],
                  ['ok', 'Validés'],
                  ['ko', 'Refusés'],
                ] as const
              ).map(([id, label]) => (
                <VenueChip key={id} label={label} on={filter === id} onPress={() => setFilter(id)} />
              ))}
            </View>
          ) : null
        }
      >
        {history.length === 0 ? (
          <View style={styles.emptyRow}>
            <InvoraIon name="time-outline" size={15} color={LUX.muted} />
            <Text style={styles.emptyTxt}>Aucun passage pour l’instant.</Text>
            <Text style={styles.emptyLink} onPress={() => router.push('/(tabs)/compte/professionnel/etablissement/offres' as never)}>
              Voir les accès
            </Text>
          </View>
        ) : shown.length === 0 ? (
          <Text style={styles.emptyTxt}>Aucun passage dans ce filtre.</Text>
        ) : (
          shown.map((e, i) => {
            const ok = isOk(e);
            const time = new Date(e.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
            return (
              <VenueRow
                key={e.id}
                icon={ok ? 'checkmark-circle' : 'close-circle'}
                title={e.guestName}
                meta={[formatHistoryStatus(e.displayStatus, e.status), e.accessTypeLabel, e.agentName]
                  .filter(Boolean)
                  .join(' · ')}
                right={<Text style={[styles.time, { color: ok ? LUX.ok : LUX.error }]}>{time}</Text>}
                last={i === shown.length - 1}
              />
            );
          })
        )}
      </VenueCard>
    </VenueScroll>
  );
}

const styles = createThemedStyles(() => ({
  hero: { alignItems: 'center', justifyContent: 'center', paddingVertical: 18, gap: 10 },
  ring: {
    position: 'absolute',
    top: 18,
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 2,
    borderColor: LUX.goldBright,
  },
  scanBtn: {
    width: 132,
    height: 132,
    borderRadius: 66,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  scanTxt: { fontFamily: fonts.sansBold, fontSize: 14, color: LUX.onGold },
  heroHint: { fontFamily: fonts.sans, fontSize: 11.5, color: LUX.muted },
  scanBlock: { gap: 10 },
  close: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  closeTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: LUX.gold },
  filters: { flexDirection: 'row', gap: 4 },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  emptyTxt: { flex: 1, fontFamily: fonts.sans, fontSize: 12.5, color: LUX.muted },
  emptyLink: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },
  time: { fontFamily: fonts.monoSemiBold, fontSize: 11 },
}));
