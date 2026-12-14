import { coverModuleForLabel } from '@/lib/mother-cards/cover-module';
import { createVariantCoverForLabel } from '@/lib/create-variant-covers';
import {
  EVENT_MEDIA_BUCKET,
  eventMediaPublicUrl,
  isEventMediaStoragePath,
} from '@/services/cover-upload.service';
import {
  motherCardImageSource,
  syncPackImageSource,
  toAbsolutePackUri,
} from '@/lib/mother-cards/resolve-asset-uri';
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import type { OrganizerEventListItem } from '@/services/events.service';
import type { ImageSourcePropType } from 'react-native';

function uriFromPackSource(mod: number): string | null {
  const src = syncPackImageSource(mod);
  if (src && typeof src === 'object' && 'uri' in src && typeof src.uri === 'string') {
    const abs = toAbsolutePackUri(src.uri);
    return /^(file:|https?:|content:)/i.test(abs) ? abs : null;
  }
  return null;
}

/** Cache module Metro → file:// local (Expo Go). */
const localUriByModule = new Map<number, string>();
const inflight = new Map<number, Promise<string | null>>();

const SLUG_LABEL: Record<string, string> = {
  mariage: 'Mariage',
  bapteme: 'Baptême',
  anniversaire: 'Anniversaire',
  baby_shower: 'Baby Shower',
  communion: 'Communion',
  ceremonie_religieuse: 'Cérémonie religieuse',
  conference: 'Conférence religieuse',
  gala_prive: 'Gala privé',
  diner_prive: 'Dîner privé',
  cocktail_prive: 'Cocktail privé',
};

export async function resolveAssetModuleLocalUri(mod: number): Promise<string | null> {
  const hit = localUriByModule.get(mod);
  if (hit) return hit;
  const pending = inflight.get(mod);
  if (pending) return pending;

  const job = (async () => {
    try {
      const syncUri = uriFromPackSource(mod);
      if (syncUri) {
        localUriByModule.set(mod, syncUri);
        return syncUri;
      }
      return null;
    } finally {
      inflight.delete(mod);
    }
  })();

  inflight.set(mod, job);
  return job;
}

export function peekAssetModuleLocalUri(mod: number): string | null {
  return localUriByModule.get(mod) ?? null;
}

/** Couverture enregistrée et téléversée (photo de l'organisateur ou couverture du type choisi). */
function storedUploadedCover(event: OrganizerEventListItem): string | null {
  const raw = event.coverUrl?.trim() ?? '';
  if (!raw) return null;
  if (/^https:\/\//i.test(raw) && raw.includes(`/storage/v1/object/`) && raw.includes(`/${EVENT_MEDIA_BUCKET}/`)) {
    return raw;
  }
  if (isEventMediaStoragePath(raw)) return eventMediaPublicUrl(raw.replace(/^\/+/, ''));
  return null;
}

/** Trouve le module JPG pack pour un événement (label / slug / titre). */
export function packModuleForEvent(event: OrganizerEventListItem): number | null {
  // La couverture réellement enregistrée pour l'événement passe avant toute image de pack.
  if (storedUploadedCover(event)) return null;
  const candidates: string[] = [];

  if (event.categorySlug) {
    const slug = event.categorySlug.trim().toLowerCase();
    if (SLUG_LABEL[slug]) candidates.push(SLUG_LABEL[slug]);
    candidates.push(slug.replace(/_/g, ' '));
  }

  const title = event.title?.trim() ?? '';
  if (title) {
    candidates.push(title);
    const head = title.split(/\s+/)[0];
    if (head) candidates.push(head);
    // "Mariage de X" → tenter "Mariage"
    const ofMatch = /^(Mariage|Baptême|Anniversaire|Communion|Gala|Iftar|Mawlid)\b/i.exec(title);
    if (ofMatch?.[1]) {
      const word = ofMatch[1];
      candidates.push(word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
      if (word.toLowerCase() === 'mariage') candidates.push('Mariage');
      if (word.toLowerCase() === 'bapteme' || word.toLowerCase() === 'baptême') candidates.push('Baptême');
    }
  }

  // Couvertures des types fournies par le fondateur (déc. 2026) avant les anciennes photos de pack.
  for (const c of candidates) {
    const typeCover = createVariantCoverForLabel(c);
    if (typeCover != null) return typeCover as number;
  }

  for (const c of candidates) {
    const mod = coverModuleForLabel(c);
    if (mod != null) return mod;
    const pack = officialMotherCardByLabel(c);
    if (pack?.assetModule != null) return pack.assetModule;
  }

  // Fuzzy: packs dont le category est contenu dans le titre
  const packs = [
    'Mariage',
    'Baptême',
    'Anniversaire',
    'Baby Shower',
    'Communion',
    'Cérémonie religieuse',
    'Gala privé',
  ];
  const lower = title.toLowerCase();
  for (const label of packs) {
    if (lower.includes(label.toLowerCase())) {
      const mod = coverModuleForLabel(label);
      if (mod != null) return mod;
    }
  }

  return null;
}

/**
 * Source instantanée pour la liste :
 * 1. file:// pack déjà matérialisé
 * 2. module pack (number) — remplacé ensuite par file://
 * 3. URI stockée (http / asset-module / file)
 *
 * Préfère le JPG ZIP local quand disponible pour éviter réseau / Expo Go noir.
 */
export function listCoverSourceSync(event: OrganizerEventListItem): ImageSourcePropType | null {
  const packMod = packModuleForEvent(event);
  if (packMod != null) {
    const local = peekAssetModuleLocalUri(packMod);
    if (local) return { uri: local };
    return syncPackImageSource(packMod) ?? packMod;
  }

  const stored = storedUploadedCover(event);
  if (stored) return { uri: stored };
  return motherCardImageSource(event.coverUrl) ?? null;
}

export function listCoverPackModule(event: OrganizerEventListItem): number | null {
  return packModuleForEvent(event);
}
