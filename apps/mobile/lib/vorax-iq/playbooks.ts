import { normalizeCategorySlug } from '@/lib/creative-categories';

export type VoraxFamily = 'famille' | 'religion' | 'prestige' | 'business' | 'culture';

export type VoraxContactRole = {
  id: string;
  label: string;
  hint: string;
};

export type VoraxContactGroup = {
  id: string;
  label: string;
  hint: string;
  roles: VoraxContactRole[];
};

export type VoraxPlaybookTask = {
  id: string;
  title: string;
  why: string;
  /** Jours avant la date de l’événement. */
  daysBefore: number;
  contactRole?: string;
};

const FAMILY_BY_SLUG: Record<string, VoraxFamily> = {
  mariage: 'famille',
  bapteme: 'famille',
  anniversaire: 'famille',
  ceremonie_religieuse: 'religion',
  gala_prive: 'prestige',
  diner_prive: 'prestige',
  cocktail_prive: 'prestige',
  gala: 'prestige',
  conference: 'business',
  seminaire: 'business',
  formation: 'business',
  networking: 'business',
  lancement: 'business',
  entreprise: 'business',
  exposition: 'culture',
  concert: 'culture',
  festival: 'culture',
  spectacle: 'culture',
  sport: 'culture',
  foire: 'culture',
  showcase: 'culture',
  projection: 'culture',
  soiree_payante: 'culture',
  evenement_culturel: 'culture',
};

export const FAMILY_LABEL: Record<VoraxFamily, string> = {
  famille: 'célébration familiale',
  religion: 'cérémonie religieuse',
  prestige: 'réception privée',
  business: 'événement professionnel',
  culture: 'événement culturel',
};

const r = (id: string, label: string, hint: string): VoraxContactRole => ({ id, label, hint });

