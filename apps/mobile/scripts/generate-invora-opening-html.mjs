/**
 * Rebuilds assets/intro from the official <invora-splash> pack
 * (ZIP « INVORA — Animation intro application »).
 * Do not inline that document as a JS string — Hermes / Metro choke on it at boot.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mobileRoot = path.join(__dirname, '..');
const repoRoot = path.join(mobileRoot, '..', '..');
const dstDir = path.join(mobileRoot, 'assets', 'intro');
const htmlOut = path.join(dstDir, 'opening.html');
const constantsOut = path.join(mobileRoot, 'lib', 'invora-opening.ts');
const legacyTs = path.join(mobileRoot, 'lib', 'invora-opening-html.ts');

const BG = '#161826';
const DURATION_S = 6;

const MOTION_OVERRIDE = `(function(){if(typeof window==='undefined'||!window.matchMedia)return;var o=window.matchMedia.bind(window);window.matchMedia=function(q){if(String(q).toLowerCase().indexOf('prefers-reduced-motion')!==-1)return{matches:false,media:q,onchange:null,addListener:function(){},removeListener:function(){},addEventListener:function(){},removeEventListener:function(){},dispatchEvent:function(){return false;}};return o(q);};})();`;

const NOTIFY = `
document.getElementById('s').addEventListener('invora:done', function () {
  try { if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage('done'); } catch (e) {}
  try { if (window.parent && window.parent !== window) window.parent.postMessage('invora-opening-done', '*'); } catch (e) {}
});
setTimeout(function () {
  var el = document.getElementById('s');
  try { if (el && el.play) el.play(); } catch (e) {}
}, 80);
`;

/** Background cover (full phone). Content contain (no zoom / no crop of INVORA). */
const BLEED = `
(function(){
  var W=1920,H=1080;
  function setup(){
    var el=document.getElementById('s');
    if(!el||!el.shadowRoot||el._invoraBleed)return!!el&&!!el._invoraBleed;
    var host=el.shadowRoot.querySelector('div');
    var fitter=host&&host.firstElementChild;
    var back=fitter&&fitter.firstElementChild;
    if(!back)return false;
    el._invoraBleed=true;
    if(el._ro){try{el._ro.disconnect();}catch(e){}}
    var css=el.shadowRoot.querySelector('style');
    if(css)css.textContent=css.textContent.replace('isolation:isolate','isolation:auto').replace('contain:layout paint','contain:none');
    el.style.isolation='auto';
    var plate=document.createElement('div');
    plate.setAttribute('data-invora-bleed','1');
    plate.style.cssText='position:absolute;left:50%;top:50%;width:'+W+'px;height:'+H+'px;margin-left:-'+W/2+'px;margin-top:-'+H/2+'px;transform-origin:50% 50%;';
    while(back.firstChild)plate.appendChild(back.firstChild);
    back.appendChild(plate);
    host.insertBefore(back,fitter);
    back.style.cssText='position:absolute;inset:0;overflow:hidden;background:#161826;';
    var blend=document.createElement('div');
    blend.setAttribute('data-invora-key','1');
    blend.style.cssText='position:absolute;inset:0;mix-blend-mode:screen;';
    host.insertBefore(blend,fitter);
    blend.appendChild(fitter);
    host.style.background='#161826';
    host.style.isolation='auto';
    fitter.style.background='transparent';
    fitter.style.overflow='visible';
    fitter.style.isolation='auto';
    fitter.style.mixBlendMode='normal';
    var group=fitter.firstElementChild;
    if(group)group.style.mixBlendMode='normal';
    function refit(){
      var r=el.getBoundingClientRect();
      if(!r.width||!r.height)return;
      var sx=r.width/W,sy=r.height/H;
      plate.style.transform='scale('+Math.max(sx,sy)+')';
      fitter.style.transform='scale('+Math.min(sx,sy)+')';
    }
    refit();
    if(window.ResizeObserver)new ResizeObserver(refit).observe(el);
    else window.addEventListener('resize',refit);
    return true;
  }
  function boot(){ if(setup())return; setTimeout(boot,16); setTimeout(setup,80); }
  if(window.customElements&&customElements.whenDefined)customElements.whenDefined('invora-splash').then(boot);
  else boot();
})();
`;

const importCandidates = [
  path.join(repoRoot, '_import', 'intro-app-official', 'export'),
  path.join(repoRoot, '_import', 'invora-intro-app-official', 'export'),
];

function findOfficialExport() {
  for (const dir of importCandidates) {
    if (fs.existsSync(path.join(dir, 'invora-splash.js'))) return dir;
  }
  return null;
}

function copyOfficial(srcDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const name of ['invora-splash.js', 'README.md', 'index.html']) {
    const from = path.join(srcDir, name);
    if (fs.existsSync(from)) {
      fs.copyFileSync(from, path.join(dstDir, name));
    }
  }
}

const official = findOfficialExport();
if (official) {
  copyOfficial(official);
  console.log('copied official splash from', path.relative(repoRoot, official));
}

const splashPath = path.join(dstDir, 'invora-splash.js');
if (!fs.existsSync(splashPath)) {
  console.error('missing', splashPath);
  process.exit(1);
}

const jsRaw = fs.readFileSync(splashPath, 'utf8');
const js = jsRaw.replace(/<\/script/gi, '<\\/script');

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,minimum-scale=1,user-scalable=no,viewport-fit=cover">
<style>
html,body{margin:0;padding:0;width:100%;height:100%;background:${BG};overflow:hidden;-webkit-text-size-adjust:100%;}
invora-splash{position:fixed;inset:0;width:100%;height:100%;display:block;background:${BG};}
</style>
</head>
<body>
<script>${MOTION_OVERRIDE}</script>
<invora-splash id="s" duration="${DURATION_S}" fit="contain"></invora-splash>
<script>
${js}
${NOTIFY}
${BLEED}
</script>
</body>
</html>
`;

fs.mkdirSync(dstDir, { recursive: true });
fs.writeFileSync(htmlOut, html, 'utf8');

if (fs.existsSync(legacyTs)) {
  fs.unlinkSync(legacyTs);
}

console.log('wrote', path.relative(mobileRoot, htmlOut), `(${html.length} bytes)`);
console.log('kept', path.relative(mobileRoot, constantsOut));
