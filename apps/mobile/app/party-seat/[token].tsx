import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { CtaButton } from '@/components/ux/CtaButton';
import { useAuth } from '@/contexts/AuthContext';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { packShareTokenFromRef } from '@/lib/visitor-party';
import { claimTicketPartySeat } from '@/services/ticket-party.service';
import { feedback } from '@/lib/feedback';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function PartySeatClaimScreen() {
  useTheme();
  const router = useRouter();
  const { session } = useAuth();
  const { token } = useLocalSearchParams<{ token: string | string[] }>();
  const raw = Array.isArray(token) ? token[0] : token;
  const rawToken = String(raw ?? '').trim();
  // Lien de place valide : au moins 8 caractères alphanumériques (format des jetons de partage).
  const shareToken =
    packShareTokenFromRef(`pack.${rawToken}`) ??
    (/^[A-Za-z0-9_-]{8,}$/.test(rawToken) ? rawToken : '');
  const [busy, setBusy] = useState(false);

  async function claim() {
    if (!shareToken) {
      feedback.error('Lien incomplet.');
      return;
    }
    if (!session) {
      await savePostAuthParams({
        redirect: `/party-seat/${encodeURIComponent(String(raw ?? shareToken))}`,
      });
      router.push('/auth/enter' as never);
      return;
    }
    setBusy(true);
    try {
      await claimTicketPartySeat(shareToken);
      feedback.success('Place ajoutée à Mes accès.');
      router.replace('/(tabs)/wallet' as never);
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (/pack_own_seat/i.test(msg)) {
        feedback.info('C’est votre propre carte.');
      } else if (/party_insufficient_seats|pack_not_found/i.test(msg)) {
        feedback.error('Plus de place sur ce paquet.');
      } else {
        feedback.error('Impossible de récupérer la place.');
      }
    } finally {
      setBusy(false);
    }
  }

  if (!shareToken) {
    return (
      <MobileShell header={<ScreenHeader back="/(tabs)/accueil" title="Une place" />}>
        <View style={styles.body}>
          <Text style={styles.title}>Lien invalide</Text>
          <Text style={styles.bodyTxt}>
            Ce lien de place est incomplet ou n’existe pas. Demandez à la personne qui vous l’a
            envoyé de vous le renvoyer.
          </Text>
          <CtaButton label="Retour à l’accueil" onPress={() => router.replace('/' as never)} />
        </View>
      </MobileShell>
    );
  }

  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/accueil" title="Une place" />}>
      <View style={styles.body}>
        <Text style={styles.title}>Quelqu’un vous file une place</Text>
        <Text style={styles.bodyTxt}>
          Si vous avez INVORA, elle arrive dans Mes accès. Sinon, allez à la porte avec
          l’acheteur : un QR, le nombre de personnes.
        </Text>
        <CtaButton
          label={session ? 'Récupérer ma place' : 'Se connecter'}
          onPress={() => void claim()}
          loading={busy}
        />
      </View>
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    color: colors.textPrimary,
  },
  bodyTxt: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
}));
