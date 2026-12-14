import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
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
import {
  InvoraScannerDeviceShell,
  type ScannerDeviceMetric,
} from '@/components/scanner/InvoraScannerDeviceShell';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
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
  /** Compteurs live affichés sur l’appareil (remplace liveLine). */
  metrics?: ScannerDeviceMetric[];
};

const ACCENT = INVORA_BRAND_COLORS.gold;

function Corner({ style }: { style: object }) {
  return <View style={[styles.corner, style]} />;
}

/**
 * Scanner organisateur — appareil INVORA (coque, viseur, médaillon logo au centre).
 * Logique métier inchangée : validate_access_scan.
 */
export function OrganizerScannerField({ eventId, eventTitle, onValidated, liveLine, metrics }: Props) {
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
    scannedRef.current = false;
    setFlashState('idle');
    setResult(null);
  }, []);

  const runScan = useCallback(
    async (raw: string) => {
      if (busy || scannedRef.current || !raw.trim()) return;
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

  const granted = permission?.granted === true;
  const scanningLocked = busy || flashState !== 'idle';
  const statusLabel = !granted
    ? 'CAMÉRA À ACTIVER'
    : busy
      ? 'VALIDATION…'
      : flashState !== 'idle'
        ? 'RÉSULTAT'
        : 'PRÊT À SCANNER';

  const beamOpacity = scanPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 0.7],
  });

  const controls = (
    <View style={styles.controlsRow}>
      <PressableClean
        style={[styles.ctrl, torch && styles.ctrlOn]}
        onPress={() => setTorch((v) => !v)}
        disabled={!granted}
        pressedOpacity={0.85}
        accessibilityLabel={torch ? 'Éteindre la lampe' : 'Allumer la lampe'}
      >
        <InvoraIcon name="flash" size={18} color={torch ? '#0B0E13' : 'rgba(255,248,238,0.9)'} />
        <Text style={[styles.ctrlTxt, torch && styles.ctrlTxtOn]}>Lampe</Text>
      </PressableClean>
      <Text style={styles.ctrlHint} numberOfLines={2}>
        {granted ? 'Cadrez le QR\nvalidation automatique' : 'Caméra inactive'}
      </Text>
      <PressableClean
        style={[styles.ctrl, manualOpen && styles.ctrlOn]}
        onPress={() => setManualOpen((v) => !v)}
        pressedOpacity={0.85}
        accessibilityLabel="Saisie manuelle du code"
      >
        <InvoraIcon name="grid" size={18} color={manualOpen ? '#0B0E13' : 'rgba(255,248,238,0.9)'} />
        <Text style={[styles.ctrlTxt, manualOpen && styles.ctrlTxtOn]}>Code</Text>
      </PressableClean>
    </View>
  );

  return (
    <View style={styles.wrap}>
      <InvoraScannerDeviceShell
        statusLabel={statusLabel}
        liveLine={liveLine}
        metrics={metrics}
        controls={controls}
        tone={!granted ? 'off' : scanningLocked ? 'busy' : 'ready'}
      >
        <View
          style={styles.cameraBox}
          accessibilityLabel="Zone de scan QR"
          accessibilityHint="Cadrez le QR code dans le viseur"
        >
          {granted ? (
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={torch}
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={scanningLocked ? undefined : ({ data }) => void runScan(data)}
            />
          ) : (
            <LinearGradient
              colors={['#11151C', '#07090D']}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          )}

          <LinearGradient
            colors={['rgba(0,0,0,0.45)', 'transparent', 'transparent', 'rgba(0,0,0,0.5)']}
            locations={[0, 0.2, 0.8, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          {granted ? (
          <View style={styles.reticle} pointerEvents="none">
            <Corner style={styles.tl} />
            <Corner style={styles.tr} />
            <Corner style={styles.bl} />
            <Corner style={styles.br} />
            {granted && !scanningLocked ? (
              <Animated.View
                style={[
                  styles.beam,
                  {
                    opacity: beamOpacity,
                    transform: [
                      {
                        translateY: scanPulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [14, RETICLE - 16],
                        }),
                      },
                    ],
                  },
                ]}
              />
            ) : null}
          </View>
          ) : null}

          {granted ? (
            <View style={styles.logoCenter} pointerEvents="none">
              <ScannerReticleLogo size={78} active={!scanningLocked} />
            </View>
          ) : null}

          {!permission ? (
            <View style={styles.overlay} accessibilityRole="progressbar" accessibilityLabel="Préparation caméra">
              <ActivityIndicator color={ACCENT} />
            </View>
          ) : !granted ? (
            <View style={styles.permission}>
              <ScannerReticleLogo size={72} active={false} style={styles.permissionLogo} />
              <Text style={styles.permissionTitle}>Activez la caméra</Text>
              <Text style={styles.permissionTxt}>
                Pour scanner les QR. Le code manuel reste possible.
              </Text>
              <PressableClean
                style={styles.permissionBtn}
                onPress={() => void requestPermission()}
                pressedOpacity={0.85}
                accessibilityLabel="Autoriser la caméra"
              >
                <Text style={styles.permissionBtnTxt}>Autoriser la caméra</Text>
              </PressableClean>
            </View>
          ) : null}

          {busy ? (
            <View
              style={styles.overlay}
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
          <Text style={styles.manualLabel}>CODE DU PASS</Text>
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
            label={busy ? 'Validation…' : 'Valider le code'}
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

const RETICLE = 232;
const CORNER = 34;

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  cameraBox: {
    width: '100%',
    aspectRatio: 1,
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
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: ACCENT,
  },
  tl: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 14 },
  tr: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 14 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 14 },
  br: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 14 },
  beam: {
    position: 'absolute',
    left: 14,
    right: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: ACCENT,
    shadowColor: ACCENT,
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  overlay: {
    ...StyleSheet.absoluteFill,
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
  permission: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: 6,
  },
  permissionLogo: { marginBottom: 10 },
  permissionTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 17,
    color: 'rgba(255,248,238,0.95)',
  },
  permissionTxt: {
    fontFamily: fonts.sans,
    fontSize: 12,
    textAlign: 'center',
    color: 'rgba(255,248,238,0.6)',
  },
  permissionBtn: {
    marginTop: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: ACCENT,
  },
  permissionBtnTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: '#0B0E13',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ctrl: {
    width: 64,
    paddingVertical: 8,
    borderRadius: 18,
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.30)',
  },
  ctrlOn: { backgroundColor: ACCENT, borderColor: ACCENT },
  ctrlTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.4,
    color: 'rgba(255,248,238,0.8)',
  },
  ctrlTxtOn: { color: '#0B0E13' },
  ctrlHint: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    color: 'rgba(255,248,238,0.6)',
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
    borderColor: 'rgba(157,136,230,0.4)',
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
