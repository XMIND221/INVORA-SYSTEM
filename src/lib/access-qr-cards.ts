export type AccessQrCardId =
  | 'institution'
  | 'culture'
  | 'associations'
  | 'prestige'
  | 'education'
  | 'business'
  | 'religion'
  | 'famille';

export const ACCESS_QR_CARD_LABEL: Record<AccessQrCardId, string> = {
  institution: 'Institution officielle',
  culture: 'Culture & Tradition',
  associations: 'Associations & Communautaires',
  prestige: 'Prestige Privé',
  education: 'Éducation & Jeunesse',
  business: 'Business Professionnel',
  religion: 'Religion & Spiritualité',
  famille: 'Famille Célébration',
};

const LABELS_BY_CARD: Record<AccessQrCardId, string[]> = {
  famille: [
    'Mariage',
    'Baptême',
    'Anniversaire',
    'Baby Shower',
    'Communion',
    'Famille & Célébrations',
  ],
  religion: [
    'Cérémonie religieuse',
    'Conférence religieuse',
    'Veillée de prières',
    'Retraite spirituelle',
    'Mawlid',
    'Iftar',
    'Journée religieuse',
    'Rencontre communautaire',
    'Religion & Spiritualité',
  ],
  business: [
    'Business professionnel',
    "Événement d'entreprise",
    'Séminaire',
    'Conférence professionnelle',
    'Formation',
    'Atelier professionnel',
    'Networking',
    'Réunion VIP',
    'Assemblée générale',
    'Business & Professionnel',
  ],
  education: [
    'Journée culturelle scolaire',
    'Concours',
    'Remise de prix',
    'Forum étudiant',
    'Soutenance',
    'Conférence universitaire',
    'Journée portes ouvertes',
    'Éducation & Jeunesse',
  ],
  prestige: [
    'Gala privé',
    'Dîner privé',
    'Soirée VIP',
    'Réception privée',
    'Cocktail privé',
    'Club privé',
    'Rencontre exclusive',
    'Prestige & Privé',
  ],
  associations: [
    'Réunion associative',
    'Assemblée communautaire',
    'Rencontre de quartier',
    'ONG',
    'Coopérative',
    'Réunion de membres',
    'Événement caritatif',
    'Associations & Communautés',
  ],
  culture: [
    'Cérémonie traditionnelle',
    'Soirée culturelle',
    'Rencontre des ressortissants',
    'Journée du patrimoine',
    'Événement coutumier',
    'Culture & Tradition',
  ],
  institution: [
    'Cérémonie officielle',
    'Inauguration',
    'Rencontre diplomatique',
    'Réunion administrative',
    'Forum institutionnel',
    'Réception officielle',
    'Institutionnel & Officiel',
  ],
};

const SLUG_TO_CARD: Record<string, AccessQrCardId> = {
  mariage: 'famille',
  bapteme: 'famille',
  anniversaire: 'famille',
  ceremonie_religieuse: 'religion',
  entreprise: 'business',
  seminaire: 'business',
  conference: 'business',
  networking: 'business',
  formation: 'education',
  gala: 'prestige',
  gala_prive: 'prestige',
  diner_prive: 'prestige',
  cocktail_prive: 'prestige',
  soiree_payante: 'prestige',
  evenement_culturel: 'culture',
  concert: 'culture',
  festival: 'culture',
  spectacle: 'culture',
  exposition: 'culture',
  lancement: 'institution',
};

