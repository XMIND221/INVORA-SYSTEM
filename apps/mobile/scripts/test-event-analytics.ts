/**
 * Tests Phase 10 — Analytics événement (helpers).
 * Run: npx tsx scripts/test-event-analytics.ts
 */
import { writeFileSync } from 'node:fs';
import { formatFcfa } from '../lib/format-fcfa';
import {
  aggregateDailySalesUtc,
  analyticsPayloadLeaks,
  analyticsPeriodStartUtc,
  fillRatePercent,
  formatEventAnalyticsError,
  formatFillRate,
  formatOfferStatus,
  mapEventAnalytics,
  normalizeAnalyticsPeriod,
  offerSoldPercent,
  salesSeriesA11y,
} from '../lib/event-analytics';
import { organizerEventAnalyticsHref } from '../lib/organizer-dashboard';
import { clampCheckoutQuantity } from '../lib/ticket-quantity';
import { assertPublicShareMessage, buildVenueShareMessage } from '../lib/visitor-share-messages';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

check('period_default', normalizeAnalyticsPeriod('nope') === 'all');
check('period_7d', normalizeAnalyticsPeriod('7d') === '7d');
check('period_30d', normalizeAnalyticsPeriod('30d') === '30d');

const now = new Date(Date.UTC(2026, 7, 13, 15, 0, 0));
const start7 = analyticsPeriodStartUtc('7d', now);
check(
  'period_7_start',
  start7 != null && start7.toISOString().startsWith('2026-08-07'),
);
const start30 = analyticsPeriodStartUtc('30d', now);
check(
  'period_30_start',
  start30 != null && start30.toISOString().startsWith('2026-07-15'),
);
check('period_all_start', analyticsPeriodStartUtc('all', now) === null);

check('fill_80', fillRatePercent(120, 150) === 80);
check('fill_zero_sold', fillRatePercent(0, 100) === 0);
check('fill_unknown', fillRatePercent(10, null) === null);
check('fill_zero_cap', fillRatePercent(0, 0) === null);
check('fill_neg_cap', fillRatePercent(5, -1) === null);
check('fill_format_null', formatFillRate(null) === '—');
check('fill_format_int', formatFillRate(80) === '80 %');

check('offer_pct', offerSoldPercent(320, 500) === 64);
check('offer_unlimited', offerSoldPercent(12, null) === null);

const series = aggregateDailySalesUtc(
  [
    '2026-08-12T10:00:00.000Z',
    '2026-08-12T18:00:00.000Z',
    '2026-08-13T09:00:00.000Z',
    '2026-08-01T09:00:00.000Z',
  ],
  '7d',
  now,
);
check('agg_len_7', series.length === 7);
check('agg_tue', series.find((d) => d.day === '2026-08-12')?.sold === 2);
check('agg_today', series.find((d) => d.day === '2026-08-13')?.sold === 1);
check('agg_old_excluded', series.find((d) => d.day === '2026-08-01') == null);
check(
  'agg_zero_fill',
  series.find((d) => d.day === '2026-08-08')?.sold === 0,
);

const allSeries = aggregateDailySalesUtc(
  ['2026-08-12T10:00:00.000Z', '2026-08-12T11:00:00.000Z'],
  'all',
  now,
);
check('agg_all_sparse', allSeries.length === 1 && allSeries[0]?.sold === 2);

const a11y = salesSeriesA11y(
  [
    { day: '2026-08-10', sold: 4 },
    { day: '2026-08-11', sold: 15 },
    { day: '2026-08-12', sold: 7 },
  ],
  '7d',
);
check('a11y_total', a11y.includes('26 billets vendus'));
check('a11y_peak', a11y.includes('mardi') && a11y.includes('15'));
check(
  'a11y_empty',
  salesSeriesA11y([], '7d').includes('Aucune vente'),
);

