(() => {
  'use strict';
  // This is an illustrative wander model, not an animal-biomechanics simulation.
  const TAU = Math.PI * 2;
  const clamp = (n, low, high) => Math.min(high,Math.max(low,n));
  const shortestAngle = (from,to) => Math.atan2(Math.sin(to-from),Math.cos(to-from));
  const randomBetween = (rng,min,max) => min + rng() * (max-min);
  function config(id) {
    if(id==='chameleon') return {speed:48,turn:2.1,stopChance:.55};
    if(id==='iguana') return {speed:64,turn:2.6,stopChance:.32};
    if(id==='skink') return {speed:78,turn:3.3,stopChance:.23};
    if(['house','mourning','day'].includes(id)) return {speed:112,turn:4.6,stopChance:.2};
    return {speed:91,turn:3.9,stopChance:.28};
  }
  function bounds(width,height,radius) {
    const x = Math.min(radius+4,width/2), y = Math.min(radius+4,height/2);
    return {left:x,right:Math.max(x,width-x),top:y,bottom:Math.max(y,height-y)};
  }
  function chooseTarget(state,rng) {
    const b=state.bounds;
    const minDistance=Math.min(112,Math.hypot(b.right-b.left,b.bottom-b.top)*.15);
    let point;
    for(let i=0;i<20;i++) {
      point={x:randomBetween(rng,b.left,b.right),y:randomBetween(rng,b.top,b.bottom)};
      if(Math.hypot(point.x-state.x,point.y-state.y)>=minDistance && !(state.avoid||[]).some(r=>point.x>=r.left&&point.x<=r.right&&point.y>=r.top&&point.y<=r.bottom))break;
    }
    state.target=point;
    state.targetAge=0;
    state.targetLifetime=randomBetween(rng,5,11);
    state.cruise=state.profile.speed*randomBetween(rng,.76,1.22);
  }
  function createModel(width,height,radius,id,rng=Math.random) {
    const b=bounds(width,height,radius);
    const edge=Math.floor(rng()*4);
    const state={
      bounds:b,profile:config(id),x:edge===0?b.left:edge===1?b.right:randomBetween(rng,b.left,b.right),
      y:edge===2?b.top:edge===3?b.bottom:randomBetween(rng,b.top,b.bottom),
      heading:0,speed:0,cruise:0,target:null,targetAge:0,targetLifetime:0,pause:0,
      nextRest:randomBetween(rng,4,11),phase:rng()*TAU
    };
    chooseTarget(state,rng);
    state.heading=Math.atan2(state.target.y-state.y,state.target.x-state.x);
    return state;
  }
  function resizeModel(state,width,height,radius,rng=Math.random) {
    state.bounds=bounds(width,height,radius);
    const b=state.bounds;
    state.x=clamp(state.x,b.left,b.right);state.y=clamp(state.y,b.top,b.bottom);
    state.target.x=clamp(state.target.x,b.left,b.right);state.target.y=clamp(state.target.y,b.top,b.bottom);
    if(Math.hypot(state.target.x-state.x,state.target.y-state.y)<12)chooseTarget(state,rng);
  }
  function stepModel(state,elapsed,rng=Math.random) {
    // Limit elapsed time to avoid large visual jumps after an interrupted frame.
    const dt=clamp(elapsed,0,.05);
    if(dt===0)return state;
    if(state.pause>0) {
      state.pause=Math.max(0,state.pause-dt);
      state.speed*=Math.exp(-12*dt);
      if(state.pause===0)chooseTarget(state,rng);
    } else {
      state.targetAge+=dt;
      state.nextRest-=dt;
      const distance=Math.hypot(state.target.x-state.x,state.target.y-state.y);
      if(distance<18 || state.targetAge>state.targetLifetime || state.nextRest<=0) {
        if(state.nextRest<=0 || rng()<state.profile.stopChance) {
          state.pause=randomBetween(rng,.35,1.55);
          state.nextRest=randomBetween(rng,4,11);
        } else chooseTarget(state,rng);
      }
    }
    if(state.pause<=0) {
      const dx=state.target.x-state.x,dy=state.target.y-state.y;
      const distance=Math.hypot(dx,dy);
      state.phase+=dt*1.6;
      const desired=Math.atan2(dy,dx)+Math.sin(state.phase)*.055;
      const turn=shortestAngle(state.heading,desired);
      state.heading+=clamp(turn,-state.profile.turn*dt,state.profile.turn*dt);
      // Turn first, then accelerate: avoid sideways sliding or abrupt pivots.
      const speedTarget=state.cruise*clamp(distance/45,.24,1)*clamp(1-Math.abs(turn)/2,.12,1);
      state.speed+=(speedTarget-state.speed)*(1-Math.exp(-4.8*dt));
    }
    const b=state.bounds;
    const rawX=state.x+Math.cos(state.heading)*state.speed*dt,rawY=state.y+Math.sin(state.heading)*state.speed*dt;
    state.x=clamp(rawX,b.left,b.right);state.y=clamp(rawY,b.top,b.bottom);
    if(rawX!==state.x || rawY!==state.y) {
      state.speed*=.68;
      if(state.pause===0)chooseTarget(state,rng);
    }
    return state;
  }

  // Node's test runner uses the exact same deterministic state model as the page.
  if(typeof module==='object' && module.exports)module.exports={config,bounds,createModel,resizeModel,stepModel};
  if(typeof document==='undefined')return;
  const layer = document.getElementById('lizard-motion-layer');
  const control = document.getElementById('lizard-motion-toggle');
  const dialog = document.getElementById('species-profile');
  if (!layer || !control || !dialog) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supported = typeof layer.showPopover === 'function' && typeof layer.hidePopover === 'function';
  const storageKey = 'cheshuya-lizard-motion';
  let enabled = true;
  try { enabled = localStorage.getItem(storageKey) !== 'off'; } catch {}
  let frame = null;
  let generation = 0;
  let currentId = '';

  function canAnimate() { return supported && enabled && !reduced.matches; }
  function updateControl() {
    control.hidden = !supported || reduced.matches;
    control.setAttribute('aria-pressed',String(enabled));
    control.setAttribute('aria-label','Анимация ящерицы');
    control.textContent = 'Анимация ящерицы: ' + (enabled ? 'вкл.' : 'выкл.');
  }
  function stop() {
    generation++;
    if(frame!==null){cancelAnimationFrame(frame);frame=null;}
    if(supported && layer.matches(':popover-open'))layer.hidePopover();
    layer.replaceChildren();
    layer.removeAttribute('data-species');
    layer.removeAttribute('data-moving');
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
        if(/^on/i.test(attr.name) || /^(?:href|xlink:href)$/i.test(attr.name))node.removeAttribute(attr.name);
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
  function nearRect(x,y,r,rect) {
    return rect && rect.width>0 && rect.height>0 && x+r>=rect.left && x-r<=rect.right && y+r>=rect.top && y-r<=rect.bottom;
  }
  // Keep the all-screen roam model. Exclude readable content from target selection,
  // and make any crossing invisible, rather than laying translucent art over words.
  const protectedSelectors='.profile-controls,.profile-heading,.profile-navigation,.profile-content,.profile-image figcaption';
  function protectedRects(radius=0) {
    return [...dialog.querySelectorAll(protectedSelectors)].map(el=>el.getBoundingClientRect())
      .filter(r=>r.width>0&&r.height>0).map(r=>({left:r.left-radius,right:r.right+radius,top:r.top-radius,bottom:r.bottom+radius}));
  }
  function opacityAt(state,radius) {
    const x=state.x,y=state.y;
    if(protectedRects(radius).some(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom))return 0;
    const focus=document.activeElement;
    if(focus && focus!==document.body && nearRect(x,y,radius,focus.getBoundingClientRect()))return 0;
    const photo=dialog.querySelector('.profile-image img');
    if(photo && nearRect(x,y,radius*.5,photo.getBoundingClientRect()))return .72;
    return .94;
  }
  function start(id) {
    stop();
    if(!canAnimate() || !dialog.open || document.hidden)return;
    const art=sprite(id);
    if(!art)return;
    currentId=id;
    layer.dataset.species=id;
    const carrier=wrap('lizard-motion-carrier',wrap('lizard-motion-body',art));
    layer.append(carrier);
    try{layer.showPopover();}catch{stop();return;}
    const getSize=()=>({
      width:layer.clientWidth||window.innerWidth,
      height:layer.clientHeight||window.innerHeight,
      radius:Math.hypot(carrier.offsetWidth,carrier.offsetHeight)/2+4
    });
    let size=getSize();
    const model=createModel(size.width,size.height,size.radius,id);
    let last=performance.now(),nextMeasure=0,nextOpacity=0,opacity=0,desiredOpacity=0;
    model.avoid=protectedRects(size.radius);chooseTarget(model,Math.random);
    const run=generation;
    function draw(now) {
      if(run!==generation || currentId!==id || !dialog.open || !canAnimate() || document.hidden) {
        if(run===generation)stop();
        return;
      }
      const elapsed=Math.max(0,(now-last)/1000);last=now;
      // Periodic measurements cover responsive changes without layout reads on every frame.
      if(now>=nextMeasure){
        const updated=getSize();
        if(updated.width!==size.width || updated.height!==size.height || updated.radius!==size.radius){
          size=updated;resizeModel(model,size.width,size.height,size.radius);
        }
        model.avoid=protectedRects(size.radius);
        nextMeasure=now+120;
      }
      stepModel(model,elapsed);
      if(now>=nextOpacity){desiredOpacity=opacityAt(model,size.radius+8);nextOpacity=now+50;}
      if(desiredOpacity===0)opacity=0;
      else opacity+=(desiredOpacity-opacity)*(1-Math.exp(-10*Math.min(elapsed,.05)));
      carrier.style.transform='translate3d('+model.x.toFixed(2)+'px,'+model.y.toFixed(2)+'px,0) translate(-50%,-50%) rotate('+model.heading.toFixed(4)+'rad)';
      carrier.style.opacity=opacity.toFixed(3);
      layer.dataset.moving=model.speed>4?'true':'false';
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  control.addEventListener('click',()=>{
    enabled=!enabled;
    try{localStorage.setItem(storageKey,enabled?'on':'off');}catch{}
    stop();updateControl();
    if(canAnimate() && dialog.open && dialog.dataset.activeSpecies)start(dialog.dataset.activeSpecies);
  });
  const preferenceChanged=()=>{stop();updateControl();};
  if(typeof reduced.addEventListener==='function')reduced.addEventListener('change',preferenceChanged);
  else if(typeof reduced.addListener==='function')reduced.addListener(preferenceChanged);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  window.addEventListener('pagehide',stop);
  updateControl();
  window.LizardMotion={start,stop};
})();
