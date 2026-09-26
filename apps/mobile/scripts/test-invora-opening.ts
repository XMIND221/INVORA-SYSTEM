/**
 * Garde-fou intro officielle — asset du ZIP, pas de chaîne JS géante dans le boot.
 */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const constantsSrc = readFileSync(join(root, 'lib', 'invora-opening.ts'), 'utf8');
const htmlPath = join(root, 'assets', 'intro', 'opening.html');
const jsPath = join(root, 'assets', 'intro', 'invora-splash.js');
const openingSrc = readFileSync(join(root, 'components', 'landing', 'InvoraBrandOpening.tsx'), 'utf8');
const layoutSrc = readFileSync(join(root, 'app', '_layout.tsx'), 'utf8');
const loaderSrc = readFileSync(join(root, 'lib', 'load-invora-opening-html.ts'), 'utf8');

assert.ok(existsSync(htmlPath), 'assets/intro/opening.html must exist');
assert.ok(existsSync(jsPath), 'assets/intro/invora-splash.js must exist');
assert.ok(!existsSync(join(root, 'assets', 'intro', 'invora-splash.asset.txt')), 'must not require a .txt Metro asset');
const htmlSrc = readFileSync(htmlPath, 'utf8');
const jsSrc = readFileSync(jsPath, 'utf8');

assert.ok(constantsSrc.includes("INVORA_OPENING_BG = '#161826'"), 'boot colour must match official splash');
assert.ok(constantsSrc.includes('INVORA_OPENING_DURATION_MS = 6000'), 'splash duration must be 6s');
assert.ok(constantsSrc.includes('prefers-reduced-motion'), 'must override reduced motion so the intro plays');
assert.ok(!constantsSrc.includes('INVORA_OPENING_HTML'), 'constants must not inline the HTML document');
assert.ok(constantsSrc.includes('buildInvoraOpeningDocument'), 'must wrap official JS in a tiny HTML shell');

assert.ok(jsSrc.includes('customElements.define'), 'official splash custom element must be present');
assert.ok(jsSrc.includes('invora:done'), 'official splash must fire invora:done');

assert.ok(htmlSrc.includes('<invora-splash'), 'HTML must embed <invora-splash>');
assert.ok(htmlSrc.includes('duration="6"'), 'duration attribute must be 6');
assert.ok(htmlSrc.includes('fit="contain"'), 'logo / INVORA must stay contain (no zoom crop)');
assert.ok(htmlSrc.includes("fitter.style.background='transparent'"), 'must drop the opaque 16:9 card behind the logo');
assert.ok(htmlSrc.includes("data-invora-key"), 'logo plate must screen via an unscaled full-screen layer');
assert.ok(htmlSrc.includes("group.style.mixBlendMode='normal'"), 'must not isolate screen-blend inside the scaled fitter (that paints a black box)');
assert.ok(htmlSrc.includes("isolation:isolate','isolation:auto"), 'must lift :host isolation so screen-blend reaches the night plate');
assert.ok(htmlSrc.includes('Math.max(sx,sy)'), 'background plate must cover the phone');
assert.ok(htmlSrc.includes('Math.min(sx,sy)'), 'content fitter must contain the 1920x1080 piece');
assert.ok(htmlSrc.includes('el.play'), 'must kick playback so the piece is not stuck on the first bird frame');
assert.ok(!htmlSrc.includes('SAFE_W'), 'must not zoom into the mark (crops INVORA)');
assert.ok(!htmlSrc.includes('id="stage"'), 'must not letterbox in a 16:9 stage band');
assert.ok(htmlSrc.includes('ReactNativeWebView'), 'must notify native WebView');
assert.ok(htmlSrc.includes('invora-opening-done'), 'must notify web parent iframe');
assert.ok(htmlSrc.includes('prefers-reduced-motion'), 'HTML shell must override reduced motion');
assert.ok(!htmlSrc.includes('#05070C'), 'must not keep L’Éveil night #05070C');

assert.ok(!existsSync(join(root, 'lib', 'invora-opening-html.ts')), 'legacy JS-string HTML module must be gone');
assert.ok(loaderSrc.includes("require('../assets/intro/opening.html')"), 'loader must require the HTML asset');
assert.ok(!loaderSrc.includes('.asset.txt'), 'loader must not require a .txt asset Metro cannot resolve');
assert.ok(loaderSrc.includes('fetchHtmlOptional'), 'must not require RN fetch of file:// (Android cannot read it)');

assert.ok(!openingSrc.includes('isReduceMotionEnabled'), 'RN must not skip intro via RN reduce-motion');
assert.ok(!openingSrc.includes('onError={() => onDone()}'), 'WebView errors must not skip the intro');
assert.ok(!openingSrc.includes('onHttpError'), 'WebView HTTP errors must not skip the intro');
assert.ok(!openingSrc.includes("baseUrl: 'https://localhost'"), 'must not use localhost baseUrl (skips intro on Android)');
assert.ok(openingSrc.includes("'iframe'"), 'web must play the official pack in an iframe');
assert.ok(openingSrc.includes('invora-splash'), 'must use official <invora-splash>');
assert.ok(!openingSrc.includes("from 'react-native-webview'"), 'WebView must be lazy-required, not a boot import');
assert.ok(openingSrc.includes('Animated.timing'), 'must fade into the app');
assert.ok(!openingSrc.includes('Animated.loop'), 'must not recreate the splash in RN Animated');
assert.ok(!openingSrc.includes('.catch(() => {\n        if (!cancelled) finish()'), 'HTML load failure must not skip intro');

assert.ok(layoutSrc.includes('INVORA_OPENING_BG'), 'root boot night must use official splash colour');
assert.ok(layoutSrc.includes('if (showBrandOpening)'), 'intro must run alone so app UI cannot overlay the pack');
assert.ok(constantsSrc.includes('INVORA_OPENING_FADE_MS'), 'fade duration must be defined');
assert.ok(!layoutSrc.includes('__DEV__ || !brandOpeningPlayedThisSession'), 'must not force-replay intro on every Fast Refresh');
assert.ok(openingSrc.includes('shouldComponentUpdate'), 'WebView source must stay frozen or the pack restarts');
assert.ok(openingSrc.includes('FrozenOpeningWebView'), 'native intro must use a frozen WebView');
assert.ok(openingSrc.includes('androidLayerType'), 'Android must not hardware-composite the WebView (breaks mix-blend, paints a black logo plate)');
assert.ok(openingSrc.includes('allowFileAccess'), 'Android WebView must read the bundled HTML file');
assert.ok(openingSrc.includes('{ uri: this.props.uri }'), 'native intro must load the HTML asset by URI (inline html blanks / fetch file:// fails)');
assert.ok(openingSrc.includes('loadInvoraOpeningSource'), 'must keep the asset URI, not only the HTML string');
assert.ok(!openingSrc.includes('openingHardStopAt'), 'each opening instance must run its own 6s timer');
assert.ok(!openingSrc.includes('useEffect(() => {\n    readyRef.current?.();\n  }, [])'), 'must not hide the Expo splash before the pack WebView has loaded');
assert.ok(!layoutSrc.includes('invora-opening-html'), 'layout must not import the legacy HTML string module');
assert.ok(!layoutSrc.includes("L'Éveil") && !layoutSrc.includes('L’Éveil'), 'layout must not still name L’Éveil');
assert.ok(!layoutSrc.includes('#05070C'), 'layout boot must not use L’Éveil #05070C');

console.log('ok — invora opening officiel');
