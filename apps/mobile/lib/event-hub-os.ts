import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import type { HubGroup, HubGroupId, MotherCardUniverse } from '@/lib/mother-card';
import { hubGroupsForUniverse } from '@/lib/mother-card';
import {
  computeEventReadiness,
  type EventChecklistItem,
  type EventReadiness,
} from '@/lib/event-readiness';
import type {
  InviterHubSummary,
  ScannerHubSummary,
  VendreHubSummary,
} from '@/types/experience-hub';

export type EventHubPhase = 'draft' | 'preparation' | 'event_day' | 'post_event';

export type NextBestAction = {
  label: string;
  route: string;
  kind: 'hub_module' | 'tab_scanner' | 'create_publish';
};

export type EventBlockage = {
  message: string;
  route: string;
};

export type TimelineStepStatus = 'done' | 'current' | 'upcoming';

export type EventTimelineStep = {
  id: string;
  phase: 'before' | 'during' | 'after';
  label: string;
  status: TimelineStepStatus;
  route?: string;
};

export type EventHubOsState = {
  phase: EventHubPhase;
  phaseLabel: string;
  readiness: EventReadiness;
  nextAction: NextBestAction;
  blockage: EventBlockage | null;
  timeline: EventTimelineStep[];
  modeRoutes: string[];
  visibleGroups: HubGroupId[];
};

type OsInput = {
  event: OrganizerEventRecord;
  startsAt?: string | null;
  inviter?: InviterHubSummary | null;
  vendre?: VendreHubSummary | null;
  scanner?: ScannerHubSummary | null;
  teamStaff?: number;
};

function sameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function detectEventHubPhase(
  event: OrganizerEventRecord,
  startsAt?: string | null,
): EventHubPhase {
  if (event.status === 'draft') return 'draft';
  if (event.status === 'ended' || event.status === 'archived' || event.status === 'cancelled') {
    return 'post_event';
  }
  if (event.status === 'live') return 'event_day';

  if (startsAt) {
    const start = new Date(startsAt);
    const now = new Date();
    if (!Number.isNaN(start.getTime())) {
      if (sameCalendarDay(start, now)) return 'event_day';
      if (start.getTime() <= now.getTime() && event.status === 'published') return 'event_day';
    }
  }

  return 'preparation';
}

export function phaseLabel(phase: EventHubPhase): string {
  const map: Record<EventHubPhase, string> = {
    draft: 'Brouillon',
    preparation: 'Préparation',
    event_day: 'Jour J',
    post_event: 'Après événement',
  };
  return map[phase];
}

function resolveNextBestAction(
  input: OsInput,
  phase: EventHubPhase,
  readiness: EventReadiness,
): NextBestAction {
  const { event } = input;
  const isInviter = event.universe === 'inviter';

  if (phase === 'draft') {
    return { label: 'Publier la Mother Card', route: 'publish', kind: 'create_publish' };
  }

  if (phase === 'post_event') {
    return { label: 'Voir le bilan', route: 'statistiques', kind: 'hub_module' };
  }

  if (phase === 'event_day') {
    const denied = input.scanner?.denied ?? 0;
    if (denied > 0) {
      return { label: 'Voir les accès refusés', route: 'statistiques', kind: 'hub_module' };
    }
    if ((input.scanner?.scansToday ?? 0) === 0) {
      return { label: 'Commencer contrôle accès', route: 'scanner', kind: 'tab_scanner' };
    }
    return {
      label: 'Suivre les entrées',
      route: isInviter ? 'statistiques' : 'statistiques',
      kind: 'hub_module',
    };
  }

  if (readiness.nextItem) {
    return {
      label: readiness.nextItem.label,
      route: readiness.nextItem.route,
      kind: 'hub_module',
    };
  }

  if (isInviter) {
    return { label: 'Suivre les accès', route: 'invitations', kind: 'hub_module' };
  }
  return { label: 'Voir les ventes', route: 'statistiques', kind: 'hub_module' };
}

function detectBlockage(
  input: OsInput,
  readiness: EventReadiness,
  phase: EventHubPhase,
): EventBlockage | null {
  if (phase === 'draft') {
    return { message: 'Mother Card non publiée — publiez pour débloquer le hub.', route: 'publish' };
  }

  const pending = readiness.checklist.find((c) => !c.done);
  if (phase === 'event_day' && pending && pending.id === 'scanner') {
    return { message: 'Scanner non activé — partagez l’accès équipe.', route: 'scanner-share' };
  }

  if (phase === 'preparation' && pending && readiness.score < 50) {
    return { message: `${pending.label} — étape requise avant le Jour J.`, route: pending.route };
  }

  return null;
}

function stepStatus(done: boolean, isCurrent: boolean): TimelineStepStatus {
  if (done) return 'done';
  if (isCurrent) return 'current';
  return 'upcoming';
}

