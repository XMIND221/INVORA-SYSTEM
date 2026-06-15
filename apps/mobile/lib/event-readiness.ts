import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import type {
  InviterHubSummary,
  ScannerHubSummary,
  VendreHubSummary,
} from '@/types/experience-hub';

export type EventChecklistItem = {
  id: string;
  label: string;
  done: boolean;
  route: string;
};

export type EventReadiness = {
  score: number;
  label: string;
  checklist: EventChecklistItem[];
  nextItem: EventChecklistItem | null;
};

type Input = {
  event: OrganizerEventRecord;
  inviter?: InviterHubSummary | null;
  vendre?: VendreHubSummary | null;
  scanner?: ScannerHubSummary | null;
  teamStaff?: number;
};

function pct(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((done / total) * 100);
}

/** Event Readiness 0–100 % — données hub existantes uniquement */
export function computeEventReadiness(input: Input): EventReadiness {
  const { event, inviter, vendre, scanner, teamStaff = 0 } = input;
  const isInviter = event.universe === 'inviter';
  const eventId = event.id;

  const accessConfigured = event.metrics.accessesMax > 0 || event.metrics.accesses > 0;
  const teamReady = teamStaff > 0;
  const scannerActive = (scanner?.scansToday ?? 0) > 0 || event.metrics.scans > 0;
  const scannerConfigured = teamStaff > 0 || scannerActive;

  const invitationsDistributed = (inviter?.sent ?? event.analytics.invitationsSent) > 0;
  const ticketsDistributed = (vendre?.ticketsSold ?? event.analytics.ticketsSold) > 0;
  const passesUsed = (inviter?.used ?? event.analytics.scansDone) > 0;
  const accessTested = passesUsed || (scanner?.validated ?? 0) > 0;

  const published = ['published', 'live', 'ended'].includes(event.status);
  const dayReady =
    published &&
    (isInviter ? invitationsDistributed && scannerConfigured : ticketsDistributed && scannerConfigured);

  const checklist: EventChecklistItem[] = [
    {
      id: 'access',
      label: 'Configurer accès',
      done: accessConfigured,
      route: isInviter ? 'invitations' : 'billets',
    },
    {
      id: 'team',
      label: 'Ajouter équipe',
      done: teamReady,
      route: 'equipe',
    },
    {
      id: 'invite',
      label: isInviter ? 'Distribuer invitations' : 'Distribuer billets',
      done: isInviter ? invitationsDistributed : ticketsDistributed,
      route: isInviter ? 'pass-digitaux' : 'billets',
    },
    {
      id: 'scanner',
      label: 'Activer scanner',
      done: scannerConfigured,
      route: 'scanner-share',
    },
    {
      id: 'test',
      label: 'Tester accès',
      done: accessTested,
      route: 'scanner-share',
    },
    {
      id: 'day',
      label: 'Jour J prêt',
      done: dayReady,
      route: 'statistiques',
    },
  ];

  const doneCount = checklist.filter((c) => c.done).length;
  const score = pct(doneCount, checklist.length);
  const nextItem = checklist.find((c) => !c.done) ?? null;

  let label = 'En préparation';
  if (score >= 100) label = 'Jour J prêt';
  else if (score >= 75) label = 'Presque prêt';
  else if (score >= 40) label = 'En cours';

  return { score, label, checklist, nextItem };
}
