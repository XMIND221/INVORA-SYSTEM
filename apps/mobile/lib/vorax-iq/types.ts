import type { VoraxFamily } from '@/lib/vorax-iq/playbooks';

export type VoraxPhase = 'preparation' | 'derniers-jours' | 'jour-j' | 'bilan';

export type VoraxTaskState = 'suggested' | 'accepted' | 'dismissed' | 'done';

export type VoraxTaskDecision = {
  state: Exclude<VoraxTaskState, 'suggested'>;
  title?: string;
  at: string;
};

export type VoraxCustomTask = {
  id: string;
  title: string;
  createdAt: string;
  done: boolean;
  doneAt?: string;
};

export type VoraxContact = {
  id: string;
  role: string;
  name: string;
  phone: string;
};

export type VoraxScheduledReminder = {
  notificationId: string;
  fireAt: string;
  label: string;
};

export type VoraxLogEntry = {
  at: string;
  label: string;
};

export type VoraxMemory = {
  version: 1;
  decisions: Record<string, VoraxTaskDecision>;
  custom: VoraxCustomTask[];
  contacts: VoraxContact[];
  notes: string;
  reminders: Record<string, VoraxScheduledReminder>;
  log: VoraxLogEntry[];
  lesson: string;
};

export type VoraxLesson = {
  eventId: string;
  eventTitle: string;
  family: VoraxFamily | null;
  text: string;
  at: string;
};

export type VoraxSignals = {
  totalAccess: number;
  registered: number;
  sent: number;
  claimed: number;
  scansToday: number;
  validated: number;
  denied: number;
  lastScanAt: string | null;
  teamTotal: number;
  teamPresent: number;
  teamAbsent: number;
  activeScanners: number;
};

export type VoraxInput = {
  now: Date;
  eventId: string;
  title: string;
  category: string | null;
  startsAt: string | null;
  status: string;
  hasLocation: boolean;
  /** own = photo choisie · skipped = étape passée · missing = aucune couverture. */
  cover: 'own' | 'skipped' | 'missing';
  signals: VoraxSignals;
  /** null tant que la donnée n’est pas chargée — jamais remplacée par 0. */
  loaded: { inviter: boolean; scanner: boolean; team: boolean };
  memory: VoraxMemory;
  lessons: VoraxLesson[];
};

export type VoraxTaskKind = 'system' | 'playbook' | 'custom';

export type VoraxTask = {
  id: string;
  kind: VoraxTaskKind;
  title: string;
  why: string;
  state: VoraxTaskState;
  done: boolean;
  /** Fait automatiquement d’après les données du hub. */
  autoDone: boolean;
  blockedBy: string | null;
  dueAt: Date | null;
  overdue: boolean;
  route?: string;
  contactRole?: string;
  weight: number;
};

export type VoraxRiskLevel = 'critique' | 'eleve' | 'moyen' | 'info';

export type VoraxRisk = {
  id: string;
  level: VoraxRiskLevel;
  title: string;
  why: string;
  consequence: string;
  fixLabel: string;
  route?: string;
  taskId?: string;
};

export type VoraxAction = {
  id: string;
  title: string;
  why: string;
  consequence?: string;
  ctaLabel: string;
  route?: string;
  taskId?: string;
  contactRole?: string;
};

export type VoraxReminderSuggestion = {
  id: string;
  label: string;
  body: string;
  fireAt: Date;
};

export type VoraxReadiness = {
  /** null si rien de vérifiable. */
  pct: number | null;
  done: number;
  total: number;
  missing: string[];
};

export type VoraxBriefing = {
  phase: VoraxPhase;
  phaseLabel: string;
  daysLeft: number | null;
  countdown: string | null;
  family: VoraxFamily | null;
  readiness: VoraxReadiness;
  next: VoraxAction | null;
  tasks: VoraxTask[];
  risks: VoraxRisk[];
  reminders: VoraxReminderSuggestion[];
  unknowns: string[];
  lessons: VoraxLesson[];
  signals: VoraxSignals;
};
