/**
 * Tests unitaires — miroir client de la grille INVITER / arrondis VENDRE.
 * Le checkout n'utilise pas ces helpers : le serveur reste la source de vérité.
 * Run: npx tsx apps/mobile/scripts/test-pricing-coherence.ts
 */
import {
  INVORA_CREDIT_PRICING,
  pricePerCreditForQuantity,
  accessCountForBudget,
  totalPriceForCredits,
  FALCON_SCANNER_SEAT_CREDITS,
  FALCON_SCANNER_SEAT_FCFA,
  SECURITY_SCANNER_SEAT_CREDITS,
  SECURITY_SCANNER_SEAT_FCFA,
  scannerSeatTariff,
  creditShortfall,
  creditsRequiredForDistribution,
  inviterBilledCredits,
  BRIEF_ORDER_FEE_FCFA,
  briefBilledCredits,
  scannerSeatQuantity,
  teamBadgeQuantity,
} from '../lib/invora-credits';
import {
  PROFESSIONAL_PACK_FCFA,
  VENDRE_PARTNER_TICKET_FCFA,
  invoraGrossFcfa,
  venueCommissionFcfa,
  venueNetFcfa,
  visitorFeeFcfa,
  visitorTotalFcfa,
} from '../lib/vendre-pricing';
import { inviterCliffHint } from '../lib/inviter-pricing-hints';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const INVITER: Array<[number, number, number]> = [
  [1, 950, 950],
  [15, 950, 14250],
  [16, 900, 14400],
  [17, 900, 15300],
  [30, 900, 27000],
  [31, 875, 27125],
  [99, 875, 86625],
  [100, 870, 87000],
  [150, 870, 130500],
  [151, 865, 130615],
  [300, 865, 259500],
  [301, 863, 259763],
  [500, 863, 431500],
  [501, 862, 431862],
  [1000, 862, 862000],
];

for (const [qty, unit, total] of INVITER) {
  check(`inviter_${qty}_unit`, pricePerCreditForQuantity(qty) === unit);
  check(`inviter_${qty}_total`, totalPriceForCredits(qty) === total);
}

check('budget_20000', accessCountForBudget(20000).count === 22 && accessCountForBudget(20000).totalFcfa === 19800);
check('budget_below_one', accessCountForBudget(500).count === 0);
check('inviter_zero', totalPriceForCredits(0) === 0);
check('inviter_neg', totalPriceForCredits(-8) === 0);
check('inviter_grid_950', INVORA_CREDIT_PRICING[0]?.pricePerCreditFcfa === 950);
check('inviter_grid_862', INVORA_CREDIT_PRICING[6]?.pricePerCreditFcfa === 862);
{
  let rises = true;
  for (let qty = 2; qty <= 600; qty += 1) {
    if (totalPriceForCredits(qty) <= totalPriceForCredits(qty - 1)) rises = false;
  }
  check('inviter_bill_rises', rises);
}
check('inviter_no_old_1250', INVORA_CREDIT_PRICING.every((t) => t.pricePerCreditFcfa !== 1250));

function visitorFee(price: number): number {
  if (!Number.isInteger(price) || price <= 0) return 0;
  return Math.round((price * 10) / 100);
}
function venueCommission(price: number): number {
  if (!Number.isInteger(price) || price <= 0) return 0;
  return 0;
}
function visitorTotal(price: number): number {
  return price <= 0 ? 0 : price + visitorFee(price);
}
function venueNet(price: number): number {
  return price <= 0 ? 0 : price - venueCommission(price);
}
function invoraGross(price: number): number {
  return visitorFee(price);
}

const VENDRE: Array<[number, number, number, number, number, number]> = [
  [0, 0, 0, 0, 0, 0],
  [500, 50, 550, 0, 500, 50],
  [1000, 100, 1100, 0, 1000, 100],
  [2000, 200, 2200, 0, 2000, 200],
  [5000, 500, 5500, 0, 5000, 500],
  [10000, 1000, 11000, 0, 10000, 1000],
  [20000, 2000, 22000, 0, 20000, 2000],
  [50000, 5000, 55000, 0, 50000, 5000],
  [100000, 10000, 110000, 0, 100000, 10000],
  [15, 2, 17, 0, 15, 2],
  [25, 3, 28, 0, 25, 3],
  [12, 1, 13, 0, 12, 1],
  [13, 1, 14, 0, 13, 1],
];

for (const [price, fee, total, venue, net, gross] of VENDRE) {
  check(`vendre_${price}_fee`, visitorFee(price) === fee);
  check(`vendre_${price}_total`, visitorTotal(price) === total);
  check(`vendre_${price}_venue`, venueCommission(price) === venue);
  check(`vendre_${price}_net`, venueNet(price) === net);
  check(`vendre_${price}_gross`, invoraGross(price) === gross);
}

