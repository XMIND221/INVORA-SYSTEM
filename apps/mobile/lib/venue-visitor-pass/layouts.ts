import type { EstablishmentType } from '@/types/professional-application';

/**
 * Style = silhouette / composition du ZIP Digital Pass.
 * Thème = couleurs (voir themes.ts).
 */
export type VenuePassLayout =
  | 'paper_catalog'
  | 'passport'
  | 'organic_hero'
  | 'shipping_hero'
  | 'cutout_hero'
  | 'topo_hero'
  | 'ribbon'
  | 'folded'
  | 'stub_tear'
  | 'scoreboard'
  | 'keycard'
  | 'stamp';

export const LAYOUT_BY_TYPE: Record<EstablishmentType, VenuePassLayout> = {
  musee: 'paper_catalog',
  institution_culturelle: 'passport',
  galerie: 'paper_catalog',
  parc: 'organic_hero',
  parc_animalier: 'shipping_hero',
  parc_attractions: 'cutout_hero',
  exposition: 'paper_catalog',
  site_touristique: 'topo_hero',
  centre_culturel: 'ribbon',
  salle_espace_loisirs: 'folded',
  salle_theatre: 'stub_tear',
  complexe_sportif: 'scoreboard',
  hotel: 'keycard',
  conference: 'passport',
  foire: 'stamp',
  autre: 'paper_catalog',
};

export const LAYOUT_LABEL: Record<VenuePassLayout, string> = {
  paper_catalog: 'Planche de catalogue',
  passport: 'Passeport numérique',
  organic_hero: 'Topographie organique',
  shipping_hero: "Étiquette d'expédition",
  cutout_hero: "HUD d'embarquement",
  topo_hero: 'Panorama cinéma',
  ribbon: 'Trame architecturale',
  folded: 'Carte de membre',
  stub_tear: 'Souche de playbill',
  scoreboard: "Tableau d'affichage",
  keycard: 'Carte-clé de suite',
  stamp: 'Bande multi-jours',
};

export const TYPE_EYEBROW: Record<EstablishmentType, string> = {
  musee: 'Admission — salles',
  institution_culturelle: 'République — accès culturel',
  galerie: 'Accrochage',
  parc: 'Promenade',
  parc_animalier: 'Réserve privée',
  parc_attractions: 'Parc d’attractions',
  exposition: 'Parcours',
  site_touristique: 'Liaison · site',
  centre_culturel: 'Saison culturelle',
  salle_espace_loisirs: 'Session',
  salle_theatre: 'Représentation',
  complexe_sportif: 'Rencontre · tribune',
  hotel: 'Clé de chambre · séjour',
  conference: 'Délégué',
  foire: 'Halls · stands',
  autre: 'Accès du site',
};
