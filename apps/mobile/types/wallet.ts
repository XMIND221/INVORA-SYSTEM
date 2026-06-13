import type { InvoraAccess } from '@invora-types/access';

/** Champs enrichis côté mobile (couverture, organisateur). */
export type WalletAccess = InvoraAccess & {
  eventCoverUrl?: string;
  organizerName?: string;
};
