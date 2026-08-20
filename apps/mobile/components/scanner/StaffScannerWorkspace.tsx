import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import { PublicScannerField } from '@/components/public/PublicScannerField';
import { StaffScannerMission } from '@/components/scanner/StaffScannerMission';
import { BraiseText } from '@/components/ux/BraiseText';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { EmptyState } from '@/components/states/EmptyState';
import { formatScannerError } from '@/lib/format-scanner-error';
import {
  activateScannerTempSession,
  clearScannerTempSession,
  getStoredScannerTempSession,
  refreshScannerTempSession,
  type ScannerTempSession,
} from '@/services/scanner-temp-session.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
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
    if (step !== 'pending' || !session) return;

    const timer = setInterval(() => {
      void (async () => {
        try {
          const refreshed = await refreshScannerTempSession();
          if (!refreshed) return;
          setSession(refreshed);
          if (refreshed.approvalStatus === 'approved') {
            setStep('mission');
          } else if (refreshed.approvalStatus === 'rejected') {
            await clearScannerTempSession();
            setSession(null);
            setError("Accès refusé par l'organisateur.");
            setStep('code');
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
    return (
      <View style={styles.wrap}>
        <SectionHeader eyebrow="Scanner" title={title} titleVariant="braise" monoEyebrow />
        <BraiseText variant="bodySmall" muted>
          Entrez le code reçu de l'organisateur. Aucun compte requis.
        </BraiseText>
        <TextInput
          style={styles.input}
          value={codeInput}
          onChangeText={setCodeInput}
          placeholder="INV-SCAN-…"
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
          label={busy ? 'Envoi…' : 'Envoyer la demande'}
          onPress={() => void onActivate()}
          disabled={busy || !codeInput.trim()}
        />
      </View>
    );
  }

  if (step === 'pending' && session) {
    return (
      <View style={styles.wrap}>
        <SurfaceCard elevated hairline style={styles.pendingCard}>
          <SectionHeader eyebrow="Accès" title="En attente de validation" titleVariant="braise" monoEyebrow />
          <BraiseText variant="label" muted>
            {session.eventTitle} · {session.roleLabel ?? 'Accueil'}
          </BraiseText>
          <BraiseText variant="bodySmall" muted style={styles.pendingBody}>
            L'organisateur doit autoriser ce téléphone. Vous pourrez scanner dès confirmation.
          </BraiseText>
          <ActivityIndicator color={colors.accent} style={{ marginTop: spacing.md }} />
        </SurfaceCard>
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
  input: {
    marginTop: spacing.xs,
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
  pendingCard: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  pendingBody: {
    textAlign: 'center',
    marginTop: spacing.xs,
  },
}));
