import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { DigitalPassCard } from '@/components/public/DigitalPassCard';
import { OptionalAccountPrompt } from '@/components/public/OptionalAccountPrompt';
import { CtaButton } from '@/components/ux/CtaButton';
import { logPassDownload } from '@/services/digital-pass.service';
import type { DigitalPass } from '@/types/digital-pass';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  pass: DigitalPass;
  redirectPath?: string;
  onContinueWithoutAccount?: () => void;
  pendingNotice?: string | null;
};

export function GuestPassExperience({
  pass,
  redirectPath = '/(tabs)/wallet',
  onContinueWithoutAccount,
  pendingNotice,
}: Props) {
  const router = useRouter();
  const [qrFullscreen, setQrFullscreen] = useState(false);

  const handleContinueWithoutAccount =
    onContinueWithoutAccount ?? (() => router.replace('/public/passes' as never));

  const guestSummary = pass.guestSummary ?? {
    shouldPromptAccount: false,
    totalCount: 0,
    invitationCount: 0,
    ticketCount: 0,
  };

  const holderName = pass.holderName?.trim() || 'Invité';

  async function onDownload() {
    void logPassDownload(pass.passId, 'share');
    const message = [
      `${holderName} — ${pass.accessTypeLabel}`,
      pass.event.title,
      formatDate(pass.event.startsAt),
      pass.event.location ?? '',
      `Réf: ${pass.reference}`,
    ]
      .filter(Boolean)
      .join('\n');
    await Share.share({ message, title: 'Ma carte INVORA' });
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.ready}>Votre carte est prête</Text>
      <Text style={styles.sub}>
        {holderName} · {pass.accessTypeLabel}
      </Text>
      <Text style={styles.event}>{pass.event.title}</Text>

      <DigitalPassCard pass={pass} variant="full" />

      {pendingNotice ? <Text style={styles.pending}>{pendingNotice}</Text> : null}

      <View style={styles.actions}>
        <CtaButton label="Télécharger la carte" onPress={() => void onDownload()} />
        <CtaButton
          label="Ajouter au Wallet"
          variant="secondary"
          onPress={() => router.push('/public/passes' as never)}
        />
        <CtaButton
          label="Afficher QR plein écran"
          variant="ghost"
          onPress={() => setQrFullscreen(true)}
        />
      </View>

      <OptionalAccountPrompt
        redirectPath={redirectPath}
        shouldPrompt={guestSummary.shouldPromptAccount}
        accessCount={guestSummary.totalCount}
        onContinueWithoutAccount={handleContinueWithoutAccount}
      />

      {guestSummary.totalCount > 0 ? (
        <Text style={styles.offlineHint}>
          Carte disponible hors ligne sur cet appareil ({guestSummary.totalCount} accès enregistrés).
        </Text>
      ) : null}

      <Modal visible={qrFullscreen} transparent animationType="fade" onRequestClose={() => setQrFullscreen(false)}>
        <Pressable style={styles.qrBackdrop} onPress={() => setQrFullscreen(false)}>
          <Pressable style={styles.qrSheet} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.qrTitle}>{holderName}</Text>
            <Text style={styles.qrSub}>{pass.accessTypeLabel}</Text>
            <View style={styles.qrBox}>
              <QRCode value={pass.qrPayload} size={240} backgroundColor="#fff" color="#000" />
            </View>
            <Text style={styles.qrHint}>Présentez ce QR à l&apos;entrée</Text>
            <CtaButton label="Fermer" variant="secondary" onPress={() => setQrFullscreen(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function formatDate(iso: string | null) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.md, gap: spacing.sm },
  ready: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    color: colors.foreground,
    textAlign: 'center',
  },
  sub: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.accentText,
    textAlign: 'center',
  },
  event: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  actions: { marginTop: spacing.md, gap: spacing.sm },
  pending: {
    marginTop: spacing.sm,
    textAlign: 'center',
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.warning,
    lineHeight: 20,
  },
  offlineHint: {
    marginTop: spacing.md,
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    lineHeight: 16,
  },
  qrBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  qrSheet: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
  },
  qrTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    color: colors.foreground,
  },
  qrSub: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
  },
  qrBox: {
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: '#fff',
  },
  qrHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
});
