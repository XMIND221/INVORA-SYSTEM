import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { AccessDetailSheet } from '@/components/access-catalog/AccessDetailSheet';
import { AccessPreviewBoard } from '@/components/access-catalog/AccessPreviewBoard';
import { AccessQR } from '@/components/access-catalog/AccessQR';
import { QR_SIZE } from '@/components/access-catalog/AccessPass';
import { InvoraCircularQR } from '@/components/access-catalog/qr/InvoraCircularQR';
import { OpeningReveal, resolveOpeningFamily } from '@/components/pass-story/MariageReveal';
import { GuestSeatPicker } from '@/components/seating-plan/GuestSeatPicker';
import { OptionalAccountPrompt } from '@/components/public/OptionalAccountPrompt';
import { CtaButton } from '@/components/ux/CtaButton';
import { officialAccessForPass } from '@/lib/access-catalog/accessTheme';
import { catalogPassFieldsFromDigitalPass, storyInputFromDigitalPass } from '@/lib/access-catalog/from-live';
import { formatPassStoryDate } from '@/lib/pass-story';
import { toScannableQr } from '@/lib/qr-payload';
import { logPassDownload } from '@/services/digital-pass.service';
import type { DigitalPass } from '@/types/digital-pass';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';

type Props = {
  pass: DigitalPass;
  redirectPath?: string;
  onContinueWithoutAccount?: () => void;
  pendingNotice?: string | null;
};

export function GuestPassExperience({
  pass,
  redirectPath = '/public/passes',
  onContinueWithoutAccount,
  pendingNotice,
}: Props) {
  const router = useRouter();
  const [qrFullscreen, setQrFullscreen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [revealDone, setRevealDone] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const handleContinueWithoutAccount =
    onContinueWithoutAccount ?? (() => router.replace(redirectPath as never));

  const guestSummary = pass.guestSummary ?? {
    shouldPromptAccount: false,
    totalCount: 0,
    invitationCount: 0,
    ticketCount: 0,
  };

  const official = useMemo(
    () => officialAccessForPass(pass.accessTypeLabel, pass.passType),
    [pass.accessTypeLabel, pass.passType],
  );
  const fields = useMemo(() => catalogPassFieldsFromDigitalPass(pass), [pass]);
  const story = useMemo(() => storyInputFromDigitalPass(pass), [pass]);
  const openingFamily = resolveOpeningFamily(pass.event.title) ?? 'prestige';
  const qrValue = toScannableQr(pass.qrPayload) ?? pass.qrPayload;
  const eventWhen = formatPassStoryDate(pass.event.startsAt) ?? '';

  async function onDownload() {
    if (saving) return;
    setSaving(true);
    try {
      const message = [
        `${fields.holderName} — ${official.name}`,
        pass.event.title,
        eventWhen,
        pass.event.location ?? '',
        `Réf: ${pass.reference}`,
      ]
        .filter(Boolean)
        .join('\n');
      void logPassDownload(pass.passId, 'share');
      await Share.share({ message, title: 'Ma carte INVORA' });
    } catch (e) {
      Alert.alert(
        'Enregistrement',
        e instanceof Error ? e.message : 'Impossible d’enregistrer la carte.',
      );
    } finally {
      setSaving(false);
    }
  }

  if (!revealDone) {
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
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.ready}>Votre accès</Text>
        <Text style={styles.sub}>
          {fields.holderName} · {official.name}
        </Text>
        <Text style={styles.event}>{pass.event.title}</Text>

        <AccessPreviewBoard
          type={official}
          eventTitle={pass.event.title}
          eventWhen={eventWhen}
          eventWhere={pass.event.location?.trim() || ''}
          quantity={1}
          quantityKind="place"
          coverUrl={pass.event.coverUrl}
          onPress={() => setSheetOpen(true)}
        />

        <GuestSeatPicker eventKey={pass.eventId} />

        <View style={styles.footerInner}>
          {pendingNotice ? <Text style={styles.pending}>{pendingNotice}</Text> : null}
          <CtaButton label="Ouvrir la carte" onPress={() => setSheetOpen(true)} />
          <CtaButton
            label="Afficher QR plein écran"
            variant="ghost"
            onPress={() => setQrFullscreen(true)}
          />
          <CtaButton
            label="Enregistrer l’accès"
            variant="secondary"
            onPress={() => void onDownload()}
            loading={saving}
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
      </ScrollView>

      <AccessDetailSheet
        types={[official]}
        index={sheetOpen ? 0 : null}
        onIndexChange={() => undefined}
        onClose={() => setSheetOpen(false)}
        story={story}
        getPassData={() => ({
          eventTitle: fields.eventTitle,
          eventWhen: fields.eventWhen,
          holderName: fields.holderName,
          holderInitials: fields.holderInitials,
          serial: fields.serial,
          status: fields.status,
          qr: <AccessQR value={qrValue} size={QR_SIZE} />,
        })}
      />

      <Modal visible={qrFullscreen} transparent animationType="fade" onRequestClose={() => setQrFullscreen(false)}>
        <Pressable style={styles.qrBackdrop} onPress={() => setQrFullscreen(false)}>
          <Pressable style={styles.qrSheet} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.qrTitle}>{fields.holderName}</Text>
            <Text style={styles.qrSub}>{official.name}</Text>
            <View style={styles.qrBox}>
              <InvoraCircularQR value={qrValue} size={248} />
            </View>
            <Text style={styles.qrHint}>Présentez ce QR à l&apos;entrée</Text>
            <CtaButton label="Fermer" variant="secondary" onPress={() => setQrFullscreen(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: colors.bgBase },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
    gap: spacing.md,
  },
  ready: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  sub: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textSecondary,
  },
  event: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textMuted,
  },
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