export const CONTACT_GROUPS: VoraxContactGroup[] = [
  {
    id: 'lieu-hebergement',
    label: 'Lieu et hébergement',
    hint: 'Salle, hôtel, réception, mobilier',
    roles: [
      r('lieu', 'Salle événementielle', 'Capacité, horaires, accès'),
      r('hotel', 'Hôtel', 'Hébergement des invités'),
      r('espace-reception', 'Espace de réception', 'Cocktail, dîner, pause'),
      r('location-mobilier', 'Location de mobilier', 'Tables, chaises, stands'),
    ],
  },
  {
    id: 'restauration',
    label: 'Restauration',
    hint: 'Traiteur, pâtisserie, boissons',
    roles: [
      r('traiteur', 'Traiteur', 'Menu, quantités, horaires'),
      r('patisserie', 'Pâtisserie', 'Gâteau, desserts'),
      r('boulangerie', 'Boulangerie', 'Pain, viennoiseries'),
      r('boissons', 'Fournisseur de boissons', 'Softs, vins, bar'),
    ],
  },
  {
    id: 'decoration',
    label: 'Décoration et aménagement',
    hint: 'Décor, fleurs, scène',
    roles: [
      r('decoration', 'Décorateur événementiel', 'Ambiance et mise en place'),
      r('fleuriste', 'Fleuriste', 'Compositions et arche'),
      r('loueur-mobilier', 'Loueur de mobilier', 'Décor, lounge, nappage'),
      r('scene', 'Prestataire de scène', 'Podium, fond de scène'),
    ],
  },
  {
    id: 'photo-video',
    label: 'Photo et vidéo',
    hint: 'Photographe, vidéaste',
    roles: [
      r('photographe', 'Photographe', 'Reportage et portraits'),
      r('videaste', 'Vidéaste', 'Film, reels, captation'),
    ],
  },
  {
    id: 'sono-av',
    label: 'Son, lumière et audiovisuel',
    hint: 'DJ, son, lumière, matériel',
    roles: [
      r('musique', 'DJ', 'Animation et playlist'),
      r('sono', 'Technicien son', 'Micros, enceintes, balances'),
      r('lumiere', 'Technicien lumière', 'Éclairage scène et salle'),
      r('location-av', 'Loueur audiovisuel', 'Écrans, projecteurs, câbles'),
      r('technicien', 'Technicien', 'Son, vidéo, projection'),
    ],
  },
  {
    id: 'animation',
    label: 'Animation et divertissement',
    hint: 'Cérémonie, artistes, danse',
    roles: [
      r('maitre-ceremonie', 'Maître de cérémonie', 'Déroulé et prises de parole'),
      r('officiant', 'Officiant', 'Cérémonie religieuse ou civile'),
      r('animateur', 'Animateur', 'Ambiance et jeux'),
      r('artiste', 'Artiste', 'Arrivée, loge, passage'),
      r('groupe-musical', 'Groupe musical', 'Set, balances, loge'),
      r('danseurs', 'Danseurs', 'Entrée, chorégraphie'),
      r('intervenant', 'Intervenant', 'Programme et horaires'),
    ],
  },
  {
    id: 'communication',
    label: 'Communication et médias',
    hint: 'Graphiste, presse',
    roles: [
      r('graphiste', 'Graphiste', 'Affiche, supports, identité'),
      r('presse', 'Presse et médias', 'Couverture, invitation presse'),
    ],
  },
  {
    id: 'accueil',
    label: 'Accueil et personnel',
    hint: 'Hôtesses, service',
    roles: [
      r('hotesse', 'Hôtesse d’accueil', 'Entrée, vestiaire, orientation'),
      r('personnel-service', 'Personnel de service', 'Salle, bar, vestiaire'),
    ],
  },
  {
    id: 'securite',
    label: 'Sécurité et contrôle d’accès',
    hint: 'Sécurité, vigiles, entrées',
    roles: [
      r('securite', 'Société de sécurité', 'Dispositif et flux'),
      r('agent-controle', 'Agent de contrôle d’accès', 'Scan et filtrage'),
      r('vigile', 'Vigile', 'Périmètre et rondes'),
      r('controle-entrees', 'Contrôle des entrées', 'Files, listes, refus'),
    ],
  },
  {
    id: 'transport',
    label: 'Transport et logistique',
    hint: 'Véhicules, livraison, manutention',
    roles: [
      r('transporteur', 'Transporteur', 'Allers-retours, navettes'),
      r('location-vehicules', 'Location de véhicules', 'Bus, vans, utilitaires'),
      r('chauffeur', 'Chauffeur privé', 'VIP, officiant, artistes'),
      r('livraison', 'Service de livraison', 'Matériel et fournitures'),
      r('manutentionnaire', 'Manutentionnaire', 'Chargement, montage'),
    ],
  },
  {
    id: 'sante',
    label: 'Santé et sécurité civile',
    hint: 'Secours, médical, incendie',
    roles: [
      r('secouriste', 'Secouriste', 'Poste de secours'),
      r('medical', 'Service médical', 'Médecin, infirmerie'),
      r('incendie', 'Service incendie', 'Extincteurs, issues'),
      r('ambulance', 'Ambulance', 'Évacuation d’urgence'),
    ],
  },
  {
    id: 'technique-energie',
    label: 'Technique et énergie',
    hint: 'Électricité, réseau, internet',
    roles: [
      r('electricien', 'Électricien', 'Puissance, groupes, câblage'),
      r('informaticien', 'Technicien informatique', 'Ordinateurs, fichier, régie'),
      r('internet', 'Fournisseur Internet', 'Ligne dédiée, backup'),
      r('reseau', 'Technicien réseau', 'Wi-Fi, bornes, câbles'),
    ],
  },
  {
    id: 'partenaires',
    label: 'Partenaires et financement',
    hint: 'Sponsors, mécènes, banque',
    roles: [
      r('sponsor', 'Sponsor', 'Engagements et visibilité'),
      r('partenaire', 'Partenaire commercial', 'Contreparties, stands'),
      r('mecene', 'Mécène', 'Soutien et mentions'),
      r('investisseur', 'Investisseur', 'Apport et suivi'),
      r('banque', 'Banque', 'Paiements, caisse, change'),
    ],
  },
  {
    id: 'fournisseurs',
    label: 'Fournisseurs spécialisés',
    hint: 'Tentes, sanitaires, cadeaux, tenues',
    roles: [
      r('tentes', 'Location de tentes', 'Chapiteau, lining'),
      r('sanitaires', 'Sanitaires mobiles', 'Cabines, entretien'),
      r('cadeaux', 'Cadeaux invités', 'Welcome pack, souvenirs'),
      r('tenues', 'Fournisseur de tenues', 'Staff, hôtesses, artistes'),
      r('artisan', 'Artisan traditionnel', 'Prestataire local, artisanat'),
    ],
  },
];

