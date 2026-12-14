import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Couleurs des boutons de l'espace organisateur (pastille de mode, carrés d'icônes, bouton Profil).
 * L'organisateur choisit sa couleur dans Profil → Apparence ; le choix est gardé sur l'appareil.
 * Aucune n'utilise d'or, de chrome ni de métal. L'espace visiteur garde ses propres couleurs.
 */
export type ButtonPalette = {
  label: string;
  /** Pastille du mode actif (Organisateur / Visiteur). */
  modeOn: string;
  modeOnText: string;
  /** Carrés derrière les icônes. */
  iconTile: string;
  iconTileBorder: string;
  icon: string;
  /** Bouton « Profil » sur la carte sombre. */
  profileBg: string;
  profileBorder: string;
  profileText: string;
};

export const BUTTON_PALETTES = {
  /** Actuel : améthyste et lavande. */
  actuel: {
    label: 'Améthyste (d’origine)',
    modeOn: '#6B5891',
    modeOnText: '#1A1208',
    iconTile: 'rgba(124,104,156,0.12)',
    iconTileBorder: 'rgba(157,136,230,0.35)',
    icon: '#54436F',
    profileBg: 'rgba(128,128,128,0.22)',
    profileBorder: 'transparent',
    profileText: '#F4F1EA',
  },
  /** A — Encre & ivoire : les deux couleurs du logo clair, sobre et intemporel. */
  encre: {
    label: 'Encre & ivoire',
    modeOn: '#F4F1EA',
    modeOnText: '#12151B',
    iconTile: '#12151B',
    iconTileBorder: '#12151B',
    icon: '#F4F1EA',
    profileBg: 'transparent',
    profileBorder: 'rgba(244,241,234,0.45)',
    profileText: '#F4F1EA',
  },
  /** B — Prune profonde : la couleur de l'anneau du logo, foncée et posée, sans lavande. */
  prune: {
    label: 'Prune profonde',
    modeOn: '#4A3B6B',
    modeOnText: '#F4F1EA',
    iconTile: '#E6E1EC',
    iconTileBorder: '#CFC6DB',
    icon: '#3A2F55',
    profileBg: '#4A3B6B',
    profileBorder: '#4A3B6B',
    profileText: '#F4F1EA',
  },
  /** C — Jade & pierre : vert profond, naturel et organique, en contraste avec l'encre. */
  jade: {
    label: 'Jade & pierre',
    modeOn: '#2E6E63',
    modeOnText: '#F4F1EA',
    iconTile: '#DCE8E3',
    iconTileBorder: '#BFD6CD',
    icon: '#245A51',
    profileBg: '#2E6E63',
    profileBorder: '#2E6E63',
    profileText: '#F4F1EA',
  },
  /** D — Bleu nuit : profond et calme, très lisible. */
  bleuNuit: {
    label: 'Bleu nuit',
    modeOn: '#25395C',
    modeOnText: '#F4F1EA',
    iconTile: '#DDE3EC',
    iconTileBorder: '#C3CDDB',
    icon: '#25395C',
    profileBg: '#25395C',
    profileBorder: '#25395C',
    profileText: '#F4F1EA',
  },
  /** E — Ardoise : gris bleuté minéral, très neutre et professionnel. */
  ardoise: {
    label: 'Ardoise',
    modeOn: '#4A5566',
    modeOnText: '#F4F1EA',
    iconTile: '#E1E3E6',
    iconTileBorder: '#C9CDD3',
    icon: '#3A4351',
    profileBg: '#4A5566',
    profileBorder: '#4A5566',
    profileText: '#F4F1EA',
  },
  /** F — Bordeaux : chaud, noble, cérémonial. */
  bordeaux: {
    label: 'Bordeaux',
    modeOn: '#6B2737',
    modeOnText: '#F4F1EA',
    iconTile: '#EEDFE2',
    iconTileBorder: '#DCC2C8',
    icon: '#6B2737',
    profileBg: '#6B2737',
    profileBorder: '#6B2737',
    profileText: '#F4F1EA',
  },
  /** G — Sauge : vert doux et organique, apaisant. */
  sauge: {
    label: 'Sauge',
    modeOn: '#5C6E55',
    modeOnText: '#F4F1EA',
    iconTile: '#E2E8DE',
    iconTileBorder: '#C9D3C3',
    icon: '#46563F',
    profileBg: '#5C6E55',
    profileBorder: '#5C6E55',
    profileText: '#F4F1EA',
  },
  /** H — Ivoire & prune : pastille claire, carrés prune, contraste élégant. */
  ivoirePrune: {
    label: 'Ivoire & prune',
    modeOn: '#F4F1EA',
    modeOnText: '#3A2F55',
    iconTile: '#3A2F55',
    iconTileBorder: '#3A2F55',
    icon: '#F4F1EA',
    profileBg: 'transparent',
    profileBorder: 'rgba(244,241,234,0.45)',
    profileText: '#F4F1EA',
  },
  /** I — Nuit & aurore — Indigo nuit et éclat vert d’aurore : moderne, technologique. */
  aurore: {
    label: 'Nuit & aurore',
    modeOn: '#8EE3CC',
    modeOnText: '#1C2147',
    iconTile: '#1C2147',
    iconTileBorder: '#1C2147',
    icon: '#8EE3CC',
    profileBg: '#1C2147',
    profileBorder: '#8EE3CC',
    profileText: '#BDEBDD',
  },
  /** J — Émeraude royale — Vert émeraude profond et ivoire : luxe discret, joaillerie. */
  emeraude: {
    label: 'Émeraude royale',
    modeOn: '#0E4D45',
    modeOnText: '#F4F1EA',
    iconTile: '#0E4D45',
    iconTileBorder: '#0E4D45',
    icon: '#E8F3EE',
    profileBg: '#0E4D45',
    profileBorder: '#0E4D45',
    profileText: '#F4F1EA',
  },
  /** K — Saphir & glace — Bleu saphir et bleu glacier : net, précieux, lumineux. */
  saphir: {
    label: 'Saphir & glace',
    modeOn: '#1E3576',
    modeOnText: '#E3ECFF',
    iconTile: '#1E3576',
    iconTileBorder: '#1E3576',
    icon: '#A9C4FF',
    profileBg: '#1E3576',
    profileBorder: '#1E3576',
    profileText: '#E3ECFF',
  },
  /** L — Velours prune & menthe — Prune velours et menthe : contraste inattendu, très mode. */
  velours: {
    label: 'Velours prune & menthe',
    modeOn: '#A6EBCD',
    modeOnText: '#2E2142',
    iconTile: '#2E2142',
    iconTileBorder: '#2E2142',
    icon: '#A6EBCD',
    profileBg: '#2E2142',
    profileBorder: '#A6EBCD',
    profileText: '#B8F0D8',
  },
  /** M — Grenat & rose poudré — Grenat profond et rose poudré : chaleureux, couture. */
  rubis: {
    label: 'Grenat & rose poudré',
    modeOn: '#5A1A2E',
    modeOnText: '#F7DCE3',
    iconTile: '#5A1A2E',
    iconTileBorder: '#5A1A2E',
    icon: '#F2B9C8',
    profileBg: '#5A1A2E',
    profileBorder: '#5A1A2E',
    profileText: '#F7DCE3',
  },
  /** N — Encre & lagune — Encre du logo et bleu lagune : la signature africaine, contemporaine. */
  lagune: {
    label: 'Encre & lagune',
    modeOn: '#2D7F86',
    modeOnText: '#F4F1EA',
    iconTile: '#12151B',
    iconTileBorder: '#12151B',
    icon: '#6FD0D4',
    profileBg: 'transparent',
    profileBorder: '#6FD0D4',
    profileText: '#BFEFF0',
  },
} satisfies Record<string, ButtonPalette>;

