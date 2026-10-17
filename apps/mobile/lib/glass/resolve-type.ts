import DATA from '@/lib/glass/cartes-glass.json';
import { packMotherCardCoverUri } from '@/lib/mother-cards/resolve-asset-uri';
import { glassAsset } from '@/lib/glass/assets-map';

type GlassExemple = {
  titre: string;
  organisateur: string;
  date: string;
  heure: string;
  lieu: string;
};

type GlassType = { id: string; label: string; photo?: string; exemple?: GlassExemple };
type GlassFamille = {
  id: string;
  verre: 'nuit' | 'perle';
  teinte: string;
  accent: string;
  badgeInk: string;
  annonce: string;
  alignement: string;
  titre: { police: string; majuscules: boolean; interligne: number };
  types: GlassType[];
  photos: { large: string; tuile: string };
};

const FAMILLES = DATA.familles as GlassFamille[];

export function findGlassType(typeId: string) {
  for (const fam of FAMILLES) {
    const type = fam.types.find((x) => x.id === typeId);
    if (type) return { fam, type };
  }
  const fam = FAMILLES[0]!;
  return { fam, type: fam.types[0]! };
}

export function resolveGlassTypeId(slug?: string | null, label?: string | null): string {
  const lab = label?.trim().toLowerCase();
  if (lab) {
    for (const fam of FAMILLES) {
      const hit = fam.types.find((t) => t.label.toLowerCase() === lab);
      if (hit) return hit.id;
    }
  }
  const key = (slug ?? '').trim().toLowerCase().replace(/_/g, '-');
  if (key) {
    for (const fam of FAMILLES) {
      const hit = fam.types.find((t) => t.id === key);
      if (hit) return hit.id;
    }
  }
  return 'mariage';
}

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Affiche d’exemple du pack (Sarah & Karim, Gala des étoiles, …). */
export function glassSampleEvent(typeId: string): {
  typeId: string;
  titre: string;
  organisateur: string;
  date: string;
  heure: string;
  lieu: string;
  slug: string;
} {
  const { type } = findGlassType(typeId);
  const ex = type.exemple;
  const titre = ex?.titre?.trim() || type.label;
  return {
    typeId: type.id,
    titre,
    organisateur: ex?.organisateur?.trim() || '',
    date: ex?.date?.trim() || '',
    heure: ex?.heure?.trim() || '',
    lieu: ex?.lieu?.trim() || '',
    slug: slugify(titre) || type.id,
  };
}

export function glassTypePhotoUri(typeId: string): string {
  const { fam, type } = findGlassType(typeId);
  const path = type.photo ?? fam.photos.large;
  try {
    return packMotherCardCoverUri(glassAsset(path));
  } catch {
    return '';
  }
}
