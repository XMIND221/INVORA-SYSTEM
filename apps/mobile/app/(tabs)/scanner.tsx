import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ScannerFullScreenResult,
  type ScanFlashState,
} from '@/components/ScannerFullScreenResult';
import { ScannerDashboard } from '@/components/scanner/ScannerDashboard';
import { ScannerEventCard } from '@/components/scanner/ScannerEventCard';
import { SmartScannerInsights } from '@/components/event-os/SmartScannerInsights';
import { ScannerFieldStats } from '@/components/scanner/ScannerFieldStats';
import { buildScannerInsights } from '@/lib/smart-scanner-engine';
import { ScannerHistoryList } from '@/components/scanner/ScannerHistoryList';
import { ScannerSearchPanel } from '@/components/scanner/ScannerSearchPanel';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { OfflineState } from '@/components/states/OfflineState';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { useScannerOfflineSync } from '@/hooks/useScannerOfflineSync';
import { useScannerSession } from '@/hooks/useScannerSession';
import {
  useScannerFieldAnalytics,
  useScannerHistory,
  useScannerLiveStats,
} from '@/hooks/useScannerStats';
import { useUserCapabilities } from '@/hooks/useUserCapabilities';
import { useRole } from '@/contexts/RoleContext';
import { passReferenceFromScan } from '@/lib/qr-payload';
import { formatUserError, isOfflineError } from '@/lib/user-error';
import { getLastScannerEventId, setLastScannerEventId } from '@/services/scanner-prefs.service';
import { validateAccessScan } from '@/services/scanner.service';
import type { ScannerSearchHit, ScannerValidationDisplay } from '@invora-types/scanner';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function ScannerScreen() {
  const router = useRouter();
  const { loading: roleLoading } = useRole();
  const caps = useUserCapabilities();
  const eventsQuery = useOrganizerEvents();
  const scannableEvents = useMemo(
    () =>
      (eventsQuery.data ?? []).filter((e) => e.status === 'published' || e.status === 'live'),
    [eventsQuery.data],
  );

  const [selectedEventId, setSelectedEventId] = useState<string | undefined>();
  const [prefsLoaded, setPrefsLoaded] = useState(false);

  useEffect(() => {
    void getLastScannerEventId().then((id) => {
      if (id) setSelectedEventId(id);
      setPrefsLoaded(true);
    });
  }, []);

  const {
    data: session,
    isLoading: sessionLoading,
    isError: sessionError,
    error: sessionQueryError,
    refetch: refetchSession,
  } = useScannerSession(selectedEventId);

  const activeEventId = selectedEventId ?? session?.eventId ?? scannableEvents[0]?.id;

  const liveStatsQuery = useScannerLiveStats(activeEventId);
  const historyQuery = useScannerHistory(activeEventId, 30);
  const fieldQuery = useScannerFieldAnalytics(activeEventId, caps.showFinance);
  const offlineSync = useScannerOfflineSync(activeEventId);

  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState<ScannerValidationDisplay | null>(null);
  const [flashState, setFlashState] = useState<ScanFlashState>('idle');
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const scannedRef = useRef(false);

  const selectEvent = useCallback((id: string) => {
    setSelectedEventId(id);
    void setLastScannerEventId(id);
  }, []);

  const eventId = activeEventId;
  const pickerEvents = scannableEvents;

  const scannerInsight = useMemo(() => {
    const live = liveStatsQuery.data;
    const summary = live
      ? {
          scansToday: live.entered,
          validated: live.entered,
          denied: live.denied,
          lastScanAt: null,
          lastScanHolder: null,
          lastScanStatus: null,
        }
      : null;
    return buildScannerInsights(summary, fieldQuery.data ?? null);
  }, [liveStatsQuery.data, fieldQuery.data]);

  const canScan = !!eventId && !busy && flashState === 'idle';

  const dismissFlash = useCallback(() => {
    setFlashState('idle');
    setResult(null);
  }, []);

  const runScan = useCallback(
    async (raw: string) => {
      if (!eventId || busy || !raw.trim()) return;
      setBusy(true);
      scannedRef.current = true;
      try {
        const passReference = passReferenceFromScan(raw);
        const display = await validateAccessScan({
          eventId,
          passReference,
          gateCode: session?.gateCode ?? 'main',
        });
        setResult(display);

        const queued = display.scanId.startsWith('off-') && !display.auditId;
        if (queued) {
          setFlashState('offline');
        } else {
          const ok = display.displayStatus === 'VALID';
          setFlashState(ok ? 'success' : 'denied');
        }

        void liveStatsQuery.refetch();
        void historyQuery.refetch();
        void offlineSync.sync();
      } catch (e) {
        if (isOfflineError(e)) {
          try {
            const passReference = passReferenceFromScan(raw);
            const display = await validateAccessScan({
              eventId,
              passReference,
              gateCode: session?.gateCode ?? 'main',
              forceOffline: true,
            });
            setResult(display);
            setFlashState('offline');
          } catch {
            setFlashState('offline');
          }
        } else {
          setResult({
            scanId: '',
            auditId: '',
            result: 'invalid',
            status: 'denied',
            displayStatus: 'UNKNOWN',
            firstName: '',
            lastName: '',
            accessTypeLabel: formatUserError(e, 'scanner'),
            eventTitle: session?.eventTitle ?? '',
            gateCode: session?.gateCode ?? 'main',
          });
          setFlashState('denied');
        }
      } finally {
        setBusy(false);
        setTimeout(() => {
          scannedRef.current = false;
        }, 1800);
      }
    },
    [busy, eventId, session, liveStatsQuery, historyQuery, offlineSync],
  );

  const onValidateHit = useCallback(
    (hit: ScannerSearchHit) => {
      void runScan(hit.passReference);
    },
    [runScan],
  );

  if (roleLoading) {
    return (
      <Screen title="Scanner">
        <LoadingState message="Vérification accès…" />
      </Screen>
    );
  }

  if (!caps.can('scanner.use')) {
    return (
      <Screen title="Scanner">
        <EmptyState
          icon="lock-closed-outline"
          title="Accès refusé"
          description="Ce compte n'a pas accès au scanner."
          actionLabel="Accueil"
          onAction={() => router.push('/(tabs)/accueil')}
        />
      </Screen>
    );
  }

  if (!permission) {
    return (
      <Screen title="Scanner">
        <LoadingState />
      </Screen>
    );
  }

  if (!permission.granted) {
    return (
      <Screen title="Scanner">
        <EmptyState
          icon="camera-outline"
          title="Caméra requise"
          actionLabel="Autoriser"
          onAction={() => void requestPermission()}
        />
      </Screen>
    );
  }

  return (
    <Screen title="Scanner" scroll keyboard>
      {liveStatsQuery.data ? (
        <ScannerDashboard
          stats={liveStatsQuery.data}
          lastSyncAt={offlineSync.lastSyncAt}
          pendingOffline={offlineSync.pendingCount}
        />
      ) : liveStatsQuery.isLoading ? (
        <LoadingState skeleton count={1} />
      ) : null}

      <Text style={styles.section}>Événement actif</Text>
      {pickerEvents.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.eventPicker}
        >
          {pickerEvents.map((e) => (
            <ScannerEventCard
              key={e.id}
              event={e}
              agentName={session?.agentName}
              selected={activeEventId === e.id}
              onSelect={() => selectEvent(e.id)}
            />
          ))}
        </ScrollView>
      ) : session?.eventTitle ? (
        <Text style={styles.sessionOnly}>{session.eventTitle}</Text>
      ) : null}

      {sessionLoading && prefsLoaded ? <LoadingState /> : null}
      {sessionError && isOfflineError(sessionQueryError) ? (
        <OfflineState onRetry={() => void refetchSession()} />
      ) : null}
      {sessionError && !isOfflineError(sessionQueryError) ? (
        <ErrorState
          message={formatUserError(sessionQueryError, 'scanner')}
          onRetry={() => void refetchSession()}
        />
      ) : null}

      <View style={styles.cameraWrap}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={
            !canScan || scannedRef.current
              ? undefined
              : ({ data }) => {
                  void runScan(data);
                }
          }
        />
        <View style={styles.frame} pointerEvents="none" />
        {busy ? (
          <View style={styles.overlay}>
            <ActivityIndicator color="#fff" size="large" />
          </View>
        ) : null}
      </View>

      <ScannerFullScreenResult state={flashState} result={result} onDismiss={dismissFlash} />

      <TextInput
        style={styles.input}
        placeholder="Référence manuelle"
        placeholderTextColor={colors.mutedForeground}
        value={manual}
        onChangeText={setManual}
        editable={canScan}
      />
      <CtaButton label="Valider" onPress={() => void runScan(manual)} disabled={!canScan} />

      <ScannerSearchPanel
        eventId={eventId}
        query={searchQuery}
        onChangeQuery={setSearchQuery}
        onValidateHit={onValidateHit}
        disabled={!canScan}
      />

      {historyQuery.data && historyQuery.data.length > 0 ? (
        <>
          <Text style={styles.section}>Historique</Text>
          <ScannerHistoryList entries={historyQuery.data} />
        </>
      ) : null}

      {fieldQuery.data && caps.showFinance ? (
        <ScannerFieldStats analytics={fieldQuery.data} />
      ) : null}

      {liveStatsQuery.data ? <SmartScannerInsights insight={scannerInsight} /> : null}

      {!pickerEvents.length && !eventsQuery.isLoading && !sessionLoading && prefsLoaded ? (
        <EmptyState
          icon="calendar-outline"
          title="Aucune expérience"
          actionLabel="Expériences"
          onAction={() => router.push('/(tabs)/evenements')}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  eventPicker: { paddingBottom: spacing.sm },
  cameraWrap: {
    height: 260,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  camera: { flex: 1 },
  frame: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2,
    borderColor: 'rgba(245,245,245,0.3)',
    margin: spacing.lg,
    borderRadius: radius.md,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionOnly: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.foreground,
    fontFamily: fonts.sans,
    marginBottom: spacing.sm,
  },
});
