import { CameraView, useCameraPermissions } from 'expo-camera';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  ScannerFullScreenResult,
  type ScanFlashState,
} from '@/components/ScannerFullScreenResult';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmptyState } from '@/components/states/EmptyState';
import { passReferenceFromScan } from '@/lib/qr-payload';
import { formatUserError } from '@/lib/user-error';
import {
  type ScannerTempSession,
  validateAccessScanTemp,
} from '@/services/scanner-temp-session.service';
import type { ScannerValidationDisplay } from '@invora-types/scanner';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  session: ScannerTempSession;
  onEnd: () => void;
};

export function PublicScannerField({ session, onEnd }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState<ScannerValidationDisplay | null>(null);
  const [flashState, setFlashState] = useState<ScanFlashState>('idle');
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState('');
  const scannedRef = useRef(false);

  const dismissFlash = useCallback(() => {
    setFlashState('idle');
    setResult(null);
  }, []);

  const runScan = useCallback(
    async (raw: string) => {
      if (busy || !raw.trim()) return;
      setBusy(true);
      scannedRef.current = true;
      try {
        const passReference = passReferenceFromScan(raw);
        const display = await validateAccessScanTemp({
          passReference,
          gateCode: session.gateCode,
        });
        setResult(display);
        const ok = display.displayStatus === 'VALID';
        setFlashState(ok ? 'success' : 'denied');
      } catch (e) {
        setResult({
          scanId: '',
          auditId: '',
          result: 'invalid',
          status: 'denied',
          displayStatus: 'UNKNOWN',
          firstName: '',
          lastName: '',
          accessTypeLabel: formatUserError(e, 'scanner'),
          eventTitle: session.eventTitle,
          gateCode: session.gateCode,
        });
        setFlashState('denied');
      } finally {
        setBusy(false);
        setTimeout(() => {
          scannedRef.current = false;
        }, 1800);
      }
    },
    [busy, session],
  );

  if (!permission) {
    return <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.lg }} />;
  }

  if (!permission.granted) {
    return (
      <EmptyState
        icon="camera-outline"
        title="Caméra requise"
        actionLabel="Autoriser"
        onAction={() => void requestPermission()}
      />
    );
  }

  const canScan = !busy && flashState === 'idle';

  return (
    <View style={styles.wrap}>
      <Text style={styles.eventTitle}>{session.eventTitle}</Text>
      <Text style={styles.meta}>Porte : {session.gateCode} · Session temporaire</Text>
      <View style={styles.cameraWrap}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={
            canScan && !scannedRef.current
              ? ({ data }) => void runScan(data)
              : undefined
          }
        />
        {busy ? (
          <View style={styles.overlay}>
            <ActivityIndicator color="#fff" size="large" />
          </View>
        ) : null}
      </View>
      <TextInput
        style={styles.manual}
        placeholder="Saisie manuelle"
        placeholderTextColor={colors.mutedForeground}
        value={manual}
        onChangeText={setManual}
        onSubmitEditing={() => void runScan(manual)}
      />
      <CtaButton
        label="Valider la saisie"
        onPress={() => void runScan(manual)}
        disabled={!manual.trim() || busy}
      />
      <CtaButton label="Terminer la session" variant="ghost" onPress={onEnd} style={{ marginTop: spacing.sm }} />
      <ScannerFullScreenResult state={flashState} result={result} onDismiss={dismissFlash} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.md },
  eventTitle: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  meta: {
    marginTop: spacing.xs,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  cameraWrap: {
    marginTop: spacing.md,
    borderRadius: radius.lg,
    overflow: 'hidden',
    height: 280,
    backgroundColor: colors.card,
  },
  camera: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  manual: {
    marginTop: spacing.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.foreground,
    fontFamily: fonts.sans,
    fontSize: 15,
    marginBottom: spacing.sm,
  },
});
