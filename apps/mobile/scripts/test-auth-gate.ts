import { writeFileSync } from 'node:fs';
import { isUnauthenticatedRouteAllowed } from '../lib/auth-gate';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

check('landing', isUnauthenticatedRouteAllowed([]));
check('auth', isUnauthenticatedRouteAllowed(['auth', 'enter']));
check('public', isUnauthenticatedRouteAllowed(['public', 'ticket']));
check('public_scanner', isUnauthenticatedRouteAllowed(['public', 'scanner']));
check('party_seat', isUnauthenticatedRouteAllowed(['party-seat', 'tok']));
check('i', isUnauthenticatedRouteAllowed(['i', 'abc']));
check('r', isUnauthenticatedRouteAllowed(['r', 'ABC12']));
check('credits_denied', !isUnauthenticatedRouteAllowed(['credits']));
check(
  'credits_purchase_success',
  isUnauthenticatedRouteAllowed(['credits', 'purchase', 'success']),
);
check(
  'credits_purchase_cancel',
  isUnauthenticatedRouteAllowed(['credits', 'purchase', 'cancel']),
);
check('admin_denied', !isUnauthenticatedRouteAllowed(['admin']));
check('tabs_accueil', isUnauthenticatedRouteAllowed(['(tabs)', 'accueil']));
check('tabs_explorer', isUnauthenticatedRouteAllowed(['(tabs)', 'explorer']));
check('tabs_explorer_venue', isUnauthenticatedRouteAllowed(['(tabs)', 'explorer', 'etablissement', 'x']));
check('tabs_explorer_checkout', isUnauthenticatedRouteAllowed(['(tabs)', 'explorer', 'etablissement', 'checkout', 'o']));
check('explorer_root', isUnauthenticatedRouteAllowed(['explorer', 'etablissement', 'x']));
check('billets_success', isUnauthenticatedRouteAllowed(['billets', 'achat', 'success']));
check('billets_cancel', isUnauthenticatedRouteAllowed(['billets', 'achat', 'annule']));
check('tabs_billets', isUnauthenticatedRouteAllowed(['(tabs)', 'billets']));

check('wallet_denied', !isUnauthenticatedRouteAllowed(['(tabs)', 'wallet']));
check('compte_denied', !isUnauthenticatedRouteAllowed(['(tabs)', 'compte']));
check('accueil_allowed', isUnauthenticatedRouteAllowed(['(tabs)', 'accueil']));
check('evenements_denied', !isUnauthenticatedRouteAllowed(['(tabs)', 'evenements']));
check('scanner_denied', !isUnauthenticatedRouteAllowed(['(tabs)', 'scanner']));
check('statistiques_denied', !isUnauthenticatedRouteAllowed(['(tabs)', 'statistiques']));
check('create_denied', !isUnauthenticatedRouteAllowed(['create']));

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_hardening_auth_gate.json',
  JSON.stringify({ total: cases.length, failed, cases }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS auth-gate', cases.length);
