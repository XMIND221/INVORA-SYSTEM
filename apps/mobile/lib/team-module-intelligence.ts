export type TeamHubPhase = 'configure_roles' | 'add_members' | 'distribute_access' | 'operate';

export type TeamMission = {
  phase: TeamHubPhase;
  stepNumber: number;
  stepTotal: number;
  stepLabel: string;
  headline: string;
  hint: string;
  progressLabel: string;
  progressLine: string;
  progressPct: number;
  ctaLabel: string;
  accentStat?: { label: string; value: string };
  badgeSummary?: string;
};

type Input = {
  badgesConfigured: number;
  activeTeamTypes: number;
  membersInvited: number;
  present: number;
  totalStaff: number;
  universe: 'inviter' | 'vendre';
};

function badgeSummary(badgesConfigured: number, activeTeamTypes: number): string | undefined {
  if (badgesConfigured <= 0) return 'Aucun rôle configuré';
  const types =
    activeTeamTypes > 0
      ? ` · ${activeTeamTypes} rôle${activeTeamTypes > 1 ? 's' : ''}`
      : '';
  return `${badgesConfigured} badge${badgesConfigured > 1 ? 's' : ''}${types}`;
}

function pct(current: number, total: number): number {
  if (total <= 0) return current > 0 ? 100 : 0;
  return Math.min(100, Math.round((current / total) * 100));
}

export function detectTeamHubPhase(input: Input): TeamHubPhase {
  if (input.badgesConfigured <= 0) return 'configure_roles';
  if (input.membersInvited === 0) return 'add_members';
  if (input.present === 0) return 'distribute_access';
  return 'operate';
}

export function buildTeamMission(input: Input): TeamMission {
  const phase = detectTeamHubPhase(input);
  const { badgesConfigured, activeTeamTypes, membersInvited, present, totalStaff, universe } =
    input;
  const badgeSum = badgeSummary(badgesConfigured, activeTeamTypes);

  const vendreHint =
    universe === 'vendre'
      ? ' Accès équipe = staff, pas billets vendus.'
      : '';

  switch (phase) {
    case 'configure_roles':
      return {
        phase,
        stepNumber: 1,
        stepTotal: 4,
        stepLabel: 'Rôles',
        headline: 'Combien de personnes par rôle ?',
        hint: `Staff, Scanner, Sécurité, Presse… — fixez les quotas avant d'inviter.${vendreHint}`,
        progressLabel: 'Rôles configurés',
        progressLine:
          badgesConfigured > 0
            ? `${badgesConfigured} badges · ${activeTeamTypes} rôle${activeTeamTypes > 1 ? 's' : ''}`
            : '0 badge',
        progressPct: badgesConfigured > 0 ? 100 : 8,
        ctaLabel: 'Configurer les rôles',
        badgeSummary: badgeSum,
      };
    case 'add_members':
      return {
        phase,
        stepNumber: 2,
        stepTotal: 4,
        stepLabel: 'Membres',
        headline: 'Ajoutez votre équipe terrain',
        hint: `${badgesConfigured} badge${badgesConfigured > 1 ? 's' : ''} prêt${badgesConfigured > 1 ? 's' : ''} — chaque membre reçoit badge, QR et lien staff.`,
        progressLabel: 'Membres ajoutés',
        progressLine: `${membersInvited} / ${badgesConfigured}`,
        progressPct: pct(membersInvited, badgesConfigured),
        ctaLabel: 'Ajouter un membre',
        accentStat: { label: 'Badges', value: String(badgesConfigured) },
        badgeSummary: badgeSum,
      };
    case 'distribute_access':
      return {
        phase,
        stepNumber: 3,
        stepTotal: 4,
        stepLabel: 'Distribuer',
        headline: 'Distribuez les accès staff',
        hint: `${membersInvited} membre${membersInvited > 1 ? 's' : ''} — partagez badge, QR et lien personnel (WhatsApp, SMS, email).`,
        progressLabel: 'Liens à envoyer',
        progressLine: `${membersInvited} membre${membersInvited > 1 ? 's' : ''}`,
        progressPct: Math.min(90, pct(membersInvited, Math.max(badgesConfigured, 1))),
        ctaLabel: 'Distribuer les accès',
        accentStat: { label: 'Staff', value: String(membersInvited) },
        badgeSummary: badgeSum,
      };
    case 'operate':
    default:
      return {
        phase: 'operate',
        stepNumber: 4,
        stepTotal: 4,
        stepLabel: 'Jour J',
        headline: present > 0 ? 'Équipe en action' : 'Préparez le contrôle terrain',
        hint:
          present > 0
            ? `${present} présent${present > 1 ? 's' : ''} · suivez postes, scanners et annonces.`
            : `${membersInvited} membre${membersInvited > 1 ? 's' : ''} invité${membersInvited > 1 ? 's' : ''} — activez le scanner avant l'ouverture.${vendreHint}`,
        progressLabel: 'Taux de présence',
        progressLine: `${present} / ${Math.max(totalStaff, membersInvited, 1)}`,
        progressPct: pct(present, Math.max(totalStaff, membersInvited, 1)),
        ctaLabel: 'Accès scanner équipe',
        accentStat: { label: 'Effectif', value: String(totalStaff || membersInvited) },
        badgeSummary: badgeSum,
      };
  }
}
