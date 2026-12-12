import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { TextField } from '@/components/ux/TextField';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import { deleteOwnAccount } from '@/services/account-delete.service';
import { signOut } from '@/services/auth.service';
import { supabase } from '@/lib/supabase';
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
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwd, setPwd] = useState('');
  const [pwd2, setPwd2] = useState('');
  const [pwdBusy, setPwdBusy] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ ok: boolean; text: string } | null>(null);
  /** Le mot de passe ne concerne que les comptes e-mail (les comptes WhatsApp se connectent par code). */
  const hasEmailLogin = Boolean(user?.email);

  async function handleChangePassword() {
    setPwdMsg(null);
    if (pwd.length < 8) {
      setPwdMsg({ ok: false, text: 'Au moins 8 caractères.' });
      return;
    }
    if (pwd !== pwd2) {
      setPwdMsg({ ok: false, text: 'Les deux mots de passe ne sont pas identiques.' });
      return;
    }
    setPwdBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: pwd });
      if (error) {
        const text = /reauth|recent/i.test(error.message)
          ? 'Pour votre sécurité, déconnectez-vous puis utilisez « Mot de passe oublié ? » sur l’écran de connexion.'
          : /same|different/i.test(error.message)
            ? 'Choisissez un mot de passe différent de l’ancien.'
            : 'Le mot de passe n’a pas pu être changé. Réessayez.';
        setPwdMsg({ ok: false, text });
        return;
      }
      setPwd('');
      setPwd2('');
      setPwdOpen(false);
      setPwdMsg({ ok: true, text: 'Mot de passe changé. Utilisez-le à votre prochaine connexion.' });
    } finally {
      setPwdBusy(false);
    }
  }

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

      {hasEmailLogin ? (
        <SurfaceCard elevated>
          <Text style={styles.label}>Mot de passe</Text>
          {pwdOpen ? (
            <View style={styles.pwdForm}>
              <TextField
                label="Nouveau mot de passe"
                value={pwd}
                onChangeText={setPwd}
                secureTextEntry
                autoCapitalize="none"
                placeholder="8 caractères minimum"
              />
              <TextField
                label="Confirmer"
                value={pwd2}
                onChangeText={setPwd2}
                secureTextEntry
                autoCapitalize="none"
                placeholder="Retapez le mot de passe"
              />
              <CtaButton
                label="Enregistrer le mot de passe"
                onPress={() => void handleChangePassword()}
                loading={pwdBusy}
                disabled={pwdBusy}
              />
              <CtaButton
                label="Annuler"
                variant="secondary"
                onPress={() => {
                  setPwdOpen(false);
                  setPwd('');
                  setPwd2('');
                  setPwdMsg(null);
                }}
                disabled={pwdBusy}
              />
            </View>
          ) : (
            <>
              <Text style={styles.hint}>Changez le mot de passe utilisé pour vous connecter avec votre e-mail.</Text>
              <View style={styles.pwdForm}>
                <CtaButton
                  label="Changer mon mot de passe"
                  variant="secondary"
                  onPress={() => {
                    setPwdOpen(true);
                    setPwdMsg(null);
                  }}
                />
              </View>
            </>
          )}
          {pwdMsg ? (
            <Text style={[styles.hint, { color: pwdMsg.ok ? colors.textPrimary : colors.error }]}>{pwdMsg.text}</Text>
          ) : null}
        </SurfaceCard>
      ) : null}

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
  pwdForm: { marginTop: spacing.md, gap: spacing.sm },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
}));
