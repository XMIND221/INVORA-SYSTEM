/** Mother Card — objet central du système événementiel INVORA */

export type MotherCardProvisioning = {
  id: string;
  label: string;
  description: string;
};

/** Ressources créées automatiquement à la naissance d'une Mother Card */
export const MOTHER_CARD_AUTO_PROVISION: MotherCardProvisioning[] = [
  { id: 'hub', label: 'Hub événementiel', description: 'Centre de pilotage unique' },
  { id: 'wallet', label: 'Mes accès', description: 'Passes invités et équipe' },
  { id: 'qr', label: 'QR sécurisés', description: 'Un QR unique par rôle' },
  { id: 'supports', label: 'Supports', description: 'Générés depuis la Mother Card' },
  { id: 'roles', label: 'Rôles', description: 'Standard, VIP, Staff…' },
  { id: 'access', label: 'Accès', description: 'Invitations et billets actifs' },
];

export type HubNavItem =
  | { id: string; label: string; section: string; route?: never }
  | { id: string; label: string; route: string; group?: HubGroupId; section?: never };

export type HubGroupId = 'creer' | 'gerer' | 'suivre';

export type HubGroup = {
  id: HubGroupId;
  label: string;
  items: { id: string; label: string; route: string; hint: string }[];
};

export type MotherCardUniverse = 'inviter' | 'vendre';

/** Groupes hub — Gestion événement + Outils (canon INVITER / VENDRE). */
export function hubGroupsForUniverse(universe: MotherCardUniverse): HubGroup[] {
  if (universe === 'vendre') {
    return [
      {
        id: 'gerer',
        label: 'Gestion événement',
        items: [
          { id: 'billets', label: 'Billets', route: 'billets', hint: 'Prix & stock' },
          { id: 'distribution', label: 'Distribution', route: 'pass-digitaux', hint: 'Lien public' },
          { id: 'equipe', label: 'Équipe', route: 'equipe', hint: 'Badges staff' },
          { id: 'scanner', label: 'Scanner', route: 'scanner-share', hint: 'Jour J' },
          { id: 'revenus', label: 'Revenus', route: 'wallet', hint: 'Encaissements' },
          { id: 'stats', label: 'Statistiques', route: 'statistiques', hint: 'Bilan' },
        ],
      },
      {
        id: 'suivre',
        label: 'Outils',
        items: [
          { id: 'studio', label: 'Supports', route: 'studio', hint: 'Kit com' },
          { id: 'partenaires', label: 'Partenaires', route: 'partenaires', hint: 'Commissions' },
          { id: 'parametres', label: 'Paramètres', route: 'parametres', hint: 'Publication' },
        ],
      },
    ];
  }

  return [
    {
      id: 'gerer',
      label: 'Gestion événement',
      items: [
        { id: 'invitations', label: 'Invitations', route: 'invitations', hint: 'Capacités & invités' },
        { id: 'distribution', label: 'Distribution', route: 'pass-digitaux', hint: 'Envoyer les cartes' },
        { id: 'participants', label: 'Participants', route: 'participants', hint: 'Suivi' },
        { id: 'equipe', label: 'Équipe', route: 'equipe', hint: 'Badges' },
        { id: 'scanner', label: 'Scanner', route: 'scanner-share', hint: 'Jour J' },
        { id: 'stats', label: 'Statistiques', route: 'statistiques', hint: 'Bilan' },
      ],
    },
    {
      id: 'suivre',
      label: 'Outils',
      items: [
        { id: 'studio', label: 'Supports', route: 'studio', hint: 'Kit com' },
        { id: 'partenaires', label: 'Partenaires', route: 'partenaires', hint: 'Commissions' },
        { id: 'parametres', label: 'Paramètres', route: 'parametres', hint: 'Mother Card' },
      ],
    },
  ];
}

/** @deprecated chips horizontales — utiliser hubGroupsForUniverse */
export const MOTHER_CARD_HUB_SECTIONS: HubNavItem[] = [
  { id: 'apercu', label: 'Aperçu', section: 'top' },
  { id: 'parametres', label: 'Paramètres', route: 'parametres' },
];

export function motherCardHubTitle(title: string, universe?: MotherCardUniverse): string {
  const mode = universe === 'vendre' ? 'VENDRE' : universe === 'inviter' ? 'INVITER' : '';
  return mode ? `${title} · ${mode}` : title;
}
