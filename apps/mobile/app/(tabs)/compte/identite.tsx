import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { InvoraIdentityCard } from '@/components/account/InvoraIdentityCard';
import { PublicProfileEditor } from '@/components/account/PublicProfileEditor';
import { LoadingState } from '@/components/states/LoadingState';
import { Screen } from '@/components/Screen';
import { useAuth } from '@/contexts/AuthContext';
import { useUniversalProfile } from '@/hooks/useUniversalProfile';
import { colors, fonts, spacing } from '@/constants/theme';

export default function CompteIdentiteScreen() {
  const { user, profile } = useAuth();
  const identity = useUniversalProfile(user?.id, {
    fullName: profile?.full_name,
    email: user?.email,
  });

  useFocusEffect(
    useCallback(() => {
      void identity.refetch();
    }, [identity.refetch]),
  );

  if (!identity.profile && identity.isLoading) {
    return (
      <Screen title="Mon identité">
        <LoadingState message="Chargement…" />
      </Screen>
    );
  }

  if (!identity.profile) {
    return (
      <Screen title="Mon identité">
        <Text style={styles.banner}>
          Identité temporairement indisponible — reconnectez-vous ou réessayez.
        </Text>
      </Screen>
    );
  }

  const universal = identity.profile;

  async function togglePublic() {
    try {
      await identity.updatePublicProfile({ isPublic: !universal.isPublic });
    } catch {
      Alert.alert('Erreur', 'Mise à jour impossible — réessayez.');
    }
  }

  return (
    <Screen title="Mon identité" eyebrow="QR · profil · partage">
      {identity.isOffline ? (
        <Text style={styles.banner}>Mode hors ligne — identité affichée depuis le cache local.</Text>
      ) : null}
      <InvoraIdentityCard
        profile={universal}
        onTogglePublic={() => void togglePublic()}
        togglingPublic={identity.isUpdating}
      />
      <View style={styles.editor}>
        <PublicProfileEditor
          profile={universal}
          saving={identity.isUpdating}
          onSave={async (input) => {
            try {
              await identity.updatePublicProfile(input);
            } catch {
              Alert.alert('Erreur', 'Enregistrement impossible.');
            }
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginBottom: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  editor: { marginTop: spacing.md },
});
