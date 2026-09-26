import { writeFileSync } from 'node:fs';
import {
  inviteComeBannerText,
  inviteEntryHref,
  inviterDisplayName,
  invoraAppVenueUrl,
  parseInviteEntry,
} from '../lib/invite-entry';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const orgaPath = parseInviteEntry('/i/mariage-awa');
check('orga_path_kind', orgaPath.kind === 'organizer_claim');
check('orga_path_ref', orgaPath.claimRef === 'mariage-awa');
check('orga_href', inviteEntryHref(orgaPath) === '/i/mariage-awa');

const orgaWeb = parseInviteEntry('https://example.com/i/mariage-awa');
check('orga_web', orgaWeb.kind === 'organizer_claim' && orgaWeb.claimRef === 'mariage-awa');

const orgaDeep = parseInviteEntry('invora://i/mariage-awa');
check('orga_deep', orgaDeep.kind === 'organizer_claim' && orgaDeep.claimRef === 'mariage-awa');

const referralPath = parseInviteEntry('/r/AWADIO');
check('referral_path_kind', referralPath.kind === 'referral');
check('referral_path_code', referralPath.referralCode === 'AWADIO');
check('referral_href', inviteEntryHref(referralPath) === '/r/AWADIO');

const referralWeb = parseInviteEntry('https://example.com/r/awa-dio');
check(
  'referral_web',
  referralWeb.kind === 'referral' && referralWeb.referralCode === 'AWA-DIO',
);

const referralDeep = parseInviteEntry('invora://r/AWADIO');
check(
  'referral_deep',
  referralDeep.kind === 'referral' && referralDeep.referralCode === 'AWADIO',
);

const visitor = parseInviteEntry(
  'https://app.example/explorer/etablissement/evt-42?come=1&from=Awa%20Diop',
);
check('visitor_kind', visitor.kind === 'visitor_venue');
check('visitor_id', visitor.eventId === 'evt-42');
check('visitor_come', visitor.come === true);
check('visitor_from', visitor.fromName === 'Awa Diop');
check(
  'visitor_href',
  inviteEntryHref(visitor) ===
    '/(tabs)/explorer/etablissement/evt-42?come=1&from=Awa%20Diop',
);

const billets = parseInviteEntry('https://app.example/billetterie/lieu-9');
check('billetterie', billets.kind === 'visitor_venue' && billets.eventId === 'lieu-9');

const bare = parseInviteEntry('mariage-awa');
check('bare_orga', bare.kind === 'organizer_claim' && bare.claimRef === 'mariage-awa');

const lieu = parseInviteEntry('LIEU-DKR7K2');
check('lieu_kind', lieu.kind === 'visitor_venue');
check('lieu_id', lieu.eventId === 'LIEU-DKR7K2');
check(
  'lieu_href',
  inviteEntryHref(lieu) === '/(tabs)/explorer/etablissement/LIEU-DKR7K2',
);

const lieuLower = parseInviteEntry('lieu-ab12cd');
check('lieu_lower', lieuLower.kind === 'visitor_venue' && lieuLower.eventId === 'LIEU-AB12CD');

check('empty', parseInviteEntry('').kind === 'unknown');
check('blank', parseInviteEntry('   ').kind === 'unknown');
check('garbage', parseInviteEntry('bonjour ceci n’est pas un lien').kind === 'unknown');
check('other_url', parseInviteEntry('https://example.com/foo').kind === 'unknown');

const claimOpen = parseInviteEntry(
  'https://njucvyxucacgiztaczkn.supabase.co/functions/v1/claim-open?ref=mariage-awa',
);
check('claim_open', claimOpen.kind === 'organizer_claim' && claimOpen.claimRef === 'mariage-awa');

check('inviter_named', inviterDisplayName('Awa Diop') === 'Awa Diop');
check('inviter_fallback', inviterDisplayName('') === 'Un ami');
check(
  'banner',
  inviteComeBannerText('Café des Arts', 'Awa Diop') ===
    'Awa Diop t’invite à découvrir Café des Arts.',
);
check(
  'banner_ami',
  inviteComeBannerText('Café des Arts') === 'Un ami t’invite à découvrir Café des Arts.',
);

const appUrl = invoraAppVenueUrl('evt-42', { come: true, fromName: 'Awa Diop' });
check('app_scheme', appUrl.startsWith('invora://explorer/etablissement/evt-42'));
check('app_come', appUrl.includes('come=1'));
check('app_from', appUrl.includes('from=Awa%20Diop'));

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_invite_entry_tests.json',
  JSON.stringify({ total: cases.length, failed, cases }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS invite-entry', cases.length);
