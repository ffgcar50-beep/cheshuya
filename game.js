(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const W=960,H=560, world=$('game-world'), terrain=$('terrain'), objects=$('game-objects'), playerEl=$('game-player');
  const species=Array.isArray(window.SPECIES)?window.SPECIES:[], art={...window.LIZARD_GECKO_ART,...window.LIZARD_OTHER_ART};
  const traits={
    leopard:['dry',['insect','spider'],'Под камнем','Каменистая равнина','Ночной маршрут'],
    crested:['forest',['insect','fruit'],'В густой листве','Влажный лес','Ночной маршрут'],
    agama:['dry',['insect','greens','fruit'],'В тени кустов','Сухое редколесье','Дневной маршрут'],
    tokay:['forest',['insect','spider'],'В щели дерева','Влажный лес','Ночной маршрут'],
    day:['forest',['insect','fruit','nectar'],'Среди листьев','Тропические ветви','Дневной маршрут'],
    chameleon:['forest',['insect'],'В густой листве','Тропические заросли','Дневной маршрут'],
    iguana:['coast',['algae'],'В расщелине скал','Каменистое побережье','Дневной маршрут'],
    skink:['dry',['insect','snail','fruit','greens'],'В каменистой щели','Сухое редколесье','Дневной маршрут'],
    gargoyle:['forest',['insect','fruit','nectar'],'В густой листве','Лесная опушка','Ночной маршрут'],
    leaf:['forest',['insect'],'Под ветвями','Влажный подлесок','Ночной маршрут'],
    mourning:['coast',['insect','fruit','nectar'],'В растительности','Тропический берег','Ночной маршрут'],
    house:['forest',['insect','spider'],'В щели коры','Тропическая опушка','Ночной маршрут']
  };
  const names={insect:'насекомое',spider:'паука',fruit:'плод',nectar:'нектар',greens:'листья',algae:'водоросли',snail:'улитку'};
  const foodNames={...names,spider:'паук',snail:'улитка'};
  const svg=(content,view='0 0 48 48')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" aria-hidden="true">'+content+'</svg>';
  const icons={
    insect:svg('<g stroke="#332819" stroke-width="2.1" stroke-linecap="round"><path d="M18 18l-9-6m8 13-13 2m14 4L9 39m21-21 9-6m-8 13 13 2m-14 4 9 8M20 15l-6-8m14 8 6-8" fill="none"/><ellipse cx="24" cy="27" rx="9" ry="12" fill="#ad7739"/><circle cx="24" cy="15" r="6" fill="#cfaa5d"/><path d="M24 22v15" fill="none"/></g>'),
    spider:svg('<g stroke="#29271e" stroke-width="2" fill="none" stroke-linecap="round"><path d="M20 22L10 11 4 12m13 14L7 21 3 25m15 6-12 4 2 6m14-7-8 8m13-20 11-11 7 1m-15 14 12-5 3 4m-15 6 12 4-2 6m-14-7 8 8"/><ellipse cx="24" cy="29" rx="8" ry="10" fill="#695443"/><circle cx="24" cy="18" r="5" fill="#9d775a"/></g>'),
    fruit:svg('<path d="M24 13c-15-9-21 8-13 22 5 10 18 10 25 0 8-14 1-28-12-22Z" fill="#ce7854" stroke="#754638" stroke-width="2"/><path d="M24 15q1-12 11-11-3 10-11 11Z" fill="#6d9d4b" stroke="#405c30"/><circle cx="17" cy="21" r="3" fill="#f3c1a0"/>'),
    nectar:svg('<g fill="#e2bb4d" stroke="#916d37"><ellipse cx="24" cy="13" rx="6" ry="11"/><ellipse cx="24" cy="34" rx="6" ry="11"/><ellipse cx="13" cy="24" rx="11" ry="6"/><ellipse cx="35" cy="24" rx="11" ry="6"/><circle cx="24" cy="24" r="6" fill="#ab673e"/></g>'),
    greens:svg('<path d="M8 39Q-2 12 24 6c5 22-4 30-16 33Zm6 1Q20 9 44 14c-1 24-19 29-30 26Z" fill="#80b35f" stroke="#3b6338" stroke-width="1.8"/><path d="M9 40 22 14m-8 25 24-21" stroke="#e0e9ab" stroke-width="1.3"/>'),
    algae:svg('<g fill="none" stroke-linecap="round" stroke-width="6"><path d="M24 42Q11 20 17 6m7 36Q35 21 29 4m-5 37Q8 31 5 20m20 21q17-13 17-28" stroke="#3a7359"/><path d="M23 41Q20 22 24 13m0 29q12-9 12-15" stroke="#84ae65"/></g>'),
    snail:svg('<path d="M7 32q12-1 25 2l7-9 5 2-1 12H7Q2 36 7 32Z" fill="#ad9d69" stroke="#62563c"/><circle cx="21" cy="24" r="14" fill="#bf8b53" stroke="#6d4a2d" stroke-width="2"/><path d="M21 24q-6-7 1-8 10-1 9 9-2 11-13 8" fill="none" stroke="#775239" stroke-width="2"/>')
  };
  const shelterIcon=svg('<ellipse cx="48" cy="64" rx="42" ry="10" fill="#223228" opacity=".3"/><path d="M6 57Q8 20 40 13 75 4 89 56Z" fill="#9d9876" stroke="#515b49" stroke-width="3"/><path d="M22 58Q22 30 47 30 72 31 75 58Z" fill="#253b2d" stroke="#65684c" stroke-width="3"/><path d="M13 38 32 19 67 15 83 39" fill="none" stroke="#cdd2a5" stroke-width="2"/><path d="M14 60 80 59" stroke="#6b8153" stroke-width="4"/>','0 0 96 76');
  let chosen=species[0], state=null, status='ready', last=0, keys=new Set(), target=null, elapsed=0, lastHUD=0, feedback='', overlayMode='start', frameId=null;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const dirMap={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',W:'up',ц:'up',Ц:'up',s:'down',S:'down',ы:'down',Ы:'down',a:'left',A:'left',ф:'left',Ф:'left',d:'right',D:'right',в:'right',В:'right'};
  const pos=(el,x,y)=>{el.style.left=(x/W*100)+'%';el.style.top=(y/H*100)+'%'};
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function rand(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
  const ellipse=(x,y,rx,ry,c,op=1,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" opacity="'+op+'" '+extra+'/>';
  function scene(type) {
    const pal=type==='dry'?['#bcb58c','#dbc69a','#8e8f64','#656d48','#a39f7a']:type==='forest'?['#6f9769','#9eb585','#466c49','#31593c','#a0aa77']:['#bbc2a1','#ded4b3','#829d75','#365e52','#8ea8a0'];
    const r=rand(type==='dry'?124:type==='forest'?452:874); let s='<defs><pattern id="grid" width="38" height="38" patternUnits="userSpaceOnUse"><circle cx="6" cy="11" r="1.2" fill="#223829" opacity=".17"/><circle cx="28" cy="30" r=".75" fill="#f9f0c9" opacity=".32"/></pattern><linearGradient id="ground" x1="0" x2="1" y1="0" y2="1"><stop stop-color="'+pal[0]+'"/><stop offset="1" stop-color="'+pal[1]+'"/></linearGradient></defs><rect width="960" height="560" fill="url(#ground)"/>';
    if(type==='coast'){
      s+='<path d="M710-20Q660 80 759 151T759 300Q745 365 620 433T567 600H980V-20Z" fill="#307c7d"/><path d="M719-10Q675 92 772 152T775 302Q755 375 634 443T582 580" fill="none" stroke="#bce3d3" stroke-width="13" opacity=".48"/><path d="M742-10Q699 88 796 154T797 305Q777 395 652 461T604 580" fill="none" stroke="#e2efde" stroke-width="3" opacity=".72"/>';
      for(let i=0;i<33;i++){let x=730+r()*270,y=r()*560;s+='<path d="M'+x+' '+y+'q17-4 34 0t34 0" fill="none" stroke="#c1dfd0" stroke-width="1.4" opacity=".25"/>'}
    }
    for(let i=0;i<85;i++){let x=r()*W,y=r()*H;s+=ellipse(x,y,20+r()*75,8+r()*22,pal[i%5],.17,'transform="rotate('+Math.round(r()*360)+' '+x+' '+y+')"')}
    s+='<rect width="960" height="560" fill="url(#grid)"/>';
    const edgePlants=[[55,45],[166,36],[291,65],[430,19],[595,45],[875,45],[45,164],[25,316],[63,480],[160,536],[330,519],[483,552],[650,552],[905,475],[938,315],[901,176]];
    for(let i=0;i<edgePlants.length;i++){
      let [x,y]=edgePlants[i],scale=.65+r()*.8;
      if(type==='forest'||type==='coast'&&i<9) {
        s+='<g transform="translate('+x+' '+y+') scale('+scale+')">'+ellipse(0,8,47,24,'#1c3629',.19);
        for(let j=0;j<7;j++){const a=j*Math.PI*2/7+r()*.3,xx=Math.cos(a)*39,yy=Math.sin(a)*31;s+='<path d="M0 0Q'+Math.round(xx*.4-yy*.24)+' '+Math.round(yy*.4+xx*.3)+' '+Math.round(xx)+' '+Math.round(yy)+'Q'+Math.round(xx*.5+yy*.3)+' '+Math.round(yy*.5-xx*.35)+' 0 0Z" fill="'+[pal[2],pal[3],'#b0c58b'][j%3]+'" stroke="#36553b" stroke-width=".8"/><path d="M0 0L'+xx.toFixed(1)+' '+yy.toFixed(1)+'" stroke="#c5d5a4" stroke-width=".7" opacity=".5"/>'}
        s+='</g>';
      } else {
        s+='<g transform="translate('+x+' '+y+') scale('+scale+')">'+ellipse(0,12,43,14,'#55523d',.25)+'<path d="M-39 9-28-13-7-26 27-16 42 9 8 23Z" fill="'+pal[4]+'" stroke="#727752" stroke-width="2"/><path d="M-28-13-7-26 27-16 8-1-20 1Z" fill="#d5cdab" opacity=".65"/></g>';
      }
    }
    if(type==='forest'){s+='<path d="M-35 368Q173 238 397 365T990 380" fill="none" stroke="#40583a" stroke-width="25" opacity=".4"/><path d="M-35 365Q173 235 397 362T990 377" fill="none" stroke="#826b43" stroke-width="17" opacity=".7"/><path d="M-35 360Q173 230 397 357T990 372" fill="none" stroke="#c6a575" stroke-width="3" opacity=".45"/>'}
    for(let i=0;i<35;i++){let x=30+r()*900,y=20+r()*520;if(type==='coast'&&x>600)continue;s+='<path d="M'+x+' '+y+'q-8-10-12-15m12 15q3-15 9-18m-9 18q11-5 16-4" fill="none" stroke="'+pal[3]+'" stroke-width="1.8" opacity=".68" stroke-linecap="round"/>'}
    terrain.innerHTML=s;
  }
  function say(text){if(text!==feedback){feedback=text;$('game-feedback').textContent=text}}
  function addEntity(kind,x,y,content,cls=''){
    const el=document.createElement('div');el.className='game-entity '+kind+' '+cls;el.innerHTML=content;objects.append(el);pos(el,x,y);return el
  }
  function choose(id){
    chosen=species.find(v=>v.id===id)||species[0]; if(!chosen)return;
    $('species-select').value=chosen.id;$('species-latin').textContent=chosen.latin;$('species-habitat').textContent=chosen.region;$('species-diet').textContent=chosen.diet;
    $('species-art').innerHTML=art[chosen.id]||''; $('hud-name').textContent=chosen.name;
    const t=traits[chosen.id];$('biome-label').textContent=t[3];$('world-label').textContent=t[4];scene(t[0]);
    playerEl.querySelector('.game-player-sprite').innerHTML=art[chosen.id]||'';
    pos(playerEl,470,280); playerEl.style.setProperty('--angle','0deg');
  }
  const dpad=Array.from(document.querySelectorAll('.game-dpad button'));
  const overlay=$('game-overlay'), overlayAction=$('overlay-action');
  function focusVisible(el){
    if(!el||el.hidden||el.disabled)return;
    el.focus({preventScroll:true});
    const r=el.getBoundingClientRect?.();
    if(r&&(r.top<12||r.bottom>(window.innerHeight||document.documentElement.clientHeight)-12)) {
      el.scrollIntoView?.({block:'nearest',inline:'nearest',behavior:'instant'});
    }
  }
  function focusPlayArea(){
    // Starting/resuming is intentional navigation: show the HUD, field and touch controls together.
    if(window.innerWidth<=640) {
      world.closest('.game-stage')?.scrollIntoView?.({block:'start',inline:'nearest',behavior:'instant'});
    }
    focusVisible(world);
  }
  function inPlayArea(el=document.activeElement){
    return !!el&&(el===world||world.contains(el)||!!el.closest?.('.game-controls'));
  }
  function clearInput(){
    target=null;keys.clear();dpad.forEach(el=>el.classList.remove('held'));
    playerEl.classList.remove('moving');state?.npcs.forEach(n=>n.el.classList.remove('moving'));
  }
  function stopLoop(){if(frameId!==null){cancelAnimationFrame(frameId);frameId=null;}last=0;}
  function startLoop(){if(frameId===null&&status==='playing')frameId=requestAnimationFrame(tick);}
  function syncControls(){
    const playing=status==='playing', selecting=status==='ready';
    dpad.forEach(el=>{el.disabled=!playing;});
    $('interact').disabled=!playing;$('pause').disabled=!playing;$('pause').textContent=status==='paused'?'На паузе':'Пауза';
    $('species-select').disabled=!selecting;$('start').disabled=!selecting;
    $('start').textContent=selecting?'Начать игру':'Игра начата';
    $('reset').disabled=selecting;world.tabIndex=playing?0:-1;
    world.classList.toggle('is-playing',playing);
  }
  function setup(){
    const t=traits[chosen.id], suitable=t[1];
    stopLoop();clearInput();objects.replaceChildren();elapsed=0;last=0;lastHUD=0;
    state={player:{x:470,y:280},angle:0,fullness:75,energy:90,score:0,rest:false,meet:false,won:false,food:[],npcs:[],shelter:null,avoidTime:0};
    const r=rand(734+chosen.id.charCodeAt(0)), points=[[135,116],[385,99],[663,104],[115,285],[324,244],[582,240],[170,440],[388,459],[617,421],[759,365],[824,200],[835,492]];
    if(chosen.id==='iguana') { points.splice(0,points.length,...[[742,80],[798,146],[790,225],[790,286],[750,350],[677,412],[640,466],[600,500],[860,394],[519,150],[850,100],[330,442]]) }
    points.forEach(([x,y],i)=>{
      const wrong=i===9||i===11, invalid=Object.keys(names).filter(k=>!suitable.includes(k));
      let type=wrong?invalid[Math.floor(r()*invalid.length)] : suitable[i%suitable.length];
      if(!type)type=suitable[0];
      const el=addEntity('game-food',x,y,icons[type]);
      state.food.push({type,x,y,baseX:x,baseY:y,phase:r()*6,el,eaten:false,valid:suitable.includes(type),mobile:type==='insect'||type==='spider'||type==='snail'});
    });
    let sx=240,sy=100;
    state.shelter={x:sx,y:sy,el:addEntity('game-shelter',sx,sy,shelterIcon)};
    [[760,115,false],[765,450,true]].forEach(([x,y,hostile],i)=>{
      if(chosen.id==='iguana'){x=i?422:650;y=i?405:70}
      const content='<div class="game-npc-sprite">'+(art[chosen.id]||'')+'</div>';
      const el=addEntity('game-npc',x,y,content,hostile?'hostile':'');
      state.npcs.push({x,y,baseX:x,baseY:y,el,hostile,phase:r()*6,seen:false,followUntil:0});
    });
    playerEl.querySelector('.game-player-sprite').innerHTML=art[chosen.id]||'';
    pos(playerEl,state.player.x,state.player.y);
    status='playing';overlayMode='start';overlay.hidden=true;overlayAction.hidden=true;syncControls();
    say('Найди пищу своего вида. Подойди к предмету и нажми E или «Действие».');updateHUD();focusPlayArea();startLoop();
  }
  function setGoal(id,done){const el=$(id);el.classList.toggle('done',done);el.querySelector('[aria-hidden]').textContent=done?'✓':'○';el.querySelector('.game-goal-status').textContent=done?'Выполнено':'Не выполнено'}
  function updateHUD(){
    if(!state)return;
    const f=Math.round(state.fullness),e=Math.round(state.energy);
    $('fullness').value=f;$('energy').value=e;$('fullness-value').textContent=f+'%';$('energy-value').textContent=e+'%';$('food-count').textContent=Math.min(state.score,5);
    setGoal('goal-food',state.score>=5);setGoal('goal-rest',state.rest);setGoal('goal-meet',state.meet);
  }
  function nearest(){
    if(!state)return null;
    const list=state.food.filter(o=>!o.eaten).map(o=>({...o,ref:o,kind:'food'}));
    list.push({...state.shelter,ref:state.shelter,kind:'rest'});
    state.npcs.forEach(o=>list.push({...o,ref:o,kind:'npc'}));
    return list.map(o=>({...o,d:dist(state.player,o)})).filter(o=>o.d<80).sort((a,b)=>a.d-b.d)[0]||null;
  }
  function showOverlay(mode,kicker,title,desc,button,moveFocus=false){
    overlayMode=mode;$('overlay-kicker').textContent=kicker;$('overlay-title').textContent=title;$('overlay-text').textContent=desc;overlayAction.textContent=button||'';overlayAction.hidden=mode==='start';overlay.hidden=false;
    clearInput();stopLoop();syncControls();
    if(moveFocus&&!overlayAction.hidden)focusVisible(overlayAction);
  }
  function interact(){
    if(status!=='playing'||!state)return;
    const n=nearest();
    if(!n){say('Подойди ближе к пище, укрытию или сородичу.');return}
    if(n.kind==='food'){
      if(!n.valid){say('Эта пища не входит в игровой рацион выбранного вида. Ищи другую.');return}
      n.ref.eaten=true;n.el.remove();state.score++;state.fullness=clamp(state.fullness+16,0,100);state.energy=clamp(state.energy+4,0,100);
      say('Пища найдена: '+foodNames[n.type]+'. '+(state.score>=5?'Цель питания выполнена.':'Ещё '+(5-state.score)+' до цели.'));
    }else if(n.kind==='rest'){
      state.rest=true;state.energy=100;say('Отдых в укрытии: силы восстановлены.');
    }else if(n.hostile){
      state.energy=clamp(state.energy-7,0,100);say('Сородич охраняет свою территорию. Лучше отойти и дать ему пространство.');
    }else{
      state.meet=true;n.ref.seen=true;n.ref.followUntil=elapsed+12;n.el.classList.add('visited');say('Наблюдение записано. В этой модели сородич ненадолго следует за тобой.');
    }
    updateHUD();
    if(state.score>=5&&state.rest&&state.meet&&!state.won){
      const moveFocus=inPlayArea();state.won=true;status='victory';showOverlay('continue','МАРШРУТ ЗАВЕРШЁН','Цели выполнены!','Пять порций пищи, отдых и наблюдение. Можно продолжить свободную прогулку или выбрать другой вид.','Продолжить прогулку',moveFocus);say('Цели выполнены! Можно продолжить свободную прогулку.');
    }
  }
  function pause(moveFocus=true){
    if(status==='playing'){
      status='paused';showOverlay('resume','ПЕРЕРЫВ','Пауза','Прогресс сохранён в этой прогулке.','Продолжить прогулку',moveFocus);
      say('Прогулка на паузе.');
    }else if(status==='paused'&&moveFocus){resume()}
  }
  function resume(){if(status!=='paused'&&status!=='victory')return;status='playing';overlay.hidden=true;overlayAction.hidden=true;syncControls();last=0;focusPlayArea();say('Прогулка продолжается.');startLoop();}
  function ready(moveFocus=false){
    stopLoop();clearInput();status='ready';state=null;objects.replaceChildren();choose($('species-select').value);
    $('fullness').value=75;$('energy').value=90;$('fullness-value').textContent='75%';$('energy-value').textContent='90%';$('food-count').textContent='0';
    setGoal('goal-food',false);setGoal('goal-rest',false);setGoal('goal-meet',false);
    showOverlay('start','ЕСЛИ БЫ ТЫ БЫЛ ЯЩЕРИЦЕЙ','Выбери свой вид','У каждого вида своя среда и подходящая пища. Нажми «Начать игру» в панели выбора.','');
    say('Готов к исследованию.');
    if(moveFocus)focusVisible($('species-select'));
  }
  function tick(now){
    frameId=null;
    if(status!=='playing'||!state){last=0;return}
    const dt=last?Math.min((now-last)/1000,.05):0;last=now;elapsed+=dt;
    const p=state.player;
    let dx=(keys.has('right')?1:0)-(keys.has('left')?1:0),dy=(keys.has('down')?1:0)-(keys.has('up')?1:0);
    if(dx||dy)target=null;
    else if(target){const d=dist(target,p);if(d<12){target=null}else{dx=(target.x-p.x)/d;dy=(target.y-p.y)/d}}
    const moving=!!(dx||dy);
    if(moving){const norm=Math.hypot(dx,dy)||1;const speed=145*(state.energy<15?.5:1);
      p.x=clamp(p.x+dx/norm*speed*dt,40,W-40);p.y=clamp(p.y+dy/norm*speed*dt,38,H-38);
      state.angle=Math.atan2(dy,dx)*180/Math.PI;state.energy=clamp(state.energy-dt*.72,0,100);
    }else state.energy=clamp(state.energy+dt*.22,0,100);
    state.fullness=clamp(state.fullness-dt*(moving?.38:.22),0,100);
    pos(playerEl,p.x,p.y);playerEl.style.setProperty('--angle',state.angle+'deg');playerEl.classList.toggle('moving',moving&&!motion.matches);
    if(!motion.matches)state.food.forEach(o=>{
      if(!o.mobile||o.eaten)return;
      const d=dist(o,p),flee=d<100&&d>0,slow=o.type==='snail'?7:18;
      const gx=flee?o.x+(o.x-p.x)/d*28:o.baseX+Math.cos(elapsed*.8+o.phase)*17,
        gy=flee?o.y+(o.y-p.y)/d*28:o.baseY+Math.sin(elapsed*.7+o.phase)*13;
      const dd=Math.hypot(gx-o.x,gy-o.y);
      if(dd>1){const step=Math.min(dd,(flee?slow*1.6:slow)*dt);o.x=clamp(o.x+(gx-o.x)/dd*step,42,W-42);o.y=clamp(o.y+(gy-o.y)/dd*step,38,H-38);pos(o.el,o.x,o.y)}
    });
    state.npcs.forEach(n=>{
      const following=n.followUntil>elapsed;
      const gx=following?p.x-45:n.baseX+(motion.matches?0:Math.cos(elapsed*.28+n.phase)*28),gy=following?p.y+38:n.baseY+(motion.matches?0:Math.sin(elapsed*.36+n.phase)*19);
      const dd=Math.hypot(gx-n.x,gy-n.y);
      if(dd>4&&(!motion.matches||following&&moving)){const step=Math.min(dd,95*dt);const a=Math.atan2(gy-n.y,gx-n.x);n.x=clamp(n.x+Math.cos(a)*step,38,W-38);n.y=clamp(n.y+Math.sin(a)*step,38,H-38);n.el.style.setProperty('--npc-angle',(a*180/Math.PI)+'deg');pos(n.el,n.x,n.y);n.el.classList.toggle('moving',!motion.matches)}else n.el.classList.remove('moving');
    });
    const close=nearest();
    state.food.forEach(o=>o.el.classList.toggle('near',close?.ref===o));
    state.shelter.el.classList.toggle('near',close?.ref===state.shelter);
    const btn=$('interact');
    let text='Действие';
    if(close?.kind==='food')text=close.valid?(close.type==='algae'?'Собрать водоросли':'Съесть '+names[close.type]):'Проверить пищу';
    if(close?.kind==='rest')text='Отдохнуть';
    if(close?.kind==='npc')text=close.hostile?'Территория':'Наблюдать';
    if(btn.dataset.action!==text){btn.dataset.action=text;btn.innerHTML=text+' <kbd>E</kbd>'}
    if(now-lastHUD>200){lastHUD=now;updateHUD()}
    if(state.fullness<=0){const moveFocus=inPlayArea();status='lost';showOverlay('restart','ПРОГУЛКА ЗАВЕРШЕНА','Пора подкрепиться','В игровой модели запас пищи иссяк. На новом маршруте собирай подходящую еду чаще.','Попробовать ещё раз',moveFocus);say('Прогулка завершена.')}
    startLoop();
  }
  if(!species.length||!species.every(v=>v&&traits[v.id]))return;
  species.forEach(s=>{const o=document.createElement('option');o.value=s.id;o.textContent=s.name;$('species-select').append(o)});
  const requested=new URLSearchParams(location.search).get('species');$('species-select').value=species.some(s=>s.id===requested)?requested:species[0].id;ready();$('game-layout').hidden=false;$('game-fallback').hidden=true;
  $('species-select').addEventListener('change',()=>{if(status!=='ready')return;ready();say('Выбран новый вид. Начни прогулку.')});
  $('start').addEventListener('click',()=>{if(status==='ready')setup()});$('reset').addEventListener('click',()=>ready(true));$('interact').addEventListener('click',interact);$('pause').addEventListener('click',()=>pause(true));
  overlayAction.addEventListener('click',()=>{if(overlayMode==='resume'||overlayMode==='continue')resume();else if(overlayMode==='restart'&&status==='lost')setup()});
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||/^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName))return;
    if(e.key==='Escape'){if(inPlayArea(e.target)&&(status==='playing'||status==='paused')){e.preventDefault();pause(true)}return}
    if(status!=='playing'||!(e.target===world||e.target.closest?.('.game-controls')))return;
    if(dirMap[e.key]){e.preventDefault();keys.add(dirMap[e.key]);return}
    if([' ','e','E','у','У'].includes(e.key)&&!e.repeat&&(e.key!==' '||e.target.tagName!=='BUTTON')){e.preventDefault();interact()}
  });
  document.addEventListener('keyup',e=>{if(dirMap[e.key])keys.delete(dirMap[e.key])});
  document.querySelectorAll('.game-dpad button').forEach(b=>{
    const d=b.dataset.dir;
    const release=()=>{keys.delete(d);b.classList.remove('held')};
    b.addEventListener('pointerdown',e=>{if(status!=='playing')return;e.preventDefault();b.setPointerCapture?.(e.pointerId);keys.add(d);b.classList.add('held')});
    b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);
    b.addEventListener('click',e=>{if(e.detail!==0||status!=='playing')return; const p=state.player;target={x:clamp(p.x+(d==='right'?45:d==='left'?-45:0),40,W-40),y:clamp(p.y+(d==='down'?45:d==='up'?-45:0),38,H-38)};});
  });
  world.addEventListener('pointerdown',e=>{
    if(status!=='playing'||e.target.closest('button'))return;
    const r=world.getBoundingClientRect();target={x:clamp((e.clientX-r.left)/r.width*W,40,W-40),y:clamp((e.clientY-r.top)/r.height*H,38,H-38)};world.focus({preventScroll:true});
  });
  window.addEventListener('blur',()=>{keys.clear();target=null;if(status==='playing')pause(false)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&status==='playing')pause(false)});
})();