check('no_float_fee', Number.isInteger(visitorFee(15)));
check('no_float_venue', Number.isInteger(venueCommission(13)));

check('pack_pro_free', PROFESSIONAL_PACK_FCFA === 0);
check('partner_ticket_zero', VENDRE_PARTNER_TICKET_FCFA === 0);
check('sec_seat_1000', SECURITY_SCANNER_SEAT_FCFA === 1000 && SECURITY_SCANNER_SEAT_CREDITS === 1);
check('falcon_seat_2000', FALCON_SCANNER_SEAT_FCFA === 2000 && FALCON_SCANNER_SEAT_CREDITS === 1);
check('tariff_event', scannerSeatTariff(false).fcfa === 1000 && scannerSeatTariff(false).credits === 1);
check('tariff_venue', scannerSeatTariff(true).fcfa === 2000 && scannerSeatTariff(true).credits === 1);
check('shortfall_ok', creditShortfall(10, 5) === 0);
check('shortfall_need', creditShortfall(1, 3) === 2);
check('shortfall_zero_wallet', creditShortfall(0, 2) === 2);
check('shortfall_falcon_seat', creditShortfall(0, FALCON_SCANNER_SEAT_CREDITS) === 1);
check('dist_zero', creditsRequiredForDistribution(0) === 0);
check('dist_four', creditsRequiredForDistribution(4) === 4);
check('badge_qty_skips_scanner', teamBadgeQuantity([{ code: 'scanner', quantity: 2 }, { code: 'security', quantity: 3 }]) === 3);
check('scanner_qty', scannerSeatQuantity([{ code: 'scanner', quantity: 2 }, { code: 'security', quantity: 3 }]) === 2);
check('billed_grid_places_and_badges', inviterBilledCredits({ guestPlaces: 10, badgeQty: 5, scannerQty: 2 }).gridUnits === 15);
check('billed_wallet_includes_scanner', inviterBilledCredits({ guestPlaces: 10, badgeQty: 5, scannerQty: 2 }).walletCredits === 17);
check(
  'brief_more_expensive_than_atelier',
  briefBilledCredits({ guestPlaces: 10, badgeQty: 5, scannerQty: 2 }).walletCredits === 27 &&
    briefBilledCredits({ guestPlaces: 10, badgeQty: 5, scannerQty: 2 }).atelierCredits === 17,
);
check('brief_fee_constant', BRIEF_ORDER_FEE_FCFA === 2000);
for (const places of [1, 5, 10, 100]) {
  const row = briefBilledCredits({ guestPlaces: places, badgeQty: 0, scannerQty: 0 });
  check(`brief_${places}_credits`, row.walletCredits === places * 2);
  check(`brief_${places}_fee_once`, row.fixedFeeFcfa === 2000);
  check(
    `brief_${places}_order`,
    row.orderTotalFcfa === totalPriceForCredits(places * 2) + 2000 && row.catalogFcfa === totalPriceForCredits(places * 2),
  );
}
check(
  'brief_fee_not_times_badges',
  briefBilledCredits({ guestPlaces: 5, badgeQty: 4, scannerQty: 2 }).fixedFeeFcfa === 2000 &&
    briefBilledCredits({ guestPlaces: 5, badgeQty: 4, scannerQty: 2 }).walletCredits === 5 * 2 + 4 + 2,
);
check('shortfall_quota_full_seat', creditShortfall(2, FALCON_SCANNER_SEAT_CREDITS) === 0);
check('shortfall_zero_needed', creditShortfall(0, 0) === 0);
check('lib_visitor_1000', visitorFeeFcfa(1000) === 100);
check('lib_venue_1000', venueCommissionFcfa(1000) === 0);
check('lib_net_1000', venueNetFcfa(1000) === 1000);
check('lib_gross_1000', invoraGrossFcfa(1000) === 100);
check('lib_ticket_10000_venue', venueNetFcfa(10000) === 10000 && invoraGrossFcfa(10000) === 1000);
check('lib_ticket_5000_venue', venueNetFcfa(5000) === 5000 && visitorFeeFcfa(5000) === 500);
check('lib_visitor_total_1000', visitorTotalFcfa(1000) === 1100);
check('cliff_100_none', inviterCliffHint(100) == null);
check('cliff_99_none', inviterCliffHint(99) == null);

const failed = cases.filter(([, ok]) => !ok);
for (const [id, ok] of cases) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id}`);
}
if (failed.length > 0) {
  console.error(`\n${failed.length} failed`);
  process.exit(1);
}
console.log(`\n${cases.length} passed`);
