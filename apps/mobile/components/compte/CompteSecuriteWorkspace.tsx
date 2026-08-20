import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import { deleteOwnAccount } from '@/services/account-delete.service';
import { signOut } from '@/services/auth.service';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function CompteSecuriteWorkspace() {
  useTheme();
  const router = useRouter();
  const { user, profile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const email = profile?.email ?? user?.email ?? '—';

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOut();
      router.replace('/' as never);
    } catch (error) {
      feedback.error(error instanceof Error ? error.message : 'Déconnexion impossible');
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert(
      'Supprimer mon compte',
      'Cette action est définitive. Votre profil sera anonymisé et vous serez déconnecté.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Dernière confirmation', 'Votre compte sera fermé maintenant.', [
              { text: 'Annuler', style: 'cancel' },
              {
                text: 'Je confirme',
                style: 'destructive',
                onPress: () => void handleDelete(),
              },
            ]);
          },
        },
      ],
    );
  }

  async function handleDelete() {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteOwnAccount();
      await signOut();
      router.replace('/' as never);
    } catch (error) {
      feedback.error(
        error instanceof Error
          ? error.message
          : 'Suppression impossible. Réessayez ou contactez le support.',
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <View style={styles.body}>
      <SectionHeader
        eyebrow="Compte"
        title="Sécurité"
        titleVariant="braise"
        monoEyebrow
        description="Session et connexion à votre compte INVORA."
      />

      <SurfaceCard elevated>
        <Text style={styles.label}>Compte connecté</Text>
        <Text style={styles.value}>{email}</Text>
        <Text style={styles.hint}>
          INVORA utilise une connexion sécurisée. Pour changer d&apos;appareil, déconnectez-vous puis
          reconnectez-vous avec le même email.
        </Text>
      </SurfaceCard>

      <CtaButton
        label={busy ? 'Déconnexion…' : 'Se déconnecter'}
        variant="secondary"
        onPress={() => void handleSignOut()}
        loading={busy}
        disabled={deleting}
      />

      <SurfaceCard elevated>
        <Text style={styles.label}>Zone sensible</Text>
        <Text style={styles.hint}>
          Supprimer le compte anonymise votre profil et ferme l&apos;accès. Les événements déjà
          créés restent chez INVORA sans vos coordonnées.
        </Text>
      </SurfaceCard>

      <CtaButton
        label={deleting ? 'Suppression…' : 'Supprimer mon compte'}
        variant="danger"
        onPress={confirmDelete}
        loading={deleting}
        disabled={busy}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 48,
    gap: spacing.lg,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  value: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
}));
