import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import { familyLabel } from '@/lib/vorax-iq/engine';
import type { VoraxAction, VoraxBriefing, VoraxPhase, VoraxRiskLevel } from '@/lib/vorax-iq/types';

export type VoraxAnswerSection = { label: string; body: string };

export type VoraxAnswer = {
  text: string;
  sections?: VoraxAnswerSection[];
  action?: VoraxAction;
};

function explain(text: string, sections: VoraxAnswerSection[], action?: VoraxAction): VoraxAnswer {
  return { text, sections, action };
}

export type VoraxQuestion = { id: string; label: string };

export type VoraxQuestionAlert = Extract<VoraxRiskLevel, 'critique' | 'eleve' | 'moyen'>;

export type RankedVoraxQuestion = VoraxQuestion & {
  alert: VoraxQuestionAlert | null;
  why?: string;
  score: number;
};

const ALERT_SCORE: Record<VoraxQuestionAlert, number> = { critique: 400, eleve: 300, moyen: 200 };

const PHASE_ORDER: Record<VoraxPhase, string[]> = {
  preparation: [
    'today', 'access', 'guests', 'send', 'missing', 'location', 'cover', 'plan', 'contacts', 'risks', 'status', 'countdown',
    'reminders', 'opens', 'team', 'dayj', 'scan', 'lessons',
  ],
  'derniers-jours': [
    'today', 'send', 'guests', 'team', 'dayj', 'location', 'cover', 'risks', 'reminders', 'opens', 'plan', 'contacts',
    'access', 'missing', 'status', 'countdown', 'scan', 'lessons',
  ],
  'jour-j': [
    'scan', 'dayj', 'team', 'risks', 'send', 'today', 'opens', 'guests', 'contacts', 'status', 'plan', 'cover',
    'reminders', 'location', 'access', 'missing', 'countdown', 'lessons',
  ],
  bilan: [
    'lessons', 'status', 'opens', 'guests', 'scan', 'today', 'plan', 'cover', 'risks', 'contacts', 'send',
    'access', 'team', 'dayj', 'missing', 'countdown', 'location', 'reminders',
  ],
};

