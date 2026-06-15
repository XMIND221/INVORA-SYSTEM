import { NavLink, useParams } from 'react-router-dom';
import {
  lovableEventDiffusion,
  lovableEventInviter,
  lovableEventScanner,
  lovableEventVendre,
} from '@/lib/constants';
import type { EventUniverse } from '@/types/event';
import { useAccountExperiences } from '@/hooks/useAccountExperiences';

interface EventSpaceTabsProps {
  universe: EventUniverse;
}

export function EventSpaceTabs({ universe }: EventSpaceTabsProps) {
  const { eventId } = useParams<{ eventId: string }>();
  const { canAccessSpace } = useAccountExperiences();
  if (!eventId) return null;

  const tabs = [
    {
      key: 'inviter',
      label: 'INVITER',
      to: lovableEventInviter(eventId),
      show: universe === 'inviter' && canAccessSpace(eventId, 'inviter'),
    },
    {
      key: 'vendre',
      label: 'VENDRE',
      to: lovableEventVendre(eventId),
      show: universe === 'vendre' && canAccessSpace(eventId, 'vendre'),
    },
    {
      key: 'diffusion',
      label: 'DIFFUSION',
      to: lovableEventDiffusion(eventId),
      show: canAccessSpace(eventId, 'diffusion'),
    },
    {
      key: 'scanner',
      label: 'SCANNER',
      to: lovableEventScanner(eventId),
      show: canAccessSpace(eventId, 'scanner'),
    },
  ].filter((t) => t.show);

  return (
    <nav
      className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none"
      aria-label="Espaces de l’expérience"
    >
      {tabs.map((t) => (
        <NavLink
          key={t.key}
          to={t.to}
          className={({ isActive }) =>
            `shrink-0 px-3 py-2 rounded-full text-[9px] uppercase tracking-[0.18em] border transition ${
              isActive
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-surface border-border text-muted-foreground hover:text-foreground'
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
