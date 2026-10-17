/** Couleurs / durée du splash officiel — le JS vit dans assets/intro, pas dans le boot bundle. */
export const INVORA_OPENING_BG = '#0B0E13';
/** Scan 1.3 + Converge 1.3 + Open 1.0 + Name 1.6 + Handoff 1.2 */
export const INVORA_OPENING_DURATION_MS = 6400;
export const INVORA_OPENING_SAFETY_MS = 12000;
export const INVORA_OPENING_FADE_MS = 350;

/** Force the official intro to play even when the OS asks for reduced motion. */
export const INVORA_OPENING_MOTION_OVERRIDE = `(function(){if(typeof window==='undefined'||!window.matchMedia)return;var o=window.matchMedia.bind(window);window.matchMedia=function(q){if(String(q).toLowerCase().indexOf('prefers-reduced-motion')!==-1)return{matches:false,media:q,onchange:null,addListener:function(){},removeListener:function(){},addEventListener:function(){},removeEventListener:function(){},dispatchEvent:function(){return false;}};return o(q);};})();`;

/** Tiny HTML shell around the official <invora-splash> pack (ZIP Animation intro). */
export function buildInvoraOpeningDocument(splashJs: string): string {
  const js = splashJs.replace(/<\/script/gi, '<\\/script');
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,minimum-scale=1,user-scalable=no,viewport-fit=cover">
<style>
html,body{margin:0;padding:0;width:100%;height:100%;background:${INVORA_OPENING_BG};overflow:hidden;-webkit-text-size-adjust:100%;}
invora-splash{position:fixed;inset:0;width:100%;height:100%;display:block;background:${INVORA_OPENING_BG};}
</style>
</head>
<body>
<script>${INVORA_OPENING_MOTION_OVERRIDE}</script>
<invora-splash id="s" duration="6" fit="contain"></invora-splash>
<script>${js}</script>
<script>
document.getElementById('s').addEventListener('invora:done', function () {
  try { if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage('done'); } catch (e) {}
  try { if (window.parent && window.parent !== window) window.parent.postMessage('invora-opening-done', '*'); } catch (e) {}
});
setTimeout(function () {
  var el = document.getElementById('s');
  try { if (el && el.play) el.play(); } catch (e) {}
}, 80);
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
</script>
</body>
</html>`;
}
