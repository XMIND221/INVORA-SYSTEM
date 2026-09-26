import { writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GUIDED_TOUR_STEPS,
  SIGNUP_INTENT_CHOICES,
  TUTORIAL_INTRO_STEPS,
  isNewSignupAccount,
  shouldOfferSignupTutorial,
  SIGNUP_TUTORIAL_NEW_ACCOUNT_MS,
} from '../lib/signup-tutorial';

const cases: [string, boolean][] = [];
const now = Date.parse('2026-08-13T19:00:00.000Z');

cases.push(['three intents', SIGNUP_INTENT_CHOICES.length === 3]);
cases.push(['intent invitation', SIGNUP_INTENT_CHOICES.some((c) => c.id === 'invitation')]);
cases.push(['intent explorer', SIGNUP_INTENT_CHOICES.some((c) => c.id === 'explorer')]);
cases.push(['intent organiser', SIGNUP_INTENT_CHOICES.some((c) => c.id === 'organiser')]);
cases.push(['intents have no skip', SIGNUP_INTENT_CHOICES.every((c) => c.title.length > 0 && c.body.length > 0)]);

cases.push(['three intro cards', TUTORIAL_INTRO_STEPS.length === 3]);
cases.push(['intro has no skip hint except last', TUTORIAL_INTRO_STEPS.slice(0, 2).every((s) => !s.nextLabel)]);
cases.push(['eight guided steps', GUIDED_TOUR_STEPS.length === 8]);
cases.push(['all tour steps have a route', GUIDED_TOUR_STEPS.every((s) => s.route.startsWith('/(tabs)/'))]);
cases.push(['all tour steps have a target', GUIDED_TOUR_STEPS.every((s) => (s.target?.length ?? 0) > 0)]);
cases.push([
  'no wallet secrets',
  [...TUTORIAL_INTRO_STEPS, ...GUIDED_TOUR_STEPS].every(
    (s) => !/secureLink|accessCode|qrCode|token/i.test(`${s.title} ${s.body}`),
  ),
]);
cases.push(['roles stay on accueil', GUIDED_TOUR_STEPS.some((s) => s.id === 'roles' && s.route.includes('accueil') && s.target === 'space-switch')]);
cases.push(['last step highlights + Créer', GUIDED_TOUR_STEPS.at(-1)?.target === 'header-create']);
cases.push(['visits explorer as visitor', GUIDED_TOUR_STEPS.some((s) => s.id === 'explorer' && s.space === 'visiteur')]);
cases.push(['visits wallet as visitor', GUIDED_TOUR_STEPS.some((s) => s.id === 'wallet' && s.target === 'tab-compte' && s.route.includes('compte'))]);
cases.push(['invitations send not catalog', GUIDED_TOUR_STEPS.some((s) => s.id === 'invites' && s.target === 'tab-invitations' && /pas Mes accès/i.test(s.body))]);
cases.push(['ends without forcing create', GUIDED_TOUR_STEPS.at(-1)?.finishAction === 'done']);
cases.push(['private stay private', GUIDED_TOUR_STEPS.some((s) => /pas dans Explorer/i.test(s.body))]);
cases.push(['qr stays in app', [...TUTORIAL_INTRO_STEPS, ...GUIDED_TOUR_STEPS].some((s) => /reste dans l’app|reste dans l'app/i.test(s.body))]);

cases.push(['new account now', isNewSignupAccount(new Date(now - 60_000).toISOString(), now)]);
cases.push(['old account false', !isNewSignupAccount(new Date(now - SIGNUP_TUTORIAL_NEW_ACCOUNT_MS - 1).toISOString(), now)]);
cases.push(['missing created false', !isNewSignupAccount(undefined, now)]);
cases.push(['future created false', !isNewSignupAccount(new Date(now + 60_000).toISOString(), now)]);

cases.push(['seen never shows', !shouldOfferSignupTutorial({ seen: true, pending: true, createdAt: new Date(now).toISOString(), now })]);
cases.push(['pending shows', shouldOfferSignupTutorial({ seen: false, pending: true, now })]);
cases.push(['new unsseen shows', shouldOfferSignupTutorial({ seen: false, pending: false, createdAt: new Date(now - 3_600_000).toISOString(), now })]);
cases.push(['old unseen hides', !shouldOfferSignupTutorial({ seen: false, pending: false, createdAt: new Date(now - SIGNUP_TUTORIAL_NEW_ACCOUNT_MS - 5_000).toISOString(), now })]);

const hostSrc = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../components/tutorial/SignupTutorialHost.tsx'),
  'utf8',
);
cases.push(['host intent first', hostSrc.includes("'intent'") && hostSrc.includes('SignupIntentOverlay')]);
const claimSrc = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../screens/invora/public-claim.tsx'),
  'utf8',
);
cases.push(['claim routes visitor', claimSrc.includes("visitor_venue") && claimSrc.includes('inviteEntryHref')]);

const failed = cases.filter(([, ok]) => !ok);
writeFileSync('scripts/_signup_tutorial_tests.json', JSON.stringify({ cases, failed }, null, 2));
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS', cases.length);
