import { guestFirstName, whatsAppPhoneDigits } from '../lib/whatsapp-phone';

const cases: [string, boolean][] = [];

cases.push(['SN local 9 digits', whatsAppPhoneDigits('77 123 45 67') === '221771234567']);
cases.push(['SN leading zero', whatsAppPhoneDigits('0771234567') === '221771234567']);
cases.push(['already +221', whatsAppPhoneDigits('+221 77 123 45 67') === '221771234567']);
cases.push(['00 prefix', whatsAppPhoneDigits('00221771234567') === '221771234567']);
cases.push(['international FR', whatsAppPhoneDigits('+33 6 12 34 56 78') === '33612345678']);
cases.push(['too short', whatsAppPhoneDigits('12345') === null]);
cases.push(['empty', whatsAppPhoneDigits('') === null]);
cases.push(['firstName field', guestFirstName('Fatou Diop', 'Fatou') === 'Fatou']);
cases.push(['firstName from display', guestFirstName('Mamadou Ndiaye') === 'Mamadou']);
cases.push(['fallback invité', guestFirstName('   ') === 'invité']);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