const SUGGESTED_GROUPS: Record<VoraxFamily, string[]> = {
  famille: ['lieu-hebergement', 'restauration', 'photo-video', 'decoration', 'animation'],
  religion: ['lieu-hebergement', 'sono-av', 'restauration', 'animation'],
  prestige: ['lieu-hebergement', 'restauration', 'decoration', 'photo-video'],
  business: ['lieu-hebergement', 'sono-av', 'partenaires', 'restauration'],
  culture: ['lieu-hebergement', 'sono-av', 'animation', 'securite'],
};

/** Rôles prioritaires par type d’événement (ids métier, pas les familles). */
const CONTACTS: Record<VoraxFamily, string[]> = {
  famille: ['lieu', 'traiteur', 'photographe', 'decoration', 'musique'],
  religion: ['officiant', 'lieu', 'sono', 'traiteur'],
  prestige: ['lieu', 'traiteur', 'decoration', 'photographe'],
  business: ['lieu', 'technicien', 'intervenant', 'sponsor', 'traiteur'],
  culture: ['lieu', 'technicien', 'artiste', 'securite'],
};

const ROLES: Record<string, VoraxContactRole> = Object.fromEntries(
  CONTACT_GROUPS.flatMap((g) => g.roles).map((role) => [role.id, role]),
);

