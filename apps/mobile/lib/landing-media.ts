import type { ImageSourcePropType } from 'react-native';

/** Image affichée tant que la vidéo de fond n'est pas branchée. */
export const LANDING_POSTER: ImageSourcePropType = require('@/assets/landing/landing-poster.png');

/**
 * Vidéo plein écran — décommenter après ajout du fichier :
 * `assets/landing/landing-background.mp4`
 *
 * export const LANDING_VIDEO = require('@/assets/landing/landing-background.mp4');
 */
export const LANDING_VIDEO: number | null = null;

/** Vert bouton principal (maquette landing). */
export const LANDING_PRIMARY_GREEN = '#2F5F47';
