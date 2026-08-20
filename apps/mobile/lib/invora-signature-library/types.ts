// INVORA — types partagés pour la bibliothèque de cartes d'accès.

export type FormFamily =
  | "vertical" // Pass vertical premium (boarding pass futuriste)
  | "glass" // Carte verre futuriste
  | "media" // Badge média
  | "prestige" // Carte prestige (luxury card)
  | "executive" // Pass exécutif
  | "operational" // Carte opérationnelle
  | "holographic" // Carte holographique
  | "access"; // Carte contrôle accès

export type CardCategory = "access" | "ticket";

export type UniverseId =
  | "business"
  | "gala"
  | "mariage"
  | "bapteme"
  | "concert"
  | "sport"
  | "anniversaire"
  | "ceremonie"
  | "entreprise"
  | "foire"
  | "culturel";

export type Scheme = "dark" | "light";

export interface Universe {
  id: UniverseId;
  label: string;
  mood: string;
  scheme: Scheme;
  /** Couleurs injectées en variables CSS sur la racine de la carte. */
  bg: string; // fond principal (gradient)
  bgSolid: string; // couleur de fond opaque (pour les color-mix)
  surface: string; // couleur de panneau (opaque, utilisée en mix)
  accent: string; // accent primaire
  accent2: string; // accent secondaire
  foil: string; // gradient métallique (foil/holo)
  text: string;
  textMuted: string;
  line: string; // couleur des séparateurs / contours
  glow: string; // rgba pour halos
}

export interface CardSpec {
  key: string;
  label: string;
  family: FormFamily;
  category: CardCategory;
  /** Personnalité : remplace l'accent de l'univers si défini (mélange rôle×event). */
  accentShift?: string;
  zones: string[];
  clearance?: string; // niveau d'habilitation
  tagline?: string;
}

export interface Holder {
  name: string;
  title: string; // intitulé contextuel (société, média, fonction)
  photo?: string;
  uid: string;
  seat?: string; // billetterie : siège/table/loge
  gate?: string;
}

export interface CardModel {
  spec: CardSpec;
  universe: Universe;
  holder?: Holder; // absent => état vide
  eventName: string;
  eventDate: string;
}

export interface CardComponentProps {
  model: CardModel;
  /** Cadre mobile (largeur réduite) pour les variantes Expo / React Native. */
  mobile?: boolean;
}
