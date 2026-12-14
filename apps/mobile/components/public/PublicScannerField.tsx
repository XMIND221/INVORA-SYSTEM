import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ScannerFullScreenResult,
  type ScanFlashState,
} from '@/components/ScannerFullScreenResult';
import { InvoraScannerDeviceShell } from '@/components/scanner/InvoraScannerDeviceShell';
import { ScannerReticleLogo } from '@/components/scanner/ScannerReticleLogo';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmptyState } from '@/components/states/EmptyState';
import { passReferenceFromScan } from '@/lib/qr-payload';
import { formatUserError } from '@/lib/user-error';
import {
  type ScannerTempSession,
  validateAccessScanTemp,
} from '@/services/scanner-temp-session.service';
import type { ScannerValidationDisplay } from '@invora-types/scanner';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  session: ScannerTempSession;
  onEnd: () => void;
};

/** Scanner staff temporaire — coque appareil INVORA, logique validateAccessScanTemp inchangée. */
export function PublicScannerField({ session, onEnd }: Props) {
  useTheme();
  const focused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState<ScannerValidationDisplay | null>(null);
  const [flashState, setFlashState] = useState<ScanFlashState>('idle');
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState('');
  const scannedRef = useRef(false);

  const dismissFlash = useCallback(() => {
    scannedRef.current = false;
    setFlashState('idle');
    setResult(null);
  }, []);

  const runScan = useCallback(
    async (raw: string) => {
      // La caméra émet plusieurs détections par seconde : la ref bloque les doublons
      // avant le re-rendu (sinon le 2e appel répond « déjà scanné » sur un QR valide).
      if (busy || scannedRef.current || !raw.trim()) return;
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
        setFlashState(
          display.denialReason === 'offline_queued' ? 'offline' : ok ? 'success' : 'denied',
        );
      } catch (e) {
        const msg = formatUserError(e, 'scanner');
        setResult({
          scanId: '',
          auditId: '',
          result: 'invalid',
          status: 'denied',
          displayStatus: 'UNKNOWN',
          firstName: '',
          lastName: '',
          accessTypeLabel: msg,
          denialMessage: msg,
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
    return (
      <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel="Préparation caméra">
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <EmptyState
        icon="camera"
        title="Caméra requise"
        description="Autorisez la caméra pour scanner, ou utilisez la saisie manuelle après autorisation."
        actionLabel="Autoriser"
        onAction={() => void requestPermission()}
      />
    );
  }

  const canScan = !busy && flashState === 'idle';
  const statusLabel = busy
    ? 'Validation…'
    : flashState !== 'idle'
      ? 'Résultat'
      : 'Prêt à scanner';

  return (
    <View style={styles.wrap}>
      <InvoraScannerDeviceShell
        statusLabel={statusLabel}
        liveLine={`Porte ${session.gateCode} · ${session.eventTitle}`}
      >
        <View
          style={styles.cameraWrap}
          accessibilityLabel="Zone de scan QR"
          accessibilityHint="Cadrez le QR code dans la caméra"
        >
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
          <View style={styles.frame} pointerEvents="none">
            <ScannerReticleLogo size={64} />
          </View>
          {busy ? (
            <View
              style={styles.overlay}
              accessibilityRole="progressbar"
              accessibilityLabel="Validation du billet en cours"
            >
              <ActivityIndicator color={colors.textPrimary} size="large" />
              <Text style={styles.busyText}>Validation…</Text>
            </View>
          ) : null}
        </View>
      </InvoraScannerDeviceShell>

      <Text style={styles.hint} accessibilityLiveRegion="polite">
        {busy
          ? 'Validation en cours'
          : flashState !== 'idle'
            ? 'Résultat affiché'
            : 'Prêt à scanner — ou saisissez le code'}
      </Text>

      <Text style={styles.manualLabel}>Saisie manuelle</Text>
      <TextInput
        style={styles.manual}
        placeholder="Code billet / pass"
        placeholderTextColor={colors.textMuted}
        value={manual}
        onChangeText={setManual}
        onSubmitEditing={() => void runScan(manual)}
        autoCapitalize="characters"
        autoCorrect={false}
        editable={!busy}
        accessibilityLabel="Code billet ou pass"
        returnKeyType="done"
      />
      <CtaButton
        label={busy ? 'Validation…' : 'Valider le code'}
        onPress={() => void runScan(manual)}
        disabled={!manual.trim() || busy}
        loading={busy}
      />
      <CtaButton
        label="Terminer la session"
        variant="ghost"
        onPress={onEnd}
        style={{ marginTop: spacing.sm }}
      />
      <ScannerFullScreenResult state={flashState} result={result} onDismiss={dismissFlash} />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginTop: spacing.md, gap: spacing.sm },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    minHeight: 120,
  },
  cameraWrap: {
    overflow: 'hidden',
    height: 280,
    backgroundColor: '#000000',
  },
  camera: { flex: 1 },
  frame: {
    position: 'absolute',
    top: '18%',
    left: '15%',
    right: '15%',
    bottom: '18%',
    borderWidth: 3,
    borderColor: colors.scannerValidInk,
    borderRadius: 8,
    opacity: 0.85,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  busyText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  hint: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  manualLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  manual: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minHeight: 52,
    color: colors.textPrimary,
    fontFamily: fonts.monoMedium,
    fontSize: 16,
    letterSpacing: 1.2,
  },
}));