export type ButtonPaletteId = keyof typeof BUTTON_PALETTES;

export const BUTTON_PALETTE_IDS = Object.keys(BUTTON_PALETTES) as ButtonPaletteId[];

const STORAGE_KEY = 'invora.organizer.buttonPalette';
const DEFAULT_ID: ButtonPaletteId = 'actuel';

let activeId: ButtonPaletteId = DEFAULT_ID;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function isPaletteId(v: unknown): v is ButtonPaletteId {
  return typeof v === 'string' && v in BUTTON_PALETTES;
}

void AsyncStorage.getItem(STORAGE_KEY)
  .then((v) => {
    if (isPaletteId(v) && v !== activeId) {
      activeId = v;
      emit();
    }
  })
  .catch(() => undefined);

export function getButtonPaletteId(): ButtonPaletteId {
  return activeId;
}

export function setButtonPalette(id: ButtonPaletteId): void {
  if (!isPaletteId(id) || id === activeId) return;
  activeId = id;
  emit();
  void AsyncStorage.setItem(STORAGE_KEY, id).catch(() => undefined);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Identifiant de la couleur choisie par l'organisateur. */
export function useButtonPaletteId(): ButtonPaletteId {
  return useSyncExternalStore(subscribe, getButtonPaletteId, getButtonPaletteId);
}
