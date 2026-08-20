import { guestPassBucket, guestPassesNotInWallet } from '../lib/visitor-passes';
import type { DigitalPass } from '../types/digital-pass';
import type { WalletAccess } from '../types/wallet';

const guest: DigitalPass = {
  passId: 'p1',
  eventId: 'e2',
  reference: 'ABC12',
  passType: 'INVITATION',
  signature: 'sig',
  status: 'active',
  qrPayload: 'qr',
  publicToken: 'tok',
  sourceKind: 'invitation',
  holderName: 'Fatou',
  accessTypeLabel: 'Standard',
  event: {
    title: 'Anniv',
    startsAt: '2099-08-22T21:00:00.000Z',
    endsAt: null,
    location: 'Dakar',
    coverUrl: null,
    organizerName: 'Awa',
  },
};

const wallet = [{ eventId: 'e2', accessCode: 'ABC12', publicToken: 'tok' } as WalletAccess];

const cases: [string, boolean][] = [];
cases.push(['dedupe by event', guestPassesNotInWallet([guest], wallet).length === 0]);
cases.push(['keep when other event', guestPassesNotInWallet([guest], [{ eventId: 'other' } as WalletAccess]).length === 1]);
cases.push(['future guest is upcoming', guestPassBucket(guest) === 'upcoming']);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
