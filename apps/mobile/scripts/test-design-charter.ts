/**
 * Garde-fou charte Braise — échoue si la vitrine chrome réintroduit Instrument/Schibsted/#E3AB55.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const themePath = join(root, 'lib', 'venue-vitrine-theme.ts');
const src = readFileSync(themePath, 'utf8');

assert.ok(!src.includes('InstrumentSerif'), 'venue-vitrine-theme must not use Instrument Serif');
assert.ok(!src.includes('SchibstedGrotesk'), 'venue-vitrine-theme must not use Schibsted Grotesk');
assert.ok(!src.includes('#E3AB55'), 'venue-vitrine-theme must not hardcode laiton #E3AB55');
assert.ok(src.includes("from '@/constants/theme'"), 'venue-vitrine-theme must import Braise theme');
assert.ok(src.includes('fonts.displaySemiBold') || src.includes('fonts.sans'), 'vitrineFonts must alias Braise fonts');

console.log('ok — design charter venue-vitrine-theme');
