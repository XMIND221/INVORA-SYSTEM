/**
 * Publication accès → visibilité Explorer.
 * Run: npx tsx scripts/test-venue-visitor-listing.ts
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isPublicVenueListingStatus,
  venueListingGap,
  venueListingMissingFields,
} from '../lib/venue-visitor-listing';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const mobileRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
function src(rel: string): string {
  return readFileSync(join(mobileRoot, rel), 'utf8');
}

const complete = {
  title: true,
  description: true,
  address: true,
  coverImage: true,
  logo: true,
  contactPhone: true,
  contactEmail: true,
  openingHours: true,
  afterPurchaseInvora: true,
  onSiteOnly: true,
  hasActiveOffer: true,
  applicationApproved: true,
  isPublishable: true,
};

check('gap_ready', venueListingGap(complete) == null);
check('missing_none', venueListingMissingFields(complete).length === 0);

check(
  'gap_unapproved',
  venueListingGap({ ...complete, applicationApproved: false, isPublishable: false })?.includes(
    'approuvé',
  ) === true,
);

const incomplete = {
  ...complete,
  logo: false,
  afterPurchaseInvora: false,
  isPublishable: false,
};
check('gap_fields_logo', venueListingMissingFields(incomplete).join(',') === 'logo établissement,après achat INVORA');
check('gap_mentions_explorer', venueListingGap(incomplete)?.includes('Explorer') === true);

check('status_published', isPublicVenueListingStatus('published', 'public'));
check('status_live', isPublicVenueListingStatus('live', 'public'));
check('status_draft', !isPublicVenueListingStatus('draft', 'public'));
check('status_private', !isPublicVenueListingStatus('published', 'private'));

check(
  'showcase_wires_readiness',
  src('components/professional/VenueShowcaseEditWorkspace.tsx').includes('afterPurchaseInvora') &&
    src('components/professional/VenueShowcaseEditWorkspace.tsx').includes('logoZone'),
);
check(
  'visitor_wires_access_sections',
  src('components/visitor/PublicVenueOffersWorkspace.tsx').includes('VenueAccessGuidanceBlock') &&
    src('components/visitor/PublicVenueOffersWorkspace.tsx').includes('heroLogo'),
);
check(
  'checkout_after_purchase_strip',
  src('components/visitor/TicketCheckoutWorkspace.tsx').includes('afterPurchaseStrip'),
);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
