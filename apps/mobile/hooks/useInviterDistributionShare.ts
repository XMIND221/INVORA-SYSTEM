import { useCallback, useRef } from 'react';
import { InteractionManager } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { buildOfficialCardClaimUrl, buildPremiumWhatsAppClaimMessage } from '@/lib/inviter-official-card-flow';
import { claimRef, publicClaimUrlConfigHint } from '@/lib/public-claim-url';
import { ensureLocalImageUri } from '@/lib/mother-card-share';
import { normalizeShareableFileUri } from '@/lib/share-file-uri';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { fetchEventClaimSecret } from '@/services/event-claim-secret.service';
import type { MotherCardShareCaptureHandle } from '@/components/distribution/MotherCardShareCapture';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import type { OfficialCardContext } from '@/lib/official-card/prepare-official-card';

type Options = {
  eventId: string;
  eventTitle: string;
  eventSlug?: string;
  coverUri?: string | null;
  card?: InvoraCardProps;
  officialContext?: OfficialCardContext;
  recipientCount?: number;
  guestName?: string;
  accessLabel?: string;
};

export function useInviterDistributionShare({
  eventId,
  eventTitle,
  eventSlug,
  coverUri,
  card,
  officialContext,
  recipientCount = 1,
  guestName,
  accessLabel,
}: Options) {
  const captureRef = useRef<MotherCardShareCaptureHandle>(null);

  const secretQuery = useQuery({
    queryKey: ['event-claim-secret', eventId],
    queryFn: () => fetchEventClaimSecret(eventId, eventSlug),
    enabled: !!eventId,
    staleTime: 120_000,
  });

  const claimUrl = buildOfficialCardClaimUrl(eventId, eventSlug);
  const invitationRef = claimRef(eventId, eventSlug);
  const claimUrlHint = publicClaimUrlConfigHint();
  const claimSecret = secretQuery.data ?? '';

  const message = buildPremiumWhatsAppClaimMessage({
    claimUrl,
    claimSecret,
  });

  const resolveImageUri = useCallback(async (): Promise<string> => {
    await new Promise<void>((resolve) => {
      const done = () => resolve();
      const timer = setTimeout(done, 400);
      InteractionManager.runAfterInteractions(() => {
        clearTimeout(timer);
        done();
      });
    });

    if (captureRef.current) {
      try {
        const uri = await Promise.race([
          captureRef.current.capture(),
          new Promise<string>((_, reject) => {
            setTimeout(() => reject(new Error('capture-timeout')), 2500);
          }),
        ]);
        return normalizeShareableFileUri(uri);
      } catch (captureError) {
        console.warn('[mother-card-share] capture failed', captureError);
      }
    }

    const remote = resolveEventCoverUri(coverUri);
    if (remote) return ensureLocalImageUri(remote);

    throw new Error('Mother Card indisponible — ajoutez une couverture.');
  }, [coverUri]);

  return {
    captureRef,
    claimUrl,
    claimSecret,
    invitationRef,
    claimUrlHint,
    message,
    resolveImageUri,
    card,
    officialContext,
    secretLoading: secretQuery.isLoading,
  };
}