export function rankVoraxQuestions(briefing: VoraxBriefing, contactsCount: number): RankedVoraxQuestion[] {
  const ranked: RankedVoraxQuestion[] = VORAX_QUESTIONS.map((q) => ({
    ...q,
    alert: null,
    score: 0,
  }));
  const byId = new Map(ranked.map((q) => [q.id, q]));
  const s = briefing.signals;
  const order = PHASE_ORDER[briefing.phase];

  function flag(id: string, level: VoraxQuestionAlert, why: string) {
    const q = byId.get(id);
    if (!q) return;
    const score = ALERT_SCORE[level];
    if (score >= q.score) {
      q.alert = level;
      q.why = why;
      q.score = score;
    }
  }

  if (briefing.next) {
    flag('today', briefing.risks.some((r) => r.level === 'critique') ? 'eleve' : 'moyen', briefing.next.title);
  }
  if (briefing.readiness.pct != null && briefing.readiness.pct < 50 && briefing.phase !== 'bilan') {
    flag('status', 'moyen', `${briefing.readiness.pct} % de préparation`);
  }
  if (briefing.daysLeft == null) flag('countdown', 'eleve', 'Date manquante');
  else if (briefing.phase === 'jour-j') flag('countdown', 'eleve', 'C’est aujourd’hui');
  else if (briefing.phase === 'derniers-jours') flag('countdown', 'moyen', briefing.countdown ?? 'Derniers jours');

  const realRisks = briefing.risks.filter((r) => r.level !== 'info');
  if (realRisks.length > 0) {
    const top = realRisks[0]!;
    flag('risks', top.level === 'critique' || top.level === 'eleve' ? top.level : 'moyen', top.title);
  }

  const missing = [...briefing.unknowns, ...briefing.readiness.missing];
  if (missing.length > 0) flag('missing', briefing.unknowns.length ? 'eleve' : 'moyen', missing[0]!);

  if (s.totalAccess === 0) {
    flag('access', briefing.daysLeft != null && briefing.daysLeft <= 14 ? 'critique' : 'eleve', 'Aucun type d’accès');
  }

  const leftReg = Math.max(0, s.totalAccess - s.registered);
  if (leftReg > 0 && s.totalAccess > 0) {
    flag('guests', briefing.daysLeft != null && briefing.daysLeft <= 5 ? 'eleve' : 'moyen', `${leftReg} place${leftReg > 1 ? 's' : ''} sans nom`);
  }

  const leftSend = Math.max(0, s.registered - s.sent);
  if (leftSend > 0) {
    const level: VoraxQuestionAlert =
      briefing.daysLeft != null && briefing.daysLeft <= 3
        ? 'critique'
        : briefing.daysLeft != null && briefing.daysLeft <= 7
          ? 'eleve'
          : 'moyen';
    flag('send', level, `${leftSend} à envoyer`);
  }

  if (s.sent > 0 && s.claimed / s.sent < 0.4) {
    flag('opens', 'moyen', 'Peu de cartes ouvertes');
  }

  if (s.teamTotal === 0 && (briefing.phase === 'jour-j' || briefing.phase === 'derniers-jours' || (briefing.daysLeft != null && briefing.daysLeft <= 3))) {
    flag('team', briefing.phase === 'jour-j' ? 'critique' : 'eleve', 'Personne au contrôle');
  }

  const loc = briefing.risks.find((r) => r.id === 'no-location');
  if (loc && loc.level !== 'info') {
    flag('location', loc.level === 'critique' || loc.level === 'eleve' ? loc.level : 'moyen', 'Lieu manquant');
  }
  const cover = briefing.risks.find((r) => r.id === 'no-cover');
  if (cover) flag('cover', 'moyen', 'Photo de couverture');

  if (contactsCount === 0 && briefing.phase !== 'bilan') {
    flag('contacts', briefing.phase === 'derniers-jours' || briefing.phase === 'jour-j' ? 'eleve' : 'moyen', 'Aucun contact');
  }

  const overdue = briefing.tasks.filter((t) => t.overdue);
  const openTasks = briefing.tasks.filter((t) => t.state === 'accepted' && !t.done);
  if (overdue.length > 0) flag('plan', 'eleve', `${overdue.length} en retard`);
  else if (openTasks.length > 0) flag('plan', 'moyen', `${openTasks.length} à faire`);

  if (briefing.reminders.length > 0 && (briefing.phase === 'derniers-jours' || briefing.phase === 'jour-j' || (briefing.daysLeft != null && briefing.daysLeft <= 7))) {
    flag('reminders', 'moyen', `${briefing.reminders.length} à confirmer`);
  }

  if (briefing.phase === 'jour-j') {
    flag('dayj', s.denied > 0 || s.teamAbsent > 0 ? 'eleve' : 'moyen', 'Pilotage en cours');
    flag('scan', s.denied > 0 ? 'eleve' : 'moyen', `${s.validated} validée${s.validated > 1 ? 's' : ''}`);
  } else if (briefing.phase === 'derniers-jours') {
    flag('dayj', s.teamTotal === 0 ? 'eleve' : 'moyen', 'Le jour J approche');
  }

  if (briefing.phase === 'bilan' && briefing.lessons.length === 0) {
    flag('lessons', 'moyen', 'Aucun enseignement encore');
  }

  for (const q of ranked) {
    const i = order.indexOf(q.id);
    q.score += i === -1 ? 0 : (order.length - i);
  }

  return ranked.sort((a, b) => b.score - a.score);
}

export const VORAX_QUESTIONS: VoraxQuestion[] = [
  { id: 'status', label: 'Où j’en suis ?' },
  { id: 'today', label: 'Que faire aujourd’hui ?' },
  { id: 'countdown', label: 'Dans combien de temps ?' },
  { id: 'risks', label: 'Qu’est-ce qui bloque ?' },
  { id: 'missing', label: 'Quelles infos manquent ?' },
  { id: 'access', label: 'Les accès sont-ils prêts ?' },
  { id: 'guests', label: 'Où en sont mes invités ?' },
  { id: 'send', label: 'Combien restent à envoyer ?' },
  { id: 'opens', label: 'Qui a ouvert sa carte ?' },
  { id: 'team', label: 'L’équipe est-elle prête ?' },
  { id: 'location', label: 'Le lieu est-il renseigné ?' },
  { id: 'cover', label: 'La photo de couverture a-t-elle été changée ?' },
  { id: 'contacts', label: 'Qui dois-je appeler ?' },
  { id: 'plan', label: 'Que reste-t-il dans le plan ?' },
  { id: 'reminders', label: 'Y a-t-il des rappels à programmer ?' },
  { id: 'dayj', label: 'Le jour J est-il prêt ?' },
  { id: 'scan', label: 'Combien d’entrées aujourd’hui ?' },
  { id: 'lessons', label: 'Qu’est-ce que j’avais retenu ?' },
];

