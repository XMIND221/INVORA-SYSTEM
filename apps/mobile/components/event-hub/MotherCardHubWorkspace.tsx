import { InviterHubWorkspace } from '@/components/event-hub/InviterHubWorkspace';
import { VendreHubWorkspace } from '@/components/event-hub/VendreHubWorkspace';
import { isVendreUiEnabled } from '@/lib/invora-v1';
import type { MockEvent } from '@/lib/invora-mock';
import type { useExperienceHub } from '@/hooks/useExperienceHub';

type Hub = ReturnType<typeof useExperienceHub>;

type Props = {
  event: MockEvent;
  hub: Hub;
};

/**
 * Point d’entrée hub Mother Card.
 * V1 : INVITER only. Le cockpit VENDRE one-shot reste hors produit.
 */
export function MotherCardHubWorkspace({ event, hub }: Props) {
  if (isVendreUiEnabled() && event.universe === 'vendre') {
    return <VendreHubWorkspace event={event} hub={hub} />;
  }
  return <InviterHubWorkspace event={event} hub={hub} />;
}
