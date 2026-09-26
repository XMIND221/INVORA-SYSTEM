import type { InvoraIconName } from '@/lib/invora-icon-registry';
import type { ScannerDisplayStatus } from '@invora-types/scanner';

/** Codes d'erreur produit — écrans dédiés avec action corrective. */
export type ProductErrorCode =
  | 'qr_already_used'
  | 'qr_invalid'
  | 'ticket_cancelled'
  | 'ticket_refunded'
  | 'phone_not_found'
  | 'secret_code_invalid'
  | 'access_expired'
  | 'link_expired'
  | 'link_invalid'
  | 'invitation_expired'
  | 'ticket_expired'
  | 'access_blocked'
  | 'duplicate_claim'
  | 'service_unavailable'
  | 'insufficient_credits';

export type ProductErrorDef = {
  code: ProductErrorCode;
  icon: InvoraIconName;
  title: string;
  message: string;
  actionLabel: string;
  actionHint: string;
};

export const PRODUCT_ERRORS: Record<ProductErrorCode, ProductErrorDef> = {
  qr_already_used: {
    code: 'qr_already_used',
    icon: 'refresh-circle',
    title: 'QR déjà utilisé',
    message: 'Cet accès a déjà été scanné. Chaque QR est à usage unique.',
    actionLabel: 'Scanner un autre code',
    actionHint: "Demandez à l'invité de présenter son QR à l'écran.",
  },
  qr_invalid: {
    code: 'qr_invalid',
    icon: 'scanner',
    title: 'QR invalide',
    message: 'Ce code ne correspond à aucun accès actif pour cet événement.',
    actionLabel: 'Réessayer',
    actionHint: 'Vérifiez la luminosité et le cadrage du QR.',
  },
  ticket_cancelled: {
    code: 'ticket_cancelled',
    icon: 'ticket',
    title: 'Billet annulé',
    message: 'Ce billet a été annulé et ne peut plus être utilisé.',
    actionLabel: 'Contacter le support',
    actionHint: "Demandez une réémission si c'est une erreur.",
  },
  ticket_refunded: {
    code: 'ticket_refunded',
    icon: 'cash',
    title: 'Billet remboursé',
    message: 'Accès révoqué après remboursement.',
    actionLabel: 'Scanner un autre',
    actionHint: 'Le billet doit être racheté pour accéder.',
  },
  phone_not_found: {
    code: 'phone_not_found',
    icon: 'person',
    title: 'Numéro introuvable',
    message:
      'Ce n’est pas le WhatsApp que l’organisateur a enregistré pour vous. Vous n’avez pas besoin d’un compte INVORA.\n\nDemandez-lui le numéro exact, au format +221…',
    actionLabel: 'Réessayer',
    actionHint: 'Même numéro que sur la liste d’invités, format +221.',
  },
  secret_code_invalid: {
    code: 'secret_code_invalid',
    icon: 'key',
    title: 'Code secret invalide',
    message: 'Le code saisi ne correspond pas à cet événement.',
    actionLabel: 'Réessayer',
    actionHint: 'Le code est dans le message WhatsApp de l\'organisateur.',
  },
  access_expired: {
    code: 'access_expired',
    icon: 'time',
    title: 'Accès expiré',
    message: 'La fenêtre de validité de cet accès est dépassée.',
    actionLabel: 'Contacter l\'organisateur',
    actionHint: 'Une réactivation peut être possible.',
  },
  link_expired: {
    code: 'link_expired',
    icon: 'time',
    title: 'Lien expiré',
    message: 'Ce lien d\'invitation n\'est plus actif.',
    actionLabel: 'Demander un nouveau lien',
    actionHint: 'Contactez l\'organisateur de l\'événement.',
  },
  link_invalid: {
    code: 'link_invalid',
    icon: 'scanner',
    title: 'Lien non reconnu',
    message: 'Ce n’est pas un lien INVORA. Collez le lien reçu, le nom de l’événement, ou un code LIEU.',
    actionLabel: 'Réessayer',
    actionHint: 'Le lien ressemble à …/i/nom-de-levenement.',
  },
  invitation_expired: {
    code: 'invitation_expired',
    icon: 'mail',
    title: 'Invitation expirée',
    message: 'Cette invitation n\'est plus valable.',
    actionLabel: 'Demander une nouvelle invitation',
    actionHint: 'L\'organisateur peut renvoyer l\'invitation WhatsApp.',
  },
  ticket_expired: {
    code: 'ticket_expired',
    icon: 'ticket',
    title: 'Billet expiré',
    message: 'La date limite d\'utilisation de ce billet est passée.',
    actionLabel: 'Acheter un nouveau billet',
    actionHint: 'Consultez la billetterie publique.',
  },
  access_blocked: {
    code: 'access_blocked',
    icon: 'lock-closed',
    title: 'Accès bloqué',
    message: 'Cet accès a été désactivé par l\'organisateur.',
    actionLabel: 'Contacter l\'organisateur',
    actionHint: 'Vérifiez auprès du staff sur place.',
  },
  duplicate_claim: {
    code: 'duplicate_claim',
    icon: 'alert-circle',
    title: 'Carte déjà récupérée',
    message: 'Cette carte a déjà été récupérée. Ouvrez-la sur le téléphone d’origine.',
    actionLabel: 'Compris',
    actionHint: 'Si vous avez changé de téléphone, demandez à l’organisateur d’autoriser une nouvelle récupération.',
  },
  service_unavailable: {
    code: 'service_unavailable',
    icon: 'refresh-circle',
    title: 'Service indisponible',
    message: 'Impossible de charger l\'invitation pour le moment.',
    actionLabel: 'Réessayer',
    actionHint: 'Vérifiez votre connexion et réessayez.',
  },
  insufficient_credits: {
    code: 'insufficient_credits',
    icon: 'wallet',
    title: 'Crédits insuffisants',
    message:
      'L’organisateur n’a plus de crédits disponibles pour générer cette carte. Demandez-lui de recharger, puis réessayez.',
    actionLabel: 'Réessayer',
    actionHint: 'L’organisateur recharge dans Compte → Crédits, puis vous rouvrez le lien.',
  },
};