function statusAnswer(b: VoraxBriefing): VoraxAnswer {
  const parts: string[] = [];
  parts.push(
    b.countdown
      ? `${b.phaseLabel} · ${b.countdown}.`
      : `${b.phaseLabel}. La date n’est pas renseignée, je ne peux pas calculer les échéances.`,
  );
  if (b.readiness.pct != null) {
    parts.push(`${b.readiness.done} étapes faites sur ${b.readiness.total} vérifiables (${b.readiness.pct} %).`);
  }
  const open = b.readiness.missing.slice(0, 3);
  if (open.length) parts.push(`Reste : ${open.join(' · ')}.`);
  return { text: parts.join(' '), action: b.next ?? undefined };
}

function todayAnswer(b: VoraxBriefing): VoraxAnswer {
  if (!b.next) return { text: 'Rien d’urgent : tout ce que je peux vérifier est en ordre.' };
  const parts = [`Priorité : ${b.next.title}.`, b.next.why];
  if (b.next.consequence) parts.push(b.next.consequence);
  return { text: parts.join(' '), action: b.next };
}

function countdownAnswer(b: VoraxBriefing): VoraxAnswer {
  if (b.daysLeft == null) {
    return {
      text: 'La date n’est pas renseignée, je ne peux pas compter les jours.',
      action: { id: 'date', title: 'Ajouter la date', why: '', ctaLabel: 'Renseigner la date', route: 'parametres' },
    };
  }
  if (b.phase === 'bilan') return { text: `L’événement est passé. ${b.phaseLabel}.` };
  if (b.phase === 'jour-j') {
    return {
      text: 'C’est aujourd’hui. Le scanner et l’équipe sont la priorité.',
      action: { id: 'dayj', title: 'Jour J', why: '', ctaLabel: 'Ouvrir le Jour J', route: 'jour-j' },
    };
  }
  return { text: `${b.phaseLabel} · ${b.countdown ?? `J-${b.daysLeft}`}.` };
}

function risksAnswer(b: VoraxBriefing): VoraxAnswer {
  const real = b.risks.filter((r) => r.level !== 'info');
  if (real.length === 0) {
    return explain('Aucun blocage lu dans l’événement.', [
      { label: 'Ce que je vois', body: 'Lieu, photo, accès, envois et équipe ne déclenchent pas d’alerte avec les données actuelles.' },
      { label: 'Limite', body: 'Je ne devine pas ce qui n’est pas dans l’application. Un prestataire non noté ici ne peut pas apparaître.' },
    ]);
  }
  const first = real[0]!;
  return explain(
    `${real.length} point${real.length > 1 ? 's' : ''} bloquant${real.length > 1 ? 's' : ''}.`,
    real.slice(0, 4).map((r) => ({
      label: r.title,
      body: `${r.why} ${r.consequence}`,
    })),
    first.route
      ? { id: first.id, title: first.title, why: first.why, ctaLabel: first.fixLabel, route: first.route }
      : undefined,
  );
}

function missingAnswer(b: VoraxBriefing): VoraxAnswer {
  const items = [...b.unknowns, ...b.readiness.missing].slice(0, 6);
  if (items.length === 0) {
    return explain('Rien d’essentiel ne manque.', [
      { label: 'Ce que je vérifie', body: 'Date, lieu, photo de couverture, types d’accès, invités enregistrés et invitations envoyées.' },
    ]);
  }
  return explain(
    `${items.length} information${items.length > 1 ? 's' : ''} encore absente${items.length > 1 ? 's' : ''}.`,
    items.map((item) => ({ label: 'Manque', body: item })),
    b.next ?? undefined,
  );
}

function accessAnswer(b: VoraxBriefing): VoraxAnswer {
  const s = b.signals;
  if (s.totalAccess === 0) {
    return {
      text: 'Aucun type d’accès n’est configuré.',
      action: { id: 'access', title: 'Configurer les accès', why: '', ctaLabel: 'Configurer', route: 'mes-acces' },
    };
  }
  return {
    text: `${s.totalAccess} places prévues. ${s.registered} invités enregistrés.`,
    action: { id: 'access', title: 'Voir les accès', why: '', ctaLabel: 'Ouvrir les accès', route: 'mes-acces' },
  };
}

