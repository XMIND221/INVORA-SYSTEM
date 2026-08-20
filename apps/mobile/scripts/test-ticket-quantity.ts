/**
 * Tests Phase 7 — quantité / libellés / Wallet indexes.
 * Run: npx tsx scripts/test-ticket-quantity.ts
 */
import { writeFileSync } from 'node:fs';
import {
  annotateWalletTicketIndexes,
  canIncrementCheckoutQuantity,
  checkoutPurchaseCtaLabel,
  clampCheckoutQuantity,
  formatWalletTicketBadge,
  previewUnitTimesQuantity,
  purchaseSuccessCopy,
  validateCheckoutQuantityInput,
} from '../lib/ticket-quantity';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

check('1_qty1', clampCheckoutQuantity(1, 10) === 1);
check('2_qty2', clampCheckoutQuantity(2, 10) === 2);
check('3_qty5', clampCheckoutQuantity(5, null) === 5);
check('4_qty_max_stock', clampCheckoutQuantity(11, 10) === 10);
check('5_qty0', clampCheckoutQuantity(0, 5) === 1);
check('6_qty_neg', clampCheckoutQuantity(-3, 5) === 1);
check('7_above_stock', !validateCheckoutQuantityInput(6, 5).ok);
check('8_stock_limited', canIncrementCheckoutQuantity(5, 5) === false);
check('9_unlimited_cap', clampCheckoutQuantity(50, null) === 20);
check('10_total', previewUnitTimesQuantity(5000, 4) === 20000);
check('11_server_preview', previewUnitTimesQuantity(5000, 1) === 5000);

check('12_cta_free_multi', checkoutPurchaseCtaLabel({ quantity: 5, free: true }).includes('5'));
check('13_cta_paid_multi', checkoutPurchaseCtaLabel({ quantity: 4, free: false }) === 'Acheter 4 billets');
check('13b_cta_one', checkoutPurchaseCtaLabel({ quantity: 1, free: false }) === 'Acheter 1 billet');

const paid = purchaseSuccessCopy({ quantity: 4, paid: true, hasToken: true });
check('14_success_plural', paid.body.includes('4 billets'));
const one = purchaseSuccessCopy({ quantity: 1, paid: true, hasToken: true });
check('29_qty1_compat', one.body.includes('Votre billet'));

const annotated = annotateWalletTicketIndexes([
  {
    accessId: 'a',
    eventId: 'e1',
    passKind: 'ticket',
    createdAt: '2026-01-01T10:00:00Z',
  },
  {
    accessId: 'b',
    eventId: 'e1',
    passKind: 'ticket',
    createdAt: '2026-01-01T10:01:00Z',
  },
  {
    accessId: 'c',
    eventId: 'e2',
    passKind: 'ticket',
    createdAt: '2026-01-01T10:00:00Z',
  },
]);
check('17_indexes', annotated[0]?.ticketIndex === 1 && annotated[1]?.ticketIndex === 2);
check('18_single_null', annotated[2]?.ticketIndex == null);
check('20_badge', formatWalletTicketBadge(2, 4) === 'Billet 2/4');
check('28_no_badge_single', formatWalletTicketBadge(null, 1) == null);

// validate
check('qty_int', !validateCheckoutQuantityInput(1.5, null).ok);
check('qty_ok', validateCheckoutQuantityInput(3, 10).ok === true);

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_phase7_qty_tests.json',
  JSON.stringify({ total: cases.length, failed, cases }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS unit', cases.length);
