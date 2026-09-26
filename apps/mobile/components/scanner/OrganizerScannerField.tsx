import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ScannerFullScreenResult,
  type ScanFlashState,
} from '@/components/ScannerFullScreenResult';
import { PressableClean } from '@/components/PressableClean';
import { InvoraScannerDeviceShell } from '@/components/scanner/InvoraScannerDeviceShell';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { EmptyState } from '@/components/states/EmptyState';
import { passReferenceFromScan } from '@/lib/qr-payload';
import { formatUserError } from '@/lib/user-error';
import { validateAccessScan } from '@/services/scanner.service';
import type { ScannerValidationDisplay } from '@invora-types/scanner';
import { INVORA_BRAND_COLORS } from '@/lib/invora-brand-assets';
import { ScannerReticleLogo } from '@/components/scanner/ScannerReticleLogo';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  eventTitle: string;
  onValidated?: () => void;
  /** Stats live compactes au-dessus du viseur (optionnel). */
  liveLine?: string | null;
};

const ACCENT = INVORA_BRAND_COLORS.gold;

function Corner({ style }: { style: object }) {
  return <View style={[styles.corner, style]} />;
}

/**
 * Scanner organisateur — appareil INVORA (coque + logo caméléon).
 * Logique métier inchangée : validate_access_scan.
 */
export function OrganizerScannerField({ eventId, eventTitle, onValidated, liveLine }: Props) {
  useTheme();
  const focused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState<ScannerValidationDisplay | null>(null);
  const [flashState, setFlashState] = useState<ScanFlashState>('idle');
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState('');
  const [manualOpen, setManualOpen] = useState(false);
  const [torch, setTorch] = useState(false);
  const scannedRef = useRef(false);
  const scanPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanPulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(scanPulse, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [scanPulse]);

  useEffect(() => {
    if (!focused) setTorch(false);
  }, [focused]);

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
        });
        setResult(display);
        const ok = display.displayStatus === 'VALID';
        setFlashState(
          display.denialReason === 'offline_queued' ? 'offline' : ok ? 'success' : 'denied',
        );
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
        <ActivityIndicator color={ACCENT} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <EmptyState
        icon="scan"
        title="Caméra requise"
        description="Autorisez la caméra pour scanner les QR. La saisie manuelle reste disponible ensuite."
        actionLabel="Autoriser la caméra"
        onAction={() => void requestPermission()}
      />
    );
  }

  const scanningLocked = busy || scannedRef.current || flashState !== 'idle';
  const statusLabel = busy
    ? 'VALIDATION…'
    : flashState !== 'idle'
      ? 'RÉSULTAT'
      : 'PRÊT · CADREZ LE QR';

  const beamOpacity = scanPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.15, 0.55],
  });
  const beamY = scanPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <View style={styles.wrap}>
      <InvoraScannerDeviceShell statusLabel={statusLabel} liveLine={liveLine}>
        <View
          style={styles.cameraBox}
          accessibilityLabel="Zone de scan QR"
          accessibilityHint="Cadrez le QR code dans le viseur"
        >
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            enableTorch={torch}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={
              scanningLocked ? undefined : ({ data }) => void runScan(data)
            }
          />

          <LinearGradient
            colors={['rgba(0,0,0,0.55)', 'transparent', 'transparent', 'rgba(0,0,0,0.65)']}
            locations={[0, 0.22, 0.72, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          <View style={styles.reticle} pointerEvents="none">
            <Corner style={styles.tl} />
            <Corner style={styles.tr} />
            <Corner style={styles.bl} />
            <Corner style={styles.br} />
            <View style={styles.logoCenter}>
              <ScannerReticleLogo size={72} />
            </View>
            {!busy && flashState === 'idle' ? (
              <Animated.View
                style={[
                  styles.beam,
                  {
                    opacity: beamOpacity,
                    transform: [
                      {
                        translateY: beamY.interpolate({
                          inputRange: [0, 1],
                          outputRange: [8, 168],
                        }),
                      },
                    ],
                  },
                ]}
              />
            ) : null}
          </View>

          <View style={styles.hudBottom} pointerEvents="box-none">
            <PressableClean
              style={[styles.hudBtn, torch && styles.hudBtnOn]}
              onPress={() => setTorch((v) => !v)}
              pressedOpacity={0.85}
              accessibilityLabel={torch ? 'Éteindre la lampe' : 'Allumer la lampe'}
            >
              <InvoraIcon
                name="flash"
                size={18}
                color={torch ? '#0B0E13' : colors.textPrimary}
              />
            </PressableClean>
            <Text style={styles.hudHint}>Pointez le QR · validation auto</Text>
            <PressableClean
              style={styles.hudBtn}
              onPress={() => setManualOpen((v) => !v)}
              pressedOpacity={0.85}
              accessibilityLabel="Saisie manuelle"
            >
              <InvoraIcon name="grid" size={18} color={colors.textPrimary} />
            </PressableClean>
          </View>

          {busy ? (
            <View
              style={styles.busyOverlay}
              accessibilityRole="progressbar"
              accessibilityLabel="Validation du billet en cours"
            >
              <ActivityIndicator color={ACCENT} size="large" />
              <Text style={styles.busyText}>Analyse du pass…</Text>
            </View>
          ) : null}
        </View>
      </InvoraScannerDeviceShell>

      {manualOpen ? (
        <View style={styles.manual}>
          <Text style={styles.manualLabel}>CODE MANUEL</Text>
          <TextInput
            style={styles.input}
            value={manual}
            onChangeText={setManual}
            placeholder="INV-…"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!busy}
            accessibilityLabel="Code billet ou pass"
            onSubmitEditing={() => void runScan(manual)}
            returnKeyType="done"
            autoFocus
          />
          <CtaButton
            label={busy ? 'Validation…' : 'Valider'}
            onPress={() => void runScan(manual)}
            disabled={busy || !manual.trim()}
            loading={busy}
            variant="braise"
          />
        </View>
      ) : null}

      <ScannerFullScreenResult state={flashState} result={result} onDismiss={dismissFlash} />
    </View>
  );
}

const RETICLE = 200;
const CORNER = 28;

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    minHeight: 120,
  },
  cameraBox: {
    height: 380,
    backgroundColor: '#050505',
  },
  cameraIdle: {
    backgroundColor: '#050505',
  },
  reticle: {
    position: 'absolute',
    width: RETICLE,
    height: RETICLE,
    top: '50%',
    left: '50%',
    marginTop: -RETICLE / 2,
    marginLeft: -RETICLE / 2,
  },
  logoCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: ACCENT,
  },
  tl: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 4 },
  tr: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 4 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 4 },
  br: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 4 },
  beam: {
    position: 'absolute',
    left: 10,
    right: 10,
    height: 2,
    backgroundColor: ACCENT,
    shadowColor: ACCENT,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  hudBottom: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hudBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
  },
  hudBtnOn: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  hudHint: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.72)',
  },
  busyOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  busyText: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 13,
    letterSpacing: 1.2,
    color: ACCENT,
  },
  manual: { gap: spacing.sm },
  manualLabel: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: colors.textMuted,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.4)',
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
}));
