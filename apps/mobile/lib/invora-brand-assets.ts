import type { ImageSourcePropType } from 'react-native';

/**
 * Assets officiels du kit de marque INVORA.
 * Le mot-symbole reste toujours l’image fournie — jamais une police retapée.
 */
export const INVORA_BRAND = {
  /** Lockup horizontal officiel (symbole + INVORA) — marque dans l’app / accès / pages. */
  logoLockup: require('@/assets/brand/invora-logo-lockup.png') as ImageSourcePropType,
  logoComplet: require('@/assets/brand/invora-logo-complet-transparent.png') as ImageSourcePropType,
  logoCompletBlanc: require('@/assets/brand/invora-logo-complet-blanc.png') as ImageSourcePropType,
  logoCompletNoir: require('@/assets/brand/invora-logo-complet-noir.png') as ImageSourcePropType,
  symbole: require('@/assets/brand/invora-symbole-transparent.png') as ImageSourcePropType,
  symboleBlanc: require('@/assets/brand/invora-symbole-blanc.png') as ImageSourcePropType,
  symboleNoir: require('@/assets/brand/invora-symbole-noir.png') as ImageSourcePropType,
  typographie: require('@/assets/brand/invora-typographie-transparent.png') as ImageSourcePropType,
  /** Sceau — usage ponctuel (QR / legacy). */
  iconeSceau: require('@/assets/brand/invora-icone-sceau.png') as ImageSourcePropType,
  /**
   * Icône app officielle (carré fond noir, symbole + INVORA).
   * Réservé : icône store, splash, opening card — jamais sur Accès ni chrome pages.
   */
  iconeApp: require('@/assets/brand/invora-icone-app.png') as ImageSourcePropType,
  iconeMaster: require('@/assets/brand/invora-icone-master.png') as ImageSourcePropType,
  iconeLockup: require('@/assets/brand/invora-icone-lockup-1024.png') as ImageSourcePropType,
} as const;

/** Palette charte INVORA (07-charte). */
export const INVORA_BRAND_COLORS = {
  orClair: '#FFF0B8',
  or: '#F6DD8B',
  orSignature: '#D9AD42',
  orProfond: '#A67C1E',
  bronze: '#5D4210',
  noir: '#0C0C0F',
  anthracite: '#1C1C1F',
  ivoire: '#E9E6DE',
} as const;
