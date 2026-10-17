/**
 * Smoke moteur plan de salle — copie mobile du pack.
 * Run: npx tsx apps/mobile/scripts/test-seating-plan.ts
 */
import {
  computePlan,
  defaultConfig,
  normalizeConfig,
  planStats,
  validatePlan,
} from '../modules/seating-plan/seating';

const VP = { w: 1200, h: 680 };
const cfg = normalizeConfig({ ...defaultConfig(), layout: 'round' });
cfg.params.round.count = 3;
cfg.params.round.per = 8;
const plan = computePlan(cfg, VP, {});
const stats = planStats(plan);
const check = validatePlan(plan);

const cases: [string, boolean][] = [
  ['round_24', plan.seats.length === 24 && plan.tables.length === 3],
  ['capacity', stats.capacity === 24],
  ['geometry_ok', check.ok],
];

const failed = cases.filter(([, ok]) => !ok);
for (const [id, ok] of cases) console.log(`${ok ? 'PASS' : 'FAIL'} ${id}`);
if (failed.length) {
  console.error(`\n${failed.length} failed`);
  process.exit(1);
}
console.log('\nseating-plan engine ok');
