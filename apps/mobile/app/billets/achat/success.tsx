import { useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { Badge } from '@/components/ux/Badge';
import { BraiseText } from '@/components/ux/BraiseText';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmberHairline } from '@/components/ux/EmberHairline';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useAuth } from '@/contexts/AuthContext';
import { purchaseSuccessCopy } from '@/lib/ticket-quantity';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { colors, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { getPaymentAttemptStatus, reconcileMyTickets } from '@/services/ticket-checkout.service';

export default function TicketPurchaseSuccessScreen() {
  useTheme();
  const router = useRouter();
  const { session, loading } = useAuth();
  const params = useLocalSearchParams<{ attempt?: string; free?: string; qty?: string }>();
  const quantity = useMemo(() => {
    const n = Number(params.qty ?? 1);
    return Number.isFinite(n) && n >= 1 ? Math.trunc(n) : 1;
  }, [params.qty]);

  const [status, setStatus] = useState<'polling' | 'paid' | 'pending' | 'failed' | 'forbidden'>(
    'polling',
  );
  const [ticketToken, setTicketToken] = useState<string | null>(null);
  const [ticketCount, setTicketCount] = useState(quantity);

  useEffect(() => {
    if (loading) return;

    if (params.free === '1') {
      setStatus('paid');
      setTicketCount(quantity);
      if (session) void reconcileMyTickets().catch(() => {});
      return;
    }

    const attemptId = params.attempt?.trim();
    if (!attemptId) {
      setStatus('pending');
      return;
    }

    if (!session) {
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
            setTicketCount(result.ticketCount > 0 ? result.ticketCount : quantity);
            setStatus('paid');
            await reconcileMyTickets().catch(() => {});
            return;
          }
          if (result.attemptStatus === 'failed' || result.attemptStatus === 'expired') {
            setStatus('failed');
            return;
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (/forbidden|auth_required/i.test(msg)) {
            setStatus('forbidden');
            return;
          }
        }
        await new Promise((r) => setTimeout(r, 2500));
      }
      if (!cancelled) setStatus('pending');
    }

    void poll();
    return () => {
      cancelled = true;
    };
  }, [params.attempt, params.free, quantity, session, loading]);

  const copy =
    status === 'failed'
      ? {
          title: 'Paiement non finalisé',
          body:
            quantity > 1
              ? "Le paiement a échoué ou a expiré. Aucun billet n'a été émis."
              : "Le paiement a échoué ou a expiré. Aucun billet n'a été émis.",
        }
      : status === 'forbidden'
        ? {
            title: 'Paiement d’un autre compte',
            body: 'Cette confirmation ne correspond pas à votre session. Connectez-vous avec le compte acheteur.',
          }
        : !session && params.attempt
          ? {
              title: 'Paiement reçu',
              body: 'Connectez-vous avec le compte utilisé pour l’achat afin de retrouver vos billets dans le Wallet.',
            }
          : purchaseSuccessCopy({
              quantity: ticketCount,
              paid: status === 'paid',
              hasToken: !!ticketToken || params.free === '1',
            });

  const badge =
    status === 'paid'
      ? { label: 'Confirmé', tone: 'success' as const }
      : status === 'failed' || status === 'forbidden'
        ? { label: 'Échec', tone: 'error' as const }
        : { label: 'En attente', tone: 'warning' as const };

  async function goLogin() {
    const attempt = params.attempt?.trim();
    await savePostAuthParams({
      redirect: attempt
        ? `/billets/achat/success?attempt=${encodeURIComponent(attempt)}`
        : '/(tabs)/wallet',
    });
    router.replace('/auth/enter' as never);
  }

  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/explorer" eyebrow="Paiement" title="Confirmation" />}>
      <View style={styles.wrap}>
        <SurfaceCard elevated hairline style={styles.card}>
          <Badge label={badge.label} tone={badge.tone} />
          {status === 'polling' && session ? (
            <ActivityIndicator
              color={colors.accent}
              style={styles.loader}
              accessibilityLabel="Vérification du paiement"
            />
          ) : null}
          <BraiseText variant="h1">{copy.title}</BraiseText>
          <EmberHairline />
          <BraiseText variant="body" muted>
            {copy.body}
          </BraiseText>
          {status === 'paid' && ticketCount > 1 ? (
            <BraiseText variant="bodySmall" muted>
              {ticketCount} billets individuels — chacun scannable séparément.
            </BraiseText>
          ) : null}
        </SurfaceCard>
        {!session ? (
          <CtaButton label="Se connecter" onPress={() => void goLogin()} variant="primary" />
        ) : (
          <CtaButton
            label="Voir mon Wallet"
            onPress={() => router.replace('/(tabs)/wallet' as never)}
            variant="primary"
          />
        )}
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
