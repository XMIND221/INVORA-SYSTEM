import { claimRefFromClaimUrl } from '../lib/claim-ref';

const cases: [string, boolean][] = [];

cases.push([
  'claim-open ref query',
  claimRefFromClaimUrl(
    'https://njucvyxucacgiztaczkn.supabase.co/functions/v1/claim-open?ref=mariage-awa',
  ) === 'mariage-awa',
]);
cases.push([
  'claim.html storage query',
  claimRefFromClaimUrl(
    'https://njucvyxucacgiztaczkn.supabase.co/storage/v1/object/public/claim-web/claim.html?ref=mariage-awa',
  ) === 'mariage-awa',
]);
cases.push([
  'deep link',
  claimRefFromClaimUrl('invora://i/mariage-awa') === 'mariage-awa',
]);
cases.push([
  'path /i/',
  claimRefFromClaimUrl('https://example.com/i/mariage-awa') === 'mariage-awa',
]);
cases.push(['plain slug', claimRefFromClaimUrl('mariage-awa') === 'mariage-awa']);
cases.push(['empty', claimRefFromClaimUrl('  ') === '']);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
