import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { CtaButton } from '@/components/ux/CtaButton';
import { useAuth } from '@/contexts/AuthContext';
import { REFERRAL_CATEGORY_LABEL, REFERRAL_CLIENT_PROMISE } from '@/lib/referral';
import { savePendingReferralCode } from '@/lib/referral-pending';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { feedback } from '@/lib/feedback';
import { acceptReferralCode, getPublicReferralOffer, type ReferralPublicOffer } from '@/services/referral.service';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function ReferralOfferScreen() {
  useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ code?: string | string[] }>();
  const raw = Array.isArray(params.code) ? params.code[0] : params.code;
  const code = (raw ?? '').trim().toUpperCase();
  const [offer, setOffer] = useState<ReferralPublicOffer | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) {
      setError('Lien incomplet.');
      return;
    }
    void savePendingReferralCode(code);
    void getPublicReferralOffer(code)
      .then((row) => {
        setOffer(row);
        if (!row.valid) setError('Ce code Parrainage n’est plus actif.');
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : 'Lien indisponible.');
      });
  }, [code]);

  useEffect(() => {
    if (!user || !code || !offer?.valid) return;
    void acceptReferralCode(code).catch(() => {
      feedback.error('Impossible d’appliquer ce code Parrainage.');
    });
  }, [user, code, offer?.valid]);

  function goCredits() {
    if (!code) return;
    void savePendingReferralCode(code);
    if (!user) {
      void savePostAuthParams({ intent: 'referral' });
      router.push('/auth/enter?intent=referral');
      return;
    }
    router.replace('/(tabs)/compte/credits');
  }

  return (
    <MobileShell header={<ScreenHeader back="/" eyebrow="Parrainage Gagnant" title="Réduction crédits" />}>
      <View style={styles.wrap}>
        {error ? (
          <Text style={styles.meta}>{error}</Text>
        ) : !offer ? (
          <Text style={styles.meta}>Chargement du code…</Text>
        ) : (
          <>
            <Text style={styles.kicker}>{offer.code}</Text>
            <Text style={styles.title}>
              {offer.discountFromPct}–{offer.discountToPct} % sur vos crédits
            </Text>
            <Text style={styles.meta}>
              {offer.activityName}
              {offer.category
                ? ` · ${REFERRAL_CATEGORY_LABEL[offer.category as keyof typeof REFERRAL_CATEGORY_LABEL] ?? offer.category}`
                : ''}
            </Text>
            <Text style={styles.promise}>{REFERRAL_CLIENT_PROMISE}</Text>
            <CtaButton
              label={user ? 'Acheter des crédits avec ce code' : 'S’identifier pour en profiter'}
              onPress={goCredits}
            />
          </>
        )}
      </View>
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.lg, paddingTop: spacing.md },
  kicker: {
    fontFamily: fonts.mono,
    fontSize: 13,
    letterSpacing: 1.6,
    color: colors.gold,
    textTransform: 'uppercase',
  },
  title: { fontFamily: fonts.display, fontSize: 28, color: colors.textPrimary },
  meta: { fontFamily: fonts.ui, fontSize: 15, color: colors.textSecondary },
  promise: { fontFamily: fonts.ui, fontSize: 16, lineHeight: 24, color: colors.textSecondary },
}));
