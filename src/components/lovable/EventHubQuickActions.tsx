import { Link } from 'react-router-dom';
import { BarChart3, Radio, ScanLine, Send, Ticket, type LucideIcon } from 'lucide-react';
import {
  lovableEventAnalytics,
  lovableEventDiffusion,
  lovableEventInviter,
  lovableEventScanner,
  lovableEventVendre,
} from '@/lib/constants';
import type { EventUniverse } from '@/types/event';
import { useAccountExperiences } from '@/hooks/useAccountExperiences';

interface EventHubQuickActionsProps {
  eventId: string;
  universe: EventUniverse;
}

interface ActionItem {
  label: string;
  description: string;
  to: string;
  icon: LucideIcon;
}

export function EventHubQuickActions({ eventId, universe }: EventHubQuickActionsProps) {
  const { canAccessSpace } = useAccountExperiences();

  const actions: ActionItem[] = [];

  if (universe === 'inviter' && canAccessSpace(eventId, 'inviter')) {
    actions.push({
      label: 'INVITER',
      description: 'Accès privés · invités',
      to: lovableEventInviter(eventId),
      icon: Send,
    });
  }
  if (universe === 'vendre' && canAccessSpace(eventId, 'vendre')) {
    actions.push({
      label: 'VENDRE',
      description: 'Billets & publication',
      to: lovableEventVendre(eventId),
      icon: Ticket,
    });
  }
  if (canAccessSpace(eventId, 'diffusion')) {
    actions.push({
      label: 'DIFFUSION',
      description: 'Avant · pendant · après',
      to: lovableEventDiffusion(eventId),
      icon: Radio,
    });
  }
  if (canAccessSpace(eventId, 'scanner')) {
    actions.push({
      label: 'SCANNER',
      description: 'Contrôle des entrées',
      to: lovableEventScanner(eventId),
      icon: ScanLine,
    });
  }
  actions.push({
    label: 'Analytics',
    description: 'Vue globale · INVITER · VENDRE · Scanner',
    to: lovableEventAnalytics(eventId),
    icon: BarChart3,
  });

  return (
    <div className="grid grid-cols-2 gap-2">
      {actions.map((a) => {
        const Icon = a.icon;
        return (
          <Link
            key={a.label}
            to={a.to}
            className="p-4 rounded-xl bg-surface border border-border hover:border-border-strong transition"
          >
            <Icon className="size-4 text-muted-foreground mb-2" strokeWidth={1.5} />
            <p className="text-sm font-medium">{a.label}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{a.description}</p>
          </Link>
        );
      })}
    </div>
  );
}
