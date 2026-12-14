/**
 * Source unique du create INVITER V1.
 * `event-subcategories` est le catalogue large / legacy — ne pas y ajouter de types create.
 */
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { SubcategoryFamily, SubcategoryVariant } from '@/lib/event-subcategory-families';
import {
  FAMILLE_CELEBRATIONS_FAMILY_ID,
  FAMILLE_CELEBRATIONS_FAMILY_LABEL,
  familleCelebrationsFamilyImageUri,
  familleCelebrationsImageUri,
} from '@/lib/mother-cards/famille-celebrations-pack';
import {
  cultureTraditionFamilyImageUri,
  cultureTraditionImageUri,
} from '@/lib/mother-cards/culture-tradition-pack';
import {
  educationJeunesseFamilyImageUri,
  educationJeunesseImageUri,
} from '@/lib/mother-cards/education-jeunesse-pack';
import {
  prestigePriveFamilyImageUri,
  prestigePriveImageUri,
} from '@/lib/mother-cards/prestige-prive-pack';
import {
  associationsCommunautesFamilyImageUri,
  associationsCommunautesImageUri,
} from '@/lib/mother-cards/associations-communautes-pack';
import {
  institutionnelOfficielFamilyImageUri,
  institutionnelOfficielImageUri,
} from '@/lib/mother-cards/institutionnel-officiel-pack';
import {
  businessProfessionnelFamilyImageUri,
  businessProfessionnelImageUri,
} from '@/lib/mother-cards/business-professionnel-pack';
import {
  religionSpiritualiteFamilyImageUri,
  religionSpiritualiteImageUri,
} from '@/lib/mother-cards/religion-spiritualite-pack';

const IMG = (id: string) =>
  `https://images.unsplash.com/${id}?w=600&q=80&auto=format&fit=crop`;

type V1VariantDef = {
  id: string;
  slug: CreativeCategorySlug;
  label: string;
  description: string;
  image?: string;
};

type V1FamilyDef = {
  id: string;
  label: string;
  hint: string;
  image: string;
  styleCatalogSlug: CreativeCategorySlug;
  variants: V1VariantDef[];
};

function variant(def: V1VariantDef, fallbackImage: string): SubcategoryVariant {
  return {
    id: def.id,
    slug: def.slug,
    label: def.label,
    description: def.description,
    image: def.image ?? fallbackImage,
  };
}

function buildFamily(def: V1FamilyDef): SubcategoryFamily {
  return {
    id: def.id,
    label: def.label,
    hint: def.hint,
    image: def.image,
    styleCatalogSlug: def.styleCatalogSlug,
    variants: def.variants.map((v) => variant(v, def.image)),
  };
}

