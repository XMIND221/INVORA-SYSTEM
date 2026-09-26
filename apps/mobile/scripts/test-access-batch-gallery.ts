/**
 * Run: npx tsx apps/mobile/scripts/test-access-batch-gallery.ts
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const src = (rel: string) => readFileSync(resolve(root, rel), 'utf8');

let passed = 0;
function check(name: string, ok: boolean) {
  if (!ok) throw new Error(`FAIL: ${name}`);
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('test-access-batch-gallery');

const sheet = src('apps/mobile/components/create/CreateAccessAddSheet.tsx');
check('sheet multi select', sheet.includes('selectedCodes') && sheet.includes('onAddCatalogBatch'));
check('sheet default qty', sheet.includes('showDefaultQty') && sheet.includes('defaultQty'));

const workspace = src('apps/mobile/components/create/CreateAccessWorkspace.tsx');
check('workspace batch handler', workspace.includes('addFromCatalogBatch'));
check('workspace uses batch qty', workspace.includes('defaultQty') && !workspace.includes('_defaultQty'));

const capacity = src('apps/mobile/components/invitations/GuestCapacityPanel.tsx');
check('capacity unified add', capacity.includes('Créer un ou plusieurs accès'));
check('sheet unified copy', sheet.includes('Créer un ou plusieurs accès'));

const pick = src('apps/mobile/lib/pick-gallery-images.ts');
check('gallery multi pick', pick.includes('allowsMultipleSelection: true'));

const vitrine = src('apps/mobile/components/professional/VenueShowcaseEditWorkspace.tsx');
check('vitrine multi gallery', vitrine.includes('pickGalleryImagesFromDevice'));

const venue = src('apps/mobile/components/professional/VenueWorkspace.tsx');
check('venue multi gallery', venue.includes('pickGalleryImagesFromDevice'));

console.log(`\nPASS ${passed}`);
