import { Share } from 'react-native';
import { feedback } from '@/lib/feedback';
import {
  assertPublicShareMessage,
  buildComeWithMeMessage,
  buildEventShareMessage,
  buildVenueShareMessage,
  COME_WITH_ME_AFTER_SHARE,
  COME_WITH_ME_NEEDS_APP,
  comeWithMeNeedsInstalledApp,
  type VisitorShareEventInput,
  type VisitorShareVenueInput,
} from '@/lib/visitor-share-messages';

export type {
  VisitorShareEventInput,
  VisitorShareVenueInput,
} from '@/lib/visitor-share-messages';

export {
  assertPublicShareMessage,
  buildComeWithMeMessage,
  buildEventShareMessage,
  buildVenueShareMessage,
  buildVisitorDiscoveryUrl,
  formatVisitorShareDate,
  COME_WITH_ME_AFTER_SHARE,
  COME_WITH_ME_NEEDS_APP,
  comeWithMeNeedsInstalledApp,
} from '@/lib/visitor-share-messages';

export type NativeShareResult = 'shared' | 'dismissed' | 'unavailable' | 'blocked';

export function notifyComeWithMeShare(result: NativeShareResult): void {
  if (result === 'blocked') {
    feedback.error('Partage bloqué : données privées détectées.');
    return;
  }
  if (result === 'unavailable') {
    feedback.error('Partage indisponible sur cet appareil.');
    return;
  }
  if (result !== 'shared') return;
  feedback.success(
    comeWithMeNeedsInstalledApp()
      ? `${COME_WITH_ME_AFTER_SHARE} ${COME_WITH_ME_NEEDS_APP}`
      : COME_WITH_ME_AFTER_SHARE,
  );
}

export async function shareNativeMessage(
  message: string,
  title: string,
  forbidden: Array<string | null | undefined> = [],
): Promise<NativeShareResult> {
  if (!assertPublicShareMessage(message, forbidden)) {
    return 'blocked';
  }
  try {
    const result = await Share.share({ message, title });
    if (result.action === Share.sharedAction) return 'shared';
    if (result.action === Share.dismissedAction) return 'dismissed';
    return 'dismissed';
  } catch {
    return 'unavailable';
  }
}

export async function shareVenuePublic(input: VisitorShareVenueInput): Promise<NativeShareResult> {
  const message = buildVenueShareMessage(input);
  return shareNativeMessage(message, input.title);
}

export async function shareEventPublic(
  input: VisitorShareEventInput,
  forbidden: Array<string | null | undefined> = [],
): Promise<NativeShareResult> {
  const message = buildEventShareMessage(input);
  return shareNativeMessage(message, input.title, forbidden);
}

export async function shareComeWithMe(
  input: VisitorShareEventInput,
  forbidden: Array<string | null | undefined> = [],
): Promise<NativeShareResult> {
  const message = buildComeWithMeMessage(input);
  return shareNativeMessage(message, `Viens avec moi — ${input.title}`, forbidden);
}
