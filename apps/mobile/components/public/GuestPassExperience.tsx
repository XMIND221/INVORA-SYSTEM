import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { AccessEventStory } from '@/components/access-catalog/AccessEventStory';
import { AccessPassCard } from '@/components/create/AccessPassCard';
import { InvoraAccessSheet } from '@/components/create/InvoraAccessSheet';
import type { PassTier } from '@/components/create/InvoraPassCard';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { InvoraCircularQR } from '@/components/access-catalog/qr/InvoraCircularQR';
import { OpeningReveal, resolveOpeningFamily } from '@/components/pass-story/MariageReveal';
import { GuestSeatPicker } from '@/components/seating-plan/GuestSeatPicker';
import { OptionalAccountPrompt } from '@/components/public/OptionalAccountPrompt';
import { CtaButton } from '@/components/ux/CtaButton';
import { officialAccessForPass } from '@/lib/access-catalog/accessTheme';
import { parseEventCreateMetadata } from '@/lib/event-create-metadata';
import { fetchPublicClaimPreview, type PublicClaimPreview } from '@/services/public-claim.service';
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
  const [brief, setBrief] = useState<PublicClaimPreview | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchPublicClaimPreview(pass.eventId).then((result) => {
      if (!cancelled && result.ok) setBrief(result.preview);
    });
    return () => {
      cancelled = true;
    };
  }, [pass.eventId]);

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
  const story = useMemo(() => {
    const base = storyInputFromDigitalPass(pass);
    const meta = parseEventCreateMetadata(brief?.description);
    return {
      ...base,
      subtitle: base.subtitle || meta.subtitle || null,
      guestNotes: base.guestNotes || meta.guestNotes || null,
      organizerName: meta.organizer || base.organizerName,
      categorySlug: base.categorySlug || meta.categorySlug || null,
      celebrantName1: base.celebrantName1 || meta.celebrantName1 || null,
      celebrantName2: base.celebrantName2 || meta.celebrantName2 || null,
    };
  }, [pass, brief]);
  const sheetAccess = useMemo(
    () => ({
      key: official.key,
      code: official.key,
      tier: tierForAccess(official.key),
      name: official.name,
      quantity: 1,
      unit: 'place',
      official,
      eyebrow: official.name,
      title: official.label,
      description: official.description,
      zones: official.zones,
      perks: official.perks,
    }),
    [official],
  );
  const sheetDraft = useMemo(() => {
    const meta = parseEventCreateMetadata(brief?.description);
    return {
      title: pass.event.title,
      categoryLabel: meta.categoryLabel ?? '',
      categorySlug: story.categorySlug ?? meta.categorySlug ?? '',
      date: localDay(pass.event.startsAt) ?? '',
      time: localTime(pass.event.startsAt) ?? '',
      location: pass.event.location ?? '',
      locationAddress: '',
      organizer: story.organizerName ?? '',
      subtitle: story.subtitle ?? '',
      guestNotes: story.guestNotes ?? '',
      celebrantName1: story.celebrantName1 ?? '',
      celebrantName2: story.celebrantName2 ?? '',
      coverUrl: pass.event.coverUrl ?? '',
    } as unknown as ExperienceCreateDraft;
  }, [brief?.description, pass, story]);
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

        {/* Même carte que l’aperçu de l’organisateur (étape 6). */}
        <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center', marginTop: 8 }}>
          <AccessPassCard
            type={official}
            name={official.name}
            count={1}
            unit="place"
            eventTitle={pass.event.title}
            eventDate={localDay(pass.event.startsAt)}
            eventTime={localTime(pass.event.startsAt)}
            eventPlace={pass.event.location?.trim() || undefined}
            onPress={() => setSheetOpen(true)}
          />
        </View>

        <AccessEventStory input={story} />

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

      {/* Même fenêtre que l’étape 6 de l’organisateur, avec le vrai QR. */}
      <InvoraAccessSheet
        access={sheetOpen ? sheetAccess : null}
        draft={sheetDraft}
        onClose={() => setSheetOpen(false)}
        guest={{ holderName: fields.holderName, qrValue }}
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

function tierForAccess(key: string): PassTier {
  const k = key.toLowerCase();
  if (k === 'vip' || k === 'vvip') return 'vip';
  if (k.includes('fam')) return 'famille';
  return 'invite';
}

/** Date locale AAAA-MM-JJ pour la carte. */
function localDay(iso?: string | null): string | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return undefined;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function localTime(iso?: string | null): string | undefined {
  if (!iso || !iso.includes('T')) return undefined;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return undefined;
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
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
