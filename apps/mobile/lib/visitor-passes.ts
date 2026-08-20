import { classifyVisitorPass, type VisitorPassBucket } from '@/lib/visitor/pass-buckets';
import type { DigitalPass } from '@/types/digital-pass';
import type { WalletAccess } from '@/types/wallet';

/** Entrée in-app du vrai flux invitation (lien → secret + WhatsApp). */
export const VISITOR_CLAIM_HREF = '/public/claim';

export function guestPassBucket(pass: DigitalPass): VisitorPassBucket {
  return classifyVisitorPass({
    status: pass.status,
    startsAt: pass.event.startsAt,
  });
}

export function guestPassesNotInWallet(
  guests: DigitalPass[],
  wallet: WalletAccess[],
): DigitalPass[] {
  const keys = new Set<string>();
  for (const row of wallet) {
    if (row.eventId) keys.add(row.eventId);
    const code = row.accessCode?.trim().toUpperCase();
    if (code) keys.add(code);
    const token = row.publicToken?.trim().toUpperCase();
    if (token) keys.add(token);
  }
  return guests.filter((pass) => {
    if (keys.has(pass.eventId)) return false;
    if (keys.has(pass.reference.trim().toUpperCase())) return false;
    if (keys.has(pass.publicToken.trim().toUpperCase())) return false;
    return true;
  });
}
