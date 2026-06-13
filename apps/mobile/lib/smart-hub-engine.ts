import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import { detectEventHubPhase, type EventHubPhase } from '@/lib/event-hub-os';
import type { MotherCardUniverse } from '@/lib/mother-card';
import {
  INVITER_OPERATING_STEPS,
  VENDRE_OPERATING_STEPS,
  type OperatingStepDef,
} from '@/lib/mode-operating-system';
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

function stepStatesInviter(input: Input): boolean[] {
  const { event, inviter, scanner } = input;
  const accessConfigured = event.metrics.accessesMax > 0 || event.metrics.accesses > 0;
  const quantitiesSet = (inviter?.totalAccess ?? event.metrics.accessesMax) > 0;
  const guestsAdded = (inviter?.created ?? 0) > 0 || (inviter?.sent ?? event.analytics.invitationsSent) > 0;
  const assigned = guestsAdded && accessConfigured;
  const distributed = (inviter?.sent ?? event.analytics.invitationsSent) > 0;
  const tracked =
    distributed &&
    ((inviter?.used ?? event.analytics.invitationsUsed) > 0 || event.metrics.scans > 0);
  const scanActive = (scanner?.scansToday ?? 0) > 0 || event.metrics.scans > 0;
  const closed = ['ended', 'archived', 'cancelled'].includes(event.status);

  return [
    accessConfigured,
    quantitiesSet,
    guestsAdded,
    assigned,
    distributed,
    tracked,
    scanActive,
    closed,
  ];
}

function stepStatesVendre(input: Input): boolean[] {
  const { event, vendre, scanner } = input;
  const typesReady = (vendre?.ticketTypesCount ?? 0) > 0 || event.metrics.ticketsMax > 0;
  const pricesReady = typesReady && event.metrics.ticketsMax > 0;
  const stockReady = event.metrics.ticketsMax > 0;
  const published = ['published', 'live', 'ended'].includes(event.status);
  const shared = published;
  const purchases = (vendre?.ticketsSold ?? event.analytics.ticketsSold) > 0;
  const scanActive = (scanner?.scansToday ?? 0) > 0 || event.metrics.scans > 0;
  const closed = ['ended', 'archived', 'cancelled'].includes(event.status);

  return [
    typesReady,
    pricesReady,
    stockReady,
    published,
    shared,
    purchases,
    scanActive,
    closed,
  ];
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

  const primaryAction: SmartHubPrimaryAction =
    phase === 'event_day'
      ? {
          label: 'Commencer le scan',
          route: 'scanner',
          kind: 'tab_scanner',
        }
      : {
          label: currentStep.actionLabel,
          route: currentStep.route,
          kind: 'hub_module',
        };

  const contextualRoutes =
    universe === 'inviter'
      ? phase === 'event_day'
        ? ['scanner-share', 'participants']
        : currentStep.id === 'track'
          ? ['participants', 'invitations']
          : currentStep.id === 'distribute' ||
              currentStep.id === 'assign' ||
              currentStep.id === 'guests'
            ? ['invitations', 'pass-digitaux']
            : [currentStep.route]
      : phase === 'event_day'
        ? ['scanner-share', 'statistiques', 'equipe']
        : currentStep.id === 'purchase'
          ? ['statistiques', 'wallet', 'billets']
          : currentStep.id === 'share'
            ? ['pass-digitaux', 'studio']
            : currentStep.id === 'publish'
              ? ['parametres', 'pass-digitaux']
              : currentStep.id === 'ticket_types' ||
                  currentStep.id === 'prices' ||
                  currentStep.id === 'stock'
                ? ['billets', 'parametres']
                : [currentStep.route, 'equipe', 'pass-digitaux'];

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
