import type { HubInvitationsData } from '@/types/hub-operations';

export type InviterHubPhase = 'configure' | 'add_guests' | 'distribute' | 'track';

export type InviterMission = {
  phase: InviterHubPhase;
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
  capacitySummary?: string;
};

type Input = {
  configuredPlaces: number;
  activeGuestTypes: number;
  guestsAdded: number;
  sent: number;
  pending: number;
  used: number;
  invitations?: HubInvitationsData | null;
};

function capacitySummary(configuredPlaces: number, activeGuestTypes: number): string | undefined {
  if (configuredPlaces <= 0) return 'Aucune place configurée';
  const types =
    activeGuestTypes > 0
      ? ` · ${activeGuestTypes} type${activeGuestTypes > 1 ? 's' : ''}`
      : '';
  return `${configuredPlaces} place${configuredPlaces > 1 ? 's' : ''}${types}`;
}

function pct(current: number, total: number): number {
  if (total <= 0) return current > 0 ? 100 : 0;
  return Math.min(100, Math.round((current / total) * 100));
}

export function detectInviterHubPhase(input: Input): InviterHubPhase {
  if (input.configuredPlaces <= 0) return 'configure';
  if (input.guestsAdded <= 0) return 'add_guests';
  if (input.sent <= 0 || input.pending > 0) return 'distribute';
  return 'track';
}

export function buildInviterMission(input: Input): InviterMission {
  const phase = detectInviterHubPhase(input);
  const { configuredPlaces, activeGuestTypes, guestsAdded, sent, pending, used } = input;
  const capSummary = capacitySummary(configuredPlaces, activeGuestTypes);

  switch (phase) {
    case 'configure':
      return {
        phase,
        stepNumber: 1,
        stepTotal: 4,
        stepLabel: 'Types & quantités',
        headline: 'Définissez qui peut entrer',
        hint: 'Activez VIP, Standard, Presse… et fixez le nombre de places.',
        progressLabel: 'Capacité configurée',
        progressLine: configuredPlaces > 0 ? `${configuredPlaces} places` : '0 place',
        progressPct: configuredPlaces > 0 ? 100 : 8,
        ctaLabel: 'Configurer les capacités',
        capacitySummary: capSummary,
      };
    case 'add_guests':
      return {
        phase,
        stepNumber: 2,
        stepTotal: 4,
        stepLabel: 'Ajouter les invités',
        headline: 'Qui recevra une invitation ?',
        hint: `${configuredPlaces} place${configuredPlaces > 1 ? 's' : ''} disponible${configuredPlaces > 1 ? 's' : ''} — ajoutez nom et téléphone.`,
        progressLabel: 'Invités enregistrés',
        progressLine: `${guestsAdded} / ${configuredPlaces}`,
        progressPct: pct(guestsAdded, configuredPlaces),
        ctaLabel: 'Ajouter un invité',
        accentStat: { label: 'Places', value: String(configuredPlaces) },
        capacitySummary: capSummary,
      };
    case 'distribute':
      return {
        phase,
        stepNumber: 3,
        stepTotal: 4,
        stepLabel: 'Distribution',
        headline: 'Envoyez les accès',
        hint:
          pending > 0
            ? `${pending} invitation${pending > 1 ? 's' : ''} à distribuer — WhatsApp, SMS ou lien privé.`
            : 'Partagez le lien privé ou envoyez par WhatsApp.',
        progressLabel: 'Invitations envoyées',
        progressLine: `${sent} / ${Math.max(guestsAdded, sent)}`,
        progressPct: pct(sent, Math.max(guestsAdded, sent, 1)),
        ctaLabel: 'Ouvrir la distribution',
        accentStat: { label: 'En attente', value: String(pending) },
        capacitySummary: capSummary,
      };
    case 'track':
    default:
      return {
        phase: 'track',
        stepNumber: 4,
        stepTotal: 4,
        stepLabel: 'Suivi',
        headline: sent > 0 ? 'Suivez les confirmations' : 'Prêt pour le Jour J',
        hint:
          used > 0
            ? `${used} entrée${used > 1 ? 's' : ''} confirmée${used > 1 ? 's' : ''} — consultez le détail par type.`
            : 'Les invités ouvrent, confirment, puis scannent à l\'entrée.',
        progressLabel: 'Taux de présence',
        progressLine: `${used} / ${sent || guestsAdded}`,
        progressPct: pct(used, Math.max(sent, guestsAdded, 1)),
        ctaLabel: 'Voir les participants',
        accentStat: { label: 'Envoyées', value: String(sent) },
        capacitySummary: capSummary,
      };
  }
}

export function inviterPhaseOrder(): InviterHubPhase[] {
  return ['configure', 'add_guests', 'distribute', 'track'];
}
