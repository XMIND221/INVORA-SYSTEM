/** Mother Card — objet central du système événementiel INVORA */

export type MotherCardProvisioning = {
  id: string;
  label: string;
  description: string;
};

/** Ressources créées automatiquement à la naissance d'une Mother Card */
export const MOTHER_CARD_AUTO_PROVISION: MotherCardProvisioning[] = [
  { id: 'hub', label: 'Hub événementiel', description: 'Pilotage · distribution · vente · Jour J' },
  { id: 'mother_card', label: 'Mother Card', description: 'Distribution · vendre · récupérer les accès' },
  { id: 'wallet', label: 'Mes accès', description: 'Invités enregistrés · billets · badges équipe' },
  { id: 'qr', label: 'QR sécurisés', description: 'QR Achat (VENDRE) ou lien de réclamation (INVITER)' },
  { id: 'roles', label: 'Rôles', description: 'Invité · VIP · Presse · Staff · Famille…' },
  { id: 'access', label: 'Accès nominatifs', description: 'Générés après vérification téléphone ou achat' },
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

/**
 * Hubs produit — INVITER / VENDRE
 * Routes existantes conservées ; libellés et ordre alignés vision produit.
 */
export function hubGroupsForUniverse(universe: MotherCardUniverse): HubGroup[] {
  if (universe === 'vendre') {
    return [
      {
        id: 'gerer',
        label: 'Hub',
        items: [
          { id: 'mes-acces', label: 'Mes accès', route: 'mes-acces', hint: 'Billets · stock · ventes' },
          { id: 'revenus', label: 'Revenus', route: 'wallet', hint: 'Encaissements & suivi' },
          { id: 'communication', label: 'Communication', route: 'studio', hint: 'Mother Card · QR Achat' },
          { id: 'equipe', label: 'Équipe', route: 'equipe', hint: 'Badges staff' },
          { id: 'jour-j', label: 'Jour J', route: 'jour-j', hint: 'Scanner · contrôle entrées' },
          { id: 'stats', label: 'Statistiques', route: 'statistiques', hint: 'Bilan & KPI' },
          { id: 'parametres', label: 'Paramètres', route: 'parametres', hint: 'Infos & publication' },
        ],
      },
    ];
  }

  return [
    {
      id: 'gerer',
      label: 'Hub',
      items: [
        { id: 'mes-acces', label: 'Mes accès', route: 'mes-acces', hint: 'Invités enregistrés · types · quotas' },
        { id: 'communication', label: 'Distribution', route: 'mes-acces/distribute', hint: 'Invités · accès · badges équipe · Mother Card' },
        { id: 'equipe', label: 'Équipe', route: 'equipe', hint: 'Staff & scanners' },
        { id: 'jour-j', label: 'Jour J', route: 'jour-j', hint: 'Scanner · contrôle entrées' },
        { id: 'stats', label: 'Statistiques', route: 'statistiques', hint: 'Bilan & présence' },
        { id: 'parametres', label: 'Paramètres', route: 'parametres', hint: 'Infos & affiche' },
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
