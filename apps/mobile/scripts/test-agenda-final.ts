import { writeFileSync } from 'node:fs';
import { computeAgendaReminderFireAt, shouldScheduleAgendaReminder } from '../lib/agenda-reminders';

const future = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
const past = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
const cases: [string, boolean][] = [];

const fire = computeAgendaReminderFireAt({
  allDay: false,
  startAt: future,
  startDate: null,
  reminderMinutes: 15,
});
cases.push(['timed future 15m', !!(fire && fire.getTime() < Date.parse(future))]);
cases.push([
  'timed past skip',
  computeAgendaReminderFireAt({
    allDay: false,
    startAt: past,
    startDate: null,
    reminderMinutes: 5,
  }) === null,
]);
cases.push([
  'no reminder',
  !shouldScheduleAgendaReminder({
    allDay: false,
    startAt: future,
    startDate: null,
    reminderMinutes: null,
  }),
]);

const t = new Date();
t.setDate(t.getDate() + 2);
const sd = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
cases.push([
  'allday fire',
  computeAgendaReminderFireAt({
    allDay: true,
    startAt: null,
    startDate: sd,
    reminderMinutes: 60,
  }) != null,
]);

// Google all-day stamp (mirrors calendar-export pure logic)
function googleAllDayRange(startDate: string, endDate: string | null) {
  const start = startDate.replace(/-/g, '');
  const endRaw = endDate && endDate >= startDate ? endDate : startDate;
  const endExclusive = new Date(`${endRaw}T12:00:00`);
  endExclusive.setDate(endExclusive.getDate() + 1);
  const y = endExclusive.getFullYear();
  const m = String(endExclusive.getMonth() + 1).padStart(2, '0');
  const day = String(endExclusive.getDate()).padStart(2, '0');
  return { start, end: `${y}${m}${day}` };
}
const range = googleAllDayRange('2026-08-22', '2026-08-22');
cases.push(['google allday range', range.start === '20260822' && range.end === '20260823']);

const failed = cases.filter(([, ok]) => !ok);
writeFileSync('scripts/_agenda_final_tests.json', JSON.stringify({ cases, failed }, null, 2));
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS', cases.length);
