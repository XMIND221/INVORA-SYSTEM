import { InviterHubWorkspace } from '@/components/event-hub/InviterHubWorkspace';
import { VendreHubWorkspace } from '@/components/event-hub/VendreHubWorkspace';
import type { MockEvent } from '@/lib/invora-mock';
import type { useExperienceHub } from '@/hooks/useExperienceHub';

type Hub = ReturnType<typeof useExperienceHub>;

type Props = {
  event: MockEvent;
  hub: Hub;
};

/**
 * Point d’entrée hub Mother Card.
 * INVITER et VENDRE ont chacun un pilotage direct (même rythme UX).
 */
export function MotherCardHubWorkspace({ event, hub }: Props) {
  if (event.universe === 'vendre') {
    return <VendreHubWorkspace event={event} hub={hub} />;
  }
  return <InviterHubWorkspace event={event} hub={hub} />;
}
