import type { EstablishmentType } from '@/types/professional-application';

/**
 * Noms d’accès VISITEUR par type de lieu.
 * Pas de rôles organisateur (staff, scanner, invité événement, VIP prestige).
 */
export type VenueVisitorAccessOption = {
  code: string;
  label: string;
};

export const VENUE_VISITOR_ACCESS_NAMES: Record<EstablishmentType, VenueVisitorAccessOption[]> = {
  musee: [
    { code: 'laissez_nocturne', label: 'Laissez-passer nocturne' },
    { code: 'clef_reserves', label: 'Clef des réserves' },
    { code: 'salles_permanentes', label: 'Salles 1 à 9' },
    { code: 'atelier_mediatheque', label: 'Atelier médiathèque' },
  ],
  institution_culturelle: [
    { code: 'chercheur', label: 'Accès chercheur' },
    { code: 'fonds_archives', label: 'Fonds d’archives' },
    { code: 'aile_sud', label: 'Aile Sud' },
    { code: 'journee_etude', label: 'Journée d’étude' },
  ],
  galerie: [
    { code: 'vernissage', label: 'Vernissage' },
    { code: 'visite_privée', label: 'Visite privée' },
    { code: 'accrochage', label: 'Accrochage' },
    { code: 'catalogue_raisonne', label: 'Catalogue raisonné' },
  ],
  parc: [
    { code: 'promenade', label: 'Promenade du jour' },
    { code: 'clairiere', label: 'Clairière' },
    { code: 'sentier_ferme', label: 'Sentier fermé' },
    { code: 'aube', label: 'Entrée à l’aube' },
  ],
  parc_animalier: [
    { code: 'reserve_jour', label: 'Réserve journée' },
    { code: 'safari_matin', label: 'Safari du matin' },
    { code: 'enclos_observation', label: 'Enclos d’observation' },
    { code: 'passe_famille', label: 'Passe famille' },
  ],
  parc_attractions: [
    { code: 'maneges_jour', label: 'Manèges journée' },
    { code: 'file_coupe', label: 'File coupée' },
    { code: 'soiree_lumieres', label: 'Soirée lumières' },
    { code: 'pass_attractions', label: 'Pass attractions' },
  ],
  exposition: [
    { code: 'parcours_libre', label: 'Parcours libre' },
    { code: 'visite_guidee', label: 'Visite guidée' },
    { code: 'preview_presse', label: 'Preview presse' },
    { code: 'nocturne_expo', label: 'Nocturne' },
  ],
  site_touristique: [
    { code: 'liaison_site', label: 'Liaison + site' },
    { code: 'quai_embarque', label: 'Embarquement quai' },
    { code: 'circuit_guide', label: 'Circuit guidé' },
    { code: 'point_vue', label: 'Point de vue' },
  ],
  centre_culturel: [
    { code: 'salle_spectacle', label: 'Salle spectacle' },
    { code: 'atelier_public', label: 'Atelier public' },
    { code: 'mediatheque', label: 'Médiathèque' },
    { code: 'foyer', label: 'Foyer' },
  ],
  salle_espace_loisirs: [
    { code: 'session_jeu', label: 'Session de jeu' },
    { code: 'piste_privee', label: 'Piste privée' },
    { code: 'after_hours', label: 'After hours' },
    { code: 'pack_groupe', label: 'Pack groupe' },
  ],
  salle_theatre: [
    { code: 'orchestre', label: 'Orchestre' },
    { code: 'balcon', label: 'Balcon' },
    { code: 'loge', label: 'Loge' },
    { code: 'generale', label: 'Générale' },
  ],
  complexe_sportif: [
    { code: 'tribune_numerotee', label: 'Tribune numérotée' },
    { code: 'pelouse_jour', label: 'Accès pelouse' },
    { code: 'gradins_est', label: 'Gradins Est' },
    { code: 'pass_journee', label: 'Pass journée stade' },
  ],
  hotel: [
    { code: 'clef_etage', label: 'Clef d’étage' },
    { code: 'day_pass', label: 'Day pass' },
    { code: 'spa_rooftop', label: 'Spa / rooftop' },
    { code: 'suite_junior', label: 'Suite junior' },
  ],
  conference: [
    { code: 'delegate', label: 'Délégué' },
    { code: 'plénière', label: 'Plénière' },
    { code: 'atelier_breakout', label: 'Atelier breakout' },
    { code: 'badge_visiteur', label: 'Badge visiteur salon' },
  ],
  foire: [
    { code: 'entree_halls', label: 'Entrée halls' },
    { code: 'pass_exposant', label: 'Pass visiteur exposant' },
    { code: 'journee_pro', label: 'Journée pro' },
    { code: 'week_end_public', label: 'Week-end public' },
  ],
  autre: [
    { code: 'acces_jour', label: 'Accès du jour' },
    { code: 'entree_site', label: 'Entrée du site' },
    { code: 'pass_visite', label: 'Pass visite' },
    { code: 'horaire_libre', label: 'Horaire libre' },
  ],
};

/** Types d’accès communs — à créer en plus des noms du lieu (prix / stock séparés). */
export const VENUE_COMMON_ACCESS_OPTIONS: VenueVisitorAccessOption[] = [
  { code: 'adulte', label: 'Accès adulte' },
  { code: 'enfant', label: 'Accès enfant' },
  { code: 'famille', label: 'Accès famille' },
  { code: 'groupe', label: 'Accès groupe' },
];

export function venueVisitorAccessOptions(type: EstablishmentType): VenueVisitorAccessOption[] {
  return VENUE_VISITOR_ACCESS_NAMES[type] ?? VENUE_VISITOR_ACCESS_NAMES.autre;
}

/** Catalogue de départ : communs + suggestions du type, sans doublon de libellé. */
export function venueOfferCatalog(type: EstablishmentType): VenueVisitorAccessOption[] {
  const seen = new Set<string>();
  const out: VenueVisitorAccessOption[] = [];
  for (const opt of [...VENUE_COMMON_ACCESS_OPTIONS, ...venueVisitorAccessOptions(type)]) {
    const key = opt.label.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(opt);
  }
  return out;
}