export function buildEventTimeline(
  input: OsInput,
  phase: EventHubPhase,
  readiness: EventReadiness,
): EventTimelineStep[] {
  const { event, inviter, vendre, scanner, teamStaff = 0 } = input;
  const isInviter = event.universe === 'inviter';
  const published = event.status !== 'draft';
  const accessDone = readiness.checklist.find((c) => c.id === 'access')?.done ?? false;
  const teamDone = teamStaff > 0;
  const distDone = isInviter
    ? (inviter?.sent ?? 0) > 0
    : (vendre?.ticketsSold ?? 0) > 0;
  const scanDone = (scanner?.scansToday ?? 0) > 0 || event.metrics.scans > 0;
  const closed = phase === 'post_event';

  const currentId =
    phase === 'post_event'
      ? 'close'
      : phase === 'event_day'
        ? scanDone
          ? 'monitor'
          : 'scan'
        : readiness.nextItem?.id ?? 'access';

  const steps: EventTimelineStep[] = [
    {
      id: 'publish',
      phase: 'before',
      label: 'Publier',
      status: stepStatus(published, currentId === 'publish'),
      route: 'parametres',
    },
    {
      id: 'access',
      phase: 'before',
      label: isInviter ? 'Configurer accès' : 'Activer billets',
      status: stepStatus(accessDone, currentId === 'access'),
      route: isInviter ? 'invitations' : 'billets',
    },
    {
      id: 'team',
      phase: 'before',
      label: 'Équipe',
      status: stepStatus(teamDone, currentId === 'team'),
      route: 'equipe',
    },
    {
      id: 'invite',
      phase: 'before',
      label: isInviter ? 'Distribuer' : 'Vendre',
      status: stepStatus(distDone, currentId === 'invite'),
      route: isInviter ? 'pass-digitaux' : 'pass-digitaux',
    },
    {
      id: 'scan',
      phase: 'during',
      label: 'Scanner',
      status: stepStatus(scanDone, currentId === 'scan'),
      route: 'scanner-share',
    },
    {
      id: 'monitor',
      phase: 'during',
      label: 'Entrées live',
      status: stepStatus(scanDone && phase !== 'preparation', currentId === 'monitor'),
      route: isInviter ? 'statistiques' : 'statistiques',
    },
    {
      id: 'revenue',
      phase: 'after',
      label: 'Revenus',
      status: stepStatus(closed || (event.analytics.ticketsSold > 0 || event.metrics.scans > 0), currentId === 'revenue'),
      route: 'wallet',
    },
    {
      id: 'close',
      phase: 'after',
      label: 'Clôturer',
      status: stepStatus(closed, currentId === 'close'),
      route: 'statistiques',
    },
  ];

  return steps.filter((step) => isInviter || step.id !== 'revenue');
}

export function modeRoutesForPhase(phase: EventHubPhase, universe: MotherCardUniverse): string[] {
  const isInviter = universe === 'inviter';
  switch (phase) {
    case 'draft':
      return ['parametres', 'studio'];
    case 'preparation':
      return [
        isInviter ? 'invitations' : 'billets',
        ...(isInviter ? ['invites'] : []),
        'pass-digitaux',
        'equipe',
        'studio',
        'scanner-share',
        ...(isInviter ? [] : ['partenaires', 'wallet']),
      ];
    case 'event_day':
      return isInviter
        ? ['scanner-share', 'invites', 'pass-digitaux', 'statistiques']
        : ['scanner-share', 'pass-digitaux', 'billets', 'wallet', 'statistiques'];
    case 'post_event':
      return isInviter
        ? ['statistiques', 'invites']
        : ['statistiques', 'wallet', 'partenaires'];
    default:
      return [];
  }
}

export function visibleHubGroups(phase: EventHubPhase): HubGroupId[] {
  switch (phase) {
    case 'draft':
      return ['gerer', 'suivre'];
    case 'preparation':
      return ['gerer', 'suivre'];
    case 'event_day':
      return ['gerer', 'suivre'];
    case 'post_event':
      return ['gerer', 'suivre'];
    default:
      return ['gerer', 'suivre'];
  }
}

const EVENT_DAY_ROUTES = new Set([
  'invites',
  'participants',
  'pass-digitaux',
  'scanner-share',
  'equipe',
  'statistiques',
  'billets',
  'wallet',
  'invitations',
]);

const POST_EVENT_ROUTES = new Set([
  'wallet',
  'statistiques',
  'partenaires',
  'participants',
  'invites',
  'billets',
]);

export function filterHubGroups(groups: HubGroup[], phase: EventHubPhase): HubGroup[] {
  const allowed = new Set(visibleHubGroups(phase));
  return groups
    .filter((g) => allowed.has(g.id))
    .map((g) => ({
      ...g,
      items:
        phase === 'event_day'
          ? g.items.filter((i) => EVENT_DAY_ROUTES.has(i.route))
          : phase === 'post_event'
            ? g.items.filter((i) => POST_EVENT_ROUTES.has(i.route))
            : g.items,
    }))
    .filter((g) => g.items.length > 0);
}

export function computeEventHubOs(input: OsInput): EventHubOsState {
  const phase = detectEventHubPhase(input.event, input.startsAt);
  const readiness = computeEventReadiness(input);
  const universe = input.event.universe === 'vendre' ? 'vendre' : 'inviter';

  return {
    phase,
    phaseLabel: phaseLabel(phase),
    readiness,
    nextAction: resolveNextBestAction(input, phase, readiness),
    blockage: detectBlockage(input, readiness, phase),
    timeline: buildEventTimeline(input, phase, readiness),
    modeRoutes: modeRoutesForPhase(phase, universe),
    visibleGroups: visibleHubGroups(phase),
  };
}

export function hubGroupsForPhase(universe: MotherCardUniverse, phase: EventHubPhase): HubGroup[] {
  return filterHubGroups(hubGroupsForUniverse(universe), phase);
}

export type { EventChecklistItem, EventReadiness };
