import { Linking } from 'react-native';
import { router } from 'expo-router';
import {
  buildInAppClaimPath,
  claimRefFromClaimUrl,
  isWrongPublicDomain,
} from '@/lib/public-claim-url';

type OpenClaimOptions = {
  /** true = navigation interne /i/:slug (défaut pour test organisateur) */
  preferInApp?: boolean;
};

/**
 * Ouvre le parcours de récupération d'invitation.
 * Dans l'app : route /i/:slug (GuestClaimFlow).
 * Hors app : navigateur si l'URL est valide, sinon deep link.
 */
export async function openInvitationClaimLink(
  claimUrl: string,
  options: OpenClaimOptions = {},
): Promise<void> {
  const ref = claimRefFromClaimUrl(claimUrl);
  if (!ref) return;

  const preferInApp = options.preferInApp !== false;

  if (preferInApp) {
    router.push(buildInAppClaimPath(ref));
    return;
  }

  const trimmed = claimUrl.trim();
  const isHttp = /^https?:\/\//i.test(trimmed);
  const canOpenExternally =
    isHttp && !isWrongPublicDomain(trimmed) && !/localhost|127\.0\.0\.1/i.test(trimmed);

  if (canOpenExternally) {
    const can = await Linking.canOpenURL(trimmed);
    if (can) {
      await Linking.openURL(trimmed);
      return;
    }
  }

  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) {
    const can = await Linking.canOpenURL(trimmed);
    if (can) {
      await Linking.openURL(trimmed);
      return;
    }
  }

  router.push(buildInAppClaimPath(ref));
}
