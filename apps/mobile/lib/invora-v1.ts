import type { ExperienceUniverse } from '@/types/experience-create';

/**
 * INVORA V1 — deux métiers distincts, même app :
 * 1) Mother Cards INVITER — événements privés (invitations, QR, hors Explorer)
 * 2) Établissements publics — vitrine visiteur + billets Bictorys (dossier pro)
 *
 * Le create Mother Card reste INVITER only.
 * Les événements VENDRE one-shot (concert hors lieu) restent hors create.
 * La billetterie des lieux est déjà live — ce n'est pas une roadmap V2.
 */
export const INVORA_V1 = {
  /** Masquer le create VENDRE one-shot. La vitrine établissements reste active. */
  inviterOnly: true,
  activeUniverse: 'inviter' as const satisfies ExperienceUniverse,
  version: '1.0.0',
  /** Vitrine lieux + checkout : produit V1, pas un flag create. */
  venueVitrineLive: true,
  /**
   * Mode visiteur des établissements : reporté.
   * Cette version reste sur les invitations et « Proposez INVORA ».
   */
  venueVisitorLive: false,
} as const;

/** Message du sceau central : le mode visiteur des établissements n’est pas ouvert. */
export const VENUE_VISITOR_LATER =
  'Prochainement. Pour l’instant : vos invitations, et Proposez INVORA.';

/** Cartes, liens et écrans « établissement » : invisibles tant que ce mode n’est pas ouvert. */
export function showEstablishmentSurfaces(): boolean {
  return INVORA_V1.venueVisitorLive;
}

export function isVendreUiEnabled(): boolean {
  return !INVORA_V1.inviterOnly;
}

export function defaultCreateUniverse(): ExperienceUniverse {
  return INVORA_V1.activeUniverse;
}

/** Atelier 6 étapes — composition. */
export const INVORA_V1_CREATE_ROUTE = INVORA_V1.inviterOnly
  ? '/(tabs)/evenements/create/category'
  : '/(tabs)/evenements/create/intent';

/** Intégrations. Bictorys est le rail de paiement, en test tant qu’il n’a pas validé. */
export const INVORA_V1_INTEGRATIONS = {
  supabase: { enabled: true, required: true },
  resend: { enabled: true, required: true },
  termii: { enabled: true, required: true },
  bictorys: { enabled: true, required: true },
  paytech: { enabled: false, required: false },
  cinetpay: { enabled: false, required: false },
  whatsappBusiness: { enabled: true, required: false },
  googleWallet: { enabled: false, required: false },
  appleWallet: { enabled: false, required: false },
} as const;

/** One-shot VENDRE (hors établissement) — différé. Lieux : déjà en production. */
export const INVORA_VENDRE_ROADMAP = {
  live: ['etablissements', 'billets_lieux', 'bictorys', 'wallet'] as const,
  deferred: ['evenements_vendre_oneshot', 'sponsors', 'marketplace'] as const,
} as const;
