import type { ImageSourcePropType } from 'react-native';

/**
 * Assets officiels du brand pack INVORA Braise (recolor master → palette app).
 * Le mot-symbole reste toujours l’image fournie — jamais une police retapée.
 */
export const INVORA_BRAND = {
  /** Lockup horizontal Braise (chrome soft pack Mother Cards). */
  logoLockup: require('@/assets/brand/invora-logo-lockup.png') as ImageSourcePropType,
  /** Lockup carte / pass — contraste plein Braise. */
  logoLockupCard: require('@/assets/brand/invora-logo-lockup-card.png') as ImageSourcePropType,
  logoComplet: require('@/assets/brand/invora-logo-complet-transparent.png') as ImageSourcePropType,
  logoCompletBlanc: require('@/assets/brand/invora-logo-complet-blanc.png') as ImageSourcePropType,
  logoCompletNoir: require('@/assets/brand/invora-logo-complet-noir.png') as ImageSourcePropType,
  symbole: require('@/assets/brand/invora-symbole-transparent.png') as ImageSourcePropType,
  /** Faucon carte — contraste plein Braise. */
  symboleCard: require('@/assets/brand/invora-symbole-card.png') as ImageSourcePropType,
  symboleBlanc: require('@/assets/brand/invora-symbole-blanc.png') as ImageSourcePropType,
  symboleNoir: require('@/assets/brand/invora-symbole-noir.png') as ImageSourcePropType,
  typographie: require('@/assets/brand/invora-typographie-transparent.png') as ImageSourcePropType,
  /** Sceau legacy — préférer `symboleCard` pour les nouveaux QR. */
  iconeSceau: require('@/assets/brand/invora-icone-sceau.png') as ImageSourcePropType,
  /**
   * Icône app officielle (carré fond night.950, aigle seul).
   * Réservé : icône store, splash, opening card — jamais sur Accès ni chrome pages.
   */
  iconeApp: require('@/assets/brand/invora-icone-app.png') as ImageSourcePropType,
  iconeMaster: require('@/assets/brand/invora-icone-master.png') as ImageSourcePropType,
  iconeLockup: require('@/assets/brand/invora-icone-lockup-1024.png') as ImageSourcePropType,
  /** Chrome sombre — faucon carte (stand-in tant que le ZIP chrome officiel n’est pas là). */
  logoDarkComplet: require('@/assets/brand/invora-symbole-card.png') as ImageSourcePropType,
  /**
   * Lockup chrome sombre — même faucon, pas le lockup Braise / complet-blanc.
   */
  logoDarkLockup: require('@/assets/brand/invora-symbole-card.png') as ImageSourcePropType,
  symboleDark: require('@/assets/brand/access/vvip/invora-symbole-chrome.png') as ImageSourcePropType,
} as const;

/** Tagline officielle — le mot INVORA reste l’image lockup, jamais tapé. */
export const INVORA_TAGLINE = 'THE NEW ERA OF ACCESS';

/** Palette brand alignée sur INVORA Braise (app) + rampe pack. */
export const INVORA_BRAND_COLORS = {
  /** Fond icône / splash — night.950 */
  iconFond: '#0B0E13',
  night950: '#0B0E13',
  night900: '#10141B',
  /** Ombre profonde du remap logo */
  braiseOmbre: '#74341A',
  braise600: '#C2562A',
  braise500: '#E4703A',
  braise400: '#EE8F5F',
  braise200: '#FAD5C0',
  gold: '#D4AF37',
  goldSoft: '#E8C547',
  warmForeground: '#FFF8EE',
  monoNoir: '#0C0C0F',
  /** Alias historiques (UI chrome) */
  orClair: '#FFF0B8',
  or: '#F6DD8B',
  orSignature: '#D4AF37',
  orProfond: '#A67C1E',
  bronze: '#5D4210',
  noir: '#0C0C0F',
  anthracite: '#1C1C1F',
  ivoire: '#E9E6DE',
} as const;