function norm(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function cardIdForNeedle(needle?: string | null): AccessQrCardId | null {
  const n = norm(needle ?? '');
  if (!n) return null;
  for (const [cardId, labels] of Object.entries(LABELS_BY_CARD) as [AccessQrCardId, string[]][]) {
    if (labels.some((lbl) => norm(lbl) === n)) {
      return cardId;
    }
  }
  for (const [cardId, labels] of Object.entries(LABELS_BY_CARD) as [AccessQrCardId, string[]][]) {
    if (labels.some((lbl) => n.includes(norm(lbl)))) {
      return cardId;
    }
  }
  return null;
}

export function accessQrCardForWeb(params: {
  categoryLabel?: string | null;
  categorySlug?: string | null;
  title?: string | null;
}): {
  id: AccessQrCardId;
  label: string;
  frontSrc: string;
  backSrc: string;
} {
  const slugKey = (params.categorySlug ?? '').trim().toLowerCase();
  const id: AccessQrCardId =
    cardIdForNeedle(params.categoryLabel) ??
    cardIdForNeedle(params.title) ??
    SLUG_TO_CARD[slugKey] ??
    'famille';

  return {
    id,
    label: ACCESS_QR_CARD_LABEL[id],
    frontSrc: `/access-qr-cards/${id}-recto.png`,
    backSrc: `/access-qr-cards/${id}-verso.png`,
  };
}

export function inviteLineForWeb(slug?: string | null, label?: string | null): string {
  const lines: Record<string, string> = {
    mariage: 'Vous êtes invité au mariage',
    bapteme: 'Vous êtes invité au baptême',
    anniversaire: 'Vous êtes invité à l’anniversaire',
    ceremonie_religieuse: 'Vous êtes invité à la cérémonie',
    concert: 'Vous êtes invité au concert',
    festival: 'Vous êtes invité au festival',
    spectacle: 'Vous êtes invité au spectacle',
    showcase: 'Vous êtes invité au showcase',
    projection: 'Vous êtes invité à la projection',
    conference: 'Vous êtes invité à la conférence',
    seminaire: 'Vous êtes invité au séminaire',
    formation: 'Vous êtes invité à la formation',
    networking: 'Vous êtes invité à la rencontre',
    gala: 'Vous êtes invité au gala',
    gala_prive: 'Vous êtes invité au gala',
    diner_prive: 'Vous êtes invité au dîner',
    cocktail_prive: 'Vous êtes invité au cocktail',
    soiree_payante: 'Vous êtes invité à la soirée',
    sport: 'Vous êtes invité à la rencontre',
    exposition: 'Vous êtes invité à l’exposition',
    foire: 'Vous êtes invité à la foire',
    lancement: 'Vous êtes invité au lancement',
    entreprise: 'Vous êtes invité à l’événement',
    evenement_culturel: 'Vous êtes invité à l’événement',
  };
  const key = (slug ?? '').trim().toLowerCase();
  if (key && lines[key]) return lines[key]!;
  const lbl = (label ?? '').trim();
  return lbl ? `Vous êtes invité · ${lbl}` : 'Vous êtes invité';
}

export type WebCreateMeta = {
  categoryLabel?: string;
  categorySlug?: string;
  subtitle?: string;
  organizer?: string;
  celebrant1?: string;
  celebrant2?: string;
  guestNotes?: string;
};

export function parseWebCreateMeta(description?: string | null): WebCreateMeta {
  const meta: WebCreateMeta = {};
  if (!description?.trim()) return meta;
  for (const match of description.matchAll(/\[([a-z_]+):([^\]]*)\]/gi)) {
    const key = String(match[1] ?? '').toLowerCase();
    const value = String(match[2] ?? '').trim();
    if (!value) continue;
    switch (key) {
      case 'category_label':
        meta.categoryLabel = value;
        break;
      case 'category_slug':
        meta.categorySlug = value;
        break;
      case 'subtitle':
        meta.subtitle = value;
        break;
      case 'organizer':
        meta.organizer = value;
        break;
      case 'celebrant1':
        meta.celebrant1 = value;
        break;
      case 'celebrant2':
        meta.celebrant2 = value;
        break;
      case 'guest_notes':
        meta.guestNotes = value;
        break;
      default:
        break;
    }
  }
  if (!meta.categoryLabel) {
    const legacy = description
      .split('\n')
      .map((line) => line.trim())
      .find((line) => /^\[[^\]:]+\]$/.test(line));
    if (legacy) meta.categoryLabel = legacy.slice(1, -1);
  }
  return meta;
}
