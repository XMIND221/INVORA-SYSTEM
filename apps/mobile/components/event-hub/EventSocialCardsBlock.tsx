import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { MotherCardShareCapture } from '@/components/distribution/MotherCardShareCapture';
import { PackMotherCard } from '@/components/mother-cards/PackMotherCard';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { useInviterDistributionShare } from '@/hooks/useInviterDistributionShare';
import { invoraCardPropsFromLive } from '@/lib/invora-card/build-props-from-live';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { feedback } from '@/lib/feedback';
import { hapticLight } from '@/lib/haptics';
import type { MockEvent } from '@/lib/invora-mock';
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import { packMotherCardCoverUri } from '@/lib/mother-cards/resolve-asset-uri';
import { shareMotherCardInvitation } from '@/lib/mother-card-share';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  event: MockEvent;
  coverUri?: string | null;
  eventSlug?: string;
  categorySlug?: string | null;
};

/**
 * Interface Cartes sociales — un seul format mobile 9:16, sans QR.
 * Pas de sélecteur Instagram / Facebook / LinkedIn.
 */
export function EventSocialCardsBlock({ event, coverUri, eventSlug, categorySlug }: Props) {
  useTheme();
  const [busy, setBusy] = useState(false);
  const pack = useMemo(
    () => officialMotherCardByLabel(event.category) ?? undefined,
    [event.category],
  );
  const imageUri =
    coverUri?.trim() ||
    event.coverUrl?.trim() ||
    (pack ? packMotherCardCoverUri(pack.assetModule) : '');

  const card = useMemo(
    () =>
      invoraCardPropsFromLive({
        title: event.title,
        dateLabel: event.dateLabel,
        location: event.location,
        coverUri: imageUri,
        coverUrl: imageUri,
        categorySlug: (categorySlug || event.category || undefined) as CreativeCategorySlug | undefined,
        categoryLabel: event.category,
        universe: event.universe,
        mode: 'communication',
        eventId: event.id,
        eventSlug: eventSlug ?? event.id,
        hideQr: true,
      }),
    [event, imageUri, categorySlug, eventSlug],
  );

  const share = useInviterDistributionShare({
    eventId: event.id,
    eventTitle: event.title,
    eventSlug: eventSlug ?? event.id,
    coverUri: imageUri,
    card,
  });

  async function onShare() {
    if (busy) return;
    hapticLight();
    setBusy(true);
    try {
      const uri = await share.resolveImageUri();
      await shareMotherCardInvitation({
        imageUri: uri,
        message: share.message,
        title: `${event.title} — carte sociale`,
        channel: 'native',
      });
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Partage impossible');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <SectionEyebrow mono>Story</SectionEyebrow>
      <Text style={styles.hint}>Un seul format — mobile 9:16, prêt à poster. Sans code QR.</Text>
      <View style={styles.stage}>
        {pack ? (
          <PackMotherCard
            card={pack}
            imageUri={imageUri}
            size="md"
            maxHeight={420}
            showQr={false}
            live={{
              title: event.title,
              dateLabel: event.dateLabel !== '—' ? event.dateLabel : null,
              location: event.location,
            }}
          />
        ) : (
          <MotherCardShareCapture
            ref={share.captureRef}
            variant="inline"
            card={card}
            maxHeight={420}
          />
        )}
        {pack ? (
          <View style={styles.hidden} pointerEvents="none">
            <MotherCardShareCapture ref={share.captureRef} card={card} variant="hidden" />
          </View>
        ) : null}
      </View>
      <CtaButton
        label={busy ? 'Préparation…' : 'Partager la carte'}
        variant="secondary"
        onPress={() => void onShare()}
        loading={busy}
        disabled={busy}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    marginTop: -4,
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
  },
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    overflow: 'hidden',
  },
}));