function guestsAnswer(b: VoraxBriefing): VoraxAnswer {
  const s = b.signals;
  if (s.totalAccess === 0) {
    return {
      text: 'Aucun type d’accès n’est configuré, donc aucun invité ne peut encore être ajouté.',
      action: { id: 'g', title: 'Configurer les accès', why: '', ctaLabel: 'Configurer', route: 'mes-acces' },
    };
  }
  const notSent = Math.max(0, s.registered - s.sent);
  const notOpened = Math.max(0, s.sent - s.claimed);
  return {
    text: `${s.registered} invités enregistrés sur ${s.totalAccess} places. ${s.sent} cartes envoyées, ${s.claimed} ouvertes. ${notSent > 0 ? `${notSent} restent à envoyer. ` : ''}${notOpened > 0 ? `${notOpened} n’ont pas encore ouvert.` : ''}`.trim(),
    action: { id: 'g', title: 'Invités', why: '', ctaLabel: 'Ouvrir les invités', route: 'mes-acces' },
  };
}

function sendAnswer(b: VoraxBriefing): VoraxAnswer {
  const s = b.signals;
  const left = Math.max(0, s.registered - s.sent);
  if (s.registered === 0) {
    return {
      text: 'Aucun invité n’est encore enregistré, donc rien à envoyer.',
      action: { id: 'reg', title: 'Enregistrer', why: '', ctaLabel: 'Enregistrer', route: 'mes-acces?intent=add' },
    };
  }
  if (left === 0) {
    return { text: `Tout est parti : ${s.sent} carte${s.sent > 1 ? 's' : ''} envoyée${s.sent > 1 ? 's' : ''}.` };
  }
  return {
    text: `${left} invitation${left > 1 ? 's' : ''} enregistrée${left > 1 ? 's' : ''} pas encore partie${left > 1 ? 's' : ''}.`,
    action: { id: 'send', title: 'Distribuer', why: '', ctaLabel: 'Distribuer', route: INVITER_DISTRIBUTION_ROUTE },
  };
}

function opensAnswer(b: VoraxBriefing): VoraxAnswer {
  const s = b.signals;
  if (s.sent === 0) {
    return { text: 'Aucune carte n’a encore été envoyée, donc aucune ouverture à suivre.' };
  }
  const pending = Math.max(0, s.sent - s.claimed);
  return {
    text: `${s.claimed} ouverte${s.claimed > 1 ? 's' : ''} sur ${s.sent} envoyée${s.sent > 1 ? 's' : ''}.${pending > 0 ? ` ${pending} pas encore ouverte${pending > 1 ? 's' : ''}.` : ''}`,
    action: { id: 'stat', title: 'Suivi', why: '', ctaLabel: 'Voir le suivi', route: 'statistiques' },
  };
}

function teamAnswer(b: VoraxBriefing): VoraxAnswer {
  const s = b.signals;
  if (s.teamTotal === 0) {
    return {
      text: 'Aucun membre d’équipe n’est encore prévu.',
      action: { id: 'team', title: 'Équipe', why: '', ctaLabel: 'Préparer l’équipe', route: 'jour-j' },
    };
  }
  const live =
    b.phase === 'jour-j' ? ` Aujourd’hui : ${s.teamPresent} présent${s.teamPresent > 1 ? 's' : ''}, ${s.teamAbsent} absent${s.teamAbsent > 1 ? 's' : ''}.` : '';
  return {
    text: `${s.teamTotal} membre${s.teamTotal > 1 ? 's' : ''} d’équipe prévu${s.teamTotal > 1 ? 's' : ''}.${s.activeScanners > 0 ? ` ${s.activeScanners} scanner${s.activeScanners > 1 ? 's' : ''} actif${s.activeScanners > 1 ? 's' : ''}.` : ''}${live}`,
    action: { id: 'team', title: 'Équipe', why: '', ctaLabel: 'Ouvrir le Jour J', route: 'jour-j' },
  };
}

function locationAnswer(b: VoraxBriefing): VoraxAnswer {
  const locRisk = b.risks.find((r) => r.id === 'no-location');
  if (locRisk) {
    return explain(
      'Le lieu n’est pas renseigné.',
      [
        { label: 'Ce que je vois', body: 'Le nom du lieu et l’adresse sont vides sur cet événement.' },
        { label: 'Où ça apparaît', body: 'La carte d’accès, le message WhatsApp et le rappel du jour J reprennent ce lieu. S’il est vide, l’invité ne le voit nulle part.' },
        { label: 'Conséquence', body: locRisk.consequence },
        { label: 'À faire', body: 'Ouvrez les paramètres, indiquez le nom du lieu et l’adresse, puis enregistrez. Je retiendrai le lieu dès qu’il est écrit.' },
      ],
      { id: 'loc', title: 'Lieu', why: locRisk.why, ctaLabel: 'Ajouter le lieu', route: 'parametres' },
    );
  }
  return explain(
    'Le lieu est renseigné.',
    [
      { label: 'Ce que je vois', body: 'Un lieu est enregistré sur l’événement. Je ne signale un oubli que lorsque le champ est vide.' },
      { label: 'À vérifier', body: 'Relisez le nom et l’adresse dans les paramètres : une faute ou un ancien lieu se recopient sur toutes les cartes déjà préparées.' },
    ],
    { id: 'loc', title: 'Lieu', why: '', ctaLabel: 'Vérifier le lieu', route: 'parametres' },
  );
}

