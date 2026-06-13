import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { PublicBackLink } from '@/components/public/PublicBackLink';
import { PublicCodeLookup } from '@/components/public/PublicCodeLookup';
import { PublicScannerField } from '@/components/public/PublicScannerField';
import { StaffScannerMission } from '@/components/scanner/StaffScannerMission';
import { Screen } from '@/components/Screen';
import { ErrorState } from '@/components/states/ErrorState';
import { formatUserError } from '@/lib/user-error';
import { trackPublicAction } from '@/services/public-analytics.service';
import {
  activateScannerTempSession,
  clearScannerTempSession,
  getStoredScannerTempSession,
  refreshScannerTempSession,
  type ScannerTempSession,
} from '@/services/scanner-temp-session.service';

export default function PublicScannerScreen() {
  const params = useLocalSearchParams<{ code?: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tempSession, setTempSession] = useState<ScannerTempSession | null>(null);
  const [fieldMode, setFieldMode] = useState(false);

  useEffect(() => {
    void (async () => {
      const stored = await getStoredScannerTempSession();
      if (stored) {
        const refreshed = await refreshScannerTempSession();
        if (refreshed) setTempSession(refreshed);
      }
    })();
  }, []);

  useEffect(() => {
    const code = typeof params.code === 'string' ? params.code : '';
    if (code) void onActivate(code);
  }, [params.code]);

  async function onActivate(raw: string) {
    const value = raw.trim();
    if (!value) return;
    setError(null);
    setBusy(true);
    void trackPublicAction('scanner');
    try {
      const activated = await activateScannerTempSession(value);
      setTempSession(activated);
    } catch (e) {
      setError(formatUserError(e, 'scanner'));
    } finally {
      setBusy(false);
    }
  }

  async function onEndSession() {
    await clearScannerTempSession();
    setTempSession(null);
    setFieldMode(false);
  }

  if (fieldMode && tempSession) {
    return (
      <Screen title="Scanner" description="Présentez les QR à la caméra." scroll>
        <PublicBackLink />
        <PublicScannerField session={tempSession} onEnd={() => setFieldMode(false)} />
      </Screen>
    );
  }

  if (tempSession) {
    return (
      <Screen title="Scanner" description="Mission active — contrôle d'accès." scroll>
        <PublicBackLink />
        <StaffScannerMission
          session={tempSession}
          onScan={() => setFieldMode(true)}
          onDisconnect={() => void onEndSession()}
        />
      </Screen>
    );
  }

  return (
    <Screen
      title="Accès Scanner"
      description="Code ou QR reçu de l'organisateur — prêt en moins de 30 secondes."
      scroll
    >
      <PublicBackLink />
      <PublicCodeLookup
        placeholder="INV-SCAN-XXXXXX"
        busy={busy}
        onSubmit={(value) => void onActivate(value)}
      />
      {error ? <ErrorState message={error} onRetry={() => setError(null)} /> : null}
    </Screen>
  );
}
