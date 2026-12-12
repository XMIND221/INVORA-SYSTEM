/**
 * Commande Inviter : un seul calcul pour l'étape Accès, l'aperçu et la publication.
 * Run: npx tsx apps/mobile/scripts/test-inviter-order.ts
 */
import { inviterOrder, inviterOrderFromRoles } from '../lib/inviter-order';
import { totalPriceForCredits, SECURITY_SCANNER_SEAT_FCFA } from '../lib/invora-credits';

let failed = 0;
function check(name: string, ok: boolean) {
  console.log(`${ok ? 'OK ' : 'ÉCHEC'} ${name}`);
  if (!ok) failed++;
}

const roles = [
  { code: 'standard', group: 'guest' as const, enabled: true, quantity: 100 },
  { code: 'famille', group: 'guest' as const, enabled: true, quantity: 50 },
  { code: 'vip', group: 'guest' as const, enabled: true, quantity: 25 },
  { code: 'vvip', group: 'guest' as const, enabled: true, quantity: 10 },
  { code: 'press', group: 'team' as const, enabled: false, quantity: 0 },
];
const fromRoles = inviterOrderFromRoles(roles);
check('invités comptés une seule fois (185)', fromRoles.gridUnits === 185);
check('prix 185 accès = grille', fromRoles.totalFcfa === totalPriceForCredits(185));
check('prix 185 accès = 160 025 FCFA', fromRoles.totalFcfa === 160025);
check('crédits réservés = 185', fromRoles.walletCredits === 185);

const step5 = inviterOrder({ guestPlaces: 185, teamRoles: roles.filter((r) => r.group === 'team') });
check('étape Accès = aperçu', step5.totalFcfa === fromRoles.totalFcfa);

const withTeam = inviterOrderFromRoles([
  ...roles,
  { code: 'photographer', group: 'team', enabled: true, quantity: 5 },
  { code: 'scanner', group: 'team', enabled: true, quantity: 2 },
]);
check('badges sur la grille (185 + 5)', withTeam.gridUnits === 190);
check('scanner hors grille, au siège', withTeam.totalFcfa === totalPriceForCredits(190) + 2 * SECURITY_SCANNER_SEAT_FCFA);
check('crédits wallet = 190 + 2', withTeam.walletCredits === 192);
check('rôle désactivé ignoré', inviterOrderFromRoles([{ code: 'standard', group: 'guest', enabled: false, quantity: 40 }]).gridUnits === 0);

if (failed) {
  console.error(`${failed} échec(s)`);
  process.exit(1);
}
console.log('Tout est cohérent.');