function coverAnswer(b: VoraxBriefing): VoraxAnswer {
  const cover = b.risks.find((r) => r.id === 'no-cover');
  if (!cover) {
    return explain(
      'Une photo de couverture est en place.',
      [
        { label: 'Ce que je vois', body: 'Une photo a été enregistrée pour cet événement. Ce n’est pas le visuel laissé par défaut.' },
        { label: 'Où ça apparaît', body: 'Elle est le fond de la carte et des invitations. Les invités la voient avant le titre.' },
        { label: 'À vérifier', body: 'Si l’image ne vous convient plus, remplacez-la dans les paramètres : galerie ou appareil photo.' },
      ],
      { id: 'cover', title: 'Photo', why: '', ctaLabel: 'Voir la photo', route: 'parametres' },
    );
  }
  const skipped = /passée|non changée/i.test(cover.title + cover.why);
  return explain(
    cover.title,
    [
      {
        label: 'Ce que je vois',
        body: skipped
          ? 'L’étape photo a été passée. La couverture n’est pas une image choisie pour cet événement.'
          : 'Aucune photo n’est enregistrée. La carte n’a pas d’image de couverture.',
      },
      { label: 'Où ça apparaît', body: 'La couverture est la première image de la carte, de l’aperçu et du message d’invitation.' },
      { label: 'Conséquence', body: cover.consequence },
      { label: 'À faire', body: 'Dans les paramètres, choisissez une photo dans la galerie ou prenez-en une. Enregistrez. Je ne signalerai plus cet oubli ensuite.' },
    ],
    { id: 'cover', title: 'Photo', why: cover.why, ctaLabel: 'Choisir une photo', route: 'parametres' },
  );
}

function contactsAnswer(b: VoraxBriefing, contactsCount: number): VoraxAnswer {
  return {
    text:
      contactsCount > 0
        ? `Vous avez ${contactsCount} contact${contactsCount > 1 ? 's' : ''} enregistré${contactsCount > 1 ? 's' : ''} pour un ${familyLabel(b.family)}. Ils sont dans l’onglet Contacts.`
        : `Aucun contact enregistré. Pour un ${familyLabel(b.family)}, je vous propose les rôles utiles dans l’onglet Contacts.`,
    action: { id: 'contacts', title: 'Contacts', why: '', ctaLabel: 'Ouvrir les contacts', contactRole: 'open' },
  };
}

function planAnswer(b: VoraxBriefing): VoraxAnswer {
  const observed = b.tasks.filter((t) => t.kind === 'system' && !t.done);
  const lines = observed.length
    ? observed.slice(0, 6).map((t) => `${t.title}. ${t.why}`).join('\n')
    : 'Rien d’oublié dans ce que je peux lire : lieu, photo, accès et envois sont renseignés.';
  return explain(
    observed.length ? `${observed.length} point${observed.length > 1 ? 's' : ''} à corriger dans l’événement.` : 'Rien d’oublié dans les données de l’événement.',
    [
      { label: 'Ce que je regarde', body: 'Je ne propose pas de plan. Je lis l’événement : lieu vide, photo de couverture non changée, accès, invités, envois.' },
      { label: 'En ce moment', body: lines },
      { label: 'À faire', body: observed.length ? 'Ouvrez le plan : chaque ligne mène à l’écran où corriger.' : 'Le plan reste vide tant qu’un champ réel n’est pas oublié.' },
    ],
    { id: 'plan', title: 'Plan', why: '', ctaLabel: 'Ouvrir le plan', taskId: 'review' },
  );
}

