import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isUnrealScanReference,
  passReferenceFromScan,
  toScannableQr,
} from '../lib/qr-payload';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

check('sim raw', isUnrealScanReference('INVORA-SIMULATION-1') === true);
check('sim uri', isUnrealScanReference('invora://pass/INVORA-SIMULATION-1') === true);
check('party sim', isUnrealScanReference('PARTY.SIM12345678') === true);
check('preview create', isUnrealScanReference('INVORA:PREVIEW:standard') === true);
check('preview offer', isUnrealScanReference('INVORA:PREVIEW:OFFER') === true);
check('real code', isUnrealScanReference('ABC12XYZ') === false);
check('real party', isUnrealScanReference('PARTY.abcdef123456') === false);

check('scannable code', toScannableQr('ABC12') === 'invora://pass/ABC12');
check('scannable already', toScannableQr('invora://pass/ABC12') === 'invora://pass/ABC12');
check(
  'scannable signed kept',
  toScannableQr('invora://pass/ABC12?s=deadbeef') === 'invora://pass/ABC12?s=deadbeef',
);
check('scannable party', toScannableQr('PARTY.tokentok') === 'invora://pass/PARTY.tokentok');
check('scannable sim none', toScannableQr('INVORA-SIMULATION-1') === null);
check('scannable preview none', toScannableQr('INVORA:PREVIEW:OFFER') === null);

check('scan ref uri', passReferenceFromScan('invora://pass/ABC12') === 'invora://pass/ABC12');
check(
  'scan ref signed',
  passReferenceFromScan('invora://pass/ABC12?s=deadbeef') === 'invora://pass/ABC12?s=deadbeef',
);
check('scan ref party uri', passReferenceFromScan('invora://pass/PARTY.tokentok') === 'invora://pass/PARTY.tokentok');
check('scan ref party raw', passReferenceFromScan('PARTY.tokentok') === 'PARTY.tokentok');
check('scan ref typed', passReferenceFromScan('ABC12XYZ') === 'ABC12XYZ');

const mobileRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
function src(rel: string): string {
  return readFileSync(join(mobileRoot, rel), 'utf8');
}

const sealSrc = src('components/invora/InvoraSealQr.tsx');
const builder = src('lib/invora-seal-qr.ts');
check('seal payload first', builder.includes('if (payload) return payload'));
check('seal no host invent', !builder.includes('https://invora.app') && builder.includes('buildSealFallbackUrl'));
check('seal ink modules', sealSrc.includes('fill={INK}'));
check('seal paper plate', sealSrc.includes('fill={PAPER}'));
check('seal ecl H', sealSrc.includes("errorCorrectionLevel: 'H'"));
check('seal dots', sealSrc.includes('circlePath'));
check('seal symbol', sealSrc.includes('INVORA_BRAND.symbole'));
check(
  'wallet seal',
  src('components/wallet/BuyerPassView.tsx').includes('OfficialAccessPass') &&
    src('components/wallet/SmartWalletCard.tsx').includes('BuyerPassView') &&
    src('screens/invora/tabs.tsx').includes('SmartWalletCard'),
);
check('venue wallet seal', src('components/venue-visitor-pass/VenueVisitorPass.tsx').includes('InvoraSealQr'));
check('pass seal', src('components/access-identity/OfficialAccessPass.tsx').includes('InvoraSealQr'));
check(
  'pass no generic qr',
  !src('components/access-identity/OfficialAccessPass.tsx').includes('react-native-qrcode-svg'),
);
check('guest seal', src('components/public/GuestPassExperience.tsx').includes('InvoraCircularQR'));

const qrSrc = src('lib/qr-payload.ts');
check('signed helper', qrSrc.includes('signedPassUri') && qrSrc.includes('?s='));
check('scan keeps uri', qrSrc.includes('preuve QR intacte'));

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
