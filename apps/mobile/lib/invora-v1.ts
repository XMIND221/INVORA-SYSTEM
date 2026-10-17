import type { ExperienceUniverse } from '@/types/experience-create';

/**
 * INVORA V1 — deux métiers distincts, même app :
 * 1) Mother Cards INVITER — événements privés (invitations, QR, hors Explorer)
 * 2) Établissements publics — vitrine visiteur + billets PayTech (dossier pro)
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
} as const;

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

/** Intégrations. PayTech est le rail de paiement des lieux — pas CinetPay. */
export const INVORA_V1_INTEGRATIONS = {
  supabase: { enabled: true, required: true },
  resend: { enabled: true, required: true },
  termii: { enabled: true, required: true },
  paytech: { enabled: true, required: true },
  cinetpay: { enabled: false, required: false },
  whatsappBusiness: { enabled: true, required: false },
  googleWallet: { enabled: false, required: false },
  appleWallet: { enabled: false, required: false },
} as const;

/** One-shot VENDRE (hors établissement) — différé. Lieux : déjà en production. */
export const INVORA_VENDRE_ROADMAP = {
  live: ['etablissements', 'billets_lieux', 'paytech', 'wallet'] as const,
  deferred: ['evenements_vendre_oneshot', 'sponsors', 'marketplace'] as const,
} as const;
