/**
 * Réservation visiteur : nom acheteur, 1 carte = 1 personne, snapshot ticket.
 * Run: npx tsx scripts/test-buyer-reservation.ts
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkoutQuantityHint,
  composeBuyerHolderName,
  peopleOnVenueTicketLabel,
  reservationPassDateIso,
  splitBuyerName,
  ticketPricePassLabel,
} from '../lib/buyer-identity';
import { venueOfferCatalog } from '../lib/venue-visitor-pass/access-names.ts';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const mobileRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
function src(rel: string): string {
  return readFileSync(join(mobileRoot, rel), 'utf8');
}

check(
  'split_full',
  splitBuyerName('Awa Diop Fall').firstName === 'Awa' &&
    splitBuyerName('Awa Diop Fall').lastName === 'Diop Fall',
);
check('split_one', splitBuyerName('Awa').lastName === '');
check('split_spaces', splitBuyerName('  Awa   Diop  ').lastName === 'Diop');
check('compose', composeBuyerHolderName('Awa', 'Diop') === 'Awa Diop');
check('compose_fallback', composeBuyerHolderName('', '', 'Fatou') === 'Fatou');
check('people_one', peopleOnVenueTicketLabel() === '1 adulte');
check('people_enfants', peopleOnVenueTicketLabel(3, 'Accès enfant') === '3 enfants');
check('people_adultes', peopleOnVenueTicketLabel(2, 'Accès adulte') === '2 adultes');
check('people_vip', peopleOnVenueTicketLabel(2, 'VIP') === '2 · VIP');
check('qty_hint_one', checkoutQuantityHint(1).includes('1 carte'));
check('qty_hint_n', checkoutQuantityHint(3).includes('3 cartes'));
check(
  'date_prefers_valid',
  reservationPassDateIso({
    validFrom: '2026-04-01T10:00:00Z',
    saleStartsAt: '2026-03-01T10:00:00Z',
    eventStartsAt: '2026-05-01T10:00:00Z',
  }) === '2026-04-01T10:00:00Z',
);
check('date_empty', reservationPassDateIso({}) == null);
check('price_free', ticketPricePassLabel(0) === 'ENTRÉE LIBRE');
check('price_paid', ticketPricePassLabel(1500) === '1500 FCFA');

const catalog = venueOfferCatalog('musee');
check('catalog_adulte', catalog.some((o) => o.code === 'adulte'));
check('catalog_lieu', catalog.some((o) => o.label === 'Laissez-passer nocturne'));

const fromWallet = src('lib/venue-visitor-pass/from-wallet.ts');
check(
  'wallet_uses_price',
  fromWallet.includes('ticketPricePassLabel') && fromWallet.includes('composeBuyerHolderName'),
);
check('wallet_people_one', fromWallet.includes('peopleOnVenueTicketLabel(access.seatsCount'));
check('wallet_conditions_extra', fromWallet.includes("label: 'CONDITIONS'"));

check(
  'checkout_wires',
  src('components/visitor/TicketCheckoutWorkspace.tsx').includes('saveCheckoutBuyerProfile') &&
    src('components/visitor/TicketCheckoutWorkspace.tsx').includes('checkoutQuantityHint') &&
    src('components/visitor/TicketCheckoutWorkspace.tsx').includes('peopleOnVenueTicketLabel') &&
    src('components/visitor/TicketCheckoutWorkspace.tsx').includes('snapToInterval'),
);
check(
  'vitrine_cta_billets',
  src('components/visitor/PublicVenueOffersWorkspace.tsx').includes('Voir les billets disponibles'),
);
check(
  'offer_catalog_ui',
  src('components/professional/OfferCreateForm.tsx').includes('venueOfferCatalog') &&
    src('components/professional/OfferCreateForm.tsx').includes("holderName: 'Visiteur'"),
);
check(
  'sql_full_name',
  src('../../supabase/migrations/20260928000001_ticket_buyer_full_name.sql').includes(
    'buyer_last_name',
  ) &&
    src('../../supabase/migrations/20260928000001_ticket_buyer_full_name.sql').includes(
      'split_buyer_display_name',
    ),
);
check(
  'wallet_enrich',
  src('services/wallet.service.ts').includes('ticketPriceFcfa') &&
    src('services/wallet.service.ts').includes('buyer_last_name'),
);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
