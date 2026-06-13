import { GuestCapacityPanel } from '@/components/invitations/GuestCapacityPanel';

type Props = {
  eventId: string;
  universe: 'inviter' | 'vendre';
};

/** @deprecated Utiliser GuestCapacityPanel dans Invitations */
export function AccessCapacityEditor({ eventId, universe }: Props) {
  if (universe !== 'inviter') return null;
  return <GuestCapacityPanel eventId={eventId} />;
}
