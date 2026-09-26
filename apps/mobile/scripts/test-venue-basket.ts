/**
 * Panier lieu : 1 carte / QR par type, sièges = personnes.
 * Run: npx tsx apps/mobile/scripts/test-venue-basket.ts
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { peopleOnVenueTicketLabel, checkoutQuantityHint } from '../lib/buyer-identity';
import { isDuplicateOfferName } from '../lib/venue-offer-names';
import {
  basketCardCount,
  basketLinesFromSeats,
  basketTotalSeats,
  clampSeats,
} from '../lib/venue-basket';
import type { PublicOffer } from '../services/venue-discovery.service';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const mobileRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
function src(rel: string): string {
  return readFileSync(join(mobileRoot, rel), 'utf8');
}

const enfant: PublicOffer = {
  id: 'e',
  name: 'Accès enfant',
  priceFcfa: 100,
  remaining: 50,
  quantity: 50,
} as PublicOffer;
const adulte: PublicOffer = {
  id: 'a',
  name: 'Accès adulte',
  priceFcfa: 150,
  remaining: 50,
  quantity: 50,
} as PublicOffer;

const lines = basketLinesFromSeats([enfant, adulte], { e: 3, a: 2 });
check('two_cards', basketCardCount(lines) === 2);
check('five_seats', basketTotalSeats(lines) === 5);
check('label_3_enfants', peopleOnVenueTicketLabel(3, 'Accès enfant') === '3 enfants');
check('label_2_adultes', peopleOnVenueTicketLabel(2, 'Accès adulte') === '2 adultes');
check('clamp_stock', clampSeats(99, 4) === 4);
check('clamp_zero', clampSeats(0, 10) === 0);
check(
  'dup_name',
  isDuplicateOfferName([{ id: '1', name: 'Accès adulte' }], 'accès  ADULTE') === true,
);
check(
  'dup_exclude',
  isDuplicateOfferName([{ id: '1', name: 'Accès adulte' }], 'Accès adulte', '1') === false,
);
check('hint_cards', checkoutQuantityHint(2).includes('2 cartes'));

const checkout = src('components/visitor/TicketCheckoutWorkspace.tsx');
check(
  'checkout_basket',
  checkout.includes('basketLinesFromSeats') &&
    checkout.includes('lines:') &&
    checkout.includes('Personnes'),
);
check(
  'vitrine_panier',
  src('components/visitor/PublicVenueOffersWorkspace.tsx').includes("etablissement/checkout'") &&
    existsSync(join(mobileRoot, 'app/(tabs)/explorer/etablissement/checkout/index.tsx')),
);
check(
  'lot_screen',
  existsSync(join(mobileRoot, 'app/(tabs)/compte/professionnel/etablissement/offres/lot.tsx')) &&
    src('components/professional/OfferBatchCreateWorkspace.tsx').includes('Créer') &&
    src('components/professional/VenueOffersWorkspace.tsx').includes('Créer un ou plusieurs accès'),
);
check(
  'no_one_person_copy',
  !src('components/professional/VenueOffersWorkspace.tsx').includes('1 carte = 1 personne') &&
    !src('lib/buyer-identity.ts').includes('1 carte = 1 personne = 1 QR'),
);
check(
  'sql_seats',
  src('../../supabase/migrations/20260929000001_venue_basket_seats.sql').includes('seats_count') &&
    src('../../supabase/migrations/20260929000001_venue_basket_seats.sql').includes(
      'initiate_vendre_basket_checkout',
    ) &&
    src('../../supabase/migrations/20260929000001_venue_basket_seats.sql').includes(
      'sold_count = sold_count + v_seats',
    ),
);
check(
  'edge_lines',
  src('../../supabase/functions/ticket-purchase-initiate/index.ts').includes(
    'initiate_vendre_basket_checkout',
  ) && src('../../supabase/functions/ticket-purchase-initiate/index.ts').includes('p_lines'),
);
check(
  'success_cartes',
  src('app/billets/achat/success.tsx').includes('cartes') &&
    !src('app/billets/achat/success.tsx').includes('billets individuels'),
);

const failed = cases.filter(([, ok]) => !ok);
for (const [id, ok] of cases) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id}`);
}
if (failed.length > 0) {
  console.error(`\n${failed.length} failed`);
  process.exit(1);
}
console.log(`\n${cases.length} passed`);
