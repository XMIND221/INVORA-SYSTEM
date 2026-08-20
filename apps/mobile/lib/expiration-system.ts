export type ExpirationKind =
  | 'invitation'
  | 'link'
  | 'secret_code'
  | 'ticket'
  | 'access';

export const EXPIRATION_LABEL: Record<ExpirationKind, string> = {
  invitation: 'Invitation expirée',
  link: 'Lien expiré',
  secret_code: 'Code secret expiré',
  ticket: 'Billet expiré',
  access: 'Accès expiré',
};

export const EXPIRATION_USER_MESSAGE: Record<ExpirationKind, string> = {
  invitation: 'La période de réclamation de votre invitation est terminée.',
  link: 'Ce lien sécurisé n\'est plus actif. Demandez une nouvelle Mother Card.',
  secret_code: 'Le code secret de l\'événement a expiré. Contactez l\'organisateur.',
  ticket: 'Ce billet n\'est plus valable pour l\'événement.',
  access: 'La validité de votre accès est terminée.',
};

export const EXPIRATION_ACTION: Record<ExpirationKind, string> = {
  invitation: 'Demander une nouvelle invitation',
  link: 'Demander un nouveau lien',
  secret_code: 'Obtenir un nouveau code',
  ticket: 'Acheter un nouveau billet',
  access: 'Contacter l\'organisateur',
};

export function isExpiredAt(expiresAt: string | null | undefined, now = Date.now()): boolean {
  if (!expiresAt) return false;
  const t = Date.parse(expiresAt);
  return !Number.isNaN(t) && t < now;
}

export function formatExpiresIn(expiresAt: string | null | undefined, now = Date.now()): string | null {
  if (!expiresAt) return null;
  const t = Date.parse(expiresAt);
  if (Number.isNaN(t)) return null;
  const diffMs = t - now;
  if (diffMs <= 0) return 'Expiré';
  const hours = Math.floor(diffMs / 3_600_000);
  if (hours < 24) return `Expire dans ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Expire dans ${days}j`;
}
