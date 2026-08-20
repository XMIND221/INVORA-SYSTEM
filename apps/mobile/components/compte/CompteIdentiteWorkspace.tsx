import { ScrollView, StyleSheet } from 'react-native';
import { InvoraIdentityCard } from '@/components/account/InvoraIdentityCard';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useUniversalProfile } from '@/hooks/useUniversalProfile';
import { spacing } from '@/constants/theme';

export function CompteIdentiteWorkspace() {
  const { user, profile } = useAuth();
  const { profile: identity } = useUniversalProfile(user?.id, {
    fullName: profile?.full_name,
    email: profile?.email ?? user?.email,
  });

  if (!identity) return null;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
    >
      <SectionHeader
        eyebrow="Compte"
        title="Identité INVORA"
        titleVariant="braise"
        monoEyebrow
        description="Votre carte d'identité numérique sur INVORA."
      />
      <InvoraIdentityCard profile={identity} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 48,
    gap: spacing.md,
  },
});
