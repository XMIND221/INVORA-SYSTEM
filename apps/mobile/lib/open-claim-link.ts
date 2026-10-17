import { router } from 'expo-router';
import { buildInAppClaimPath, claimRefFromClaimUrl } from '@/lib/public-claim-url';

type OpenClaimOptions = {
  /** Conservé pour les appelants. Le claim reste toujours dans l’application. */
  preferInApp?: boolean;
};

/**
 * Ouvre le claim dans l’application. Jamais dans le navigateur.
 */
export async function openInvitationClaimLink(
  claimUrl: string,
  _options: OpenClaimOptions = {},
): Promise<void> {
  const ref = claimRefFromClaimUrl(claimUrl);
  if (!ref) return;
  router.push(buildInAppClaimPath(ref));
}