function remindersAnswer(b: VoraxBriefing): VoraxAnswer {
  const n = b.reminders.length;
  if (b.daysLeft == null) {
    return {
      text: 'Sans date, je ne peux pas proposer d’échéances. Ajoutez-la, ou créez un rappel vous-même.',
      action: { id: 'date', title: 'Date', why: '', ctaLabel: 'Ajouter la date', route: 'parametres' },
    };
  }
  if (n === 0) {
    return {
      text: 'Aucune proposition de rappel pour l’instant. Vous pouvez en créer un dans l’onglet Rappels.',
      action: { id: 'rappels', title: 'Rappels', why: '', ctaLabel: 'Ouvrir les rappels' },
    };
  }
  return {
    text: `${n} rappel${n > 1 ? 's' : ''} proposé${n > 1 ? 's' : ''} au bon moment, à confirmer dans l’onglet Rappels.`,
    action: { id: 'rappels', title: 'Rappels', why: '', ctaLabel: 'Ouvrir les rappels' },
  };
}

function dayjAnswer(b: VoraxBriefing): VoraxAnswer {
  const s = b.signals;
  const lines: string[] = [];
  lines.push(s.teamTotal > 0 ? `${s.teamTotal} membres d’équipe prévus.` : 'Aucun membre d’équipe n’est encore prévu.');
  if (b.phase === 'jour-j') {
    lines.push(`Aujourd’hui : ${s.validated} entrées validées, ${s.denied} refusées.`);
    if (s.teamTotal > 0) lines.push(`${s.teamPresent} présents, ${s.teamAbsent} absents.`);
  }
  const notSent = Math.max(0, s.registered - s.sent);
  if (notSent > 0) lines.push(`${notSent} invitations ne sont pas parties.`);
  return {
    text: lines.join(' '),
    action: { id: 'dayj', title: 'Jour J', why: '', ctaLabel: 'Ouvrir le Jour J', route: 'jour-j' },
  };
}

function scanAnswer(b: VoraxBriefing): VoraxAnswer {
  const s = b.signals;
  if (b.phase === 'preparation' || b.phase === 'derniers-jours') {
    return {
      text: `Pas encore le jour J. ${s.scansToday} scan${s.scansToday > 1 ? 's' : ''} aujourd’hui, ${s.validated} validé${s.validated > 1 ? 's' : ''}.`,
      action: { id: 'dayj', title: 'Jour J', why: '', ctaLabel: 'Ouvrir le Jour J', route: 'jour-j' },
    };
  }
  return {
    text: `${s.validated} entrée${s.validated > 1 ? 's' : ''} validée${s.validated > 1 ? 's' : ''}, ${s.denied} refusée${s.denied > 1 ? 's' : ''}.${s.lastScanAt ? ` Dernier scan enregistré.` : ' Aucun scan pour l’instant.'}`,
    action: { id: 'scan', title: 'Scanner', why: '', ctaLabel: 'Ouvrir le scanner', route: 'scanner' },
  };
}

function lessonsAnswer(b: VoraxBriefing): VoraxAnswer {
  if (b.lessons.length === 0) {
    return { text: 'Aucun enseignement enregistré pour ce type d’événement.' };
  }
  const first = b.lessons[0]!;
  return { text: `${first.eventTitle} : ${first.text}` };
}

export function answerVoraxQuestion(
  question: string,
  briefing: VoraxBriefing,
  contactsCount: number,
): VoraxAnswer {
  const id = VORAX_QUESTIONS.find((q) => q.id === question)?.id ?? question;
  switch (id) {
    case 'status':
      return statusAnswer(briefing);
    case 'today':
      return todayAnswer(briefing);
    case 'countdown':
      return countdownAnswer(briefing);
    case 'risks':
      return risksAnswer(briefing);
    case 'missing':
      return missingAnswer(briefing);
    case 'access':
      return accessAnswer(briefing);
    case 'guests':
      return guestsAnswer(briefing);
    case 'send':
      return sendAnswer(briefing);
    case 'opens':
      return opensAnswer(briefing);
    case 'team':
      return teamAnswer(briefing);
    case 'location':
      return locationAnswer(briefing);
    case 'cover':
      return coverAnswer(briefing);
    case 'contacts':
      return contactsAnswer(briefing, contactsCount);
    case 'plan':
      return planAnswer(briefing);
    case 'reminders':
      return remindersAnswer(briefing);
    case 'dayj':
      return dayjAnswer(briefing);
    case 'scan':
      return scanAnswer(briefing);
    case 'lessons':
      return lessonsAnswer(briefing);
    default:
      return { text: 'Choisissez une des questions proposées. Je ne réponds qu’avec les données de cet événement.' };
  }
}
