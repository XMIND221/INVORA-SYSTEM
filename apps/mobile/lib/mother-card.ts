/** Mother Card — objet central du système événementiel INVORA */

export type MotherCardProvisioning = {
  id: string;
  label: string;
  description: string;
};

/** Ressources créées automatiquement à la naissance d'une Mother Card */
export const MOTHER_CARD_AUTO_PROVISION: MotherCardProvisioning[] = [
  { id: 'hub', label: 'Hub événementiel', description: 'Pilotage · distribution · vente · Jour J' },
  { id: 'mother_card', label: 'Carte Mother', description: 'Distribution · vendre · récupérer les accès' },
  { id: 'wallet', label: 'Invités', description: 'Liste · types · quotas · distribution' },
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
          { id: 'mes-acces', label: 'Billets', route: 'mes-acces', hint: 'Types · stock · ventes' },
          { id: 'plan-de-salle', label: 'Plan de salle', route: 'plan-de-salle', hint: 'Pilotez tables et places' },
          { id: 'revenus', label: 'Revenus', route: 'wallet', hint: 'Encaissements & suivi' },
          { id: 'communication', label: 'Communication', route: 'studio', hint: 'Invitation · QR Achat' },
          { id: 'jour-j', label: 'Terrain', route: 'jour-j', hint: 'Live · agents · scanner' },
          { id: 'stats', label: 'Suivi', route: 'statistiques', hint: 'Bilan & KPI' },
          { id: 'parametres', label: 'Modifier l’événement', route: 'parametres', hint: 'Photo · titre · date · lieu' },
        ],
      },
    ];
  }

  return [
    {
      id: 'gerer',
      label: 'Hub',
      items: [
        { id: 'mes-acces', label: 'Invités', route: 'mes-acces', hint: 'Liste · types · quotas' },
        { id: 'plan-de-salle', label: 'Plan de salle', route: 'plan-de-salle', hint: 'Pilotez tables et places' },
        { id: 'communication', label: 'Distribution', route: 'mes-acces/distribute', hint: 'WhatsApp · in-app · badges équipe' },
        { id: 'jour-j', label: 'Terrain', route: 'jour-j', hint: 'Live · agents · scanner' },
        { id: 'stats', label: 'Suivi', route: 'statistiques', hint: 'Bilan & présence' },
        { id: 'parametres', label: 'Modifier l’événement', route: 'parametres', hint: 'Photo · titre · date · lieu' },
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
