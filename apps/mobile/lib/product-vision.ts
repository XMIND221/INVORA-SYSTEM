import type { MotherCardUniverse } from '@/lib/mother-card';

/** Tagline 30 secondes — une phrase par univers. */
export const UNIVERSE_TAGLINE: Record<MotherCardUniverse, string> = {
  inviter: 'Je choisis qui entre.',
  vendre: 'Le public achète son accès.',
};

export const UNIVERSE_OBJECTIVE: Record<MotherCardUniverse, string> = {
  inviter: 'Distribuer des accès à des personnes que vous connaissez déjà.',
  vendre: 'Vendre des accès au grand public.',
};

/** Parcours produit affiché dans les hubs et l’assistant création. */
export const UNIVERSE_JOURNEY: Record<MotherCardUniverse, readonly string[]> = {
  inviter: [
    'Créer événement',
    'Configurer accès',
    'Enregistrer invités',
    'Distribution',
    'Réclamations',
    'Jour J',
  ],
  vendre: [
    'Créer événement',
    'Configurer billets',
    'Activer ventes',
    'Publier Mother Card',
    'Achats',
    'Billets générés',
    'Jour J',
  ],
};

/** Ce que l’organisateur envoie en INVITER — jamais la carte d’accès nominative. */
export const INVITER_DISTRIBUTION_ITEMS = [
  'Mother Card officielle',
  'Lien sécurisé',
  'Code secret événement',
] as const;

/** Supports conservés — Mother Card via Communication, le reste en aperçu Mes accès / Supports. */
export const PRODUCT_SUPPORTS = {
  motherCard: 'Mother Card officielle',
  inviterAccess: 'Cartes d\'accès (INVITER)',
  vendreTickets: 'Billets numériques (VENDRE)',
  teamBadges: 'Badges équipe',
} as const;
