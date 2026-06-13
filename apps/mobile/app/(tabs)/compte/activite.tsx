import { View } from 'react-native';
import { Screen } from '@/components/Screen';
import { InvoraSpaceCard } from '@/components/account/InvoraSpaceCard';
import { PassportStatsGrid } from '@/components/account/PassportStatsGrid';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoraSpaces } from '@/hooks/useInvoraSpaces';
import { useUniversalProfile } from '@/hooks/useUniversalProfile';
import { spacing } from '@/constants/theme';

export default function CompteActiviteScreen() {
  const { user, profile } = useAuth();
  const identity = useUniversalProfile(user?.id, {
    fullName: profile?.full_name,
    email: user?.email,
  });
  const { spaces, openSpace, spaceBusy } = useInvoraSpaces();
  const totals = identity.profile?.passport;

  return (
    <Screen title="Mon activité" eyebrow="Vos espaces" scroll>
      {totals ? <PassportStatsGrid totals={totals} /> : null}
      <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
        {spaces.map((space) => (
          <InvoraSpaceCard
            key={space.id}
            space={space}
            loading={spaceBusy === space.id}
            onPress={() => void openSpace(space.id)}
          />
        ))}
      </View>
    </Screen>
  );
}
