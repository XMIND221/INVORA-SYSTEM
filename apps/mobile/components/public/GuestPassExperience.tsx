import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Modal, Platform, Pressable, Share, Text, View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { OpeningReveal, resolveOpeningFamily } from '@/components/pass-story/MariageReveal';
import { PassStoryExperience } from '@/components/pass-story/PassStoryExperience';
import type { PassReadyAccessHandle } from '@/components/pass-story/PassReadyAccess';
import { OptionalAccountPrompt } from '@/components/public/OptionalAccountPrompt';
import { CtaButton } from '@/components/ux/CtaButton';
import { logPassDownload } from '@/services/digital-pass.service';
import { toScannableQr } from '@/lib/qr-payload';
import type { DigitalPass } from '@/types/digital-pass';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

type Props = {
  pass: DigitalPass;
  redirectPath?: string;
  onContinueWithoutAccount?: () => void;
  pendingNotice?: string | null;
};

async function shareImageFile(uri: string, title: string): Promise<void> {
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      dialogTitle: title,
      UTI: 'public.png',
    });
    return;
  }
  const payload =
    Platform.OS === 'ios'
      ? { url: uri, message: title }
      : { title, url: uri, message: title };
  await Share.share(payload);
}

export function GuestPassExperience({
  pass,
  redirectPath = '/public/passes',
  onContinueWithoutAccount,
  pendingNotice,
}: Props) {
  const router = useRouter();
  const accessRef = useRef<PassReadyAccessHandle>(null);
  const [qrFullscreen, setQrFullscreen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [revealDone, setRevealDone] = useState(
    () => !resolveOpeningFamily(pass.event.title),
  );

  const handleContinueWithoutAccount =
    onContinueWithoutAccount ?? (() => router.replace(redirectPath as never));

  const guestSummary = pass.guestSummary ?? {
    shouldPromptAccount: false,
    totalCount: 0,
    invitationCount: 0,
    ticketCount: 0,
  };

  const holderName = pass.holderName?.trim() || 'Invité';

  async function onDownload() {
    if (saving) return;
    setSaving(true);
    try {
      const accessUri = await accessRef.current?.captureAccess();
      if (!accessUri) {
        throw new Error('Capture indisponible');
      }

      void logPassDownload(pass.passId, 'image');
      await shareImageFile(accessUri, 'Carte Accès INVORA');
    } catch (e) {
      const message = [
        `${holderName} — ${pass.accessTypeLabel}`,
        pass.event.title,
        formatDate(pass.event.startsAt),
        pass.event.location ?? '',
        `Réf: ${pass.reference}`,
      ]
        .filter(Boolean)
        .join('\n');
      void logPassDownload(pass.passId, 'share');
      try {
        await Share.share({ message, title: 'Ma carte INVORA' });
      } catch {
        Alert.alert(
          'Enregistrement',
          e instanceof Error ? e.message : 'Impossible d’enregistrer la carte.',
        );
      }
    } finally {
      setSaving(false);
    }
  }

  const openingFamily = resolveOpeningFamily(pass.event.title);

  if (!revealDone && openingFamily) {
    return (
      <OpeningReveal
        family={openingFamily}
        guestLabel={pass.holderName?.trim() ? `Bienvenue ${pass.holderName.trim()}` : null}
        onComplete={() => setRevealDone(true)}
      />
    );
  }

  return (
    <View style={styles.root}>
      <PassStoryExperience
        pass={pass}
        accessRef={accessRef}
        onShare={() => void onDownload()}
        onShowQr={() => setQrFullscreen(true)}
        cardExtra={
          <View style={styles.footerInner}>
            {pendingNotice ? <Text style={styles.pending}>{pendingNotice}</Text> : null}
            <CtaButton
              label="Ajouter au Wallet"
              variant="secondary"
              onPress={() => router.push(redirectPath as never)}
            />
            <OptionalAccountPrompt
              redirectPath={redirectPath}
              shouldPrompt={guestSummary.shouldPromptAccount}
              accessCount={guestSummary.totalCount}
              onContinueWithoutAccount={handleContinueWithoutAccount}
            />
            {guestSummary.totalCount > 0 ? (
              <Text style={styles.offlineHint}>
                Carte disponible hors ligne sur cet appareil ({guestSummary.totalCount} accès
                enregistrés).
              </Text>
            ) : null}
          </View>
        }
      />

      <Modal visible={qrFullscreen} transparent animationType="fade" onRequestClose={() => setQrFullscreen(false)}>
        <Pressable style={styles.qrBackdrop} onPress={() => setQrFullscreen(false)}>
          <Pressable style={styles.qrSheet} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.qrTitle}>{holderName}</Text>
            <Text style={styles.qrSub}>{pass.accessTypeLabel}</Text>
            <View style={styles.qrBox}>
              <InvoraSealQr
                value={toScannableQr(pass.qrPayload) ?? pass.qrPayload}
                size={248}
                variant="pass"
                label={false}
              />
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

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: '#0B0E13' },
  footerInner: { gap: spacing.sm },
  pending: {
    textAlign: 'center',
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.warning,
    lineHeight: 20,
  },
  offlineHint: {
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
    padding: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(8,6,10,0.55)',
  },
  qrHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
