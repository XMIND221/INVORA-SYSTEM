/**
 * Garde-fou intro officielle — asset du ZIP, pas de chaîne JS géante dans le boot.
 */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const constantsSrc = readFileSync(join(root, 'lib', 'invora-opening.ts'), 'utf8');
const htmlPath = join(root, 'assets', 'intro', 'opening', 'invora-intro.html');
const inlinePath = join(root, 'assets', 'intro', 'opening', 'invora-intro.inline.html');
const jsPath = join(root, 'assets', 'intro', 'opening', 'invora-intro.compiled.js');
const openingSrc = readFileSync(join(root, 'src', 'components', 'brand', 'InvoraBrandOpening.tsx'), 'utf8');
const layoutSrc = readFileSync(join(root, 'app', '_layout.tsx'), 'utf8');
const loaderSrc = readFileSync(join(root, 'lib', 'load-invora-opening-html.ts'), 'utf8');

assert.ok(existsSync(htmlPath), 'assets/intro/opening/invora-intro.html must exist');
assert.ok(existsSync(inlinePath), 'assets/intro/opening/invora-intro.inline.html must exist');
assert.ok(existsSync(jsPath), 'assets/intro/opening/invora-intro.compiled.js must exist');
assert.ok(existsSync(join(root, 'assets', 'intro', 'opening', 'intro', 'invora-symbole.png')), 'intro falcon asset');
assert.ok(!existsSync(join(root, 'assets', 'intro', 'invora-splash.asset.txt')), 'must not require a .txt Metro asset');
const htmlSrc = readFileSync(htmlPath, 'utf8');
const jsSrc = readFileSync(jsPath, 'utf8');

assert.ok(constantsSrc.includes("INVORA_OPENING_BG = '#0B0E13'"), 'boot colour must match the intro');
assert.ok(constantsSrc.includes('INVORA_OPENING_DURATION_MS = 6400'), 'intro duration must be 6.4s');
assert.ok(constantsSrc.includes('INVORA_OPENING_SAFETY_MS = 12000'), 'intro must not block past 12s');
assert.ok(constantsSrc.includes('prefers-reduced-motion'), 'must override reduced motion so the intro plays');
assert.ok(!constantsSrc.includes('INVORA_OPENING_HTML'), 'constants must not inline the HTML document');
assert.ok(constantsSrc.includes('buildInvoraOpeningDocument'), 'must wrap official JS in a tiny HTML shell');

assert.ok(jsSrc.length > 1000, 'compiled intro must be present');

assert.ok(htmlSrc.includes('id="stage"'), 'intro stage must be present');
assert.ok(htmlSrc.includes('1080'), 'canvas width 1080');
assert.ok(htmlSrc.includes('1920'), 'canvas height 1920');
assert.ok(htmlSrc.includes('#0B0E13'), 'intro background');
assert.ok(htmlSrc.includes('invora-intro-ready'), 'must signal when playback starts');
assert.ok(htmlSrc.includes('invora-intro-done'), 'must signal when the intro ends');
assert.ok(htmlSrc.includes('ReactNativeWebView'), 'must notify native WebView');
assert.ok(htmlSrc.includes('intro/invora-symbole.png'), 'must use the falcon asset');
assert.ok(htmlSrc.includes('w<2||h<2'), 'must not scale the stage to 0 before the WebView has a size');
assert.ok(!htmlSrc.includes('prefers-reduced-motion: reduce'), 'must not skip the intro when Reduce Motion is on');
const inlineSrc = readFileSync(inlinePath, 'utf8');
assert.ok(inlineSrc.includes('invora-intro-done'), 'inline intro must signal when it ends');
assert.ok(inlineSrc.includes('data:image/png;base64,'), 'inline intro must embed the falcon');
assert.ok(!inlineSrc.includes('src="vendor/'), 'inline intro must not load sibling scripts');
assert.ok(!inlineSrc.includes('intro/invora-symbole.png'), 'inline intro must not request sibling pngs');
assert.ok(htmlSrc.includes('Portal'), 'must keep the Portal scene');
assert.ok(!htmlSrc.includes('#05070C'), 'must not keep L’Éveil night #05070C');

assert.ok(!existsSync(join(root, 'lib', 'invora-opening-html.ts')), 'legacy JS-string HTML module must be gone');
assert.ok(loaderSrc.includes("require('../assets/intro/opening/invora-intro.inline.html')"), 'loader must require the self-contained intro HTML');
assert.ok(loaderSrc.includes('downloadAsync'), 'phone must play a downloaded file, not a Metro http page');
assert.ok(loaderSrc.includes('localUri'), 'WebView must open the local intro file');
assert.ok(!loaderSrc.includes('.asset.txt'), 'loader must not require a .txt asset Metro cannot resolve');
assert.ok(loaderSrc.includes('fetchHtmlOptional'), 'must not require RN fetch of file:// (Android cannot read it)');

assert.ok(openingSrc.includes('invora-splash-core'), 'must play the official splash core');
assert.ok(openingSrc.includes("from 'react-native-svg'"), 'intro must paint with native svg');
assert.ok(openingSrc.includes('DURATION * 1000'), 'intro must play for the official duration');
assert.ok(openingSrc.includes('SAFETY_MS = 12000'), 'must force-finish at 12s');
assert.ok(openingSrc.includes('onPress={() => finish(true)}'), 'tap must skip the intro');
assert.ok(openingSrc.includes('onReady?.()'), 'must hide the Expo splash when the animation starts');
assert.ok(!openingSrc.includes("from 'react-native-webview'"), 'intro must paint with native views');
assert.ok(layoutSrc.includes('showIntro && ('), 'intro must cover the app until it finishes');
assert.ok(layoutSrc.includes('<ThemedRoot />'), 'intro must overlay navigation');
assert.ok(layoutSrc.includes('INVORA_OPENING_BG'), 'root boot night must use official splash colour');
assert.ok(constantsSrc.includes('INVORA_OPENING_FADE_MS'), 'fade duration must be defined');
assert.ok(!layoutSrc.includes('__DEV__ || !brandOpeningPlayedThisSession'), 'must not force-replay intro on every Fast Refresh');
assert.ok(!layoutSrc.includes('invora-opening-html'), 'layout must not import the legacy HTML string module');
assert.ok(!layoutSrc.includes("L'Éveil") && !layoutSrc.includes('L’Éveil'), 'layout must not still name L’Éveil');
assert.ok(!layoutSrc.includes('#05070C'), 'layout boot must not use L’Éveil #05070C');

console.log('ok — invora opening officiel');
