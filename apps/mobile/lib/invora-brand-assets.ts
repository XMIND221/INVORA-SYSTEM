import type { ImageSourcePropType } from 'react-native';

/**
 * Assets officiels du brand pack INVORA Braise (recolor master → palette app).
 * Le mot-symbole reste toujours l’image fournie — jamais une police retapée.
 */
export const INVORA_BRAND = {
  /*
   * Logo final INVORA (décembre 2026) — fichiers officiels du fondateur.
   * « encre » = encre #12151B + anneau améthyste (fonds clairs, espace organisateur).
   * « nuit » = logo en or sur fond sombre (espace visiteur). L'or est réservé au logo.
   */
  logoLockup: require('@/assets/brand/final/invora-horizontal-encre.png') as ImageSourcePropType,
  logoLockupCard: require('@/assets/brand/final/invora-horizontal-nuit.png') as ImageSourcePropType,
  venueLockup: require('@/assets/brand/final/invora-horizontal-nuit.png') as ImageSourcePropType,
  logoComplet: require('@/assets/brand/final/invora-horizontal-encre.png') as ImageSourcePropType,
  logoCompletBlanc: require('@/assets/brand/final/invora-horizontal-nuit.png') as ImageSourcePropType,
  logoCompletNoir: require('@/assets/brand/final/invora-horizontal-encre.png') as ImageSourcePropType,
  logoVerticalEncre: require('@/assets/brand/final/invora-vertical-encre.png') as ImageSourcePropType,
  logoVerticalNuit: require('@/assets/brand/final/invora-vertical-nuit.png') as ImageSourcePropType,
  /** Symbole pour fond sombre (or). */
  symbole: require('@/assets/brand/final/invora-symbole-nuit.png') as ImageSourcePropType,
  symboleCard: require('@/assets/brand/final/invora-symbole-nuit.png') as ImageSourcePropType,
  /** Symbole blanc uni — à teinter avec tintColor. */
  symboleBlanc: require('@/assets/brand/final/invora-symbole-blanc.png') as ImageSourcePropType,
  /** Symbole encre + anneau améthyste (fond clair). */
  symboleNoir: require('@/assets/brand/final/invora-symbole-encre.png') as ImageSourcePropType,
  /** Mot INVORA seul (encre, fond clair). */
  typographie: require('@/assets/brand/final/invora-typo-encre.png') as ImageSourcePropType,
  typographieNuit: require('@/assets/brand/final/invora-typo-nuit.png') as ImageSourcePropType,
  iconeSceau: require('@/assets/brand/final/invora-symbole-nuit.png') as ImageSourcePropType,
  /** Icône app officielle — réservée store, splash, ouverture. */
  iconeApp: require('@/assets/brand/final/invora-icone-app.png') as ImageSourcePropType,
  iconeMaster: require('@/assets/brand/final/invora-icone-app.png') as ImageSourcePropType,
  iconeLockup: require('@/assets/brand/final/invora-icone-app.png') as ImageSourcePropType,
  logoDarkComplet: require('@/assets/brand/final/invora-horizontal-nuit.png') as ImageSourcePropType,
  logoDarkLockup: require('@/assets/brand/final/invora-horizontal-nuit.png') as ImageSourcePropType,
  symboleDark: require('@/assets/brand/final/invora-symbole-nuit.png') as ImageSourcePropType,
} as const;

/** Tagline officielle — le mot INVORA reste l’image lockup, jamais tapé. */
export const INVORA_TAGLINE = 'THE NEW ERA OF DIGITAL ACCESS';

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
  /** Plus d'or : alias historiques redirigés vers l'améthyste. */
  gold: '#7C689C',
  goldSoft: '#B9A6F7',
  encre: '#12151B',
  amethyste: '#7C689C',
  lavande: '#B9A6F7',
  warmForeground: '#FFF8EE',
  monoNoir: '#0C0C0F',
  /** Alias historiques (UI chrome) */
  orClair: '#E9E3F7',
  or: '#B9A6F7',
  orSignature: '#7C689C',
  orProfond: '#5E4B85',
  bronze: '#3A2F55',
  noir: '#0C0C0F',
  anthracite: '#1C1C1F',
  ivoire: '#E9E6DE',
} as const;
