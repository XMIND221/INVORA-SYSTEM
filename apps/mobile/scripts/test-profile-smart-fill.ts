/**
 * Remplissage intelligent des profils / demandes.
 * Run: npx tsx scripts/test-profile-smart-fill.ts
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  fillIfEmpty,
  normalizeSocialHandle,
  normalizeWebsite,
  profileContactFill,
  SENEGAL_CITIES,
  syncPublicName,
} from '../lib/profile-smart-fill';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const fill = profileContactFill(
  { full_name: 'Awa Diop', email: 'awa@lieu.sn', phone: '771234567' },
  'auth@invora.sn',
);
check('fill_email', fill.email === 'awa@lieu.sn');
check('fill_first', fill.firstName === 'Awa');
check('fill_last', fill.lastName === 'Diop');
check(
  'fill_auth_email',
  profileContactFill(null, 'auth@invora.sn').email === 'auth@invora.sn',
);
check('sync_empty', syncPublicName('Musée', '', '') === 'Musée');
check('sync_follow', syncPublicName('Musée Teranga', 'Musée', 'Musée') === 'Musée Teranga');
check('sync_keep', syncPublicName('Musée', 'Vitrine', 'Ancien') === 'Vitrine');
check('fill_if_empty', fillIfEmpty('', 'Dakar') === 'Dakar');
check('fill_keep', fillIfEmpty('Thiès', 'Dakar') === 'Thiès');
check('web_https', normalizeWebsite('invora.sn') === 'https://invora.sn');
check('web_keep', normalizeWebsite('https://invora.sn') === 'https://invora.sn');
check('ig_at', normalizeSocialHandle('@invora') === 'invora');
check('cities', SENEGAL_CITIES.includes('Dakar'));

const mobileRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
function src(rel: string): string {
  return readFileSync(join(mobileRoot, rel), 'utf8');
}
check(
  'demande_keyboard',
  src('app/(tabs)/compte/professionnel/demande.tsx').includes('keyboard'),
);
check(
  'form_smart',
  src('components/professional/ProfessionalApplicationForm.tsx').includes('profileContactFill') &&
    src('components/professional/ProfessionalApplicationForm.tsx').includes('SENEGAL_CITIES'),
);
check(
  'sheet_keyboard',
  src('components/professional/VenueShowcaseEditWorkspace.tsx').includes('KeyboardAvoidingView'),
);
check(
  'field_placeholder',
  src('components/ux/TextField.tsx').includes('Saisir'),
);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
