export type TeamHubPhase = 'configure_badges' | 'invite_staff' | 'operate';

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
  if (badgesConfigured <= 0) return 'Aucun badge configuré';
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
  if (input.badgesConfigured <= 0) return 'configure_badges';
  if (input.membersInvited === 0) return 'invite_staff';
  return 'operate';
}

export function buildTeamMission(input: Input): TeamMission {
  const phase = detectTeamHubPhase(input);
  const { badgesConfigured, activeTeamTypes, membersInvited, present, totalStaff, universe } =
    input;
  const badgeSum = badgeSummary(badgesConfigured, activeTeamTypes);

  const vendreHint =
    universe === 'vendre'
      ? ' Accès équipe = invitations staff, pas billets vendus.'
      : '';

  switch (phase) {
    case 'configure_badges':
      return {
        phase,
        stepNumber: 1,
        stepTotal: 3,
        stepLabel: 'Badges terrain',
        headline: 'Combien de badges par rôle ?',
        hint: `Staff, Scanner, Sécurité… — fixez les quotas.${vendreHint}`,
        progressLabel: 'Badges prévus',
        progressLine: badgesConfigured > 0 ? `${badgesConfigured} badges` : '0 badge',
        progressPct: badgesConfigured > 0 ? 100 : 10,
        ctaLabel: 'Configurer les badges',
        badgeSummary: badgeSum,
      };
    case 'invite_staff':
      return {
        phase,
        stepNumber: 2,
        stepTotal: 3,
        stepLabel: 'Inviter le staff',
        headline: 'Invitez votre équipe',
        hint: `${badgesConfigured} badge${badgesConfigured > 1 ? 's' : ''} configuré${badgesConfigured > 1 ? 's' : ''} — envoyez le lien staff.`,
        progressLabel: 'Membres invités',
        progressLine: `${membersInvited} / ${badgesConfigured}`,
        progressPct: pct(membersInvited, badgesConfigured),
        ctaLabel: 'Inviter un membre',
        accentStat: { label: 'Badges', value: String(badgesConfigured) },
        badgeSummary: badgeSum,
      };
    case 'operate':
    default:
      return {
        phase: 'operate',
        stepNumber: 3,
        stepTotal: 3,
        stepLabel: 'Jour J équipe',
        headline: totalStaff > 0 ? 'Équipe en place' : 'Finalisez les invitations',
        hint:
          present > 0
            ? `${present} présent${present > 1 ? 's' : ''} sur ${totalStaff || membersInvited} — scanner ci-dessous.`
            : `${membersInvited} membre${membersInvited > 1 ? 's' : ''} invité${membersInvited > 1 ? 's' : ''}.${vendreHint}`,
        progressLabel: 'Présents',
        progressLine: `${present} / ${Math.max(totalStaff, membersInvited, 1)}`,
        progressPct: pct(present, Math.max(totalStaff, membersInvited, 1)),
        ctaLabel: 'Accès scanner',
        accentStat: { label: 'Effectif', value: String(totalStaff || membersInvited) },
        badgeSummary: badgeSum,
      };
  }
}