const TASKS: Record<VoraxFamily, VoraxPlaybookTask[]> = {
  famille: [
    { id: 'lieu', title: 'Confirmer le lieu', why: 'Tout le reste en dépend : horaires, capacité, accès.', daysBefore: 30, contactRole: 'lieu' },
    { id: 'traiteur', title: 'Confirmer le traiteur et le menu', why: 'Le nombre de couverts suit la liste des invités.', daysBefore: 21, contactRole: 'traiteur' },
    { id: 'photo', title: 'Réserver le photographe', why: 'Les bons prestataires sont pris tôt.', daysBefore: 21, contactRole: 'photographe' },
    { id: 'musique', title: 'Valider la musique', why: 'Le déroulé de la soirée en dépend.', daysBefore: 10, contactRole: 'musique' },
    { id: 'deco', title: 'Valider la décoration', why: 'La mise en place se prépare la veille.', daysBefore: 14, contactRole: 'decoration' },
    { id: 'tables', title: 'Préparer le plan de table', why: 'Il s’appuie sur les invités confirmés.', daysBefore: 5 },
    { id: 'brief', title: 'Briefer la famille sur l’accueil', why: 'Qui reçoit, qui guide, qui gère les imprévus.', daysBefore: 2 },
  ],
  religion: [
    { id: 'officiant', title: 'Confirmer l’officiant et le déroulé', why: 'C’est le cœur de la cérémonie.', daysBefore: 21, contactRole: 'officiant' },
    { id: 'lieu', title: 'Confirmer le lieu', why: 'Horaires et capacité d’accueil.', daysBefore: 21, contactRole: 'lieu' },
    { id: 'repas', title: 'Organiser la restauration', why: 'Les quantités suivent la liste des invités.', daysBefore: 10, contactRole: 'traiteur' },
    { id: 'sono', title: 'Tester la sonorisation', why: 'Une mauvaise sono gâche la cérémonie.', daysBefore: 7, contactRole: 'sono' },
    { id: 'accueil', title: 'Organiser l’accueil des invités', why: 'Placement et orientation le jour même.', daysBefore: 2 },
  ],
  prestige: [
    { id: 'lieu', title: 'Confirmer le lieu', why: 'Capacité, horaires et ambiance.', daysBefore: 30, contactRole: 'lieu' },
    { id: 'menu', title: 'Valider le menu avec le traiteur', why: 'Service et quantités selon les invités.', daysBefore: 21, contactRole: 'traiteur' },
    { id: 'dress', title: 'Annoncer le dress code', why: 'Les invités doivent pouvoir s’organiser.', daysBefore: 14 },
    { id: 'tables', title: 'Préparer le placement VIP', why: 'Il s’appuie sur les accès VIP et VVIP.', daysBefore: 5 },
    { id: 'accueil', title: 'Préparer l’accueil à l’entrée', why: 'La première impression se joue à la porte.', daysBefore: 3 },
  ],
  business: [
    { id: 'lieu', title: 'Confirmer la salle', why: 'Capacité, technique et horaires.', daysBefore: 30, contactRole: 'lieu' },
    { id: 'intervenants', title: 'Confirmer les intervenants', why: 'Le programme repose sur eux.', daysBefore: 21, contactRole: 'intervenant' },
    { id: 'sponsors', title: 'Récupérer logos et engagements sponsors', why: 'Ils figurent sur les supports.', daysBefore: 14, contactRole: 'sponsor' },
    { id: 'pause', title: 'Organiser la restauration', why: 'Pauses et déjeuner selon les inscrits.', daysBefore: 10, contactRole: 'traiteur' },
    { id: 'technique', title: 'Faire le point technique', why: 'Son, vidéo-projection, connexion.', daysBefore: 7, contactRole: 'technicien' },
    { id: 'programme', title: 'Finaliser le programme', why: 'Les participants doivent l’avoir avant.', daysBefore: 5 },
  ],
  culture: [
    { id: 'lieu', title: 'Confirmer le lieu et les autorisations', why: 'Sans autorisation, pas d’événement public.', daysBefore: 30, contactRole: 'lieu' },
    { id: 'programme', title: 'Confirmer les artistes et le programme', why: 'Il conditionne la communication.', daysBefore: 14, contactRole: 'artiste' },
    { id: 'technique', title: 'Faire le point technique scène', why: 'Son, lumière, balances.', daysBefore: 7, contactRole: 'technicien' },
    { id: 'securite', title: 'Valider le dispositif de sécurité', why: 'Flux du public et entrées.', daysBefore: 5, contactRole: 'securite' },
    { id: 'acces', title: 'Préparer le plan d’accès du public', why: 'Entrées, files, orientation.', daysBefore: 3 },
  ],
};

export function voraxFamilyForCategory(raw: string | null | undefined): VoraxFamily | null {
  const value = String(raw ?? '').trim();
  if (!value) return null;
  const slug = normalizeCategorySlug(value);
  if (slug === 'entreprise' && value !== 'entreprise' && value !== 'reunion_privee' && value !== 'entreprise_prive') {
    return null;
  }
  return FAMILY_BY_SLUG[slug] ?? null;
}

export function playbookTasks(family: VoraxFamily | null): VoraxPlaybookTask[] {
  return family ? TASKS[family] : [];
}

export function contactGroups(): VoraxContactGroup[] {
  return CONTACT_GROUPS;
}

export function suggestedContactGroupIds(family: VoraxFamily | null): string[] {
  return family ? SUGGESTED_GROUPS[family] : ['lieu-hebergement', 'restauration', 'sono-av'];
}

export function contactRolesFor(family?: VoraxFamily | null): VoraxContactRole[] {
  const all = CONTACT_GROUPS.flatMap((g) => g.roles);
  if (!family) return all;
  const preferred = new Set(CONTACTS[family] ?? []);
  return [...all.filter((role) => preferred.has(role.id)), ...all.filter((role) => !preferred.has(role.id))];
}

export function contactRole(id: string): VoraxContactRole | undefined {
  return ROLES[id];
}
