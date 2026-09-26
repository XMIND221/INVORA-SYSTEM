import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { CtaButton } from '@/components/ux/CtaButton';
import { ReferralApplyForm } from '@/components/referral/ReferralApplyForm';
import { useAuth } from '@/contexts/AuthContext';
import { REFERRAL_PROMISE } from '@/lib/referral';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';

export default function PublicParrainageScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ ref?: string }>();
  const ref = typeof params.ref === 'string' ? params.ref : undefined;

  if (ref?.trim()) {
    return <Redirect href={`/r/${encodeURIComponent(ref.trim().toUpperCase())}` as never} />;
  }

  return (
    <MobileShell
      keyboard
      header={<ScreenHeader back="/" eyebrow="Parrainage Gagnant" title="Devenir partenaire" />}
    >
      {user ? (
        <ReferralApplyForm onSubmitted={() => router.replace('/(tabs)/compte/parrainage')} />
      ) : (
        <View style={styles.wrap}>
          <Text style={styles.kicker}>0 F · sans abonnement</Text>
          <Text style={styles.promise}>{REFERRAL_PROMISE}</Text>
          <CtaButton
            label="S’identifier pour candidater"
            onPress={() => {
              void savePostAuthParams({ intent: 'parrainage' });
              router.push('/auth/enter?intent=parrainage');
            }}
          />
        </View>
      )}
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.lg, paddingTop: spacing.md },
  kicker: {
    fontFamily: fonts.mono,
    fontSize: 12,
    letterSpacing: 1.4,
    color: colors.gold,
    textTransform: 'uppercase',
  },
  promise: { fontFamily: fonts.ui, fontSize: 16, lineHeight: 24, color: colors.textSecondary },
}));
