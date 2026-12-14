/* js/story.js: Story state (APP, STORY), speech bubbles, illustrated choice cards, ambient house-life engine (RAF loop, time of day, pets).
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === STORY STATE, AMBIENT HOUSE LIFE & SCENES (S0 -> S9) ===
// ============================================================================
const STORY={c1:null,c2:null,c3:null,fixDismissed:false,uniformHung:false};
function resetStoryChoices(){STORY.c1=null;STORY.c2=null;STORY.c3=null;STORY.fixDismissed=false;STORY.uniformHung=false;if(typeof APP!=='undefined')APP.hookSeen=false}
function fillDefaultChoices(){if(!STORY.c1)STORY.c1='A';if(!STORY.c2)STORY.c2='B';if(!STORY.c3)STORY.c3='B'}
function storySummaryText(){
  const p1=STORY.c1==='B'?'Mom said wait':'Mom said yes!';
  const p2=STORY.c2==='A'?'Dad was tired':'Dad was happy';
  const p3=STORY.c3==='A'?'Budget trip':'Big trip';
  return `${p1} · ${p2} · ${p3}`;
}

const APP={
  scene:0,
  homeCity:INDIA_CITIES.find(c=>c.name==='Lucknow')||INDIA_CITIES[0],
  place:normalizePlace(PLACES.goa),
  selected:new Set(), // ALWAYS stores stable string attraction IDs!
  algo:'dp',
  icOverride:null, // null = auto, or 'car'|'train'|'flight'
  trainClass:'ac', // 'ac'|'sleeper'
  intercity:null,
  overlayAll:false,
  speed:1.5,
  plan:null,
  compare:null,
  budget:null,
  timers:[],
  tweens:[],
  memories:[],   // polaroids clicked during the trip (S8) for the S9 album
  diffMode:false, // planner map: Greedy vs optimal "spot the difference"
  hookSeen:false  // S7 "which way should we go?" story hook already played
};
// Initialize default 6 Goa spots by stable ID
APP.place.spots.slice(0,6).forEach(s=>APP.selected.add(s.id));
APP.intercity=computeIntercity(APP.homeCity,APP.place,null,APP.trainClass);

function clearSceneRunners(){
  APP.timers.forEach(t=>clearTimeout(t));APP.timers=[];
  APP.tweens.forEach(tw=>{try{tw.kill()}catch(e){}});APP.tweens=[];
  hideChoice();
  stopAmbient();
  if(window.gsap){try{gsap.killTweensOf('#cam,#k-boy,#k-girl,#room-door,#s6-laptop,#dad-in,#dad-thought,#s3-kids-a,#s3-kids-b')}catch(e){}}
}
function afterMs(ms,fn){const id=setTimeout(fn,ms);APP.timers.push(id);return id}

function showSpeech(who,roleCls,text,pitch=1){
  const wrap=$('#speech-wrap');
  wrap.innerHTML=`<div class="bubble show"><span class="spk ${roleCls}">${who}</span><span id="tw-txt"></span></div>`;
  const el=$('#tw-txt');
  setAmbientCalm(true);
  setMusicDuck(true);
  speakAs(who,roleCls,text);   // the speaker's own voice profile (js/audio.js VOICES)
  if(RM){el.textContent=text;return}
  let i=0;
  const tick=()=>{if(!$('#tw-txt'))return;el.textContent=text.slice(0,++i);if(i<text.length)afterMs(20,tick)};
  tick();
}
function clearSpeech(){
  $('#speech-wrap').innerHTML='';
  if(!CHOICE_STATE.active){
    setAmbientCalm(false);
    if(APP.scene!==72)setMusicDuck(false);
  }
}

// --- Illustrated Story Choice System (2 Cards + Keys 1/2 + 20s Soft Countdown) ---
const CHOICE_STATE={active:false,num:0,timer:0,iv:0,cb:null,secLeft:20};
function hideChoice(){
  CHOICE_STATE.active=false;CHOICE_STATE.cb=null;CHOICE_STATE.num=0;
  if(CHOICE_STATE.timer){clearTimeout(CHOICE_STATE.timer);CHOICE_STATE.timer=0}
  if(CHOICE_STATE.iv){clearInterval(CHOICE_STATE.iv);CHOICE_STATE.iv=0}
  const ov=$('#choice-overlay');
  if(ov){ov.classList.remove('show');ov.setAttribute('aria-hidden','true')}
  if(!$('#speech-wrap').innerHTML)setAmbientCalm(false);
}
function pickChoice(opt){
  if(!CHOICE_STATE.active)return;
  const num=CHOICE_STATE.num,cb=CHOICE_STATE.cb;
  STORY['c'+num]=opt;
  if(num===3)STORY.fixDismissed=false;
  hideChoice();
  ka();
  if(cb)cb(opt);
}
function showChoice(num,cfg,onPick){
  hideChoice();
  clearSpeech();
  CHOICE_STATE.active=true;CHOICE_STATE.num=num;CHOICE_STATE.cb=onPick;CHOICE_STATE.secLeft=20;
  setAmbientCalm(true);
  $('#ch-prompt').textContent=cfg.prompt;
  $('#ch-timer-txt').textContent='Auto-picking 1 in 20s';
  const cardsEl=$('#ch-cards');
  cardsEl.innerHTML=[
    {opt:'A',key:'1',item:cfg.a},
    {opt:'B',key:'2',item:cfg.b}
  ].map(({opt,key,item})=>`<button type="button" class="ch-card" data-choice-opt="${opt}" aria-label="Option ${key}: ${item.title}">
    ${item.svg}
    <div class="ch-txt">
      <span class="ch-key"><kbd>${key}</kbd> Option ${opt}</span>
      <span class="ch-lbl">${item.title}</span>
      <span class="ch-sub">${item.sub}</span>
    </div>
  </button>`).join('');
  cardsEl.querySelectorAll('.ch-card').forEach(btn=>{
    btn.onclick=()=>pickChoice(btn.dataset.choiceOpt);
  });
  const bar=$('#ch-prog-bar');
  bar.style.transition='none';bar.style.transform='scaleX(1)';
  const ov=$('#choice-overlay');
  ov.classList.add('show');ov.setAttribute('aria-hidden','false');
  requestAnimationFrame(()=>{bar.style.transition='transform 20s linear';bar.style.transform='scaleX(0)'});
  CHOICE_STATE.iv=setInterval(()=>{
    CHOICE_STATE.secLeft=Math.max(0,CHOICE_STATE.secLeft-1);
    $('#ch-timer-txt').textContent=`Auto-picking 1 in ${CHOICE_STATE.secLeft}s`;
  },1000);
  CHOICE_STATE.timer=setTimeout(()=>pickChoice('A'),20000);
}

// Mini flat-cartoon SVGs for Choice Cards
const CH_ART={
  c1a:`<svg viewBox="0 0 88 68" aria-hidden="true"><rect width="88" height="68" fill="#fef3c7"/><circle cx="44" cy="30" r="16" fill="#0d9488"/><circle cx="44" cy="24" r="11" fill="#e5a97c"/><path d="M39,26 Q44,31 49,26" fill="none" stroke="#9a3412" stroke-width="2.2" stroke-linecap="round"/><text x="16" y="24" font-size="14">✨</text><text x="64" y="24" font-size="14">🎉</text><text x="44" y="59" text-anchor="middle" font-size="11" font-weight="800" fill="#b45309">YES!</text></svg>`,
  c1b:`<svg viewBox="0 0 88 68" aria-hidden="true"><rect width="88" height="68" fill="#e0f2fe"/><circle cx="44" cy="31" r="19" fill="#fff" stroke="#1e3a5f" stroke-width="3"/><line x1="44" y1="31" x2="44" y2="19" stroke="#1e3a5f" stroke-width="2.6" stroke-linecap="round"/><line x1="44" y1="31" x2="54" y2="35" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/><text x="44" y="61" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1e3a5f">WAIT</text></svg>`,
  c2a:`<svg viewBox="0 0 88 68" aria-hidden="true"><rect width="88" height="68" fill="#ede9fe"/><circle cx="34" cy="32" r="14" fill="#d99564"/><line x1="28" y1="30" x2="32" y2="30" stroke="#1e293b" stroke-width="2"/><line x1="36" y1="30" x2="40" y2="30" stroke="#1e293b" stroke-width="2"/><path d="M30,38 Q34,35 38,38" fill="none" stroke="#9a3412" stroke-width="2"/><rect x="55" y="24" width="16" height="24" rx="3" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><text x="44" y="61" text-anchor="middle" font-size="10" font-weight="800" fill="#5b21b6">MAX 5 STOPS</text></svg>`,
  c2b:`<svg viewBox="0 0 88 68" aria-hidden="true"><rect width="88" height="68" fill="#dcfce7"/><circle cx="44" cy="30" r="15" fill="#d99564"/><circle cx="39" cy="27" r="2.2" fill="#1e293b"/><circle cx="49" cy="27" r="2.2" fill="#1e293b"/><path d="M37,33 Q44,41 51,33" fill="none" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round"/><text x="14" y="24" font-size="15">🎊</text><text x="64" y="24" font-size="15">😄</text><text x="44" y="61" text-anchor="middle" font-size="10" font-weight="800" fill="#15803d">NO LIMIT</text></svg>`,
  c3a:`<svg viewBox="0 0 88 68" aria-hidden="true"><rect width="88" height="68" fill="#fee2e2"/><circle cx="44" cy="30" r="18" fill="#fef3c7" stroke="#b91c1c" stroke-width="3"/><text x="44" y="37" text-anchor="middle" font-size="22" font-weight="800" fill="#b91c1c">₹</text><text x="44" y="61" text-anchor="middle" font-size="10" font-weight="800" fill="#991b1b">BUDGET CAP</text></svg>`,
  c3b:`<svg viewBox="0 0 88 68" aria-hidden="true"><rect width="88" height="68" fill="#dbeafe"/><rect x="22" y="18" width="44" height="30" rx="6" fill="#f59e0b" stroke="#1e3a5f" stroke-width="2.5"/><path d="M34,18 V12 H54 V18" fill="none" stroke="#1e3a5f" stroke-width="2.5"/><text x="44" y="38" text-anchor="middle" font-size="15">🗺️</text><text x="44" y="61" text-anchor="middle" font-size="10" font-weight="800" fill="#1d4ed8">BIG TRIP!</text></svg>`
};

// ============================================================================
// === AUTOMATIC AMBIENT HOUSE LIFE ENGINE (SINGLE RAF LOOP + TIME-OF-DAY) ===
// ============================================================================
const AMBIENT={
  active:false,raf:0,lastTs:0,simT:0,
  timeOfDay:0, // 0 = afternoon (4:00), 0.78 = evening/night (8:30), 1 = late night (11:15)
  targetTod:null,todDur:0,todStart:0,todFrom:0,
  calm:false,speedScale:1,
  catMode:'active', // 'active' | 'sleep'
  dogMode:'sit',    // 'follow' | 'play' | 'sit' | 'door' | 'dinner' | 'sleep'
  dogX:210,dogY:540,dogTargetX:210,dogTargetY:540,dogDir:1,
  catX:390,catY:558,catDir:1,catState:'chase',catTimer:0,
  flyX:560,flyY:420,
  fpsSamples:[],
  els:null
};

function cacheAmbientEls(){
  AMBIENT.els={
    skySun:$('#amb-sky-sun'),skyNight:$('#amb-sky-night'),
    sun:$('#amb-sun'),moon:$('#amb-moon-grp'),bird:$('#amb-bird'),
    ff:[0,1,2].map(i=>$('#amb-ff'+i)),
    tintSun:$('#amb-tint-sun'),tintNight:$('#amb-tint-night'),
    lamp1:$('#amb-lamp1'),lamp2:$('#amb-lamp2'),aqGlow:$('#amb-aq-glow'),
    clkH:$('#amb-clk-h'),clkM:$('#amb-clk-m'),
    fan:$('#amb-fan'),curtL:$('#amb-curt-l'),curtR:$('#amb-curt-r'),
    tvGlow:$('#amb-tv-glow'),
    fish:[0,1,2].map(i=>$('#amb-f'+i)),
    bub:[0,1].map(i=>$('#amb-bub'+i)),
    plant:$('#amb-plant'),
    cat:$('#amb-cat'),catBody:$('#amb-cat-body'),fly:$('#amb-fly'),
    dog:$('#amb-dog'),dogTail:$('#amb-dog-tail'),dogEar:$('#amb-dog-ear'),dogBark:$('#amb-dog-bark'),dogBarkInner:$('#amb-dog-bark-inner'),
    steam0:$('#amb-steam0'),steam1:$('#amb-steam1')
  };
}

function setAmbientCalm(isCalm){AMBIENT.calm=!!isCalm}

function applyTimeOfDay(t){
  AMBIENT.timeOfDay=Math.max(0,Math.min(1,t));
  const e=AMBIENT.els;if(!e)return;
  // Sky layers: 0..0.45 afternoon->sunset, 0.45..0.78 sunset->night
  const sunOp=t<0.45?(t/0.45):Math.max(0,1-(t-0.45)/0.33);
  const nightOp=Math.max(0,Math.min(1,(t-0.42)/0.36));
  if(e.skySun)e.skySun.style.opacity=sunOp.toFixed(3);
  if(e.skyNight)e.skyNight.style.opacity=nightOp.toFixed(3);
  // Sun arcs down into horizon
  if(e.sun){
    const sx=990-t*120,sy=128+t*185;
    e.sun.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`;
    e.sun.style.opacity=Math.max(0,1-t*1.65).toFixed(3);
  }
  // Moon & stars fade in after t=0.52
  if(e.moon)e.moon.style.opacity=Math.max(0,Math.min(1,(t-0.52)/0.28)).toFixed(3);
  // Afternoon bird visible while t < 0.36
  if(e.bird)e.bird.style.opacity=Math.max(0,Math.min(1,(0.36-t)/0.16)).toFixed(3);
  // Room lighting tints (golden sunset glow -> cool night shade)
  if(e.tintSun)e.tintSun.style.opacity=(sunOp*0.24).toFixed(3);
  if(e.tintNight)e.tintNight.style.opacity=(nightOp*0.44).toFixed(3);
  // Lamps fade on sequentially during S3 sunset (lamp1 at 0.42..0.58, lamp2 at 0.58..0.74)
  if(e.lamp1)e.lamp1.style.opacity=Math.max(0,Math.min(1,(t-0.42)/0.16)).toFixed(3);
  if(e.lamp2)e.lamp2.style.opacity=Math.max(0,Math.min(1,(t-0.58)/0.16)).toFixed(3);
  if(e.aqGlow)e.aqGlow.style.opacity=Math.max(0.12,nightOp*0.95).toFixed(3);
  // Wall clock synced to timeOfDay: 0.0 -> 4:00, 0.78 -> 8:30, 1.0 -> 11:15
  const hrs=t<=0.78?(4+(t/0.78)*4.5):(8.5+((t-0.78)/0.22)*2.75);
  const hDeg=(hrs%12)*30;
  const mDeg=(hrs%1)*360;
  if(e.clkH)e.clkH.style.transform=`rotate(${hDeg.toFixed(1)}deg)`;
  if(e.clkM)e.clkM.style.transform=`rotate(${mDeg.toFixed(1)}deg)`;
}

function setTimeOfDay(t){AMBIENT.targetTod=null;applyTimeOfDay(t)}
function animateTimeOfDay(from,to,durMs){
  AMBIENT.todFrom=from;AMBIENT.targetTod=to;AMBIENT.todDur=durMs;AMBIENT.todStart=performance.now();
  applyTimeOfDay(from);
}

function startAmbient(opts={}){
  stopAmbient();
  cacheAmbientEls();
  AMBIENT.active=true;
  AMBIENT.lastTs=performance.now();
  AMBIENT.simT=0;
  AMBIENT.calm=false;
  AMBIENT.speedScale=1;
  AMBIENT.catMode=opts.catMode||'active';
  AMBIENT.dogMode=opts.dogMode||'sit';
  AMBIENT.dogX=opts.dogX!=null?opts.dogX:220;
  AMBIENT.dogY=opts.dogY!=null?opts.dogY:545;
  AMBIENT.dogTargetX=AMBIENT.dogX;AMBIENT.dogTargetY=AMBIENT.dogY;
  AMBIENT.dogDir=opts.dogDir||1;
  AMBIENT.catX=AMBIENT.catMode==='sleep'?935:395;
  AMBIENT.catY=AMBIENT.catMode==='sleep'?282:562;
  AMBIENT.catState=AMBIENT.catMode==='sleep'?'sleep':'chase';
  AMBIENT.catTimer=0;
  AMBIENT.fpsSamples=[];
  applyTimeOfDay(opts.timeOfDay!=null?opts.timeOfDay:0);
  // Set initial positions once (also works for reduced-motion)
  ambientRenderFrame(0.016,true);
  AMBIENT.raf=requestAnimationFrame(ambientTick);
}

function stopAmbient(){
  AMBIENT.active=false;
  AMBIENT.targetTod=null;
  if(AMBIENT.raf){cancelAnimationFrame(AMBIENT.raf);AMBIENT.raf=0}
}

function ambientTick(now){
  if(!AMBIENT.active)return;
  if(document.hidden){AMBIENT.lastTs=now;AMBIENT.raf=requestAnimationFrame(ambientTick);return}
  const rawDt=Math.min(0.05,Math.max(0.001,(now-AMBIENT.lastTs)/1000));
  AMBIENT.lastTs=now;
  // Track observed FPS
  const instFps=1/rawDt;
  AMBIENT.fpsSamples.push(instFps);
  if(AMBIENT.fpsSamples.length>90)AMBIENT.fpsSamples.shift();

  // Smooth timeOfDay interpolation (runs even under prefers-reduced-motion as lighting fade)
  if(AMBIENT.targetTod!=null){
    const p=Math.max(0,Math.min(1,(now-AMBIENT.todStart)/AMBIENT.todDur));
    applyTimeOfDay(AMBIENT.todFrom+(AMBIENT.targetTod-AMBIENT.todFrom)*p);
    if(p>=1)AMBIENT.targetTod=null;
  }

  // Under prefers-reduced-motion, keep everything still except lighting fades
  if(!RM){
    const wantSpeed=AMBIENT.calm?0.22:1;
    AMBIENT.speedScale+=(wantSpeed-AMBIENT.speedScale)*Math.min(1,rawDt*6);
    AMBIENT.simT+=rawDt*AMBIENT.speedScale;
    ambientRenderFrame(rawDt*AMBIENT.speedScale,false);
  }
  AMBIENT.raf=requestAnimationFrame(ambientTick);
}

function ambientRenderFrame(dt,isInit){
  const e=AMBIENT.els;if(!e)return;
  const s=AMBIENT.simT,tod=AMBIENT.timeOfDay;

  // 1. Ceiling fan & swaying curtains & subtle TV flicker
  if(e.fan){
    const sp=Math.cos(s*6.2);
    e.fan.style.transform=`scaleX(${(0.25+0.75*Math.abs(sp)).toFixed(3)})`;
  }
  if(e.curtL)e.curtL.style.transform=`skewX(${(Math.sin(s*1.2)*2.4).toFixed(2)}deg)`;
  if(e.curtR)e.curtR.style.transform=`skewX(${(Math.sin(s*1.2+1.2)*2.4).toFixed(2)}deg)`;
  if(e.tvGlow)e.tvGlow.style.opacity=(0.35+0.25*Math.sin(s*4.1)+0.1*Math.sin(s*9.3)).toFixed(3);

  // 2. Aquarium: 3 fish swimming smoothly and turning at glass, bubbles rising, swaying plant
  const fCfg=[
    {cx:1163,cy:354,rx:46,ry:12,spd:0.72,ph:0.2},
    {cx:1163,cy:378,rx:42,ry:10,spd:-0.58,ph:2.1},
    {cx:1163,cy:365,rx:34,ry:15,spd:0.92,ph:4.0}
  ];
  e.fish.forEach((el,i)=>{
    if(!el)return;
    const c=fCfg[i],ang=s*c.spd+c.ph;
    const fx=c.cx+Math.sin(ang)*c.rx;
    const fy=c.cy+Math.sin(ang*1.7)*c.ry;
    const dir=(Math.cos(ang)*c.spd)>=0?1:-1;
    el.style.transform=`translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px) scaleX(${dir})`;
  });
  e.bub.forEach((el,i)=>{
    if(!el)return;
    const p=(s*0.38+i*0.5)%1;
    el.style.transform=`translate(${(Math.sin(s*3+i*2)*4).toFixed(1)}px,${(-p*64).toFixed(1)}px)`;
    el.style.opacity=(Math.sin(p*Math.PI)*0.85).toFixed(3);
  });
  if(e.plant)e.plant.style.transform=`skewX(${(Math.sin(s*1.8)*5.5).toFixed(2)}deg)`;

  // 3. Afternoon bird & night fireflies & chai steam
  if(e.bird&&tod<0.4)e.bird.style.transform=`translate(0px,${(Math.sin(s*4.5)*2.5).toFixed(1)}px)`;
  e.ff.forEach((el,i)=>{
    if(!el)return;
    const vis=Math.max(0,Math.min(1,(tod-0.58)/0.2));
    el.style.opacity=(vis*(0.35+0.65*Math.abs(Math.sin(s*2.2+i*1.9)))).toFixed(3);
    el.style.transform=`translate(${(Math.sin(s*1.1+i*2.1)*18).toFixed(1)}px,${(Math.cos(s*1.4+i)*12).toFixed(1)}px)`;
  });
  if(e.steam0){
    const p0=(s*0.55)%1;
    e.steam0.style.transform=`translate(${(Math.sin(s*3)*5).toFixed(1)}px,${(-p0*34).toFixed(1)}px)`;
    e.steam0.style.opacity=(Math.sin(p0*Math.PI)*0.75).toFixed(3);
  }
  if(e.steam1){
    const p1=(s*0.55+0.5)%1;
    e.steam1.style.transform=`translate(${(Math.cos(s*2.8)*5).toFixed(1)}px,${(-p1*34).toFixed(1)}px)`;
    e.steam1.style.opacity=(Math.sin(p1*Math.PI)*0.75).toFixed(3);
  }

  // 4. Cat & buzzing fly state machine
  if(e.cat){
    if(AMBIENT.catMode==='sleep'){
      if(e.fly)e.fly.style.opacity='0';
      const br=1+0.025*Math.sin(s*1.6);
      e.cat.style.transform=`translate(935px,282px) scale(0.9,${(0.82*br).toFixed(3)})`;
    }else{
      // Fly wobbly buzz path
      if(AMBIENT.catState==='nap'){
        // Fly swoops gently toward cat's nose on sofa armrest!
        const tNap=Math.min(1,AMBIENT.catTimer/2.8);
        AMBIENT.flyX=AMBIENT.catX+22+(1-tNap)*140*Math.cos(s*3);
        AMBIENT.flyY=AMBIENT.catY-18-(1-tNap)*90*Math.abs(Math.sin(s*2.5));
      }else{
        AMBIENT.flyX=520+Math.sin(s*1.15)*220+Math.cos(s*2.7)*38;
        AMBIENT.flyY=415+Math.cos(s*1.65)*68+Math.sin(s*3.9)*18;
      }
      if(e.fly){
        e.fly.style.opacity='0.95';
        e.fly.style.transform=`translate(${AMBIENT.flyX.toFixed(1)}px,${AMBIENT.flyY.toFixed(1)}px)`;
      }
      if(AMBIENT.calm&&!isInit){
        // Calm mode: cat sits politely still
        e.cat.style.transform=`translate(${AMBIENT.catX.toFixed(1)}px,${AMBIENT.catY.toFixed(1)}px) scaleX(${AMBIENT.catDir})`;
      }else{
        AMBIENT.catTimer+=dt;
        let cyOff=0,cRot=0,cSy=1;
        if(AMBIENT.catState==='chase'){
          const targetX=Math.max(250,Math.min(820,AMBIENT.flyX-35));
          const dx=targetX-AMBIENT.catX;
          if(Math.abs(dx)>6)AMBIENT.catDir=dx>0?1:-1;
          AMBIENT.catX+=Math.sign(dx)*Math.min(Math.abs(dx),dt*115);
          AMBIENT.catY=565;
          cyOff=-Math.abs(Math.sin(s*9))*5;
          if(AMBIENT.catTimer>3.2){AMBIENT.catState='crouch';AMBIENT.catTimer=0}
        }else if(AMBIENT.catState==='crouch'){
          cSy=0.84;cyOff=4;
          if(AMBIENT.catTimer>0.85){AMBIENT.catState='pounce';AMBIENT.catTimer=0;catPounceSfx()}
        }else if(AMBIENT.catState==='pounce'){
          const p=Math.min(1,AMBIENT.catTimer/0.65);
          cyOff=-Math.sin(p*Math.PI)*52;
          cRot=AMBIENT.catDir*(-14*Math.sin(p*Math.PI));
          AMBIENT.catX+=AMBIENT.catDir*dt*70;
          if(AMBIENT.catTimer>0.7){AMBIENT.catState=Math.random()<0.45?'nap':'chase';AMBIENT.catTimer=0}
        }else if(AMBIENT.catState==='nap'){
          // Curl up near sofa edge
          AMBIENT.catX+=(672-AMBIENT.catX)*Math.min(1,dt*3.5);
          AMBIENT.catY+=(456-AMBIENT.catY)*Math.min(1,dt*3.5);
          cSy=0.82;
          if(AMBIENT.catTimer>3.1){AMBIENT.catState='twitch';AMBIENT.catTimer=0}
        }else if(AMBIENT.catState==='twitch'){
          cRot=Math.sin(AMBIENT.catTimer*42)*12;
          if(AMBIENT.catTimer>0.55){AMBIENT.catState='chase';AMBIENT.catTimer=0;AMBIENT.catY=565}
        }
        e.cat.style.transform=`translate(${AMBIENT.catX.toFixed(1)}px,${(AMBIENT.catY+cyOff).toFixed(1)}px) rotate(${cRot.toFixed(1)}deg) scale(${AMBIENT.catDir},${cSy.toFixed(3)})`;
      }
    }
  }

  // 5. Dog behavior, tail wag & periodic ear scratch
  if(e.dog){
    let dyHop=0;
    if(AMBIENT.dogMode==='sleep'){
      e.dog.style.transform=`translate(${AMBIENT.dogX.toFixed(1)}px,${AMBIENT.dogY.toFixed(1)}px) scale(1,0.82)`;
      if(e.dogTail)e.dogTail.style.transform='rotate(4deg)';
    }else{
      const dx=AMBIENT.dogTargetX-AMBIENT.dogX,dy=AMBIENT.dogTargetY-AMBIENT.dogY;
      const dist=Math.hypot(dx,dy);
      if(dist>3){
        AMBIENT.dogDir=dx>=0?1:-1;
        const step=Math.min(dist,dt*210);
        AMBIENT.dogX+=(dx/dist)*step;AMBIENT.dogY+=(dy/dist)*step;
        dyHop=-Math.abs(Math.sin(s*14))*7;
      }else if(AMBIENT.dogMode==='play'){
        dyHop=-Math.abs(Math.sin(s*7.5))*16;
      }else if(AMBIENT.dogMode==='door'){
        dyHop=-Math.abs(Math.sin(s*10))*11;
      }
      const dSy=AMBIENT.dogMode==='dinner'?0.86:1;
      e.dog.style.transform=`translate(${AMBIENT.dogX.toFixed(1)}px,${(AMBIENT.dogY+dyHop).toFixed(1)}px) scale(${AMBIENT.dogDir},${dSy})`;
      if(e.dogBarkInner)e.dogBarkInner.style.transform=`scaleX(${AMBIENT.dogDir})`;
      const wagSpeed=(AMBIENT.dogMode==='door'||AMBIENT.dogMode==='play')?16:(AMBIENT.calm?4:9.5);
      if(e.dogTail)e.dogTail.style.transform=`rotate(${(Math.sin(s*wagSpeed)*24).toFixed(1)}deg)`;
      // Periodic ear scratch wiggle every ~6s
      const earWig=(s%6.2)<0.7?Math.sin(s*28)*14:0;
      if(e.dogEar)e.dogEar.style.transform=`rotate(${earWig.toFixed(1)}deg)`;
    }
  }
}

document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&AMBIENT.active)AMBIENT.lastTs=performance.now();
});

