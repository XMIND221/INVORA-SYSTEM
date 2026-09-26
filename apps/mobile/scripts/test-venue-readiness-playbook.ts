/**
 * Playbook readiness — 16 types d'établissement.
 * Run: npx tsx scripts/test-venue-readiness-playbook.ts
 */
import {
  allEstablishmentTypesHavePlaybook,
  applyPlaybookToEmptyProfile,
  parseVenueFlags,
  playbookForType,
} from '../lib/venue-readiness-playbook';
import { ESTABLISHMENT_TYPES } from '../types/professional-application';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

check('all_types', allEstablishmentTypesHavePlaybook());
check('count_16', ESTABLISHMENT_TYPES.length === 16);

const parc = playbookForType('parc_attractions');
check('parc_tickets_flag', parc.flags.ticketsAtEntry === true);
check('parc_after_min', parc.afterPurchaseInvora.length >= 20);

const applied = applyPlaybookToEmptyProfile('musee', {
  afterPurchaseInvora: 'Déjà rempli par le gérant — texte assez long.',
  onSiteOnly: '',
});
check('apply_keeps_after', applied.afterPurchaseInvora.startsWith('Déjà rempli'));
check('apply_fills_on_site', applied.onSiteOnly.length >= 3);

const flags = parseVenueFlags({
  ticketsAtEntry: true,
  ticketsAtEntryDetail: '10 tickets',
  cashOnSite: true,
});
check('parse_flags', flags.ticketsAtEntry === true && flags.ticketsAtEntryDetail === '10 tickets');

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
