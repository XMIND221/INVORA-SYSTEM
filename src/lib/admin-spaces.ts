import type { AdminConsoleCounters } from '@/services/platform-admin.service';

/**
 * Console d'administration : 7 espaces, chacun découpé en onglets.
 * Suit le parcours Administrateur (piloter → valider les comptes → surveiller
 * l'activité → l'argent → les partenaires → le support → le système).
 */
export type AdminSpaceId =
  | 'pilotage'
  | 'comptes'
  | 'activite'
  | 'finance'
  | 'partenaires'
  | 'support'
  | 'systeme';

export interface AdminTabDef {
  id: string;
  label: string;
  /** Nombre affiché sur l'onglet ; `alert` = action attendue (pastille or). */
  badge?: (c: AdminConsoleCounters) => { value: number; alert?: boolean } | null;
}

export interface AdminSpaceDef {
  id: AdminSpaceId;
  label: string;
  hint: string;
  tabs: AdminTabDef[];
}

export const ADMIN_SPACES: AdminSpaceDef[] = [
  {
    id: 'pilotage',
    label: 'Pilotage',
    hint: 'Ce qui attend une décision et l’état général de la plateforme.',
    tabs: [
      { id: 'apercu', label: 'À traiter' },
      { id: 'statistiques', label: 'Statistiques' },
    ],
  },
  {
    id: 'comptes',
    label: 'Comptes',
    hint: 'Utilisateurs, organisateurs et validation des établissements.',
    tabs: [
      { id: 'utilisateurs', label: 'Utilisateurs', badge: (c) => ({ value: c.users.total }) },
      { id: 'organisateurs', label: 'Organisateurs', badge: (c) => ({ value: c.organizers }) },
      {
        id: 'etablissements',
        label: 'Dossiers établissements',
        badge: (c) => ({ value: c.professionals.pending, alert: true }),
      },
      { id: 'lieux', label: 'Lieux validés', badge: (c) => ({ value: c.professionals.approved }) },
    ],
  },
  {
    id: 'activite',
    label: 'Activité',
    hint: 'Événements publiés, billets, invitations et contrôle à l’entrée.',
    tabs: [
      {
        id: 'evenements',
        label: 'Événements',
        badge: (c) => ({ value: c.events.active }),
      },
      { id: 'billets', label: 'Billets & invitations' },
      { id: 'controle', label: 'Contrôle d’accès' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    hint: 'Encaissements, frais INVORA, crédits et reversements.',
    tabs: [
      { id: 'transactions', label: 'Transactions' },
      {
        id: 'paiements',
        label: 'Paiements crédits',
        badge: (c) => ({ value: c.payments.pending + c.payments.anomalies, alert: c.payments.anomalies > 0 }),
      },
      { id: 'frais', label: 'Frais & revenus' },
      { id: 'retraits', label: 'Retraits', badge: (c) => ({ value: c.payouts.todo, alert: true }) },
      { id: 'credits', label: 'Crédits' },
    ],
  },
  {
    id: 'partenaires',
    label: 'Partenaires',
    hint: 'Candidatures au parrainage et partenaires actifs.',
    tabs: [
      {
        id: 'parrainage',
        label: 'Parrainage',
        badge: (c) => ({ value: c.referral.applicationsPending, alert: true }),
      },
    ],
  },
  {
    id: 'support',
    label: 'Support',
    hint: 'Réclamations des utilisateurs et des établissements.',
    tabs: [
      {
        id: 'tickets',
        label: 'Réclamations',
        badge: (c) => ({ value: c.support.open + c.support.inProgress, alert: c.support.open > 0 }),
      },
    ],
  },
  {
    id: 'systeme',
    label: 'Système',
    hint: 'Réglages, journal d’audit et envois SMS.',
    tabs: [
      { id: 'parametres', label: 'Paramètres' },
      { id: 'journal', label: 'Journal d’audit' },
      { id: 'sms', label: 'SMS' },
    ],
  },
];

export function adminPath(space: AdminSpaceId, tab?: string): string {
  if (space === 'pilotage' && (!tab || tab === 'apercu')) return '/admin';
  return tab ? `/admin/${space}/${tab}` : `/admin/${space}`;
}

export function findSpace(id: string | undefined): AdminSpaceDef | undefined {
  return ADMIN_SPACES.find((s) => s.id === id);
}

/** Somme des pastilles « action attendue » d'un espace (badge de la barre latérale). */
export function spaceAlertCount(space: AdminSpaceDef, c: AdminConsoleCounters | undefined): number {
  if (!c) return 0;
  return space.tabs.reduce((sum, t) => {
    const b = t.badge?.(c);
    return b?.alert ? sum + b.value : sum;
  }, 0);
}
