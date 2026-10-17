import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import {
  FAMILY_LABEL,
  contactRole,
  playbookTasks,
  voraxFamilyForCategory,
} from '@/lib/vorax-iq/playbooks';
import type {
  VoraxAction,
  VoraxBriefing,
  VoraxInput,
  VoraxPhase,
  VoraxReadiness,
  VoraxReminderSuggestion,
  VoraxRisk,
  VoraxRiskLevel,
  VoraxTask,
} from '@/lib/vorax-iq/types';

const DAY = 86_400_000;
const CLOSED = new Set(['ended', 'archived', 'cancelled']);

const PHASE_LABEL: Record<VoraxPhase, string> = {
  preparation: 'Préparation',
  'derniers-jours': 'Derniers jours',
  'jour-j': 'Jour J',
  bilan: 'Bilan',
};

const RISK_RANK: Record<VoraxRiskLevel, number> = { critique: 0, eleve: 1, moyen: 2, info: 3 };

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function parseStart(raw: string | null): Date | null {
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

function atHour(base: Date, daysOffset: number, hour: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + daysOffset, hour, 0, 0, 0);
  return d;
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n > 1 ? many : one}`;
}

function resolvePhase(status: string, start: Date | null, now: Date): { phase: VoraxPhase; daysLeft: number | null } {
  if (!start) {
    return { phase: CLOSED.has(status) ? 'bilan' : status === 'live' ? 'jour-j' : 'preparation', daysLeft: null };
  }
  const daysLeft = Math.round((startOfDay(start) - startOfDay(now)) / DAY);
  if (CLOSED.has(status) || daysLeft < 0) return { phase: 'bilan', daysLeft };
  if (daysLeft === 0 || status === 'live') return { phase: 'jour-j', daysLeft };
  if (daysLeft <= 7) return { phase: 'derniers-jours', daysLeft };
  return { phase: 'preparation', daysLeft };
}

function countdownLabel(daysLeft: number | null): string | null {
  if (daysLeft == null) return null;
  if (daysLeft === 0) return 'Jour J';
  if (daysLeft > 0) return `J-${daysLeft}`;
  return `J+${Math.abs(daysLeft)}`;
}

function dueFrom(start: Date | null, daysBefore: number): Date | null {
  return start ? atHour(start, -daysBefore, 10) : null;
}

function buildSystemTasks(input: VoraxInput, start: Date | null, now: Date): VoraxTask[] {
  const s = input.signals;
  const tasks: VoraxTask[] = [];
  const push = (t: Omit<VoraxTask, 'overdue' | 'kind' | 'state' | 'autoDone'>) => {
    tasks.push({
      ...t,
      kind: 'system',
      state: t.done ? 'done' : 'accepted',
      autoDone: t.done,
      overdue: !t.done && !t.blockedBy && t.dueAt != null && t.dueAt.getTime() < now.getTime(),
    });
  };

  if (input.loaded.inviter) {
    const accessReady = s.totalAccess > 0;
    const leftToRegister = Math.max(0, s.totalAccess - s.registered);
    const leftToSend = Math.max(0, s.registered - s.sent);
    push({
      id: 'sys-access',
      title: 'Configurer les types d’accès',
      why: 'Sans types d’accès, aucune carte ne peut être créée.',
      done: accessReady,
      blockedBy: null,
      dueAt: dueFrom(start, 21),
      route: 'mes-acces',
      weight: 3,
    });
    push({
      id: 'sys-register',
      title:
        s.registered > 0 && leftToRegister > 0
          ? `Enregistrer les ${plural(leftToRegister, 'invité restant', 'invités restants')}`
          : 'Enregistrer les invités',
      why: 'Chaque invité enregistré reçoit sa carte nominative.',
      done: accessReady && s.registered > 0 && leftToRegister === 0,
      blockedBy: accessReady ? null : 'sys-access',
      dueAt: dueFrom(start, 10),
      route: 'mes-acces?intent=add',
      weight: 3,
    });
    push({
      id: 'sys-send',
      title:
        leftToSend > 0
          ? `Envoyer ${plural(leftToSend, 'invitation', 'invitations')}`
          : 'Envoyer les invitations',
      why: 'Une carte non envoyée ne peut pas être ouverte ni scannée.',
      done: s.registered > 0 && leftToSend === 0,
      blockedBy: s.registered > 0 ? null : 'sys-register',
      dueAt: dueFrom(start, 7),
      route: INVITER_DISTRIBUTION_ROUTE,
      weight: 3,
    });
    if (s.sent > 0) {
      const notOpened = Math.max(0, s.sent - s.claimed);
      push({
        id: 'sys-follow',
        title:
          notOpened > 0
            ? `Relancer ${plural(notOpened, 'invité qui n’a', 'invités qui n’ont')} pas ouvert`
            : 'Suivre les ouvertures',
        why: 'Un invité qui n’a pas ouvert sa carte risque de ne pas l’avoir à l’entrée.',
        done: notOpened === 0,
        blockedBy: null,
        dueAt: dueFrom(start, 2),
        route: 'statistiques',
        weight: 1,
      });
    }
  }

  push({
    id: 'sys-location',
    title: 'Renseigner le lieu',
    why: 'Le lieu apparaît sur les cartes et guide les invités.',
    done: input.hasLocation,
    blockedBy: null,
    dueAt: dueFrom(start, 21),
    route: 'parametres',
    weight: 1,
  });

  push({
    id: 'sys-cover',
    title: input.cover === 'skipped' ? 'Choisir votre photo de couverture' : 'Ajouter une photo de couverture',
    why:
      input.cover === 'skipped'
        ? 'L’étape photo a été passée. La carte montre encore le visuel d’origine, pas le vôtre.'
        : 'Sans photo choisie, la carte et l’invitation n’ont pas votre image.',
    done: input.cover === 'own',
    blockedBy: null,
    dueAt: dueFrom(start, 14),
    route: 'parametres',
    weight: 1,
  });

  if (input.loaded.team) {
    push({
      id: 'sys-team',
      title: 'Préparer l’équipe et l’agent scanner',
      why: 'Sans personne au contrôle, les entrées ne sont pas vérifiées.',
      done: s.teamTotal > 0,
      blockedBy: null,
      dueAt: dueFrom(start, 2),
      route: 'jour-j',
      weight: 2,
    });
  }

  return tasks;
}

function buildPlaybookTasks(input: VoraxInput, start: Date | null, now: Date, phase: VoraxPhase): VoraxTask[] {
  const family = voraxFamilyForCategory(input.category);
  return playbookTasks(family).map((t) => {
    const id = `pb-${t.id}`;
    const decision = input.memory.decisions[id];
    const state = decision?.state ?? 'suggested';
    const done = state === 'done';
    const dueAt = dueFrom(start, t.daysBefore);
    return {
      id,
      kind: 'playbook',
      title: decision?.title?.trim() || t.title,
      why: t.why,
      state,
      done,
      autoDone: false,
      blockedBy: null,
      dueAt,
      overdue: state === 'accepted' && phase !== 'bilan' && dueAt != null && dueAt.getTime() < now.getTime(),
      contactRole: t.contactRole,
      weight: 1,
    } satisfies VoraxTask;
  });
}

function buildCustomTasks(input: VoraxInput): VoraxTask[] {
  return input.memory.custom.map((c) => ({
    id: c.id,
    kind: 'custom',
    title: c.title,
    why: 'Ajouté par vous.',
    state: c.done ? 'done' : 'accepted',
    done: c.done,
    autoDone: false,
    blockedBy: null,
    dueAt: null,
    overdue: false,
    weight: 1,
  }));
}

function hasPhone(input: VoraxInput, role: string): boolean {
  return input.memory.contacts.some((c) => c.role === role && c.phone.trim().length > 0);
}

function buildRisks(
  input: VoraxInput,
  phase: VoraxPhase,
  daysLeft: number | null,
  tasks: VoraxTask[],
): VoraxRisk[] {
  const s = input.signals;
  const risks: VoraxRisk[] = [];
  const active = phase !== 'bilan';
  const within = (n: number) => daysLeft != null && daysLeft >= 0 && daysLeft <= n;
  const when = daysLeft != null && daysLeft > 0 ? `à J-${daysLeft}` : 'aujourd’hui';

  if (!input.startsAt) {
    risks.push({
      id: 'no-date',
      level: 'info',
      title: 'Date non renseignée',
      why: 'VORAX IQ ne peut pas calculer les échéances ni proposer de rappels.',
      consequence: 'Les priorités restent approximatives.',
      fixLabel: 'Ajouter la date',
      route: 'parametres',
    });
  }

  if (active && input.loaded.inviter) {
    const leftToRegister = Math.max(0, s.totalAccess - s.registered);
    const leftToSend = Math.max(0, s.registered - s.sent);

    if (s.totalAccess === 0) {
      risks.push({
        id: 'no-access',
        level: within(14) ? 'critique' : 'eleve',
        title: 'Aucun type d’accès configuré',
        why: 'C’est la première étape : tout le reste en dépend.',
        consequence: 'Impossible d’enregistrer ou d’inviter qui que ce soit.',
        fixLabel: 'Configurer les accès',
        route: 'mes-acces',
      });
    }
    if (leftToRegister > 0 && s.totalAccess > 0 && within(14)) {
      risks.push({
        id: 'register-late',
        level: within(5) ? 'eleve' : 'moyen',
        title: `${plural(leftToRegister, 'invité', 'invités')} pas encore ${leftToRegister > 1 ? 'enregistrés' : 'enregistré'} ${when}`,
        why: `${s.registered} sur ${s.totalAccess} places sont nominatives.`,
        consequence: 'Ces places ne pourront pas recevoir de carte.',
        fixLabel: 'Enregistrer',
        route: 'mes-acces?intent=add',
      });
    }
    if (leftToSend > 0 && within(10)) {
      risks.push({
        id: 'send-late',
        level: within(3) ? 'critique' : within(7) ? 'eleve' : 'moyen',
        title: `${plural(leftToSend, 'invitation', 'invitations')} pas encore ${leftToSend > 1 ? 'envoyées' : 'envoyée'} ${when}`,
        why: 'Ces invités n’ont pas reçu leur carte.',
        consequence: 'Ils risquent de ne pas être prêts à l’entrée.',
        fixLabel: 'Distribuer',
        route: INVITER_DISTRIBUTION_ROUTE,
      });
    }
    if (s.sent >= 5 && s.claimed / s.sent < 0.5 && within(5)) {
      const pct = Math.round((s.claimed / s.sent) * 100);
      risks.push({
        id: 'low-open',
        level: 'moyen',
        title: `Seulement ${pct} % des cartes ouvertes`,
        why: `${s.claimed} ouvertes sur ${s.sent} envoyées.`,
        consequence: 'Plus de vérifications manuelles à l’entrée.',
        fixLabel: 'Voir le suivi',
        route: 'statistiques',
      });
    }
  }

  if (active && input.loaded.team && s.teamTotal === 0 && within(3)) {
    risks.push({
      id: 'no-team',
      level: within(1) ? 'critique' : 'eleve',
      title: 'Personne n’est prévu au contrôle',
      why: 'Aucun membre d’équipe ni agent scanner n’est enregistré.',
      consequence: 'Les entrées ne seront pas vérifiées.',
      fixLabel: 'Préparer l’équipe',
      route: 'jour-j',
    });
  }

  if (active && !input.hasLocation) {
    risks.push({
      id: 'no-location',
      level: within(7) ? 'eleve' : 'moyen',
      title: 'Lieu non renseigné',
      why: 'Le champ lieu de cet événement est vide. Il est repris sur la carte et dans le message d’invitation.',
      consequence: 'Les invités ne savent pas où se rendre. Le jour même, cela se traduit par des appels et des retards.',
      fixLabel: 'Ajouter le lieu',
      route: 'parametres',
    });
  }

  if (active && input.cover !== 'own') {
    risks.push({
      id: 'no-cover',
      level: 'moyen',
      title: input.cover === 'skipped' ? 'Photo de couverture non changée' : 'Photo de couverture absente',
      why:
        input.cover === 'skipped'
          ? 'L’étape photo a été passée. La couverture affichée n’est pas une photo choisie pour cet événement.'
          : 'Aucune photo n’est enregistrée sur l’événement.',
      consequence: 'La carte et les invitations partent avec un visuel générique, ou sans image.',
      fixLabel: 'Choisir une photo',
      route: 'parametres',
    });
  }

  if (phase === 'jour-j' && input.loaded.scanner && s.denied > 0) {
    risks.push({
      id: 'denied',
      level: s.denied >= 5 ? 'eleve' : 'moyen',
      title: `${plural(s.denied, 'entrée refusée', 'entrées refusées')} aujourd’hui`,
      why: `${s.validated} validées, ${s.denied} refusées.`,
      consequence: 'Des invités peuvent attendre à la porte.',
      fixLabel: 'Ouvrir le Jour J',
      route: 'jour-j',
    });
  }
  if (phase === 'jour-j' && input.loaded.team && s.teamAbsent > 0) {
    risks.push({
      id: 'absent',
      level: 'moyen',
      title: `${plural(s.teamAbsent, 'membre absent', 'membres absents')} de l’équipe`,
      why: `${s.teamPresent} présents sur ${s.teamTotal}.`,
      consequence: 'Un poste peut rester sans personne.',
      fixLabel: 'Voir l’équipe',
      route: 'jour-j',
    });
  }

  if (active) {
    for (const t of tasks.filter((x) => x.kind === 'playbook' && x.overdue).slice(0, 3)) {
      risks.push({
        id: `late-${t.id}`,
        level: 'moyen',
        title: `En retard : ${t.title}`,
        why: t.why,
        consequence: 'Les étapes suivantes peuvent glisser.',
        fixLabel: 'Marquer fait',
        taskId: t.id,
      });
    }
    for (const t of tasks.filter((x) => x.kind === 'playbook' && x.state === 'accepted' && x.contactRole && within(14))) {
      if (hasPhone(input, t.contactRole!)) continue;
      const role = contactRole(t.contactRole!);
      if (!role) continue;
      risks.push({
        id: `no-contact-${t.id}`,
        level: 'info',
        title: `Pas de numéro pour : ${role.label}`,
        why: `Nécessaire pour « ${t.title} ».`,
        consequence: 'Vous perdrez du temps à le chercher au mauvais moment.',
        fixLabel: 'Ajouter le contact',
        taskId: t.id,
      });
    }
  }

  return risks.sort((a, b) => RISK_RANK[a.level] - RISK_RANK[b.level]);
}

const KIND_RANK = { system: 0, playbook: 1, custom: 2 } as const;

function compareTasks(a: VoraxTask, b: VoraxTask): number {
  if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
  const da = a.dueAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
  const db = b.dueAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
  if (da !== db) return da - db;
  if (a.kind !== b.kind) return KIND_RANK[a.kind] - KIND_RANK[b.kind];
  return b.weight - a.weight;
}

function pickNext(
  phase: VoraxPhase,
  tasks: VoraxTask[],
  risks: VoraxRisk[],
): VoraxAction | null {
  if (phase === 'bilan') {
    return {
      id: 'bilan',
      title: 'Faire le bilan de l’événement',
      why: 'Garder ce qui a marché et ce qui a manqué sert au prochain événement.',
      ctaLabel: 'Ouvrir le bilan',
    };
  }

  const urgent = risks.find((r) => (r.level === 'critique' || r.level === 'eleve') && r.route);
  if (urgent) {
    return {
      id: urgent.id,
      title: urgent.title,
      why: urgent.why,
      consequence: urgent.consequence,
      ctaLabel: urgent.fixLabel,
      route: urgent.route,
    };
  }

  const open = tasks
    .filter((t) => !t.done && !t.blockedBy && t.state === 'accepted')
    .sort(compareTasks);
  const first = open[0];
  if (first) {
    return {
      id: first.id,
      title: first.title,
      why: first.why,
      consequence: first.overdue ? 'Cette étape a dépassé son échéance.' : undefined,
      ctaLabel: first.route ? 'Y aller' : first.contactRole ? 'Voir le contact' : 'Marquer fait',
      route: first.route,
      taskId: first.id,
      contactRole: first.contactRole,
    };
  }

  if (phase === 'jour-j') {
    return {
      id: 'pilot',
      title: 'Piloter les entrées',
      why: 'Suivez les scans, l’équipe et les incidents en direct.',
      ctaLabel: 'Ouvrir le Jour J',
      route: 'jour-j',
    };
  }

  const observed = tasks.find((t) => t.kind === 'system' && !t.done && (t.id === 'sys-location' || t.id === 'sys-cover'));
  if (observed) {
    return {
      id: observed.id,
      title: observed.title,
      why: observed.why,
      ctaLabel: 'Corriger',
      route: observed.route,
    };
  }

  return null;
}

function buildReminders(
  start: Date | null,
  now: Date,
  tasks: VoraxTask[],
): VoraxReminderSuggestion[] {
  const out: VoraxReminderSuggestion[] = [];
  const add = (r: VoraxReminderSuggestion) => {
    if (r.fireAt.getTime() <= now.getTime()) return;
    if (out.some((x) => x.id === r.id)) return;
    out.push(r);
  };

  for (const t of tasks) {
    if (t.done || t.state !== 'accepted' || t.blockedBy) continue;
    if (t.overdue) {
      add({
        id: `rem-late-${t.id}`,
        label: `Demain 10 h — ${t.title}`,
        body: `En retard : ${t.title}. Ouvrez VORAX IQ pour la suite.`,
        fireAt: atHour(now, 1, 10),
      });
    } else if (t.dueAt) {
      add({
        id: `rem-${t.id}`,
        label: t.title,
        body: `Échéance : ${t.title}.`,
        fireAt: t.dueAt,
      });
    }
  }

  if (start) {
    add({
      id: 'rem-j7',
      label: 'Point à J-7',
      body: 'Une semaine avant : vérifiez les invitations et les prestataires.',
      fireAt: atHour(start, -7, 10),
    });
    add({
      id: 'rem-j1',
      label: 'Veille de l’événement',
      body: 'Demain c’est le jour J : équipe, scanner et derniers appels.',
      fireAt: atHour(start, -1, 18),
    });
    add({
      id: 'rem-h2',
      label: 'Jour J dans 2 heures',
      body: 'Ouvrez le pilotage du jour J dans INVORA.',
      fireAt: new Date(start.getTime() - 2 * 3_600_000),
    });
  }

  return out.sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime()).slice(0, 6);
}

function buildReadiness(tasks: VoraxTask[], unknowns: string[]): VoraxReadiness {
  const counted = tasks.filter((t) => t.state === 'accepted' || t.state === 'done');
  const total = counted.reduce((s, t) => s + t.weight, 0);
  const done = counted.filter((t) => t.done).reduce((s, t) => s + t.weight, 0);
  return {
    pct: total > 0 ? Math.round((done / total) * 100) : null,
    done: counted.filter((t) => t.done).length,
    total: counted.length,
    missing: [
      ...counted.filter((t) => !t.done).map((t) => t.title).slice(0, 4),
      ...unknowns,
    ],
  };
}

export function buildVoraxBriefing(input: VoraxInput): VoraxBriefing {
  const now = input.now;
  const start = parseStart(input.startsAt);
  const { phase, daysLeft } = resolvePhase(input.status, start, now);
  const family = voraxFamilyForCategory(input.category);

  const tasks = [
    ...buildSystemTasks(input, start, now),
    ...buildPlaybookTasks(input, start, now, phase).filter((t) => t.state !== 'suggested'),
    ...buildCustomTasks(input),
  ];

  const unknowns: string[] = [];
  if (!start) unknowns.push('Date de l’événement non renseignée');
  if (!family) unknowns.push('Type d’événement non reconnu : plan générique');
  if (!input.loaded.inviter) unknowns.push('Données invités en cours de chargement');
  if (!input.loaded.team) unknowns.push('Données équipe en cours de chargement');

  const risks = buildRisks(input, phase, daysLeft, tasks);

  return {
    phase,
    phaseLabel: PHASE_LABEL[phase],
    daysLeft,
    countdown: countdownLabel(daysLeft),
    family,
    readiness: buildReadiness(tasks, unknowns.filter((u) => u.startsWith('Date'))),
    next: pickNext(phase, tasks, risks),
    tasks,
    risks,
    reminders: phase === 'bilan' ? [] : buildReminders(start, now, tasks),
    unknowns,
    lessons: input.lessons.filter((l) => l.eventId !== input.eventId && (!family || l.family === family)).slice(0, 3),
    signals: input.signals,
  };
}

export function familyLabel(family: VoraxBriefing['family']): string {
  return family ? FAMILY_LABEL[family] : 'événement';
}
