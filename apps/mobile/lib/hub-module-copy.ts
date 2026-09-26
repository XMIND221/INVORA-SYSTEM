import { formatFcfa } from '@/lib/format-fcfa';
import type { EventHubPhase } from '@/lib/event-hub-os';
import type { MesAccesRow } from '@/lib/mes-acces-hub';
import { mesAccesTotals } from '@/lib/mes-acces-hub';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { INVITER_ACCESS_CODES, VENDRE_TICKET_CODES } from '@/lib/invora-supports';
import type { EventFinanceSummary, VendreHubSummary } from '@/types/experience-hub';

/** Libellé hub studio — INVITER = Distribution · VENDRE = Communication */
export function studioHubModuleLabel(universe: MotherCardUniverse): string {
  return universe === 'inviter' ? 'Distribution' : 'Communication';
}

export type HubModuleSummaryContent = {
  headline: string;
  hint: string;
  stats: { label: string; value: string }[];
};

export function hubModuleSubtitle(
  module: 'mes-acces' | 'scanner' | 'communication' | 'supports' | 'equipe' | 'stats' | 'revenue',
  phase: EventHubPhase,
  universe: MotherCardUniverse,
): string {
  if (module === 'mes-acces') {
    return universe === 'inviter'
      ? 'Configurer · enregistrer · distribuer accès & badges'
      : 'Billets · ventes · stock';
  }
  if (module === 'scanner') {
    return phase === 'event_day'
      ? 'Centre de contrôle · entrées live'
      : 'Checklist · codes · équipe terrain';
  }
  if (module === 'communication') {
    return universe === 'inviter'
      ? 'Invités enregistrés · accès · badges équipe · invitation'
      : 'Mother Card · QR Achat · promotion publique';
  }
  if (module === 'supports') {
    return universe === 'inviter'
      ? 'Aperçu cartes d\'accès · badges équipe'
      : 'Aperçu billets · badges équipe';
  }
  if (module === 'equipe') return 'Badges équipe · rôles · distribution staff';
  if (module === 'stats') {
    if (phase === 'post_event') return 'Bilan complet';
    if (phase === 'event_day') return 'Suivi en direct';
    return 'Vue d\'ensemble';
  }
  if (module === 'revenue') return 'Revenus & encaissements';
  return 'Revenus & encaissements';
}

export function buildMesAccesModuleSummary(
  rows: MesAccesRow[],
  universe: MotherCardUniverse,
): HubModuleSummaryContent {
  const totals = mesAccesTotals(rows, universe);

  if (universe === 'inviter') {
    const remaining = Math.max(0, totals.configured - totals.sent);
    return {
      headline:
        remaining > 0
          ? `${remaining} invité${remaining > 1 ? 's' : ''} · invitation à envoyer`
          : totals.configured > 0
            ? 'Invitations envoyées'
            : 'Configurez vos accès invités',
      hint:
        remaining > 0
          ? 'Envoyez l’invitation WhatsApp · lien · code secret — jamais les cartes nominatives.'
          : totals.used > 0
            ? `${totals.used} invité${totals.used > 1 ? 's' : ''} entré${totals.used > 1 ? 's' : ''} — accès générés après ouverture de la carte.`
            : 'Enregistrez vos invités puis envoyez l’invitation WhatsApp.',
      stats: [
        { label: 'Envoyés', value: String(totals.sent) },
        { label: 'Configurés', value: String(totals.configured) },
      ],
    };
  }

  return {
    headline:
      totals.remaining > 0
        ? `${totals.sold} billets vendus · ${totals.remaining} restants`
        : totals.sold > 0
          ? 'Stock épuisé ou objectif atteint'
          : 'Activez votre billetterie',
    hint:
      totals.sold > 0
        ? 'Les acheteurs paient via la Mother Card — billet numérique généré automatiquement.'
        : 'Configurez vos billets puis publiez la Mother Card avec QR Achat.',
    stats: [
      { label: 'Vendus', value: String(totals.sold) },
      { label: 'En stock', value: String(totals.remaining) },
    ],
  };
}