export function getProductError(code: ProductErrorCode): ProductErrorDef {
  return PRODUCT_ERRORS[code];
}

export function productErrorFromClaimReason(reason?: string): ProductErrorCode {
  switch (reason) {
    case 'already_claimed':
    case 'already_claimed_other_device':
      return 'duplicate_claim';
    case 'invalid_secret':
      return 'secret_code_invalid';
    case 'expired':
      return 'invitation_expired';
    case 'link_expired':
      return 'link_expired';
    case 'link_invalid':
    case 'not_found':
    case 'invalid_reference':
      return 'link_invalid';
    case 'rate_limited':
    case 'missing_device_id':
      return 'service_unavailable';
    case 'insufficient_credits':
      return 'insufficient_credits';
    case 'not_registered':
    case 'phone_not_found':
    case 'invalid_phone':
      return 'phone_not_found';
    default:
      return 'secret_code_invalid';
  }
}

export function productErrorFromPassLookup(error?: string | null): ProductErrorCode {
  const msg = (error ?? '').toLowerCase();
  if (msg.includes('already_claimed')) return 'duplicate_claim';
  if (msg.includes('invalid_reference') || msg.includes('not_found')) return 'qr_invalid';
  if (msg.includes('pass_cancelled') || msg.includes('cancelled')) return 'ticket_cancelled';
  if (msg.includes('expired')) return 'invitation_expired';
  if (msg.includes('pass_fetch_failed') || msg.includes('network')) return 'service_unavailable';
  return 'qr_invalid';
}

export function productErrorFromScannerStatus(status: ScannerDisplayStatus): ProductErrorCode {
  switch (status) {
    case 'USED':
      return 'qr_already_used';
    case 'EXPIRED':
      return 'access_expired';
    case 'CANCELLED':
      return 'ticket_cancelled';
    case 'REFUNDED':
      return 'ticket_refunded';
    case 'BLOCKED':
      return 'access_blocked';
    case 'UNKNOWN':
    default:
      return 'qr_invalid';
  }
}

export function scannerStatusIcon(status: ScannerDisplayStatus): InvoraIconName {
  switch (status) {
    case 'VALID':
      return 'checkmark-circle';
    case 'USED':
    case 'BLOCKED':
      return 'alert-circle';
    case 'EXPIRED':
    case 'CANCELLED':
    case 'REFUNDED':
      return 'time';
    default:
      return 'scan-ring';
  }
}
