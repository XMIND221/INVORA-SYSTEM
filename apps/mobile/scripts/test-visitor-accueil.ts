import {
  buildVisitorSimulationCards,
  groupVisitorHomeCardsByEvent,
  isVisitorSimulationQr,
  listVisitorAccueilCards,
  listVisitorHomeCards,
  pickVisitorComeShare,
  pickVisitorHomeFeatured,
  sortGuestPassesForHome,
} from '../lib/visitor-accueil';
import {
  assertPublicShareMessage,
  buildComeWithMeMessage,
} from '../lib/visitor-share-messages';
import type { DigitalPass } from '../types/digital-pass';
import type { WalletAccess } from '../types/wallet';

const wallet: WalletAccess[] = [
  {
    accessId: 'w1',
    eventId: 'e1',
    eventTitle: 'Soirée Dakar',
    eventDate: 'samedi 22 août',
    eventLocation: 'Plateau',
    accessType: 'invitation',
    accessTypeLabel: 'VIP',
    passKind: 'invitation',
    status: 'active',
    walletTab: 'upcoming',
    eventCoverUrl: 'https://example.com/cover.jpg',
  } as WalletAccess,
];

const guest: DigitalPass[] = [
  {
    passId: 'p1',
    eventId: 'e2',
    reference: 'ABC12',
    passType: 'INVITATION',
    signature: 'sig',
    status: 'active',
    qrPayload: 'qr-payload',
    publicToken: 'tok',
    sourceKind: 'invitation',
    holderName: 'Fatou',
    accessTypeLabel: 'Standard',
    event: {
      title: 'Anniv Awa',
      startsAt: '2026-08-22T21:00:00.000Z',
      endsAt: null,
      location: 'Almadies',
      coverUrl: null,
      organizerName: 'Awa',
    },
  },
];

const cases: [string, boolean][] = [];

const fromWallet = pickVisitorHomeFeatured(wallet, guest);
cases.push(['wallet wins over guest', fromWallet?.ctaRoute.includes('wallet/w1') === true]);
cases.push(['wallet title', fromWallet?.title === 'Soirée Dakar']);
cases.push(['wallet come event', fromWallet?.comeShare?.eventId === 'e1']);
cases.push(['wallet come title', fromWallet?.comeShare?.title === 'Soirée Dakar']);

const fromGuest = pickVisitorHomeFeatured([], guest);
cases.push(['guest when no wallet', fromGuest?.title === 'Anniv Awa']);
cases.push(['guest route public pass', fromGuest?.ctaRoute.includes('ABC12') === true]);
cases.push(['guest has qr', fromGuest?.qrValue === 'qr-payload']);
cases.push(['guest come event', fromGuest?.comeShare?.eventId === 'e2']);
cases.push(['guest secrets hide qr', fromGuest?.forbiddenSecrets.includes('qr-payload') === true]);
cases.push(['guest secrets hide ref', fromGuest?.forbiddenSecrets.includes('ABC12') === true]);

const comeMsg = fromGuest?.comeShare ? buildComeWithMeMessage(fromGuest.comeShare) : '';
cases.push(['come message no qr', comeMsg.includes('qr-payload') === false]);
cases.push(['come message no ticket ref', comeMsg.includes('ABC12') === false]);
cases.push([
  'come message public only',
  fromGuest ? assertPublicShareMessage(comeMsg, fromGuest.forbiddenSecrets) : false,
]);
cases.push(['come has come=1', comeMsg.includes('come=1')]);

cases.push(['empty both', pickVisitorHomeFeatured([], []) === null]);
cases.push(['live empty none', listVisitorHomeCards([], []).length === 0]);
cases.push(['accueil empty none', listVisitorAccueilCards([], []).length === 0]);
cases.push([
  'accueil empty no sim',
  listVisitorAccueilCards([], []).some((c) => c.isSimulation) === false,
]);
cases.push(['sim qr marked', isVisitorSimulationQr('INVORA-SIMULATION-1') === true]);
cases.push(['real qr not sim', isVisitorSimulationQr('qr-payload') === false]);
cases.push(['come empty none', pickVisitorComeShare(null, null) === null]);
cases.push([
  'come sim needs venue',
  pickVisitorComeShare(buildVisitorSimulationCards()[0]!, { id: 'v1', title: 'Lieu public' })
    ?.eventId === 'v1',
]);
cases.push([
  'come sim without venue',
  pickVisitorComeShare(buildVisitorSimulationCards()[0]!, null) === null,
]);
cases.push([
  'come venue fallback',
  pickVisitorComeShare(null, { id: 'v1', title: 'Lieu public' })?.eventId === 'v1',
]);
cases.push([
  'come featured beats venue',
  pickVisitorComeShare(fromWallet, { id: 'v1', title: 'Lieu public' })?.eventId === 'e1',
]);

const wallet2: WalletAccess[] = [
  ...wallet,
  {
    ...wallet[0]!,
    accessId: 'w2',
    eventId: 'e3',
    eventTitle: 'Concert',
  } as WalletAccess,
];
cases.push(['two live cards', listVisitorHomeCards(wallet2, []).length === 2]);
cases.push(['live hides sim', listVisitorAccueilCards(wallet, []).every((c) => !c.isSimulation)]);
cases.push(['accueil groups events', listVisitorAccueilCards(wallet2, []).length === 2]);

const sameEvent: WalletAccess[] = [
  wallet[0]!,
  { ...wallet[0]!, accessId: 'w3', eventId: 'e1' } as WalletAccess,
];
cases.push(['same event one card', listVisitorAccueilCards(sameEvent, []).length === 1]);
cases.push(['same event 2 seats', listVisitorAccueilCards(sameEvent, [])[0]?.remainingSeats === 2]);
cases.push(
  ['group helper', groupVisitorHomeCardsByEvent(listVisitorHomeCards(sameEvent, [])).length === 1],
);
cases.push(['sim seats', buildVisitorSimulationCards()[0]?.remainingSeats === 4]);

const later: DigitalPass = {
  ...guest[0]!,
  passId: 'p2',
  reference: 'ZZZ',
  event: { ...guest[0]!.event, title: 'Plus tard', startsAt: '2026-12-01T21:00:00.000Z' },
};
cases.push(['soonest guest first', sortGuestPassesForHome([later, guest[0]!])[0]?.passId === 'p1']);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
