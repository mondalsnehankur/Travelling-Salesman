/* js/ui.js: Hidden test hooks (__planner, __story, __outfits, __audio, __explain), events, keyboard, start-up (goScene(0)).
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === HIDDEN TEST HOOKS (window.__planner & window.__story) ===
// ============================================================================
window.__planner={
  select(id){return selectSpot(id)},
  deselect(id){return deselectSpot(id)},
  toggle(id){return toggleSpot(id)},
  clear(){APP.selected.clear();invalidatePlan();syncPlannerUi()},
  setAlgo(a){if(ALGO_META[a]){APP.algo=a;renderSidePanel()}},
  setIntercity(mode,trainClass){
    APP.icOverride=mode;if(trainClass)APP.trainClass=trainClass;
    APP.intercity=computeIntercity(APP.homeCity,APP.place,APP.icOverride,APP.trainClass);
    if(APP.plan)APP.budget=computeBudget(APP.plan,APP.compare,APP.homeCity,APP.place,APP.intercity);
    renderIntercityBox();if(APP.scene===72)renderDiary(false);
  },
  planSync(){return planCore(false)},
  applyMomFix(){return applyMomFix()},
  state(){
    return{
      scene:APP.scene,
      homeCity:APP.homeCity,
      place:APP.place.name,
      spots:APP.place.spots.map(s=>({id:s.id,name:s.name,lat:s.lat,lon:s.lon,adult:s.adult,child:s.child})),
      selectedIds:[...APP.selected],
      algo:APP.algo,
      intercity:APP.intercity,
      plan:APP.plan?{algo:APP.plan.algo,cost:APP.plan.cost,ids:APP.plan.ids,orderNames:APP.plan.order.map(i=>APP.plan.nodes[i].name),totalHrs:APP.plan.totalHrs}:null,
      compare:APP.compare,
      budget:APP.budget
    };
  }
};

window.__explain={
  open(tab,mode){if(mode)XP.mode=mode;startExplain(tab||'bf');return XP.tab},
  tab(t){xpSetTab(t);return XP.tab},
  mode(m){xpSetMode(m);return XP.mode},
  next(){xpStep(1);return XP.idx},
  prev(){xpStep(-1);return XP.idx},
  frames(){return XP.tab==='cmp'?[]:xpFramesFor(XP.tab).map(f=>({line:f.line,answer:f.answer==null?null:f.answer,result:f.result==null?null:f.result}))},
  exportSvg(){return xpExportSvg()},
  state(){
    const F=XP.tab==='cmp'||!XP.D?[]:xpFramesFor(XP.tab),f=F[XP.idx]||{},hl=document.querySelector('#xp-code .on');
    const c=XP.D&&XP.D.cmp;
    return{tab:XP.tab,mode:XP.mode,idx:XP.idx,total:F.length,playing:XP.playing,line:f.line||null,highlighted:hl?+hl.dataset.ln:null,
      answer:f.answer==null?null:f.answer,result:f.result==null?null:f.result,dpFinalText:($('#xp-dp-final')||{}).textContent||null,
      cmp:c?{bf:c.bf?c.bf.cost:null,greedy:c.greedy.cost,dp:c.dp?c.dp.cost:null,opt:c.optCost,bfChecked:c.bf?c.bf.checked:null,dpStates:c.dp?c.dp.states:null}:null,
      n:XP.D?XP.D.n:null};
  }
};
window.__photos={
  state(){return{localCount:Object.keys(PHOTO_LOCAL).length,settled:[...photoDone].map(([id,v])=>({id,ok:!!v,local:!!(v&&v.local),url:v?v.url:null}))}},
  get(id){const sp=APP.place.spots.find(s=>s.id===id);return sp?getPhoto(sp).then(p=>p&&{url:p.url,local:p.local,artist:p.artist,license:p.license}):Promise.resolve(null)}
};
window.__audio={
  unlock(){unlockAudio()},
  setTheme(t,opts){setMusicTheme(t,opts)},
  duck(on){setMusicDuck(on)},
  toggleMute(){AUDIO.muted=!AUDIO.muted;syncAudioGains(false);saveAudioPrefs();return AUDIO.muted},
  state(){
    return{
      unlocked:AUDIO.unlocked,
      ctxState:AUDIO.ctx?AUDIO.ctx.state:'uncreated',
      currentTheme:AUDIO.currentTheme,
      previousTheme:AUDIO.previousTheme,
      themeLog:[...AUDIO.themeLog],
      ducked:AUDIO.ducked,
      muted:AUDIO.muted,
      musicVol:AUDIO.musicVol,
      sfxVol:AUDIO.sfxVol,
      explainMusic:AUDIO.explainMusic,
      calmAudio:AUDIO.calmAudio,
      userTracksCount:AUDIO.userTracks.length,
      activeVoices:AUDIO.activeVoices,
      fadeOutQueueCount:AUDIO.fadeOutTracks.length
    };
  }
};
window.__outfits={
  set(c,n){return setOutfit(c,n)},
  forPlace(p,sp){return outfitForPlace(p,sp)},
  state(){return{...CHAR_OUTFITS,uniformHung:STORY.uniformHung}}
};
window.__story={
  go(n){goScene(n)},
  setChoices(c1,c2,c3){
    STORY.c1=c1||null;STORY.c2=c2||null;STORY.c3=c3||null;STORY.fixDismissed=false;
    if(APP.scene===7)renderSidePanel();
    if(APP.scene===72)renderDiary(false);
  },
  pick(opt){if(CHOICE_STATE.active){pickChoice(opt);return true}return false},
  setTime(t){setTimeOfDay(t)},
  fps(){
    if(!AMBIENT.fpsSamples.length)return 0;
    const sum=AMBIENT.fpsSamples.reduce((a,b)=>a+b,0);
    return Math.round((sum/AMBIENT.fpsSamples.length)*10)/10;
  },
  state(){
    return{
      scene:APP.scene,
      choices:{...STORY},
      summary:storySummaryText(),
      choiceActive:CHOICE_STATE.active,
      choiceNum:CHOICE_STATE.num,
      timeOfDay:AMBIENT.timeOfDay,
      calm:AMBIENT.calm,
      ambientActive:AMBIENT.active
    };
  }
};

// ============================================================================
// === EVENTS & INIT ===
// ============================================================================
// Start Card (S0)
$('#start-home').oninput=e=>renderHomeChips(e.target.value);
$('#home-chips').onclick=e=>{const b=e.target.closest('button[data-hcity]');if(b){$('#start-home').value=b.dataset.hcity;renderHomeChips('')}};
$('#dest-chips').onclick=e=>{const b=e.target.closest('button[data-dplace]');if(b){$('#start-dest').value=b.dataset.dplace;renderDestChips()}};
$('#start-dest').oninput=renderDestChips;
$('#start-form').onsubmit=e=>{e.preventDefault();submitStartForm(false)};
$('#btn-start-planner').onclick=()=>{fillDefaultChoices();submitStartForm(true,true)};

// HUD & Audio Mixer
function openCreditsDialog(){
  const ut=AUDIO.userTracks;
  const musHtml=((ut&&ut.length)
    ?`<p><b>Custom Music Tracks (assets/music/tracks.json):</b></p><ul>${ut.map(t=>`<li><b>${esc(t.title||t.id)}</b> — ${esc(t.artist||'Unknown')} (${t.personal?'personal copy, local playback only':esc(t.license||'Free')})</li>`).join('')}</ul><p style="color:var(--mut);margin:4px 0 0">Travel song: user-supplied (Settings ⚙ → 🎵). Procedural themes: generated by this app.</p>`:'')
    +`<p><b>Built-in Procedural Indian Music Engine (Web Audio API):</b> Karplus–Strong plucked sitar, bansuri vibrato flute, tanpura drone (Sa–Pa), tabla/dholak synthesis, train chug &amp; natural ambience across 16 themes. Zero copyrighted tracks.</p>
      <p style="color:var(--mut);margin:4px 0 0">Tip: You can add royalty-free / CC0 MP3s in <code>assets/music/tracks.json</code> (see <code>assets/music/README.md</code>).</p>`;
  $('#cr-music-body').innerHTML=musHtml;
  const creds=Object.entries(PHOTO_LOCAL).slice(0,24);
  $('#cr-photo-body').innerHTML=`<p><b>${Object.keys(PHOTO_LOCAL).length}</b> curated offline Wikimedia Commons attractions loaded (${Object.keys(PHOTO_LOCAL).length?'ready offline':'live API mode'}). Full photographer &amp; licence credits appear on every pin card, photo popup, diary row, and polaroid memory:</p>`
    +(creds.length?`<div style="max-height:180px;overflow-y:auto;font-size:11.5px;color:var(--mut)">${creds.map(([,v])=>`<div>• <b>${esc(v.title||v.file)}</b> — ${esc(v.artist)} (${esc(v.license)})</div>`).join('')}</div>`:'');
  $('#credits-dlg').showModal();
}

$('#sound-hint').onclick=()=>unlockAudio();
$('#btn-voice').onclick=()=>{
  unlockAudio();
  voiceOn=!voiceOn;$('#btn-voice').textContent=voiceOn?'🔊 Voice':'🔇 Voice';$('#btn-voice').classList.toggle('on',voiceOn);
  if(!voiceOn)voiceStop();
};
$('#btn-mute').onclick=()=>{unlockAudio();AUDIO.muted=!AUDIO.muted;syncAudioGains(false);saveAudioPrefs()};
$('#rng-mus').oninput=e=>{AUDIO.musicVol=+e.target.value;if(AUDIO.muted&&AUDIO.musicVol>0)AUDIO.muted=false;unlockAudio();syncAudioGains(false);saveAudioPrefs()};
$('#rng-sfx').oninput=e=>{AUDIO.sfxVol=+e.target.value;unlockAudio();syncAudioGains(false);saveAudioPrefs()};
$('#chk-calm-aud').onchange=e=>{AUDIO.calmAudio=e.target.checked;unlockAudio();syncAudioGains(false);saveAudioPrefs()};
$('#chk-xp-mus').onchange=e=>{AUDIO.explainMusic=e.target.checked;unlockAudio();syncAudioGains(false);saveAudioPrefs();updateExplainMusic()};
$('#btn-credits').onclick=openCreditsDialog;
$('#btn-credits-close').onclick=()=>$('#credits-dlg').close();
$('#btn-settings').onclick=()=>{const h=$('#hud'),open=h.classList.toggle('settings-open');$('#btn-settings').setAttribute('aria-expanded',String(open))};
$('#chk-presenter').onchange=e=>document.body.classList.toggle('presenter-info',e.target.checked);
syncAudioGains(true);
function skipCurrentScene(){
  if(CHOICE_STATE.active){pickChoice('A');return}
  if(APP.scene===70){stopMusic(0.4);startExplain('bf',true);return}
  const next={1:2,2:3,3:4,4:5,5:6,6:APP.intercity.sameCity?7:65,65:7,85:9}[APP.scene];
  if(next!=null){
    if(APP.scene===2&&!STORY.c1)STORY.c1='A';
    if(APP.scene===4&&!STORY.c2)STORY.c2='A';
    if(APP.scene===5&&!STORY.c3)STORY.c3='A';
    goScene(next);
  }
}
$('#btn-skip-scene').onclick=skipCurrentScene;
$('#btn-skip-all').onclick=()=>{stopMusic(0.4);fillDefaultChoices();goScene(7)};

// S9 buttons
$('#btn-another').onclick=()=>goScene(0);
$('#btn-replay').onclick=()=>{resetStoryChoices();goScene(1)};

// Planner controls
$('#btn-change-dest').onclick=()=>{stopTrip();stopSolverAnim();goScene(0)};
$('#sheet-toggle').onclick=()=>{
  const p=$('#panel'),min=p.classList.toggle('sheet-min');
  $('#sheet-toggle').textContent=min?'Show ▴':'Hide ▾';$('#sheet-toggle').setAttribute('aria-expanded',String(!min));
  if(lMap&&!useFallback)afterMs(260,()=>lMap.invalidateSize());
};
function applyIntercityChoice(code){
  if(code==='car'){APP.icOverride='car'}
  else if(code==='train-sl'){APP.icOverride='train';APP.trainClass='sleeper'}
  else if(code==='train-ac'){APP.icOverride='train';APP.trainClass='ac'}
  else if(code==='flight'){APP.icOverride='flight'}
  STORY.fixDismissed=false;
  APP.intercity=computeIntercity(APP.homeCity,APP.place,APP.icOverride,APP.trainClass);
  renderIntercityBox();
  if(APP.plan){APP.budget=computeBudget(APP.plan,APP.compare,APP.homeCity,APP.place,APP.intercity);renderResultsCard()}
  if(APP.scene===72)renderDiary(false);
}
$('#pl-ic-box').onclick=e=>{const b=e.target.closest('button[data-icm]');if(b)applyIntercityChoice(b.dataset.icm)};
$('#diary-mode-wrap').onclick=e=>{const b=e.target.closest('button[data-dicm]');if(b)applyIntercityChoice(b.dataset.dicm)};

$('#btn-pick-top').onclick=()=>{
  if(tripState.active||solverAnim.active)return;
  APP.selected=new Set(APP.place.spots.slice(0,Math.min(6,APP.place.spots.length)).map(s=>s.id));
  invalidatePlan();syncPlannerUi();
};
$('#btn-pick-all').onclick=()=>{
  if(tripState.active||solverAnim.active)return;
  APP.selected=new Set(APP.place.spots.map(s=>s.id));
  invalidatePlan();syncPlannerUi();
};
$('#btn-pick-clear').onclick=()=>{
  if(tripState.active||solverAnim.active)return;
  APP.selected.clear();invalidatePlan();syncPlannerUi();
};
$('#stop-list').onclick=e=>{const b=e.target.closest('button[data-rm]');if(b)deselectSpot(b.dataset.rm)};
$('#alg-seg').onclick=e=>{
  const b=e.target.closest('button[data-algo]');
  if(!b||b.disabled||tripState.active)return;
  APP.algo=b.dataset.algo;
  renderSidePanel();
  if(APP.plan&&APP.compare&&APP.compare[APP.algo])selectRouteFromCompare(APP.algo);
};
$('#btn-plan').onclick=()=>{
  // First plan of a trip: the kids ask which way to go (S7 story hook) → Explain view
  if(!APP.hookSeen&&APP.selected.size>=1&&!tripState.active){APP.hookSeen=true;planCore(false);goScene(70);return}
  planCore(true);
};
$('#btn-explain').onclick=()=>{
  if(tripState.active||solverAnim.active)return;
  if(APP.selected.size<1){$('#map-pill').textContent='Select at least 1 attraction, then press 🎓 Explain';return}
  APP.hookSeen=true;startExplain('bf');
};
$('#btn-cmp-explain').onclick=()=>startExplain('cmp');
$('#btn-skip-anim').onclick=finishPlanning;
$('#spd-rng').oninput=e=>{APP.speed=+e.target.value;$('#spd-lbl').textContent=APP.speed.toFixed(2).replace(/\.00$/,'')+'×'};
$('#btn-trip-skip').onclick=()=>{stopTrip();goScene(APP.intercity.sameCity?9:85)};

// Compare Panel events
$('#chk-overlay').onchange=e=>{APP.overlayAll=e.target.checked;if(APP.overlayAll){APP.diffMode=false;$('#chk-diff').checked=false}drawActiveRoute();renderComparePanel()};
$('#chk-diff').onchange=e=>{APP.diffMode=e.target.checked;if(APP.diffMode){APP.overlayAll=false;$('#chk-overlay').checked=false}drawActiveRoute();renderComparePanel();if(APP.diffMode)fitRouteAboveCmp()};

// Explain view controls
$('.xp-tabs').onclick=e=>{const b=e.target.closest('button[data-xt]');if(b)xpSetTab(b.dataset.xt)};
$('.xp-seg').onclick=e=>{const b=e.target.closest('button[data-xm]');if(b)xpSetMode(b.dataset.xm)};
$('#xp-close').onclick=()=>goScene(7);
$('#xp-prev').onclick=()=>xpStep(-1);
$('#xp-next').onclick=()=>xpStep(1);
$('#xp-play').onclick=xpTogglePlay;
$('#xp-restart').onclick=()=>{xpPause();XP.idx=0;xpRender()};
$('#xp-speed').oninput=e=>{XP.speed=+e.target.value;$('#xp-speed-lbl').textContent=XP.speed.toFixed(2).replace(/\.?0+$/,'')+'×';if(XP.playing)xpSchedule()};
$('#xp-nextalgo').onclick=()=>xpSetTab({bf:'greedy',greedy:'dp',dp:'cmp'}[XP.tab]||'cmp',true);
$('#xp-widget').onclick=e=>{
  const b=e.target.closest('button[data-act]');if(!b)return;
  XP.plusN=b.dataset.act==='plus1'?Math.min(XP.plusN+1,20-XP.D.n):0;
  if(b.dataset.act==='plus1')tone(500+XP.plusN*60,.1,'triangle',.05);
  $('#xp-widget').innerHTML=xpBfWidget(xpFramesFor(XP.tab)[XP.idx]);
};
$('#xp-to-diary').onclick=()=>{if(!APP.plan)planCore(false);goScene(72)};
$('#xp-export').onclick=xpExportPng;
$('#xp-main-diff').onclick=()=>{
  if(!APP.plan)planCore(false);
  APP.diffMode=true;APP.overlayAll=false;
  goScene(7);
  $('#chk-diff').checked=true;$('#chk-overlay').checked=false;
  drawActiveRoute();renderComparePanel();
};
$('#btn-cmp-close').onclick=()=>{$('#cmp-panel').classList.remove('show');$('#map-wrap').classList.remove('cmp-open')};
$('#btn-cmp-toggle').onclick=()=>{const cp=$('#cmp-panel'),collapsed=cp.classList.toggle('collapsed');$('#btn-cmp-toggle').textContent=collapsed?'Expand ▴':'Collapse ▾';$('#btn-cmp-toggle').setAttribute('aria-expanded',String(!collapsed));fitSelectedPlaces()};
$('#show-all-places').onclick=fitAllPlaces;
$('#btn-to-diary').onclick=()=>goScene(72);
$('#cmp-cards').onclick=e=>{const b=e.target.closest('button[data-pick-algo]');if(b)selectRouteFromCompare(b.dataset.pickAlgo)};

// Diary & Edit Rates events
$('#btn-diary-go').onclick=startTrip;
$('#btn-diary-back').onclick=()=>goScene(7);
$('#btn-edit-rates').onclick=openRatesDialog;
$('#rates-inputs').oninput=e=>{
  const k=e.target.dataset.rk;if(!k)return;
  const v=parseFloat(e.target.value);if(isNaN(v)||v<0)return;
  RATES[k]=v;STORY.fixDismissed=false;
  if(APP.plan){APP.budget=computeBudget(APP.plan,APP.compare,APP.homeCity,APP.place,APP.intercity);renderResultsCard();renderComparePanel()}
  if(APP.scene===72)renderDiary(false);
};
$('#btn-rates-reset').onclick=()=>{
  Object.assign(RATES,DEFAULT_RATES);STORY.fixDismissed=false;
  openRatesDialog();
  if(APP.scene===72)renderDiary(false);
};

// Native <dialog> hooks + light-dismiss fallback
const momDlg=$('#moment-dlg'),ratesDlg=$('#rates-dlg');
$('#moment-next').onclick=()=>{if(momDlg.open)momDlg.close()};
momDlg.addEventListener('close',()=>{
  momDlg.returnValue='';
  voiceStop();
  if(tripState.momTimer){clearTimeout(tripState.momTimer);tripState.momTimer=0}
  if(tripState.clickTimer){clearTimeout(tripState.clickTimer);tripState.clickTimer=0}
  if(tripState.active)polaroidClick(false);
  momentToken++;if(momentFbTimer){clearTimeout(momentFbTimer);momentFbTimer=0}
  if(tripState.active)runTripLeg();
});
ratesDlg.addEventListener('close',()=>{ratesDlg.returnValue=''});
if(!('closedBy' in HTMLDialogElement.prototype)){
  const outside=(e,d)=>{const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
  [momDlg,ratesDlg].forEach(dlg=>{
    let out=false;
    dlg.addEventListener('pointerdown',e=>{out=outside(e,dlg)});
    dlg.addEventListener('pointerup',e=>{if(out&&outside(e,dlg))dlg.close()});
  });
}

// Keyboard shortcuts (1/2 for story choices, M = mute all, Space = next/skip, Esc = skip story)
addEventListener('keydown',e=>{
  if($('#credits-dlg').open){if(e.key==='Escape')$('#credits-dlg').close();return}
  if(momDlg.open){if(e.key===' '){e.preventDefault();momDlg.close()}return}
  if(ratesDlg.open)return;
  const isTextField=/TEXTAREA|SELECT/.test(e.target.tagName)||(e.target.tagName==='INPUT'&&!/^(range|checkbox|radio|button|submit)$/i.test(e.target.type));
  if(isTextField)return;
  if((e.key==='m'||e.key==='M')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    e.preventDefault();unlockAudio();AUDIO.muted=!AUDIO.muted;syncAudioGains(false);saveAudioPrefs();return;
  }
  if(APP.scene===75&&!(e.target.tagName==='INPUT'&&e.target.type==='range')){
    if(e.key==='ArrowRight'){e.preventDefault();xpStep(1)}
    else if(e.key==='ArrowLeft'){e.preventDefault();xpStep(-1)}
    else if(e.key===' '&&!(e.target.id==='xp-play'||/^(SUMMARY|A|BUTTON)$/.test(e.target.tagName)||(e.target.tagName==='INPUT'&&e.target.type==='checkbox'))){e.preventDefault();xpTogglePlay()} // Space = play/pause (focused buttons/checkboxes keep native Space)
    else if(e.key==='Escape'){e.preventDefault();goScene(7)}
    return;
  }
  if(e.target.tagName==='INPUT'&&e.target.type==='checkbox')return;
  if(CHOICE_STATE.active){
    if(e.key==='1'){e.preventDefault();pickChoice('A');return}
    if(e.key==='2'){e.preventDefault();pickChoice('B');return}
  }
  if(e.key==='Escape'&&APP.scene===70){e.preventDefault();skipCurrentScene()}
  else if(e.key==='Escape'&&[1,2,3,4,5,6,65].includes(APP.scene)){e.preventDefault();fillDefaultChoices();goScene(7)}
  else if(e.key===' '){
    if([1,2,3,4,5,6,65,70,85].includes(APP.scene)){e.preventDefault();skipCurrentScene()}
    else if(APP.scene===7&&solverAnim.active){e.preventDefault();finishPlanning()}
  }
});

// Start at S0 ("Start your story" card)!
goScene(0);
