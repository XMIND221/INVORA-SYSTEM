import type { ImageSourcePropType } from 'react-native';
import { findV1VariantByLabel } from '@/lib/invora-v1-families';
import { resolveMotherCardAssetUri } from '@/lib/mother-cards/resolve-asset-uri';

/**
 * Couvertures des types d'événements (étape 1, après le choix de l'univers), fournies par le fondateur (déc. 2026).
 * Affichage seulement : le titre est dessiné dans l'image, elle ne devient pas la couverture de l'événement.
 * Seuls les types présents ici sont proposés à la création.
 */
const COVERS: Record<string, ImageSourcePropType> = {
  'ej-prix': require('@/assets/create-covers/types/ej-prix.jpg'),
  'ej-forum': require('@/assets/create-covers/types/ej-forum.jpg'),
  'ej-soutenance': require('@/assets/create-covers/types/ej-soutenance.jpg'),
  'pp-spectacle': require('@/assets/create-covers/types/pp-spectacle.jpg'),
  'pp-gala': require('@/assets/create-covers/types/pp-gala.jpg'),
  'pp-diner': require('@/assets/create-covers/types/pp-diner.jpg'),
  'ac-reunion': require('@/assets/create-covers/types/ac-reunion.jpg'),
  'ac-ong': require('@/assets/create-covers/types/ac-ong.jpg'),
  'ac-membres': require('@/assets/create-covers/types/ac-membres.jpg'),
  'ac-caritatif': require('@/assets/create-covers/types/ac-caritatif.jpg'),
  'ct-soiree': require('@/assets/create-covers/types/ct-soiree.jpg'),
  'ct-tradition': require('@/assets/create-covers/types/ct-tradition.jpg'),
  'ct-exposition': require('@/assets/create-covers/types/ct-exposition.jpg'),
  'ct-spectacle': require('@/assets/create-covers/types/ct-spectacle.jpg'),
  'bp-forum-entreprise': require('@/assets/create-covers/types/bp-forum-entreprise.jpg'),
  'io-ceremonie': require('@/assets/create-covers/types/io-ceremonie.jpg'),
  'fc-anniversaire': require('@/assets/create-covers/types/fc-anniversaire.jpg'),
  'bp-entretien': require('@/assets/create-covers/types/bp-entretien.jpg'),
  'bp-entreprise': require('@/assets/create-covers/types/bp-entreprise.jpg'),
  'bp-seminaire': require('@/assets/create-covers/types/bp-seminaire.jpg'),
  'bp-conference': require('@/assets/create-covers/types/bp-conference.jpg'),
  'bp-reunion': require('@/assets/create-covers/types/bp-reunion.jpg'),
  'rs-ceremonie': require('@/assets/create-covers/types/rs-ceremonie.jpg'),
  'fc-bapteme': require('@/assets/create-covers/types/fc-bapteme.jpg'),
  'fc-communion': require('@/assets/create-covers/types/fc-communion.jpg'),
  'fc-mariage': require('@/assets/create-covers/types/fc-mariage.jpg'),
  'fc-baby-shower': require('@/assets/create-covers/types/fc-baby-shower.jpg'),
  'ej-culturelle': require('@/assets/create-covers/types/ej-culturelle.jpg'),
  'ej-concours': require('@/assets/create-covers/types/ej-concours.jpg'),
};

export function createVariantCover(variantId: string): ImageSourcePropType | undefined {
  return COVERS[variantId];
}


/** Étape 1 de la création : seuls les types retenus par le fondateur sont proposés (déc. 2026). */
export function isCreateVariantOffered(variantId: string): boolean {
  return variantId in COVERS;
}

/** Couverture du type choisi (par son nom), en adresse d'image : sert de fond à l'affiche. */
export function createVariantCoverForLabel(label: string | null | undefined): ImageSourcePropType | undefined {
  if (!label?.trim()) return undefined;
  const v = findV1VariantByLabel(label);
  return v ? COVERS[v.id] : undefined;
}

export function createVariantCoverUriForLabel(label: string | null | undefined): string {
  const mod = createVariantCoverForLabel(label);
  if (mod == null) return '';
  // Selon la plateforme, l'image est un numéro (mobile) ou un objet { uri } (web).
  const uri = resolveMotherCardAssetUri(mod as Parameters<typeof resolveMotherCardAssetUri>[0]);
  if (uri && !uri.startsWith('asset-module:')) return uri;
  // Web : l'adresse de l'image est relative (« /assets/... ») — on la complète avec l'adresse du site.
  const raw =
    typeof mod === 'object' && mod && 'uri' in mod && typeof (mod as { uri?: unknown }).uri === 'string'
      ? (mod as { uri: string }).uri
      : typeof mod === 'string'
        ? mod
        : '';
  if (raw.startsWith('/') && typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${raw}`;
  }
  return uri;
}
