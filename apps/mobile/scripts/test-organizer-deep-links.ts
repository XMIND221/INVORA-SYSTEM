import { invitationsWorkspaceHref, suiviWorkspaceHref } from '../lib/mother-card-hub';

const cases: [string, boolean][] = [];

const empty = { id: 'ev-1', metrics: { accesses: 0 }, analytics: { invitationsSent: 0 } };
const withGuests = { id: 'ev-2', metrics: { accesses: 12 }, analytics: { invitationsSent: 0 } };
const withSent = { id: 'ev-3', metrics: { accesses: 12 }, analytics: { invitationsSent: 4 } };

cases.push(['empty goes to guests', invitationsWorkspaceHref(empty).includes('/mes-acces')]);
cases.push(['empty not distribute', !invitationsWorkspaceHref(empty).includes('distribute')]);
cases.push(['guests go to distribute', invitationsWorkspaceHref(withGuests).includes('distribute')]);
cases.push(['sent go to distribute', invitationsWorkspaceHref(withSent).includes('distribute')]);
cases.push(['suivi path', suiviWorkspaceHref('ev-9') === '/(tabs)/evenements/ev-9/statistiques']);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
