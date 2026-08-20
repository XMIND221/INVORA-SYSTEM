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
check('real code', isUnrealScanReference('ABC12XYZ') === false);
check('real party', isUnrealScanReference('PARTY.abcdef123456') === false);

check('scannable code', toScannableQr('ABC12') === 'invora://pass/ABC12');
check('scannable already', toScannableQr('invora://pass/ABC12') === 'invora://pass/ABC12');
check('scannable party', toScannableQr('PARTY.tokentok') === 'invora://pass/PARTY.tokentok');
check('scannable sim none', toScannableQr('INVORA-SIMULATION-1') === null);

check('scan ref uri', passReferenceFromScan('invora://pass/ABC12') === 'ABC12');
check('scan ref party uri', passReferenceFromScan('invora://pass/PARTY.tokentok') === 'PARTY.tokentok');
check('scan ref party raw', passReferenceFromScan('PARTY.tokentok') === 'PARTY.tokentok');

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
