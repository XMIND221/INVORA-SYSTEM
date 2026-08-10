import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { Badge } from '@/components/ux/Badge';
import { BraiseText } from '@/components/ux/BraiseText';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmberHairline } from '@/components/ux/EmberHairline';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { colors, spacing } from '@/constants/theme';
import { getPaymentAttemptStatus, reconcileMyTickets } from '@/services/ticket-checkout.service';

export default function TicketPurchaseSuccessScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ attempt?: string; free?: string }>();
  const [status, setStatus] = useState<'polling' | 'paid' | 'pending' | 'failed'>('polling');
  const [ticketToken, setTicketToken] = useState<string | null>(null);

  useEffect(() => {
    if (params.free === '1') {
      setStatus('paid');
      void reconcileMyTickets().catch(() => {});
      return;
    }

    const attemptId = params.attempt?.trim();
    if (!attemptId) {
      setStatus('pending');
      return;
    }

    let cancelled = false;

    async function poll() {
      for (let i = 0; i < 15; i++) {
        if (cancelled) return;
        try {
          const result = await getPaymentAttemptStatus(attemptId!);
          if (result.attemptStatus === 'paid' && result.reconciled) {
            setTicketToken(result.primaryTicketToken);
            setStatus('paid');
            await reconcileMyTickets().catch(() => {});
            return;
          }
          if (result.attemptStatus === 'failed' || result.attemptStatus === 'expired') {
            setStatus('failed');
            return;
          }
        } catch {
          /* retry */
        }
        await new Promise((r) => setTimeout(r, 2500));
      }
      if (!cancelled) setStatus('pending');
    }

    void poll();
    return () => {
      cancelled = true;
    };
  }, [params.attempt, params.free]);

  const title =
    status === 'paid'
      ? 'Paiement confirmé'
      : status === 'failed'
        ? 'Paiement non finalisé'
        : 'Confirmation en cours';

  const body =
    status === 'paid'
      ? ticketToken
        ? 'Votre billet est prêt — retrouvez-le dans votre Wallet.'
        : 'Votre paiement est confirmé — votre billet apparaîtra dans votre Wallet sous quelques secondes.'
      : status === 'failed'
        ? "Le paiement a échoué ou a expiré. Aucun billet n'a été émis."
        : 'Si votre paiement PayTech est confirmé, votre billet sera émis automatiquement sous quelques secondes.';

  const badge =
    status === 'paid'
      ? { label: 'Confirmé', tone: 'success' as const }
      : status === 'failed'
        ? { label: 'Échec', tone: 'error' as const }
        : { label: 'En attente', tone: 'warning' as const };

  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/explorer" eyebrow="Paiement" title="Confirmation" />}>
      <View style={styles.wrap}>
        <SurfaceCard elevated hairline style={styles.card}>
          <Badge label={badge.label} tone={badge.tone} />
          {status === 'polling' ? (
            <ActivityIndicator
              color={colors.accent}
              style={styles.loader}
              accessibilityLabel="Vérification du paiement"
            />
          ) : null}
          <BraiseText variant="h1">{title}</BraiseText>
          <EmberHairline />
          <BraiseText variant="body" muted>
            {body}
          </BraiseText>
        </SurfaceCard>
        <CtaButton
          label="Voir mon Wallet"
          onPress={() => router.replace('/(tabs)/wallet' as never)}
          variant="primary"
        />
      </View>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  card: { gap: spacing.md },
  loader: { alignSelf: 'flex-start' },
});