export function buildScannerModuleSummary(input: {
  phase: EventHubPhase;
  activeScanners?: number;
  activeShareCodes?: number;
  scansToday?: number;
  validated?: number;
  denied?: number;
}): HubModuleSummaryContent {
  const entered = input.validated ?? 0;
  const denied = input.denied ?? 0;
  const scansToday = input.scansToday ?? entered;
  const scanners = input.activeScanners ?? 0;
  const codes = input.activeShareCodes ?? 0;

  if (input.phase === 'event_day') {
    return {
      headline: scansToday > 0 ? `${scansToday} entrée${scansToday > 1 ? 's' : ''} validées` : 'Centre de contrôle Live',
      hint:
        scanners > 0
          ? `${scanners} agent${scanners > 1 ? 's' : ''} Sécurité actif${scanners > 1 ? 's' : ''} · validation orga requise`
          : 'Ajoutez des agents Sécurité et validez chaque téléphone avant l\'ouverture.',
      stats: [
        { label: 'Validées', value: String(entered) },
        { label: 'Refusées', value: String(denied) },
      ],
    };
  }

  return {
    headline: codes > 0 ? `${codes} code${codes > 1 ? 's' : ''} Sécurité actif${codes > 1 ? 's' : ''}` : 'Équiper l\'équipe terrain',
    hint: 'Sécurité uniquement — 1 000 FCFA / agent · code INV-SEC · 1 appareil · orga active/coupe.',
    stats: [
      { label: 'Scanners', value: String(scanners) },
      { label: 'Codes', value: String(codes) },
    ],
  };
}

export function buildCommunicationModuleSummary(universe: MotherCardUniverse): HubModuleSummaryContent {
  const isInviter = universe === 'inviter';
  return {
    headline: isInviter ? 'Centre de distribution' : 'Mother Card officielle',
    hint: isInviter
      ? 'Distribuer accès invités et badges équipe — invitation, lien & code secret.'
      : 'Communication · vendre — QR Achat & lien billetterie intégrés.',
    stats: [
      { label: 'Rôle', value: isInviter ? 'Distribution' : 'Vente' },
      { label: 'Format', value: 'Signature 9:16' },
    ],
  };
}

export function buildSupportsModuleSummary(universe: MotherCardUniverse): HubModuleSummaryContent {
  const isInviter = universe === 'inviter';
  const modelCount = isInviter ? String(INVITER_ACCESS_CODES.length + 1) : String(VENDRE_TICKET_CODES.length + 1);
  return {
    headline: isInviter ? 'Cartes d\'accès · badges équipe' : 'Billets · badges équipe',
    hint: isInviter
      ? 'Aperçu uniquement — les cartes nominatives sont générées après réclamation invité.'
      : 'Aperçu uniquement — les billets sont générés après achat.',
    stats: [
      { label: 'Modèles', value: modelCount },
      { label: 'QR', value: 'Unique' },
    ],
  };
}

import type { TeamHubPhase } from '@/lib/team-module-intelligence';

export function buildTeamModuleSummary(input: {
  membersInvited: number;
  present: number;
  totalStaff: number;
  activeScanners?: number;
  badgesConfigured?: number;
  phase?: TeamHubPhase;
}): HubModuleSummaryContent {
  const invited = input.membersInvited;
  const present = input.present;
  const staff = input.totalStaff || invited;
  const badges = input.badgesConfigured ?? 0;
  const phase =
    input.phase ??
    (badges <= 0
      ? 'configure_roles'
      : invited === 0
        ? 'add_members'
        : present === 0
          ? 'distribute_access'
          : 'operate');

  if (phase === 'configure_roles') {
    return {
      headline: 'Équipe terrain Sécurité',
      hint: 'Un type d’accès → un poste Sécurité. Chaque agent coûte 1 000 FCFA pour le droit scanner.',
      stats: [
        { label: 'Badges prévus', value: String(badges) },
        { label: 'Agents', value: String(invited) },
      ],
    };
  }

  if (phase === 'add_members') {
    const remaining = Math.max(0, badges - invited);
    return {
      headline:
        remaining > 0
          ? `${remaining} membre${remaining > 1 ? 's' : ''} staff à ajouter`
          : 'Ajoutez votre équipe',
      hint: `${badges} badge${badges > 1 ? 's' : ''} configuré${badges > 1 ? 's' : ''} — chaque membre reçoit badge, QR et lien staff.`,
      stats: [
        { label: 'Membres', value: String(invited) },
        { label: 'Badges', value: String(badges) },
      ],
    };
  }

  if (phase === 'distribute_access') {
    return {
      headline: `${invited} accès staff à distribuer`,
      hint: 'Partagez badge, QR et lien personnel par WhatsApp, SMS ou email.',
      stats: [
        { label: 'Membres', value: String(invited) },
        { label: 'Badges', value: String(badges) },
      ],
    };
  }

  return {
    headline:
      present > 0
        ? `${present} présent${present > 1 ? 's' : ''} sur ${staff}`
        : invited > 0
          ? `${invited} membre${invited > 1 ? 's' : ''} invité${invited > 1 ? 's' : ''}`
          : 'Équipe prête pour le Jour J',
    hint:
      (input.activeScanners ?? 0) > 0
        ? `${input.activeScanners} scanner${(input.activeScanners ?? 0) > 1 ? 's' : ''} actif${(input.activeScanners ?? 0) > 1 ? 's' : ''} — suivez présences et accès terrain.`
        : 'Générez un code scanner et suivez les présences en direct.',
    stats: [
      { label: 'Effectif', value: String(staff) },
      { label: 'Scanners', value: String(input.activeScanners ?? 0) },
    ],
  };
}

