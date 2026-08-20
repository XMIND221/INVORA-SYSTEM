import {
  buildPackClaimRef,
  buildPartyQrPayload,
  clampPartySize,
  isPackClaimRef,
  isPartyQrReference,
  packShareTokenFromRef,
  parsePartyArmToken,
  partyPlacesLabel,
  partySizeChoices,
  scannerPartyLabel,
} from '../lib/visitor-party';

const cases: [string, boolean][] = [];

cases.push(['clamp low', clampPartySize(0, 4) === 1]);
cases.push(['clamp high', clampPartySize(9, 4) === 4]);
cases.push(['clamp empty', clampPartySize(2, 0) === 0]);
cases.push(['choices 3', partySizeChoices(3).join(',') === '1,2,3']);
cases.push(['party ref', isPartyQrReference('PARTY.abcdef123456') === true]);
cases.push(['party uri', isPartyQrReference('invora://pass/PARTY.abcdef123456') === true]);
cases.push(['not party', isPartyQrReference('ABC12') === false]);
cases.push(['parse token', parsePartyArmToken('PARTY.abcdef123456') === 'abcdef123456']);
cases.push(['build qr', buildPartyQrPayload('tokentok') === 'PARTY.tokentok']);
cases.push(['pack ref', isPackClaimRef('pack.aabbccdd') === true]);
cases.push(['pack token', packShareTokenFromRef('pack.aabbccdd') === 'aabbccdd']);
cases.push(['pack build', buildPackClaimRef('aabbccdd') === 'pack.aabbccdd']);
cases.push(['places 1', partyPlacesLabel(1) === '1 place']);
cases.push(['places n', partyPlacesLabel(4) === '4 places']);
cases.push(['scanner 3', scannerPartyLabel(3) === '3 personnes']);
cases.push(['scanner 1', scannerPartyLabel(1) === null]);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
