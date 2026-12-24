(() => {
  'use strict';
  const layer = document.getElementById('lizard-motion-layer');
  const control = document.getElementById('lizard-motion-toggle');
  const dialog = document.getElementById('species-profile');
  if (!layer || !control || !dialog) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supported = typeof layer.showPopover === 'function' && typeof layer.hidePopover === 'function';
  const storageKey = 'cheshuya-lizard-motion';
  let enabled = true;
  try { enabled = localStorage.getItem(storageKey) !== 'off'; } catch {}
  let timer = null;
  let currentId = '';
  let direction = 'left';

  function canAnimate() { return supported && enabled && !reduced.matches; }
  function updateControl() {
    document.documentElement.classList.toggle('lizard-motion-enabled', canAnimate());
    control.hidden = !supported || reduced.matches;
    control.setAttribute('aria-pressed',String(enabled));
    control.textContent = 'Анимация ящерицы: ' + (enabled ? 'вкл.' : 'выкл.');
  }
  function stop() {
    if(timer !== null) {clearTimeout(timer);timer=null;}
    if(supported && layer.matches(':popover-open')) layer.hidePopover();
    layer.replaceChildren();
    layer.removeAttribute('data-species');
    layer.removeAttribute('data-direction');
    currentId='';
  }
  function sprite(id) {
    const source = window.LIZARD_GECKO_ART?.[id] || window.LIZARD_OTHER_ART?.[id];
    if(typeof source !== 'string') return null;
    const doc = new DOMParser().parseFromString(source,'image/svg+xml');
    const svg = doc.documentElement;
    if(svg.localName !== 'svg' || doc.querySelector('parsererror,script,foreignObject,image,use,a,iframe,style')) return null;
    for(const node of [svg,...svg.querySelectorAll('*')]) {
      for(const attr of [...node.attributes]) {
        if(/^on/i.test(attr.name) || /^(?:href|xlink:href)$/i.test(attr.name)) node.removeAttribute(attr.name);
      }
    }
    const result = document.importNode(svg,true);
    result.setAttribute('aria-hidden','true');
    result.setAttribute('focusable','false');
    return result;
  }
  function wrap(className,child) {
    const div=document.createElement('div');div.className=className;div.append(child);return div;
  }
  function start(id) {
    stop();
    if(!canAnimate() || !dialog.open || document.hidden) return;
    const art = sprite(id);
    if(!art) return;
    currentId=id;
    layer.dataset.species=id;
    direction=direction==='left'?'right':'left';
    layer.dataset.direction=direction;
    const carrier=wrap('lizard-motion-carrier',wrap('lizard-motion-facing',wrap('lizard-motion-body',art)));
    layer.append(carrier);
    try { layer.showPopover(); } catch {stop();return;}
    carrier.addEventListener('animationend',event=>{
      if(event.target===carrier && event.animationName==='lizard-travel' && currentId===id && layer.contains(carrier)) stop();
    });
    timer=setTimeout(()=>{if(currentId===id && layer.contains(carrier)) stop();},10100);
  }
  control.addEventListener('click',()=>{
    enabled=!enabled;
    try{localStorage.setItem(storageKey,enabled?'on':'off');}catch{}
    stop();
    updateControl();
    if(canAnimate() && dialog.open && dialog.dataset.activeSpecies) start(dialog.dataset.activeSpecies);
  });
  const preferenceChanged=()=>{stop();updateControl();};
  if(typeof reduced.addEventListener==='function') reduced.addEventListener('change',preferenceChanged);
  else if(typeof reduced.addListener==='function') reduced.addListener(preferenceChanged);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  window.addEventListener('pagehide',stop);
  updateControl();
  window.LizardMotion={start,stop};
})();