export function buildStatsModuleSummary(input: {
  universe: MotherCardUniverse;
  phase: EventHubPhase;
  distributed: number;
  total: number;
  scans?: number;
  revenueFcfa?: number;
}): HubModuleSummaryContent {
  const isInviter = input.universe === 'inviter';
  const unit = isInviter ? 'accès' : 'billets';
  const progress =
    input.total > 0 ? `${input.distributed} / ${input.total} ${unit}` : `${input.distributed} ${unit}`;

  if (input.phase === 'event_day') {
    return {
      headline: `Live · ${progress}`,
      hint: 'Suivez les entrées en temps réel et réagissez sur le terrain.',
      stats: [
        { label: 'Entrées', value: String(input.scans ?? 0) },
        {
          label: isInviter ? 'Distribués' : 'Vendus',
          value: String(input.distributed),
        },
      ],
    };
  }

  if (input.phase === 'post_event') {
    return {
      headline: `Bilan · ${progress}`,
      hint: isInviter
        ? 'Exportez votre rapport invités et analysez la présence.'
        : 'Consultez revenus, entrées et performance billetterie.',
      stats: [
        { label: 'Entrées', value: String(input.scans ?? 0) },
        ...(input.universe === 'vendre' && input.revenueFcfa
          ? [{ label: 'Revenus', value: formatFcfa(input.revenueFcfa) }]
          : [{ label: isInviter ? 'Présents' : 'Scannés', value: String(input.scans ?? 0) }]),
      ],
    };
  }

  return {
    headline: isInviter ? `Suivi accès · ${progress}` : `Suivi ventes · ${progress}`,
    hint:
      input.total > 0 && input.distributed < input.total
        ? isInviter
          ? `Il reste ${input.total - input.distributed} accès à distribuer.`
          : `Il reste ${input.total - input.distributed} billet${input.total - input.distributed > 1 ? 's' : ''} à vendre.`
        : 'Vos indicateurs se mettent à jour à chaque action.',
    stats: [
      { label: isInviter ? 'Distribués' : 'Vendus', value: String(input.distributed) },
      { label: 'Entrées', value: String(input.scans ?? 0) },
    ],
  };
}

export function buildRevenueModuleSummary(
  vendre?: VendreHubSummary | null,
  finance?: EventFinanceSummary | null,
): HubModuleSummaryContent {
  const gross = vendre?.grossRevenueFcfa ?? finance?.revenueFcfa ?? 0;
  const sold = vendre?.ticketsSold ?? 0;
  const net = vendre?.organizerNetFcfa ?? finance?.availableFcfa ?? 0;
  const available = finance?.availableFcfa ?? net;

  return {
    headline: gross > 0 ? `${formatFcfa(gross)} encaissés` : 'Suivez vos encaissements',
    hint:
      sold > 0
        ? `${sold} billet${sold > 1 ? 's' : ''} vendu${sold > 1 ? 's' : ''} · détail par type dans Mes accès.`
        : 'Les revenus apparaissent dès la première vente confirmée.',
    stats: [
      { label: 'Vendus', value: String(sold) },
      { label: 'Disponible', value: formatFcfa(available) },
    ],
  };
}

export function buildScannerGateStats(byGate: Record<string, number>): { label: string; value: string }[] {
  return Object.entries(byGate)
    .slice(0, 4)
    .map(([gate, count]) => ({ label: `Porte ${gate}`, value: String(count) }));
}