/** Catalogue V1 INVITER — 8 familles macro, sous-catégories vision produit. */
const INVORA_V1_FAMILY_DEFS: V1FamilyDef[] = [
  {
    id: FAMILLE_CELEBRATIONS_FAMILY_ID,
    label: FAMILLE_CELEBRATIONS_FAMILY_LABEL,
    hint: 'Mariage · Baptême · Anniversaire · Baby Shower · Communion',
    image: familleCelebrationsFamilyImageUri(),
    styleCatalogSlug: 'mariage',
    variants: [
      {
        id: 'fc-mariage',
        slug: 'mariage',
        label: 'Mariage',
        description: 'Liste d\'invités · cérémonie',
        image: familleCelebrationsImageUri('mariage'),
      },
      {
        id: 'fc-bapteme',
        slug: 'bapteme',
        label: 'Baptême',
        description: 'Famille & proches',
        image: familleCelebrationsImageUri('bapteme'),
      },
      {
        id: 'fc-anniversaire',
        slug: 'anniversaire',
        label: 'Anniversaire',
        description: 'Fête privée',
        image: familleCelebrationsImageUri('anniversaire'),
      },
      {
        id: 'fc-baby-shower',
        slug: 'anniversaire',
        label: 'Baby Shower',
        description: 'Célébration avant la naissance',
        image: familleCelebrationsImageUri('baby-shower'),
      },
      {
        id: 'fc-communion',
        slug: 'ceremonie_religieuse',
        label: 'Communion',
        description: 'Sacrament & famille',
        image: familleCelebrationsImageUri('communion'),
      },
    ],
  },
  {
    id: 'religion_spiritualite',
    label: 'Religion & Spiritualité',
    hint: 'Cérémonie · Conférence · Veillée · Retraite · Mawlid · Iftar',
    image: religionSpiritualiteFamilyImageUri(),
    styleCatalogSlug: 'ceremonie_religieuse',
    variants: [
      {
        id: 'rs-ceremonie',
        slug: 'ceremonie_religieuse',
        label: 'Cérémonie religieuse',
        description: 'Rite & communauté',
        image: religionSpiritualiteImageUri('ceremonie-religieuse'),
      },
      {
        id: 'rs-conference',
        slug: 'conference',
        label: 'Conférence religieuse',
        description: 'Enseignement & rassemblement',
        image: religionSpiritualiteImageUri('conference-religieuse'),
      },
      {
        id: 'rs-veillee',
        slug: 'ceremonie_religieuse',
        label: 'Veillée de prières',
        description: 'Nuit de recueillement',
        image: religionSpiritualiteImageUri('veillee-de-prieres'),
      },
      {
        id: 'rs-retraite',
        slug: 'ceremonie_religieuse',
        label: 'Retraite spirituelle',
        description: 'Temps de ressourcement',
        image: religionSpiritualiteImageUri('retraite-spirituelle'),
      },
      {
        id: 'rs-mawlid',
        slug: 'ceremonie_religieuse',
        label: 'Mawlid',
        description: 'Commémoration spirituelle',
        image: religionSpiritualiteImageUri('mawlid'),
      },
      {
        id: 'rs-iftar',
        slug: 'ceremonie_religieuse',
        label: 'Iftar',
        description: 'Rupture du jeûne en communauté',
        image: religionSpiritualiteImageUri('iftar'),
      },
      {
        id: 'rs-journee',
        slug: 'ceremonie_religieuse',
        label: 'Journée religieuse',
        description: 'Programme spirituel sur invitation',
        image: religionSpiritualiteImageUri('journee-religieuse'),
      },
      {
        id: 'rs-rencontre',
        slug: 'ceremonie_religieuse',
        label: 'Rencontre communautaire',
        description: 'Fidèles & invités',
        image: religionSpiritualiteImageUri('rencontre-communautaire'),
      },
    ],
  },
  {
    id: 'business_pro',
    label: 'Business & Professionnel',
    hint: 'Entreprise · Séminaire · Conférence · Formation · Networking · VIP',
    image: businessProfessionnelFamilyImageUri(),
    styleCatalogSlug: 'conference',
    variants: [
      {
        id: 'bp-business',
        slug: 'conference',
        label: 'Business professionnel',
        description: 'Rencontre pro sur invitation',
        image: businessProfessionnelImageUri('business-professionnel'),
      },
      {
        id: 'bp-entreprise',
        slug: 'entreprise',
        label: "Événement d'entreprise",
        description: 'Collaborateurs & invités',
        image: businessProfessionnelImageUri('evenement-entreprise'),
      },
      {
        id: 'bp-forum-entreprise',
        slug: 'entreprise',
        label: "Forum d'entreprise",
        description: 'Entreprises, partenaires & invités',
      },
      {
        id: 'bp-reunion',
        slug: 'entreprise',
        label: 'Réunion',
        description: 'Équipe, partenaires & invités',
      },
      {
        id: 'bp-entretien',
        slug: 'entreprise',
        label: 'Entretien',
        description: 'Rendez-vous sur invitation',
      },
      {
        id: 'bp-seminaire',
        slug: 'seminaire',
        label: 'Séminaire',
        description: 'Participants invités',
        image: businessProfessionnelImageUri('seminaire'),
      },
      {
        id: 'bp-conference',
        slug: 'conference',
        label: 'Conférence professionnelle',
        description: 'Experts & invités sélectionnés',
        image: businessProfessionnelImageUri('conference-professionnelle'),
      },
      {
        id: 'bp-formation',
        slug: 'formation',
        label: 'Formation',
        description: 'Apprenants sur invitation',
        image: businessProfessionnelImageUri('formation'),
      },
      {
        id: 'bp-atelier',
        slug: 'formation',
        label: 'Atelier professionnel',
        description: 'Session pratique restreinte',
        image: businessProfessionnelImageUri('atelier-professionnel'),
      },
      {
        id: 'bp-networking',
        slug: 'networking',
        label: 'Networking',
        description: 'Contacts sélectionnés',
        image: businessProfessionnelImageUri('networking'),
      },
      {
        id: 'bp-vip',
        slug: 'gala_prive',
        label: 'Réunion VIP',
        description: 'Décideurs & partenaires clés',
        image: businessProfessionnelImageUri('reunion-vip'),
      },
      {
        id: 'bp-ag',
        slug: 'conference',
        label: 'Assemblée générale',
        description: 'Membres & invités officiels',
        image: businessProfessionnelImageUri('assemblee-generale'),
      },
    ],
  },
  {
    id: 'education_jeunesse',
    label: 'Éducation & Jeunesse',
    hint: 'Scolaire · Concours · Remise de prix · Forum · Soutenance · Portes ouvertes',
    image: educationJeunesseFamilyImageUri(),
    styleCatalogSlug: 'formation',
    variants: [
      {
        id: 'ej-culturelle',
        slug: 'formation',
        label: 'Journée culturelle scolaire',
        description: 'Élèves & invités',
        image: educationJeunesseImageUri('journee-culturelle'),
      },
      {
        id: 'ej-concours',
        slug: 'formation',
        label: 'Concours',
        description: 'Participants & jury invités',
        image: educationJeunesseImageUri('concours'),
      },
      {
        id: 'ej-prix',
        slug: 'formation',
        label: 'Remise de prix',
        description: 'Lauréats & invités d\'honneur',
        image: educationJeunesseImageUri('remise-prix'),
      },
      {
        id: 'ej-forum',
        slug: 'conference',
        label: 'Forum étudiant',
        description: 'Étudiants & intervenants',
        image: educationJeunesseImageUri('forum-etudiant'),
      },
      {
        id: 'ej-soutenance',
        slug: 'conference',
        label: 'Soutenance',
        description: 'Jury & invités académiques',
        image: educationJeunesseImageUri('soutenance'),
      },
      {
        id: 'ej-universitaire',
        slug: 'conference',
        label: 'Conférence universitaire',
        description: 'Campus sur invitation',
        image: educationJeunesseImageUri('conference'),
      },
      {
        id: 'ej-portes',
        slug: 'formation',
        label: 'Journée portes ouvertes',
        description: 'Visiteurs sur inscription',
        image: educationJeunesseImageUri('portes-ouvertes'),
      },
    ],
  },
  {
    id: 'prestige_prive',
    label: 'Prestige & Privé',
    hint: 'Gala · Dîner · Soirée VIP · Réception · Cocktail · Club · Exclusif',
    image: prestigePriveFamilyImageUri(),
    styleCatalogSlug: 'gala_prive',
    variants: [
      {
        id: 'pp-gala',
        slug: 'gala_prive',
        label: 'Gala privé',
        description: 'Soirée prestige sur invitation',
        image: prestigePriveImageUri('gala-prive'),
      },
      {
        id: 'pp-spectacle',
        slug: 'gala_prive',
        label: 'Spectacle privé',
        description: 'Scène & invités privés',
      },
      {
        id: 'pp-diner',
        slug: 'diner_prive',
        label: 'Dîner privé',
        description: 'Table & convives',
        image: prestigePriveImageUri('diner-prive'),
      },
      {
        id: 'pp-soiree',
        slug: 'gala_prive',
        label: 'Soirée VIP',
        description: 'Invités d\'exception',
        image: prestigePriveImageUri('soiree-vip'),
      },
      {
        id: 'pp-reception',
        slug: 'cocktail_prive',
        label: 'Réception privée',
        description: 'Accueil intimiste',
        image: prestigePriveImageUri('reception-privee'),
      },
      {
        id: 'pp-cocktail',
        slug: 'cocktail_prive',
        label: 'Cocktail privé',
        description: 'Réception standing',
        image: prestigePriveImageUri('cocktail-prive'),
      },
      {
        id: 'pp-club',
        slug: 'gala_prive',
        label: 'Club privé',
        description: 'Membres & invités',
        image: prestigePriveImageUri('club-prive'),
      },
      {
        id: 'pp-exclusif',
        slug: 'gala_prive',
        label: 'Rencontre exclusive',
        description: 'Cercle restreint',
        image: prestigePriveImageUri('rencontre-exclusive'),
      },
    ],
  },
  {
    id: 'associations_communautes',
    label: 'Associations & Communautés',
    hint: 'Réunion · Assemblée · Quartier · ONG · Coopérative · Caritatif',
    image: associationsCommunautesFamilyImageUri(),
    styleCatalogSlug: 'conference',
    variants: [
      {
        id: 'ac-reunion',
        slug: 'conference',
        label: 'Réunion associative',
        description: 'Membres & invités',
        image: associationsCommunautesImageUri('reunion-associative'),
      },
      {
        id: 'ac-assemblee',
        slug: 'conference',
        label: 'Assemblée communautaire',
        description: 'Délibération & participation',
        image: associationsCommunautesImageUri('assemblee-communautaire'),
      },
      {
        id: 'ac-quartier',
        slug: 'conference',
        label: 'Rencontre de quartier',
        description: 'Voisins & acteurs locaux',
        image: associationsCommunautesImageUri('rencontre-quartier'),
      },
      {
        id: 'ac-ong',
        slug: 'entreprise',
        label: 'ONG',
        description: 'Bénévoles & partenaires invités',
        image: associationsCommunautesImageUri('ong'),
      },
      {
        id: 'ac-coop',
        slug: 'entreprise',
        label: 'Coopérative',
        description: 'Membres & invités officiels',
        image: associationsCommunautesImageUri('cooperative'),
      },
      {
        id: 'ac-membres',
        slug: 'conference',
        label: 'Réunion de membres',
        description: 'Gouvernance associative',
        image: associationsCommunautesImageUri('reunion-membres'),
      },
      {
        id: 'ac-caritatif',
        slug: 'conference',
        label: 'Événement caritatif',
        description: 'Donateurs & invités',
        image: associationsCommunautesImageUri('evenement-caritatif'),
      },
    ],
  },
  {
    id: 'culture_tradition',
    label: 'Culture & Tradition',
    hint: 'Tradition · Soirée culturelle · Ressortissants · Patrimoine · Coutume',
    image: cultureTraditionFamilyImageUri(),
    styleCatalogSlug: 'evenement_culturel',
    variants: [
      {
        id: 'ct-tradition',
        slug: 'ceremonie_religieuse',
        label: 'Cérémonie traditionnelle',
        description: 'Rites & communauté',
        image: cultureTraditionImageUri('ceremonie-traditionnelle'),
      },
      {
        id: 'ct-soiree',
        slug: 'evenement_culturel',
        label: 'Soirée culturelle',
        description: 'Arts & invités',
        image: cultureTraditionImageUri('soiree-culturelle'),
      },
      {
        id: 'ct-exposition',
        slug: 'evenement_culturel',
        label: 'Exposition artistique',
        description: 'Œuvres & invités',
      },
      {
        id: 'ct-spectacle',
        slug: 'evenement_culturel',
        label: 'Spectacle théâtral',
        description: 'Scène & invités',
      },
      {
        id: 'ct-ressortissants',
        slug: 'conference',
        label: 'Rencontre des ressortissants',
        description: 'Diaspora & invités',
        image: cultureTraditionImageUri('rencontre-ressortissants'),
      },
      {
        id: 'ct-patrimoine',
        slug: 'evenement_culturel',
        label: 'Journée du patrimoine',
        description: 'Visite & invités',
        image: cultureTraditionImageUri('journee-patrimoine'),
      },
      {
        id: 'ct-coutumier',
        slug: 'ceremonie_religieuse',
        label: 'Événement coutumier',
        description: "Traditions & invités d'honneur",
        image: cultureTraditionImageUri('evenement-coutumier'),
      },
    ],
  },
  {
    id: 'institutionnel_officiel',
    label: 'Institutionnel & Officiel',
    hint: 'Cérémonie · Inauguration · Diplomatique · Administratif · Forum · Réception',
    image: institutionnelOfficielFamilyImageUri(),
    styleCatalogSlug: 'entreprise',
    variants: [
      {
        id: 'io-ceremonie',
        slug: 'conference',
        label: 'Cérémonie officielle',
        description: 'Protocole & invités',
        image: institutionnelOfficielImageUri('ceremonie-officielle'),
      },
      {
        id: 'io-inauguration',
        slug: 'lancement',
        label: 'Inauguration',
        description: 'Lancement institutionnel',
        image: institutionnelOfficielImageUri('inauguration'),
      },
      {
        id: 'io-diplomatique',
        slug: 'conference',
        label: 'Rencontre diplomatique',
        description: 'Délégations invitées',
        image: institutionnelOfficielImageUri('rencontre-diplomatique'),
      },
      {
        id: 'io-admin',
        slug: 'entreprise',
        label: 'Réunion administrative',
        description: 'Agents & invités',
        image: institutionnelOfficielImageUri('reunion-administrative'),
      },
      {
        id: 'io-forum',
        slug: 'conference',
        label: 'Forum institutionnel',
        description: 'Acteurs publics & privés',
        image: institutionnelOfficielImageUri('forum-institutionnel'),
      },
      {
        id: 'io-reception',
        slug: 'cocktail_prive',
        label: 'Réception officielle',
        description: 'Invités protocolaires',
        image: institutionnelOfficielImageUri('reception-officielle'),
      },
    ],
  },
];

