/**
 * Smoke: pass-story templates mariage vs generic.
 * Run: npx tsx apps/mobile/scripts/test-pass-story.ts
 */
import { buildPassStory } from '../lib/pass-story/build-pass-story';

const mariage = buildPassStory({
  eventTitle: 'Mariage de Mari & Marg',
  startsAt: '2026-09-15T16:00:00.000Z',
  location: 'Centre International',
  holderName: 'Awa',
  accessTypeLabel: 'Invité',
});

const generic = buildPassStory({
  eventTitle: 'Conférence Pro',
  startsAt: '2026-09-15T16:00:00.000Z',
  location: 'Dakar',
});

const cases: Array<[string, boolean]> = [
  ['mariage family', mariage.family === 'mariage'],
  ['mariage has ceremony', mariage.slides.some((s) => s.id === 'ceremony')],
  ['mariage has dress', mariage.slides.some((s) => s.id === 'dress')],
  ['card first', mariage.slides[0]?.id === 'card'],
  ['generic family', generic.family === 'generic'],
  ['generic when_where', generic.slides.some((s) => s.id === 'when_where')],
];

let failed = 0;
for (const [name, ok] of cases) {
  if (!ok) {
    console.error('FAIL', name);
    failed += 1;
  } else {
    console.log('ok', name);
  }
}
process.exit(failed ? 1 : 0);
