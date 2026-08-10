import { CameraView, useCameraPermissions } from 'expo-camera';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  ScannerFullScreenResult,
  type ScanFlashState,
} from '@/components/ScannerFullScreenResult';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { EmptyState } from '@/components/states/EmptyState';
import { passReferenceFromScan } from '@/lib/qr-payload';
import { formatUserError } from '@/lib/user-error';
import { validateAccessScan } from '@/services/scanner.service';
import type { ScannerValidationDisplay } from '@invora-types/scanner';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  eventId: string;
  eventTitle: string;
  onValidated?: () => void;
};

/**
 * Scanner organisateur authentifié — validate_access_scan → validate_pass.
 * Pas de session temporaire staff. Logique métier inchangée (Phase 5D = chrome/a11y).
 */
export function OrganizerScannerField({ eventId, eventTitle, onValidated }: Props) {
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
        const display = await validateAccessScan({
          eventId,
          passReference,
          gateCode: 'main',
          onlineOnly: true,
        });
        setResult(display);
        const ok = display.displayStatus === 'VALID';
        setFlashState(ok ? 'success' : 'denied');
        if (ok) onValidated?.();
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
          denialMessage: formatUserError(e, 'scanner'),
          eventTitle,
          gateCode: 'main',
        });
        setFlashState('denied');
      } finally {
        setBusy(false);
        setTimeout(() => {
          scannedRef.current = false;
        }, 1800);
      }
    },
    [busy, eventId, eventTitle, onValidated],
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
        icon="scan"
        title="Caméra requise"
        description="Autorisez la caméra pour scanner les QR codes des billets et pass. La saisie manuelle reste possible après autorisation."
        actionLabel="Autoriser"
        onAction={() => void requestPermission()}
      />
    );
  }

  const scanningLocked = busy || scannedRef.current || flashState !== 'idle';

  return (
    <View style={styles.wrap}>
      <SectionEyebrow mono>Contrôle d’entrée</SectionEyebrow>
      <Text style={styles.lead}>Pointez le QR du billet, ou saisissez le code ci-dessous.</Text>

      <View
        style={styles.cameraBox}
        accessibilityLabel="Zone de scan QR"
        accessibilityHint="Cadrez le QR code du billet dans le rectangle"
      >
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={
            scanningLocked ? undefined : ({ data }) => void runScan(data)
          }
        />
        <View style={styles.frame} pointerEvents="none" />
        {busy ? (
          <View
            style={styles.busyOverlay}
            accessibilityRole="progressbar"
            accessibilityLabel="Validation du billet en cours"
          >
            <ActivityIndicator color={colors.textPrimary} size="large" />
            <Text style={styles.busyText}>Validation…</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.hint} accessibilityLiveRegion="polite">
        {busy
          ? 'Validation en cours — ne pas scanner un second billet.'
          : flashState !== 'idle'
            ? 'Résultat affiché — retour automatique au scan.'
            : 'Prêt à scanner'}
      </Text>

      <View style={styles.manual}>
        <Text style={styles.manualLabel}>Saisie manuelle</Text>
        <TextInput
          style={styles.input}
          value={manual}
          onChangeText={setManual}
          placeholder="Code billet / pass"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="characters"
          autoCorrect={false}
          editable={!busy}
          accessibilityLabel="Code billet ou pass"
          accessibilityHint="Saisissez le code puis validez"
          onSubmitEditing={() => void runScan(manual)}
          returnKeyType="done"
        />
        <CtaButton
          label={busy ? 'Validation…' : 'Valider le code'}
          onPress={() => void runScan(manual)}
          disabled={busy || !manual.trim()}
          loading={busy}
          variant="primary"
        />
      </View>

      <ScannerFullScreenResult state={flashState} result={result} onDismiss={dismissFlash} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    minHeight: 120,
  },
  lead: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  cameraBox: {
    height: 280,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  frame: {
    position: 'absolute',
    top: '18%',
    left: '15%',
    right: '15%',
    bottom: '18%',
    borderWidth: 3,
    borderColor: colors.textPrimary,
    borderRadius: 8,
    opacity: 0.85,
  },
  busyOverlay: {
    ...StyleSheet.absoluteFillObject,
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
  manual: { gap: spacing.sm },
  manualLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 0.4,
    color: colors.textMuted,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minHeight: 52,
    color: colors.textPrimary,
    fontFamily: fonts.monoMedium,
    fontSize: 16,
    letterSpacing: 1.2,
  },
});
