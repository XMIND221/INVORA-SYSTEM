import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import { detectEventHubPhase, type EventHubPhase } from '@/lib/event-hub-os';
import type { MotherCardUniverse } from '@/lib/mother-card';
import {
  INVITER_OPERATING_STEPS,
  VENDRE_OPERATING_STEPS,
  type OperatingStepDef,
} from '@/lib/mode-operating-system';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import type {
  InviterHubSummary,
  ScannerHubSummary,
  VendreHubSummary,
} from '@/types/experience-hub';

export type OperatingStepState = OperatingStepDef & {
  number: number;
  done: boolean;
  current: boolean;
};

export type SmartHubPrimaryAction = {
  label: string;
  route: string;
  kind: 'hub_module' | 'tab_scanner';
};

export type SmartHubState = {
  universe: MotherCardUniverse;
  phase: EventHubPhase;
  totalSteps: number;
  currentStepNumber: number;
  stepProgressPct: number;
  journeyLabel: string;
  statusLabel: string;
  steps: OperatingStepState[];
  currentStep: OperatingStepState;
  primaryAction: SmartHubPrimaryAction;
  contextualRoutes: string[];
};

type Input = {
  event: OrganizerEventRecord;
  startsAt?: string | null;
  inviter?: InviterHubSummary | null;
  vendre?: VendreHubSummary | null;
  scanner?: ScannerHubSummary | null;
  teamStaff?: number;
};

function inviterRegistrationComplete(input: Input): boolean {
  const { event, inviter } = input;
  const registered = inviter?.created ?? 0;
  const quota = inviter?.totalAccess ?? event.metrics.accessesMax ?? 0;
  if (registered === 0) return false;
  if (quota <= 0) return true;
  return registered >= quota;
}

function stepStatesInviter(input: Input): boolean[] {
  const { event, inviter, scanner } = input;
  const accessConfigured = event.metrics.accessesMax > 0 || (inviter?.totalAccess ?? 0) > 0;
  const guestsAdded = inviterRegistrationComplete(input);
  const distributed = (inviter?.sent ?? event.analytics.invitationsSent) > 0;
  const claimed = (inviter?.claimed ?? event.analytics.invitationsAccepted) > 0;
  const scanActive = (scanner?.scansToday ?? 0) > 0 || event.metrics.scans > 0;
  const closed = ['ended', 'archived', 'cancelled'].includes(event.status);

  return [accessConfigured, guestsAdded, distributed, claimed, scanActive, closed];
}

function stepStatesVendre(input: Input): boolean[] {
  const { event, vendre, scanner } = input;
  const typesReady = (vendre?.ticketTypesCount ?? 0) > 0;
  const pricesReady = typesReady && event.metrics.ticketsMax > 0;
  const published = ['published', 'live', 'ended'].includes(event.status);
  const purchases = (vendre?.ticketsSold ?? event.analytics.ticketsSold) > 0;
  const revenue = (vendre?.grossRevenueFcfa ?? 0) > 0;
  const scanActive = (scanner?.scansToday ?? 0) > 0 || event.metrics.scans > 0;
  const closed = ['ended', 'archived', 'cancelled'].includes(event.status);

  return [typesReady, pricesReady, published, purchases, revenue, scanActive, closed];
}

function buildSteps(
  defs: OperatingStepDef[],
  doneFlags: boolean[],
  phase: EventHubPhase,
): OperatingStepState[] {
  let currentIndex = doneFlags.findIndex((d) => !d);
  if (currentIndex < 0) currentIndex = defs.length - 1;

  if (phase === 'event_day') {
    const dayIndex = defs.findIndex((s) => s.id === 'event_day');
    if (dayIndex >= 0) currentIndex = dayIndex;
  }
  if (phase === 'post_event') {
    currentIndex = defs.length - 1;
  }

  return defs.map((def, index) => ({
    ...def,
    number: index + 1,
    done: doneFlags[index] ?? false,
    current: index === currentIndex,
  }));
}

function distributionPending(input: Input, universe: MotherCardUniverse): boolean {
  const { event, inviter, vendre } = input;
  if (universe === 'inviter') {
    const sent = inviter?.sent ?? event.analytics.invitationsSent;
    if (sent > 0) return false;
    return inviterRegistrationComplete(input);
  }
  const total = event.metrics.ticketsMax || 0;
  const sold = vendre?.ticketsSold ?? event.analytics.ticketsSold;
  return total > 0 && sold < total;
}

function resolvePrimaryAction(
  input: Input,
  universe: MotherCardUniverse,
  phase: EventHubPhase,
  currentStep: OperatingStepState,
): SmartHubPrimaryAction {
  if (distributionPending(input, universe)) {
    return {
      label: universe === 'inviter' ? 'Distribution' : 'Activer les ventes',
      route: universe === 'inviter' ? INVITER_DISTRIBUTION_ROUTE : 'mes-acces',
      kind: 'hub_module',
    };
  }

  if (phase === 'event_day') {
    return {
      label: 'Ouvrir le scanner',
      route: 'scanner',
      kind: 'tab_scanner',
    };
  }

  if (phase === 'post_event') {
    return {
      label: 'Voir le bilan',
      route: 'statistiques',
      kind: 'hub_module',
    };
  }

  return {
    label: currentStep.actionLabel,
    route: currentStep.route,
    kind: 'hub_module',
  };
}

export function computeSmartHubState(input: Input): SmartHubState {
  const universe: MotherCardUniverse = input.event.universe === 'vendre' ? 'vendre' : 'inviter';
  const phase = detectEventHubPhase(input.event, input.startsAt);
  const defs = universe === 'vendre' ? VENDRE_OPERATING_STEPS : INVITER_OPERATING_STEPS;
  const doneFlags = universe === 'vendre' ? stepStatesVendre(input) : stepStatesInviter(input);
  const steps = buildSteps(defs, doneFlags, phase);
  const currentStep = steps.find((s) => s.current) ?? steps[steps.length - 1]!;
  const doneCount = steps.filter((s) => s.done).length;
  const stepProgressPct =
    steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

  const primaryAction: SmartHubPrimaryAction = resolvePrimaryAction(input, universe, phase, currentStep);

  const contextualRoutes =
    universe === 'inviter'
      ? phase === 'event_day'
        ? ['jour-j', 'statistiques']
        : currentStep.id === 'claim'
          ? ['statistiques', 'mes-acces']
          : ['mes-acces']
      : phase === 'event_day'
        ? ['jour-j', 'statistiques', 'equipe']
        : currentStep.id === 'purchase'
          ? ['statistiques', 'wallet', 'mes-acces']
          : currentStep.id === 'share' || currentStep.id === 'publish'
            ? ['mes-acces', 'parametres']
            : currentStep.id === 'ticket_types' ||
                currentStep.id === 'prices' ||
                currentStep.id === 'stock'
              ? ['mes-acces', 'parametres']
              : ['mes-acces', 'equipe'];

  const statusLabel =
    phase === 'event_day'
      ? 'Jour J'
      : phase === 'post_event'
        ? 'Clôturé'
        : phase === 'draft'
          ? 'Brouillon'
          : currentStep.title;

  return {
    universe,
    phase,
    totalSteps: steps.length,
    currentStepNumber: currentStep.number,
    stepProgressPct,
    journeyLabel: `Étape ${currentStep.number} sur ${steps.length}`,
    statusLabel,
    steps,
    currentStep,
    primaryAction,
    contextualRoutes: [...new Set(contextualRoutes)],
  };
}
