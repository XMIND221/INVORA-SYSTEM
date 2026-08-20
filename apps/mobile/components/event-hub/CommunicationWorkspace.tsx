import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { CommunicationStudioPanel } from '@/components/create/CommunicationStudioPanel';
import { MotherCardShareCapture } from '@/components/distribution/MotherCardShareCapture';
import { useInviterDistributionShare } from '@/hooks/useInviterDistributionShare';
import { invoraCardPropsFromLive } from '@/lib/invora-card/build-props-from-live';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MockEvent } from '@/lib/invora-mock';
import { spacing } from '@/constants/theme';

type Props = {
  event: MockEvent;
  eventSlug?: string;
  organizer?: string;
};

/** Communication VENDRE — Mother Card publique, QR Achat et studio. INVITER : voir DistributionCenter. */
export function CommunicationWorkspace({ event, eventSlug, organizer }: Props) {
  const categorySlug = (event.category || 'gala') as CreativeCategorySlug;

  const card = useMemo(
    () =>
      invoraCardPropsFromLive({
        title: event.title,
        dateLabel: event.dateLabel,
        location: event.location,
        coverUri: event.coverUrl,
        coverUrl: event.coverUrl,
        categorySlug,
        categoryLabel: event.category,
        universe: event.universe,
        mode: 'communication',
        eventId: event.id,
        eventSlug: eventSlug ?? event.id,
        organizer,
      }),
    [event, categorySlug, eventSlug, organizer],
  );

  const share = useInviterDistributionShare({
    eventId: event.id,
    eventTitle: event.title,
    eventSlug: eventSlug ?? event.id,
    coverUri: event.coverUrl,
    card,
  });

  return (
    <View style={styles.wrap}>
      <CommunicationStudioPanel
        card={card}
        publicUrl={share.claimUrl}
        claimUrl={share.claimUrl}
        claimSecret={share.claimSecret}
        shareMessage={share.message}
        resolveImageUri={share.resolveImageUri}
        captureRef={share.captureRef}
      />

      <View style={styles.hiddenCapture} pointerEvents="none">
        <MotherCardShareCapture ref={share.captureRef} card={card} variant="hidden" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.lg, paddingBottom: spacing.xl },
  hiddenCapture: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    overflow: 'hidden',
  },
});
