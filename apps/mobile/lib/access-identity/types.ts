/**
 * Types INVORA Access Identity Studio — port fidèle du ZIP officiel
 * (src/components/pass-config.tsx + Pass.tsx). Aucun redesign : uniquement
 * la traduction des tokens visuels et de la structure de données vers RN.
 */

/** 20 profils d'accès du studio officiel — ordre catalogue conservé. */
export type PassType =
  | 'invite'
  | 'famille'
  | 'vip'
  | 'vvip'
  | 'participant'
  | 'presse'
  | 'photographe'
  | 'videaste'
  | 'staff'
  | 'organisation'
  | 'scanner'
  | 'securite'
  | 'benevole'
  | 'technique'
  | 'sponsor'
  | 'partenaire'
  | 'conferencier'
  | 'formateur'
  | 'jury'
  | 'autorite';

/**
 * Jetons de style d'un pass — équivalent de `Config` du ZIP, sans ReactNode
 * (les covers vivent séparément dans `AccessPassCovers.tsx`). Les classes
 * Tailwind `pass-chip` du ZIP sont pré-résolues en couleurs hex/rgba.
 */
export interface AccessPassConfig {
  /** Libellé catalogue (FR) — ex. "VIP", "Bénévole". */
  label: string;
  /** Tier affiché dans le chip du cover — ex. "Very Important". */
  tier: string;
  /** Signature courte affichée au dos du cover. */
  tagline: string;
  /** Dégradé du corps de carte — stops CSS `linear-gradient` convertis en tableau. */
  bgColors: string[];
  /** Couleur de texte principale. */
  fg: string;
  /** Couleur de texte secondaire (labels, rôle). */
  sub: string;
  /** Couleur d'accent (logo, QR ring, pastille "VERIFIED"). */
  accent: string;
  /** Fond du chip tier (résolu depuis la classe Tailwind `bg-*`). */
  chipBg: string;
  /** Couleur du texte du chip (résolu depuis `text-*`). */
  chipFg: string;
  /** Couleur de bordure du chip (résolu depuis `border-*`). */
  chipBorder: string;
  /** Couleur de l'anneau autour du QR. */
  qrRing: string;
  /** Préfixe du numéro de série — ex. "VIP", "STF". */
  serial: string;
  /** Porte / zone d'accès par défaut — utilisée si `live.location` est absent. */
  gate: string;
}

/** Un champ supplémentaire libre affiché sous les infos standard. */
export interface AccessPassExtraField {
  label: string;
  value: string;
}

/**
 * Données live injectées dans le pass — remplace intégralement le texte de
 * démo du ZIP (INVORA SUMMIT '26, dates figées, etc.).
 */
export interface AccessPassLiveFields {
  /** Nom de l'événement — remplace "INVORA SUMMIT '26". */
  eventTitle: string;
  /** Libellé du type d'accès tel que configuré par l'organisateur. */
  accessTypeLabel: string;
  /** Nom complet du titulaire. */
  holderName: string;
  /** Rôle / fonction du titulaire. */
  holderRole: string;
  /** Référence / identifiant unique (numéro de série, billet, badge). */
  reference: string;
  /** Date affichée (ex. "18—21 · 03 · 26"). */
  dateLabel: string;
  /** Heure affichée (ex. "19:00"). */
  timeLabel: string;
  /** Lieu / porte d'accès — remplace le "GATE" statique du ZIP. */
  location: string;
  /** Place retenue — « Table 3 · n° 4 ». Absente tant que l’invité n’a pas choisi. */
  seatLabel?: string | null;
  /** Champs additionnels optionnels (badges, mentions spéciales). */
  extras?: AccessPassExtraField[];
  /** Photo de couverture réelle — remplace l'art SVG de démo si fournie. */
  coverUri?: string | null;
  /** Contenu scanné réel injecté dans le QR (URL de vérification, payload). */
  qrValue?: string | null;
  /** Accent thème surchargé par l'organisateur (sinon `AccessPassConfig.accent`). */
  themeAccent?: string | null;
}