const mapped = mapEventAnalytics(
  {
    eventId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    title: 'Concert',
    status: 'published',
    startsAt: '2026-09-01T20:00:00.000Z',
    ticketsSold: 42,
    ticketsRemaining: 8,
    capacityTotal: 50,
    capacityKnown: true,
    offersActive: 2,
    offersTotal: 2,
    ticketsUsed: 10,
    ticketsRefunded: 1,
    organizerNetFcfa: 120000,
    hasRevenue: true,
    isFree: false,
    period: '7d',
    salesByDay: [
      { day: '2026-08-12', sold: 12 },
      { day: '2026-08-13', sold: 30 },
    ],
    offers: [
      {
        id: 'off-1',
        name: 'VIP',
        priceFcfa: 15000,
        quantity: 150,
        soldCount: 120,
        remaining: 30,
        isActive: true,
        ticketingStatus: 'live',
      },
      {
        id: 'off-2',
        name: 'Standard',
        priceFcfa: 5000,
        quantity: 500,
        soldCount: 320,
        remaining: 180,
        isActive: true,
      },
    ],
  },
  '7d',
);
check('map_title', mapped?.title === 'Concert' && mapped.ticketsSold === 42);
check('map_offers', mapped?.offers.length === 2 && mapped.offers[0]?.name === 'VIP');
check('map_days', mapped?.salesByDay.length === 2);
check('map_null', mapEventAnalytics(null, 'all') === null);
check('map_missing', mapEventAnalytics({ ticketsSold: 1 }, '7d') === null);

const noCap = mapEventAnalytics(
  {
    eventId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    title: 'Open',
    capacityKnown: false,
    capacityTotal: 0,
    ticketsRemaining: 0,
    ticketsSold: 3,
  },
  'all',
);
check('map_no_cap', noCap?.capacityKnown === false && noCap.capacityTotal === null);
check('map_no_remaining', noCap?.ticketsRemaining === null);

const zeroSales = mapEventAnalytics(
  {
    eventId: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    title: 'Vide',
    ticketsSold: 0,
    capacityKnown: true,
    capacityTotal: 40,
    ticketsRemaining: 40,
    offers: [],
    salesByDay: [],
  },
  '30d',
);
check('map_zero_sales', zeroSales?.ticketsSold === 0 && zeroSales.offers.length === 0);

const freeEv = mapEventAnalytics(
  {
    eventId: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
    title: 'Gratuit',
    isFree: true,
    hasRevenue: false,
    organizerNetFcfa: null,
    ticketsSold: 5,
  },
  'all',
);
check('map_free', freeEv?.isFree === true && freeEv.hasRevenue === false);

check(
  'offer_status_inactive',
  formatOfferStatus({
    id: 'x',
    name: 'A',
    priceFcfa: 0,
    quantity: null,
    soldCount: 0,
    remaining: null,
    isActive: false,
    saleStartsAt: null,
    saleEndsAt: null,
    ticketingStatus: 'live',
  }) === 'Inactive',
);

const fcfa = formatFcfa(120000);
check('fcfa_suffix', fcfa.endsWith('FCFA'));
check('fcfa_digits', fcfa.replace(/\D/g, '').includes('120000'));

check(
  'err_forbidden',
  formatEventAnalyticsError(new Error('forbidden')) ===
    'Vous n’avez pas accès aux statistiques de cet événement.',
);
check(
  'err_auth',
  formatEventAnalyticsError(new Error('auth_required')).includes('Connectez-vous'),
);

check(
  'href',
  organizerEventAnalyticsHref('ev-1') ===
    '/(tabs)/compte/professionnel/etablissement/analytics/ev-1',
);

check(
  'no_leak',
  analyticsPayloadLeaks({
    eventId: 'a',
    ticketsSold: 1,
    organizerNetFcfa: 10,
  }).length === 0,
);
check(
  'detect_token',
  analyticsPayloadLeaks({ access_token: 'secret', ticketsSold: 1 }).length > 0,
);

check('qty1', clampCheckoutQuantity(1, 10) === 1);
check('qty_multi', clampCheckoutQuantity(4, 10) === 4);
const publicMsg = buildVenueShareMessage({ eventId: 'ev-1', title: 'Musée' });
check('public_no_secret', assertPublicShareMessage(publicMsg, ['SECRET-QR']));

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_phase10_event_analytics_tests.json',
  JSON.stringify({ cases, failed }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS', cases.length);