export const INVORA_V1_FAMILIES: SubcategoryFamily[] = INVORA_V1_FAMILY_DEFS.map(buildFamily);

export function invoraV1FamiliesForInviter(): SubcategoryFamily[] {
  return INVORA_V1_FAMILIES;
}

export function findV1VariantByLabel(label: string): SubcategoryVariant | undefined {
  const needle = label.trim();
  if (!needle) return undefined;
  for (const family of INVORA_V1_FAMILIES) {
    const found = family.variants.find((v) => v.label === needle);
    if (found) return found;
  }
  return undefined;
}

export function findV1FamilyByLabel(label: string): SubcategoryFamily | undefined {
  const needle = label.trim();
  if (!needle) return undefined;
  return INVORA_V1_FAMILIES.find((family) => family.variants.some((v) => v.label === needle));
}

/**
 * Slug kit visuel — priorise le label (unique) car plusieurs types partagent un slug créatif.
 */
export function styleCatalogSlugFromV1Families(
  slug: CreativeCategorySlug,
  categoryLabel?: string | null,
): CreativeCategorySlug {
  const label = categoryLabel?.trim();
  if (label) {
    const family = findV1FamilyByLabel(label);
    if (family) return family.styleCatalogSlug;
  }
  for (const family of INVORA_V1_FAMILIES) {
    if (family.variants.some((v) => v.slug === slug)) {
      return family.styleCatalogSlug;
    }
  }
  return slug;
}
