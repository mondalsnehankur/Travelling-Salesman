/* js/diary.js: Mom's handwritten budget diary (scene 72).
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
let DIARY_SAID='';   // last Mom's-suggestion line spoken (so a re-render doesn't repeat it)
// ============================================================================
// === HANDWRITTEN BUDGET DIARY (MOM'S NOTEBOOK) ===
// ============================================================================
let diaryTimers=[];
function clearDiaryTimers(){diaryTimers.forEach(t=>clearTimeout(t));diaryTimers=[]}

function openDiary(){
  if(!APP.plan)planCore(false);
  setMusicTheme('planning');
  renderDiary(true);
}

function applyMomFix(){
  const b=APP.budget;if(!b||!b.momFix)return;
  const f=b.momFix;
  STORY.fixDismissed=false;
  if(f.kind==='train'){
    APP.icOverride='train';APP.trainClass='ac';
    APP.intercity=computeIntercity(APP.homeCity,APP.place,APP.icOverride,APP.trainClass);
  }else if(f.kind==='sleeper'){
    APP.icOverride='train';APP.trainClass='sleeper';
    APP.intercity=computeIntercity(APP.homeCity,APP.place,APP.icOverride,APP.trainClass);
  }else if(f.kind==='drop'&&f.stopId){
    APP.selected.delete(f.stopId);
    invalidatePlan();
    planCore(false);
  }
  ka();
  renderIntercityBox();
  renderDiary(false);
}

function renderDiary(animateWrite){
  clearDiaryTimers();
  if(!APP.plan)return;
  APP.intercity=computeIntercity(APP.homeCity,APP.place,APP.icOverride,APP.trainClass);
  const b=computeBudget(APP.plan,APP.compare,APP.homeCity,APP.place,APP.intercity);
  APP.budget=b;

  const today=new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
  $('#diary-date').textContent=today;
  $('#diary-title').textContent=`Trip to ${APP.place.name} from ${APP.homeCity.name}`;
  $('#diary-fam-summary').textContent=`Family: ${b.adults} adults + ${b.kids} kids · 1 room · ${b.tripDays} day${b.tripDays>1?'s':''}, ${b.nights} night${b.nights>1?'s':''}`;

  // Intercity mode switcher inside diary sidebar
  const ic=APP.intercity;
  if(ic.sameCity){
    $('#diary-mode-wrap').innerHTML=`<div style="font-size:12.5px;color:var(--grn);font-weight:700">🏡 Own-city trip (0 km intercity)</div>`;
  }else{
    const mKey=ic.mode==='train'?(ic.tClass==='ac'?'train-ac':'train-sl'):ic.mode;
    const btn=(k,lbl)=>`<button type="button" data-dicm="${k}" class="${mKey===k?'on':''}">${lbl}</button>`;
    $('#diary-mode-wrap').innerHTML=`<div style="font-size:11.5px;font-weight:800;color:var(--mut);text-transform:uppercase;margin-bottom:4px">Intercity mode (${ic.km.toLocaleString('en-IN')} km)</div>
      <div class="ic-modes">${btn('car','🚗 Car')}${btn('train-sl','🚆 Sleeper')}${btn('train-ac','🚆 AC')}${btn('flight','✈️ Flight')}</div>`;
  }

  // Build handwritten diary rows (with red over-limit highlights + Cap/Remaining if Choice 3A)
  const tixRows=[];
  const allRows=[];
  b.lines.forEach(l=>{
    allRows.push({cls:l.over?'over-line':'',lbl:l.label,val:fmINR(l.cost)});
    if(l.key==='tickets')(b.ticketItems||[]).forEach(t=>{
      const ph=photoNow(t.spot);
      tixRows.push(t.spot);
      allRows.push({cls:'tix',lbl:(ph?`<img class="dl-thumb" src="${esc(safeUrl(ph.url))}" alt="" loading="lazy" data-tpid="${esc(t.spot.id)}" title="${esc(creditText(ph))}" onerror="this.style.visibility='hidden'">`:`<span class="dl-thumb" data-tpid="${esc(t.spot.id)}" aria-hidden="true">${TYPE_ICONS[t.spot.type]||'🎟'}</span>`)+`${esc(t.spot.name)}`,val:t.cost?fmINR(t.cost):'free'});
    });
  });
  allRows.push(
    {cls:'sub',lbl:'Subtotal',val:fmINR(b.subtotal)},
    {cls:b.overCap?'over-line':'',lbl:`Misc / Buffer (${RATES.bufferPct}%)`,val:fmINR(b.buffer)},
    {cls:'grand',lbl:'GRAND TOTAL',val:`<span class="grand-oval">${fmINR(b.grandTotal)}</span>`}
  );
  if(b.hasCap){
    allRows.push({cls:'cap-row',lbl:'Papa’s Budget Cap',val:fmINR(b.budgetCap)});
    allRows.push({
      cls:b.overCap?'cap-row cap-over':'cap-row cap-ok',
      lbl:b.overCap?'Over Budget By!':'Remaining Under Cap ✓',
      val:b.overCap?('−'+fmINR(Math.abs(b.remaining))):fmINR(b.remaining)
    });
  }
  const linesEl=$('#diary-lines');
  linesEl.innerHTML=allRows.map((r,idx)=>`<div class="dline ${r.cls} ${animateWrite&&!RM?'writing':'written'}" data-drow="${idx}">
    <span class="dl-lbl">${r.lbl}</span>
    <span class="dl-dots" aria-hidden="true">..........</span>
    <span class="dl-val">${r.val}</span>
    <span class="pen-nib" aria-hidden="true">🖋️</span>
  </div>`).join('');

  const marginEl=$('#diary-margin');
  marginEl.textContent=b.greedyExtraRs>0
    ?(APP.plan.algo==='greedy'
      ?`PS: Our Greedy route costs ${fmINR(b.greedyExtraRs)} more than the best route (+${b.greedyKmDiff.toFixed(1)} km)!`
      :`PS: If we used Greedy: ${fmINR(b.greedyExtraRs)} more! (+${b.greedyKmDiff.toFixed(1)} km vs ${ALGO_META[APP.plan.algo].short})`)
    :'PS: Greedy got lucky here — same local cab cost as the best route!';
  $('#diary-photo-note').textContent=tixRows.length?'📷 Ticket photos: Wikimedia Commons contributors (hover a photo for its credit).':'';
  tixRows.forEach(sp=>{if(!photoDone.has(sp.id))getPhoto(sp).then(ph=>{
    const el=document.querySelector(`#diary-lines [data-tpid="${CSS.escape(sp.id)}"]`);if(!el)return;
    if(!ph){if(el.tagName==='IMG')el.style.visibility='hidden';return}
    if(el.tagName==='IMG'&&el.getAttribute('src')===ph.url)return;
    const im=document.createElement('img');im.className='dl-thumb';im.alt='';im.src=ph.url;im.title=creditText(ph);im.dataset.tpid=sp.id;el.replaceWith(im);
  })});
  marginEl.style.opacity=animateWrite&&!RM?'0':'1';

  // Choice 1A margin note: "Promised the kids ♥"
  const promEl=$('#diary-promise');
  promEl.textContent=STORY.c1==='A'?'Promised the kids ♥':'';
  promEl.style.opacity=animateWrite&&!RM?'0':'1';

  // Choice 3A Mom's Suggestion Box when over budget cap
  const fixWrap=$('#diary-fix-wrap');
  if(b.overCap&&b.momFix&&!STORY.fixDismissed){
    fixWrap.innerHTML=`<div class="diary-fix-box" role="region" aria-label="Mom's budget suggestion">
      <div><b>💡 Mom’s Suggestion (Over cap by ${fmINR(Math.abs(b.remaining))}):</b><br>${esc(b.momFix.label)}</div>
      <div class="diary-fix-btns">
        <button type="button" id="btn-fix-accept" class="go">✓ Accept fix</button>
        <button type="button" id="btn-fix-reject">Keep as is</button>
      </div>
    </div>`;
    $('#btn-fix-accept').onclick=applyMomFix;
    if(DIARY_SAID!==b.momFix.label){DIARY_SAID=b.momFix.label;speakLines([['mom',`Mom's suggestion: ${b.momFix.label}`]])}
    $('#btn-fix-reject').onclick=()=>{STORY.fixDismissed=true;renderDiary(false)};
  }else if(b.hasCap&&!b.overCap){
    fixWrap.innerHTML=`<div style="background:#f0fdf4;border:1.5px solid #86efac;color:#166534;border-radius:10px;padding:8px 10px;font-size:12.5px;font-weight:700">✅ Within Papa’s ${fmINR(b.budgetCap)} budget cap! (${fmINR(b.remaining)} left)</div>`;
  }else{
    fixWrap.innerHTML='';
  }

  if(animateWrite&&!RM){
    setMusicDuck(true);
    const rowEls=[...linesEl.querySelectorAll('.dline')];
    rowEls.forEach((el,idx)=>{
      diaryTimers.push(setTimeout(()=>{
        el.classList.add('active-write','written');
        el.classList.remove('writing');
        tone(520+idx*45,.05,'sine',.03);
        penScratchSfx();
        diaryTimers.push(setTimeout(()=>el.classList.remove('active-write'),420));
      },120+idx*280));
    });
    diaryTimers.push(setTimeout(()=>{
      marginEl.style.transition='opacity .35s';marginEl.style.opacity='1';
      promEl.style.transition='opacity .35s';promEl.style.opacity='1';
      setMusicDuck(false);
      ka();
    },120+rowEls.length*280));
  }else{
    setMusicDuck(false);
  }
}

function openRatesDialog(){
  const fields=[
    ['adults','Adults',1,10,1],
    ['kids','Kids (50% train/flight)',0,10,1],
    ['trainAcPerKm','Train AC (₹/km)',0.5,10,0.1],
    ['trainSleeperPerKm','Train Sleeper (₹/km)',0.5,10,0.1],
    ['flightBase','Flight base (₹)',500,15000,500],
    ['flightPerKm','Flight (₹/km)',1,15,0.5],
    ['carPerKm','Intercity car (₹/km)',5,40,1],
    ['localCabPerKm','Local cab (₹/km)',5,50,1],
    ['roomPerNight','Hotel room / night (₹)',500,20000,250],
    ['foodPerPersonPerDay','Food / person / day (₹)',100,3000,50],
    ['bufferPct','Misc / buffer (%)',0,30,1]
  ];
  $('#rates-inputs').innerHTML=fields.map(([k,lbl,mn,mx,st])=>`<label>${lbl}<input type="number" data-rk="${k}" min="${mn}" max="${mx}" step="${st}" value="${RATES[k]}"></label>`).join('');
  $('#rates-dlg').showModal();
}

