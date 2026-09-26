import { PRODUCT_ERRORS, productErrorFromClaimReason } from '../lib/error-states';

const cases: [string, boolean][] = [];

cases.push([
  'other device → duplicate_claim',
  productErrorFromClaimReason('already_claimed_other_device') === 'duplicate_claim',
]);
cases.push([
  'legacy already_claimed → duplicate_claim',
  productErrorFromClaimReason('already_claimed') === 'duplicate_claim',
]);
cases.push([
  'phone not found stays phone',
  productErrorFromClaimReason('phone_not_found') === 'phone_not_found',
]);
cases.push([
  'copy téléphone d’origine',
  PRODUCT_ERRORS.duplicate_claim.message.includes('téléphone d’origine') ||
    PRODUCT_ERRORS.duplicate_claim.message.includes("téléphone d'origine"),
]);
cases.push([
  'insufficient credits → dedicated screen',
  productErrorFromClaimReason('insufficient_credits') === 'insufficient_credits',
]);
cases.push([
  'insufficient credits copy',
  PRODUCT_ERRORS.insufficient_credits.message.includes('crédits'),
]);
cases.push([
  'lien invalide ≠ expiré',
  productErrorFromClaimReason('link_invalid') === 'link_invalid' &&
    productErrorFromClaimReason('not_found') === 'link_invalid' &&
    PRODUCT_ERRORS.link_invalid.title.includes('non reconnu'),
]);
cases.push([
  'lien expiré reste expiré',
  productErrorFromClaimReason('link_expired') === 'link_expired',
]);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
