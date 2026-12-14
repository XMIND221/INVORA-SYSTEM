import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PublicScannerField } from '@/components/public/PublicScannerField';
import { StaffScannerMission } from '@/components/scanner/StaffScannerMission';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmptyState } from '@/components/states/EmptyState';
import { formatScannerError } from '@/lib/format-scanner-error';
import { formatInvoraCode } from '@/lib/invora-official-code';
import { SCANNER_BRAND, scannerVariantFromCode } from '@/lib/scanner-post-branding';
import {
  activateScannerTempSession,
  clearScannerTempSession,
  getStoredScannerTempSession,
  refreshScannerTempSession,
  type ScannerTempSession,
} from '@/services/scanner-temp-session.service';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Step = 'loading' | 'code' | 'pending' | 'mission' | 'scan';

type Props = {
  initialCode?: string;
  title?: string;
};

function stepForSession(session: ScannerTempSession | null): Step {
  if (!session) return 'code';
  if (session.approvalStatus === 'pending') return 'pending';
  if (session.approvalStatus === 'rejected') return 'code';
  return 'mission';
}

export function StaffScannerWorkspace({ initialCode, title = 'Scanner' }: Props) {
  useTheme();
  const params = useLocalSearchParams<{ code?: string }>();
  const [step, setStep] = useState<Step>('loading');
  const [session, setSession] = useState<ScannerTempSession | null>(null);
  const [codeInput, setCodeInput] = useState(initialCode ?? params.code ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bootstrap = useCallback(async () => {
    setError(null);
    try {
      const stored = await getStoredScannerTempSession();
      if (stored) {
        const refreshed = await refreshScannerTempSession();
        if (refreshed) {
          setSession(refreshed);
          setStep(stepForSession(refreshed));
          return;
        }
      }

      const code = (initialCode ?? params.code ?? '').trim();
      if (code) {
        setCodeInput(code);
        const activated = await activateScannerTempSession(code);
        setSession(activated);
        setStep(stepForSession(activated));
        return;
      }

      setStep('code');
    } catch (e) {
      setError(formatScannerError(e));
      setStep('code');
    }
  }, [initialCode, params.code]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if ((step !== 'pending' && step !== 'mission' && step !== 'scan') || !session) return;

    const timer = setInterval(() => {
      void (async () => {
        try {
          const refreshed = await refreshScannerTempSession();
          if (!refreshed) return;
          setSession(refreshed);
          if (refreshed.approvalStatus === 'approved') {
            if (step === 'pending') setStep('mission');
          } else if (refreshed.approvalStatus === 'rejected') {
            await clearScannerTempSession();
            setSession(null);
            setError("Accès refusé par l'organisateur.");
            setStep('code');
          } else if (refreshed.approvalStatus === 'pending') {
            setStep('pending');
          }
        } catch {
          /* ignore transient poll errors */
        }
      })();
    }, 3000);

    return () => clearInterval(timer);
  }, [step, session]);

  async function onActivate() {
    const code = codeInput.trim();
    if (!code) return;
    setBusy(true);
    setError(null);
    try {
      const activated = await activateScannerTempSession(code);
      setSession(activated);
      setStep(stepForSession(activated));
    } catch (e) {
      setError(formatScannerError(e));
    } finally {
      setBusy(false);
    }
  }

  async function onDisconnect() {
    await clearScannerTempSession();
    setSession(null);
    setStep('code');
    setError(null);
  }

  if (step === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (step === 'code') {
    const codeVariant = scannerVariantFromCode(codeInput);
    const brand = SCANNER_BRAND[codeVariant];
    const isFal = codeVariant === 'venue' || codeInput.trim().toUpperCase().startsWith('INV-F');
    return (
      <View style={styles.wrap}>
        <LinearGradient
          colors={['rgba(124, 104, 156, 0.18)', 'rgba(42, 160, 150, 0.08)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <Text style={styles.heroEyebrow}>
            {isFal ? 'Terrain · FALCON' : 'Jour J · Sécurité'}
          </Text>
          <Text style={styles.heroTitle}>{title}</Text>
          <Text style={styles.heroHint}>
            Pas de compte requis. Entrez le code {brand.codeHint} reçu
            {isFal ? ' de l’établissement' : ' de l’organisateur'}.
          </Text>
        </LinearGradient>
        <TextInput
          style={styles.input}
          value={codeInput}
          onChangeText={setCodeInput}
          onEndEditing={() => setCodeInput((c) => formatInvoraCode(c))}
          placeholder={brand.placeholder}
          placeholderTextColor={colors.textMuted}
          autoCapitalize="characters"
          autoCorrect={false}
          accessibilityLabel="Code scanner"
        />
        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
        <CtaButton
          label={busy ? 'Envoi…' : 'Ouvrir le scanner'}
          variant="braise"
          onPress={() => void onActivate()}
          disabled={busy || !codeInput.trim()}
        />
      </View>
    );
  }

  if (step === 'pending' && session) {
    const cutByOrga = session.scannerEnabled === false;
    const sessBrand = SCANNER_BRAND[
      scannerVariantFromCode(session.shareCode ?? session.roleLabel ?? codeInput)
    ];
    const isFal = sessBrand.id === 'fal';
    return (
      <View style={styles.wrap}>
        <LinearGradient
          colors={['rgba(124, 104, 156, 0.18)', 'rgba(42, 160, 150, 0.08)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <Text style={styles.heroEyebrow}>{isFal ? 'FALCON' : 'Sécurité'}</Text>
          <Text style={styles.heroTitle}>{cutByOrga ? 'Scanner coupé' : 'En attente'}</Text>
          <Text style={styles.heroMeta}>
            {session.eventTitle} · {session.roleLabel ?? (isFal ? 'FALCON' : 'Sécurité')}
          </Text>
          <Text style={styles.heroHint}>
            {cutByOrga
              ? isFal
                ? "L'établissement a désactivé votre scanner. Cette page se met à jour automatiquement."
                : "L'organisateur a désactivé votre scanner. Cette page se met à jour automatiquement."
              : isFal
                ? "Code reconnu. Dès que l'établissement active votre scanner, vous pourrez scanner."
                : "Code reconnu. Dès que l'organisateur active votre scanner, vous pourrez scanner."}
          </Text>
          <ActivityIndicator color={colors.accent} style={{ marginTop: spacing.sm }} />
        </LinearGradient>
        <CtaButton label="Annuler" variant="ghost" onPress={() => void onDisconnect()} />
      </View>
    );
  }

  if (!session) {
    return (
      <EmptyState
        icon="scanner"
        title="Session indisponible"
        description="Reconnectez-vous avec un code scanner valide."
        actionLabel="Réessayer"
        onAction={() => void bootstrap()}
      />
    );
  }

  if (step === 'scan') {
    return (
      <View style={styles.wrap}>
        <PublicScannerField session={session} onEnd={() => setStep('mission')} />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <StaffScannerMission
        session={session}
        onScan={() => setStep('scan')}
        onDisconnect={() => void onDisconnect()}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.md,
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  center: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xl },
  heroCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(124, 104, 156, 0.28)',
    padding: spacing.md,
    gap: spacing.xs,
    overflow: 'hidden',
  },
  heroEyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  heroTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  heroMeta: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.accentSecondary,
  },
  heroHint: {
    marginTop: spacing.xs,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  input: {
    minHeight: 52,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
    fontFamily: fonts.monoMedium,
    fontSize: 16,
    letterSpacing: 0.5,
  },
  error: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.destructive },
}));
