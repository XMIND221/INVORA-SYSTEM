import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Text, View, StyleSheet } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useInvalidateCredits, useInvoraCredits } from '@/hooks/useInvoraCredits';
import { getCreditPurchaseStatus } from '@/services/credit-purchase.service';

export default function CreditPurchaseSuccessScreen() {
  useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ tx?: string }>();
  const invalidate = useInvalidateCredits();
  const { refetch } = useInvoraCredits();
  const [status, setStatus] = useState<'polling' | 'completed' | 'pending' | 'failed'>('polling');
  const [creditsAdded, setCreditsAdded] = useState<number | null>(null);

  useEffect(() => {
    invalidate();
  }, [invalidate]);

  useEffect(() => {
    const txId = params.tx?.trim();
    if (!txId) {
      setStatus('pending');
      return;
    }

    let cancelled = false;

    async function poll() {
      for (let i = 0; i < 15; i++) {
        if (cancelled) return;
        try {
          const result = await getCreditPurchaseStatus(txId!);
          if (result.status === 'completed') {
            setCreditsAdded(result.credits);
            setStatus('completed');
            invalidate();
            refetch();
            return;
          }
          if (result.status === 'cancelled' || result.status === 'failed') {
            setStatus('failed');
            return;
          }
        } catch {
          /* retry */
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (!cancelled) setStatus('pending');
    }

    void poll();
    return () => {
      cancelled = true;
    };
  }, [params.tx, invalidate, refetch]);

  const title =
    status === 'completed'
      ? 'Paiement confirmé'
      : status === 'failed'
        ? 'Paiement non finalisé'
        : 'Confirmation en cours';

  const body =
    status === 'completed' && creditsAdded != null
      ? `${creditsAdded} crédits ont été ajoutés à votre portefeuille.`
      : status === 'failed'
        ? 'Le paiement a été annulé ou a échoué. Aucun crédit n’a été débité.'
        : 'Si votre paiement Bictorys est confirmé, vos crédits seront ajoutés automatiquement sous quelques secondes.';

  return (
    <MobileShell
      header={<ScreenHeader back="/(tabs)/compte/credits" eyebrow="Crédits" title="Paiement" />}
    >
      <View style={styles.wrap}>
        {status === 'polling' ? (
          <ActivityIndicator color={colors.accent} style={styles.loader} />
        ) : null}
        <SectionEyebrow>Checkout</SectionEyebrow>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
        <CtaButton
          label="Voir mon portefeuille"
          onPress={() => router.replace('/(tabs)/compte/credits' as never)}
          variant="primary"
        />
        <CtaButton
          label="Actualiser le solde"
          variant="secondary"
          onPress={() => router.replace('/(tabs)/compte/credits' as never)}
        />
      </View>
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { padding: spacing.lg, gap: spacing.md },
  loader: { marginBottom: 8 },
  title: {
    fontFamily: fonts.serifItalic,
    fontSize: 24,
    color: colors.foreground,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    lineHeight: 22,
  },
}));
