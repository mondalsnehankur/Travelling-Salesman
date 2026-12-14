/* js/planner.js: Planner (scenes 6 & 7): stable-id selection, Leaflet map + offline SVG fallback, route drawing, solver animation, compare panel.
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === PLANNER (STABLE-ID SELECTION, LEAFLET + FALLBACK, COMPARE PANEL) ===
// ============================================================================
let lMap=null,lPinLayer=null,lRouteLayer=null,lCarLayer=null,tileErrors=0,useFallback=false;
const spotById=id=>APP.place.spots.find(s=>s.id===id)||null;

function invalidatePlan(){
  APP.plan=null;APP.compare=null;APP.budget=null;APP.overlayAll=false;APP.diffMode=false;
  $('#chk-overlay').checked=false;$('#chk-diff').checked=false;
  $('#cmp-panel').classList.remove('show');
  $('#map-wrap').classList.remove('cmp-open');
  $('#res-wrap').hidden=true;$('#res-wrap').innerHTML='';
  clearRouteVisuals();
}

function setActivePlace(placeObj){
  APP.place=normalizePlace(placeObj);
  APP.selected=new Set(APP.place.spots.slice(0,Math.min(6,APP.place.spots.length)).map(s=>s.id));
  APP.intercity=computeIntercity(APP.homeCity,APP.place,APP.icOverride,APP.trainClass);
  invalidatePlan();
}

function selectSpot(id){
  if(tripState.active||solverAnim.active)return false;
  if(!id||id==='base'||!spotById(id)||APP.selected.has(id))return false;
  APP.selected.add(id);
  tone(680,.08,'triangle',.06);
  invalidatePlan();
  syncPlannerUi();
  return true;
}
function deselectSpot(id){
  if(tripState.active||solverAnim.active)return false;
  if(!APP.selected.has(id))return false;
  APP.selected.delete(id);
  tone(420,.08,'triangle',.06);
  invalidatePlan();
  syncPlannerUi();
  return true;
}
function toggleSpot(id){
  if(!id||id==='base'||!spotById(id))return false;
  return APP.selected.has(id)?deselectSpot(id):selectSpot(id);
}
function syncPlannerUi(){
  $('#map-pill').textContent=APP.selected.size
    ?`Selected ${APP.selected.size} stop${APP.selected.size>1?'s':''} · Press “Plan my trip”`
    :'Select at least 1 attraction on the map';
  renderPins(false);
  renderSidePanel();
  fitSelectedPlaces();
}

function getAllPlacePoints(){return[APP.place.home,...APP.place.spots]}
function getActiveNodes(){
  const selSpots=[];
  for(const id of APP.selected){const sp=spotById(id);if(sp)selSpots.push({...sp,isHome:false})}
  return[{...APP.place.home,id:'base',isHome:true},...selSpots];
}
function selectedMapPoints(){return [APP.place.home,...[...APP.selected].map(spotById).filter(Boolean)]}
function fitSelectedPlaces(){
  if(!lMap||useFallback)return;
  afterMs(90,()=>{
    const panel=$('#panel'),cmp=$('#cmp-panel');
    lMap.invalidateSize();
    // Pad only for what really covers the map: on wide screens the map already shrinks above the compare dock and sits
    // beside the side panel; on phones the dock floats over it. Never let the padding eat the whole map.
    const c=lMap.getContainer().getBoundingClientRect();
    const over=el=>{if(!el)return null;const r=el.getBoundingClientRect();return r.width&&r.height&&r.left<c.right&&r.right>c.left&&r.top<c.bottom&&r.bottom>c.top?r:null};
    let padR=60,padB=64;
    const pr=over(panel);if(pr&&pr.left>c.left+c.width*.4)padR=Math.max(padR,c.right-pr.left+30);
    const cr=cmp.classList.contains('show')&&!cmp.classList.contains('collapsed')?over(cmp):null;if(cr)padB=Math.max(padB,c.bottom-cr.top+22);
    if(c.width-60-padR<160)padR=60;
    if(c.height-96-padB<140)padB=64;
    lMap.fitBounds(selectedMapPoints().map(p=>[p.lat,p.lon]),{paddingTopLeft:[60,96],paddingBottomRight:[padR,padB],maxZoom:13});
    $('#show-all-places').classList.toggle('show',APP.selected.size<APP.place.spots.length);
  });
}
function placeMapPill(){
  const pill=$('#map-pill'),hud=$('#hud');if(!pill||!hud)return;
  pill.style.top='';
  if(!pill.textContent||!document.body.classList.contains('in-planner'))return;
  const p=pill.getBoundingClientRect(),h=hud.getBoundingClientRect(),w=$('#map-wrap').getBoundingClientRect();
  if(h.width&&h.height&&p.left<h.right&&p.right>h.left&&p.top<h.bottom&&p.bottom>h.top)pill.style.top=Math.round(h.bottom-w.top+8)+'px';
}
new MutationObserver(placeMapPill).observe($('#map-pill'),{childList:true,characterData:true,subtree:true});
addEventListener('resize',()=>placeMapPill());
function fitAllPlaces(){if(lMap&&!useFallback){lMap.fitBounds(getAllPlacePoints().map(p=>[p.lat,p.lon]),{padding:[56,56],maxZoom:13});$('#show-all-places').classList.remove('show')}}

function initLeaflet(){
  if(lMap)return;
  if(!window.L){useFallback=true;$('#map-wrap').classList.add('fallback');return}
  try{
    lMap=L.map('leaflet-map',{zoomControl:true,preferCanvas:false}).setView(APP.place.center,APP.place.zoom);
    const tl=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',maxZoom:19
    });
    tl.on('tileerror',()=>{if(++tileErrors>=4){useFallback=true;$('#map-wrap').classList.add('fallback');renderFallbackMap()}});
    tl.addTo(lMap);
    lRouteLayer=L.layerGroup().addTo(lMap);
    lPinLayer=L.layerGroup().addTo(lMap);
    lCarLayer=L.layerGroup().addTo(lMap);
  }catch(e){useFallback=true;$('#map-wrap').classList.add('fallback')}
}

function openPlanner(){
  stopTrip();stopSolverAnim();initLeaflet();
  if(APP.scene===7)setMusicTheme('planning');
  APP.intercity=computeIntercity(APP.homeCity,APP.place,APP.icOverride,APP.trainClass);
  $('#pl-title').textContent=`${APP.homeCity.name} → ${APP.place.name}`;
  $('#pl-sub').textContent=APP.place.tagline;
  $('#map-pill').textContent=APP.intercity.sameCity
    ?'🏡 A trip in our own city! Click pins to pick stops'
    :`Click pins to select stops · ${APP.selected.size} selected`;
  renderIntercityBox();
  renderPins(true);
  renderSidePanel();
  if(APP.plan){drawActiveRoute();renderResultsCard();renderComparePanel();$('#cmp-panel').classList.add('show');$('#map-wrap').classList.add('cmp-open')}
  if(lMap&&!useFallback){
    const pts=getAllPlacePoints().map(p=>[p.lat,p.lon]);
    if(APP.plan&&APP.diffMode)fitRouteAboveCmp();
    else fitSelectedPlaces();
  }else renderFallbackMap();
}

function renderIntercityBox(){
  const ic=APP.intercity,box=$('#pl-ic-box');
  if(ic.sameCity){
    box.innerHTML=`<div class="ic-top"><span>🏡 A trip in our own city!</span><span>0 km intercity</span></div><div style="color:var(--mut)">Starting right from ${esc(APP.homeCity.name)} — no intercity leg needed.</div>`;
    return;
  }
  const mKey=ic.mode==='train'?(ic.tClass==='ac'?'train-ac':'train-sl'):ic.mode;
  const btn=(k,lbl)=>`<button type="button" data-icm="${k}" class="${mKey===k?'on':''}">${lbl}</button>`;
  box.innerHTML=`<div class="ic-top"><span>${ic.icon} ${esc(APP.homeCity.name)} → ${esc(APP.place.name)}</span><span>${ic.km.toLocaleString('en-IN')} km · ~${ic.hrs}h</span></div>
    <div class="ic-modes">${btn('car','🚗 Car')}${btn('train-sl','🚆 Sleeper')}${btn('train-ac','🚆 AC')}${btn('flight','✈️ Flight')}</div>`;
}

function renderPins(animateDrop){
  const orderMap=new Map();
  if(APP.plan){
    APP.plan.order.forEach((ni,rank)=>{const nd=APP.plan.nodes[ni];if(!nd.isHome)orderMap.set(nd.id,rank)});
  }
  if(useFallback){renderFallbackMap();return}
  if(!lPinLayer)return;
  lPinLayer.clearLayers();

  // Home/Base marker (cannot be selected/removed)
  const h=APP.place.home;
  const hIcon=L.divIcon({
    className:'pin-wrap',iconSize:[0,0],
    html:`<div class="pin home${animateDrop?' pin-drop':''}" aria-label="Home base: ${esc(h.name)}"><div class="pin-bubble">🏠 Home</div><div class="pin-tip"></div></div>`
  });
  L.marker([h.lat,h.lon],{icon:hIcon,zIndexOffset:900,keyboard:false})
    .bindTooltip(`<b>🏠 Home (${esc(h.name)})</b><br>${esc(h.desc)}<br><i>Locked start &amp; return point</i>`,{direction:'top',offset:[0,-34],className:'spot-tip'})
    .addTo(lPinLayer);

  // Attraction markers (stable IDs, single click/tap toggle, keyboard focusable!)
  APP.place.spots.forEach((sp,i)=>{
    const sel=APP.selected.has(sp.id),ord=orderMap.get(sp.id)||'',delay=(i*.045).toFixed(2);
    const ic=L.divIcon({
      className:'pin-wrap',iconSize:[0,0],
      html:`<div class="pin${sel?' sel':''}${animateDrop?' pin-drop':''}" tabindex="0" role="button" aria-pressed="${sel}" aria-label="${esc(sp.name)}${sel?' (selected)':''}" data-pid="${esc(sp.id)}" style="animation-delay:${delay}s">
        <span class="pin-order">${ord}</span>
        <div class="pin-bubble"><span>${TYPE_ICONS[sp.type]||'📍'}</span><span>${esc(sp.name)}</span><span class="pin-tick">✓</span></div>
        <div class="pin-tip"></div>
      </div>`
    });
    const mk=L.marker([sp.lat,sp.lon],{icon:ic,zIndexOffset:sel?500:200,keyboard:false})
      .bindTooltip(spotTipHtml(sp,sel),{direction:'top',offset:[0,-34],className:'spot-tip'})
      .addTo(lPinLayer);
    mk.on('tooltipopen',()=>{ // lazy: resolve the photo only when the card is first shown
      const before=photoNow(sp);
      if(photoDone.has(sp.id))return;
      getPhoto(sp).then(ph=>{if((ph&&ph.url)!==(before&&before.url)&&mk.isTooltipOpen())mk.setTooltipContent(spotTipHtml(sp,APP.selected.has(sp.id)))});
    });
    const el=mk.getElement();
    if(el){
      L.DomEvent.disableClickPropagation(el);
      const pinDiv=el.querySelector('.pin');
      if(pinDiv){
        pinDiv.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();toggleSpot(sp.id)});
        pinDiv.addEventListener('keydown',ev=>{
          if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.stopPropagation();toggleSpot(sp.id)}
        });
      }
    }
  });
  afterMs(0,avoidPinLabelCollisions);
}
function avoidPinLabelCollisions(){
  if(useFallback)return;
  const used=[];const choices=[[12,-34],[-12,-34],[0,-56],[0,-12]];
  const pins=[...document.querySelectorAll('#leaflet-map .pin:not(.home)')].sort((a,b)=>(b.classList.contains('sel')?1:0)-(a.classList.contains('sel')?1:0));
  pins.forEach(pin=>{const b=pin.querySelector('.pin-bubble');if(!b)return;b.style.visibility='';b.style.transform='';let ok=false;
    for(const [x,y] of choices){b.style.transform=`translate(${x}px,${y}px)`;const r=b.getBoundingClientRect();if(!used.some(u=>!(r.right<u.left||r.left>u.right||r.bottom<u.top||r.top>u.bottom))){used.push(r);ok=true;break}}
    if(!ok){b.style.visibility='hidden';pin.title=pin.getAttribute('aria-label')||'';pin.addEventListener('mouseenter',()=>b.style.visibility='');pin.addEventListener('mouseleave',()=>b.style.visibility='hidden');pin.addEventListener('focusin',()=>b.style.visibility='');pin.addEventListener('focusout',()=>b.style.visibility='hidden')}
  });
}

function renderSidePanel(){
  const selIds=[...APP.selected].filter(id=>!!spotById(id));
  const k=selIds.length;
  $('#sel-count').textContent=`${k} stop${k===1?'':'s'} selected`;
  const h=APP.place.home;
  let html=`<div class="stop-item home-item"><span class="snum">🏠</span><span class="sname">Home · ${esc(h.name)}</span><span class="shrs">Start</span></div>`;
  if(APP.plan){
    APP.plan.order.slice(1).forEach((ni,idx)=>{
      const nd=APP.plan.nodes[ni];
      html+=`<div class="stop-item"><span class="snum">${idx+1}</span><span class="sname">${TYPE_ICONS[nd.type]||'📍'} ${esc(nd.name)}</span><span class="shrs">${nd.hours}h</span><button type="button" class="srm" data-rm="${esc(nd.id)}" aria-label="Remove ${esc(nd.name)}">✕</button></div>`;
    });
  }else{
    selIds.forEach((id,idx)=>{
      const sp=spotById(id);if(!sp)return;
      html+=`<div class="stop-item"><span class="snum">${idx+1}</span><span class="sname">${TYPE_ICONS[sp.type]||'📍'} ${esc(sp.name)}</span><span class="shrs">${sp.hours}h</span><button type="button" class="srm" data-rm="${esc(sp.id)}" aria-label="Remove ${esc(sp.name)}">✕</button></div>`;
    });
  }
  html+=`<div class="stop-item home-item"><span class="snum">🏠</span><span class="sname">Return Home</span><span class="shrs">End</span></div>`;
  $('#stop-list').innerHTML=html;

  // Enforce algorithm caps: BF <= 9 stops, DP <= 15 stops, Greedy any
  if(APP.algo==='bf'&&k>9)APP.algo=k<=15?'dp':'greedy';
  if(APP.algo==='dp'&&k>15)APP.algo='greedy';
  $$('#alg-seg button').forEach(b=>{
    const a=b.dataset.algo,dis=(a==='bf'&&k>9)||(a==='dp'&&k>15);
    b.disabled=dis||tripState.active;
    b.title=a==='bf'&&dis?`Too many stops for Brute Force (${k}! = ${bigFactStr(k)} tours, max 9)`:a==='dp'&&dis?'Max 15 stops for DP, try Greedy':`${ALGO_META[a].name} · ${ALGO_META[a].cx}`;
    b.classList.toggle('on',APP.algo===a);
    b.setAttribute('aria-pressed',String(APP.algo===a));
  });
  $('#algo-cap-note').textContent=k>9?'BF capped (>9 stops)':k<1?'Pick ≥1 stop':'TSP Brain';
  const locked=tripState.active;
  $('#btn-plan').disabled=k<1||locked;
  ['#btn-pick-top','#btn-pick-all','#btn-pick-clear'].forEach(s=>$(s).disabled=locked);
  $$('#stop-list .srm').forEach(b=>b.disabled=locked);
  if(locked){$('#story-planner-banner').className='story-banner warn';$('#story-planner-banner').textContent='🚗 Trip in progress… planner controls are locked until you finish.'}

  // Story branch banners: Choice 2A (soft 5-stop limit warning) & Choice 3B (big trip)
  const sb=$('#story-planner-banner');
  if(sb){
    const msgs=[];
    if(STORY.c2==='A'){
      if(k>5){
        sb.className='story-banner over';
        msgs.push(`⚠️ Papa is tired — relaxed trip recommends max 5 stops (currently ${k} selected). You can still plan, or trim ${k-5} stop${k-5>1?'s':''}.`);
      }else{
        sb.className='story-banner warn';
        msgs.push(`😌 Relaxed trip (Papa is tired): soft limit of 5 stops (${k}/5 selected).`);
      }
    }else if(STORY.c3==='B'){
      sb.className='story-banner big';
      msgs.push('🎉 Big trip mode — no budget cap! Pick as many places as you like!');
    }else if(STORY.c3==='A'){
      sb.className='story-banner warn';
      msgs.push('💰 Budget trip mode — Mom’s diary will check your spending against Papa’s cap!');
    }else{
      sb.className='story-banner';
    }
    if(STORY.c2==='A'&&STORY.c3==='B')msgs.push('🎉 Big trip: no budget cap!');
    sb.textContent=msgs.join(' ');
  }
}

// --- Offline Projected SVG Fallback Map ---
function fbProject(lat,lon,pts,W=900,H=700,padX=95,padY=90){
  const lats=pts.map(p=>p.lat),lons=pts.map(p=>p.lon);
  const minLa=Math.min(...lats),maxLa=Math.max(...lats),minLo=Math.min(...lons),maxLo=Math.max(...lons);
  const dLa=Math.max(.015,maxLa-minLa),dLo=Math.max(.015,maxLo-minLo);
  return[padX+((lon-minLo)/dLo)*(W-padX*2),padY+(1-(lat-minLa)/dLa)*(H-padY*2)];
}
let fbRoutesHtml='',fbCarHtml='';
function renderFallbackMap(){
  if(!useFallback)return;
  const svg=$('#fallback-svg'),pts=getAllPlacePoints();
  const orderMap=new Map();
  if(APP.plan)APP.plan.order.forEach((ni,r)=>{const nd=APP.plan.nodes[ni];if(!nd.isHome)orderMap.set(nd.id,r)});
  let grid='';
  for(let x=0;x<=900;x+=60)grid+=`<line x1="${x}" y1="0" x2="${x}" y2="700" stroke="#cbd5e1" stroke-width="1" opacity=".45"/>`;
  for(let y=0;y<=700;y+=60)grid+=`<line x1="0" y1="${y}" x2="900" y2="${y}" stroke="#cbd5e1" stroke-width="1" opacity=".45"/>`;
  let pins='';
  const [hx,hy]=fbProject(APP.place.home.lat,APP.place.home.lon,pts);
  pins+=`<g transform="translate(${hx.toFixed(1)},${hy.toFixed(1)})"><circle r="13" fill="#dc2626" stroke="#14202b" stroke-width="3"/><text y="4" text-anchor="middle" font-size="13">🏠</text><rect x="-32" y="-34" width="64" height="18" rx="6" fill="#dc2626"/><text y="-21" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">Home</text></g>`;
  APP.place.spots.forEach(sp=>{
    const [x,y]=fbProject(sp.lat,sp.lon,pts),sel=APP.selected.has(sp.id),ord=orderMap.get(sp.id);
    pins+=`<g class="fb-pin" tabindex="0" role="button" aria-pressed="${sel}" data-pid="${esc(sp.id)}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})" style="cursor:pointer">
      <circle r="13" fill="${sel?'#15803d':'#fff'}" stroke="#14202b" stroke-width="3"/>
      <text y="5" text-anchor="middle" font-size="13">${TYPE_ICONS[sp.type]||'📍'}</text>
      ${ord?`<circle cx="13" cy="-12" r="9.5" fill="#14202b" stroke="#fff" stroke-width="2"/><text x="13" y="-8" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${ord}</text>`:''}
      <text y="26" text-anchor="middle" font-size="12" font-weight="800" fill="#14202b" stroke="rgba(255,255,255,.92)" stroke-width="3.5" paint-order="stroke">${esc(sp.name)}</text>
    </g>`;
  });
  svg.innerHTML=`${grid}<text x="20" y="684" font-size="12" font-weight="700" fill="#64748b">Stylised Offline Map · ${esc(APP.place.name)}</text>${fbRoutesHtml}${pins}${fbCarHtml}`;
  svg.querySelectorAll('.fb-pin').forEach(g=>{
    g.onclick=()=>toggleSpot(g.dataset.pid);
    g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleSpot(g.dataset.pid)}};
  });
}

// --- High-Contrast Route Drawing (Single or All-3 Overlay) ---
function clearRouteVisuals(){
  fbRoutesHtml='';
  if(lRouteLayer)lRouteLayer.clearLayers();
  if(useFallback)renderFallbackMap();
}
function drawSegment(a,b,col,w=6,dash='',arrow=true,al=.96){
  if(useFallback){
    const pts=getAllPlacePoints(),[x1,y1]=fbProject(a.lat,a.lon,pts),[x2,y2]=fbProject(b.lat,b.lon,pts);
    fbRoutesHtml+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#14202b" stroke-width="${w+3.5}" stroke-linecap="round" opacity="${al}"/>`
      +`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${al}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
    if(arrow){
      const mx=x1+(x2-x1)*.56,my=y1+(y2-y1)*.56,ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
      fbRoutesHtml+=`<polygon points="8,0 -6,5 -3,0 -6,-5" fill="${col}" stroke="#14202b" stroke-width="1.5" transform="translate(${mx.toFixed(1)},${my.toFixed(1)}) rotate(${ang.toFixed(1)})"/>`;
    }
    return;
  }
  if(!lRouteLayer)return;
  const ll=[[a.lat,a.lon],[b.lat,b.lon]];
  L.polyline(ll,{color:'#14202b',weight:w+3.8,opacity:al*.9,lineCap:'round'}).addTo(lRouteLayer);
  L.polyline(ll,{color:col,weight:w,opacity:al,dashArray:dash||null,lineCap:'round'}).addTo(lRouteLayer);
  if(arrow&&lMap){
    const p1=lMap.latLngToLayerPoint(ll[0]),p2=lMap.latLngToLayerPoint(ll[1]);
    const ang=Math.atan2(p2.y-p1.y,p2.x-p1.x)*180/Math.PI;
    const mid=[a.lat+(b.lat-a.lat)*.55,a.lon+(b.lon-a.lon)*.55];
    const aIcon=L.divIcon({
      className:'pin-wrap',iconSize:[0,0],
      html:`<svg width="20" height="20" viewBox="-10 -10 20 20" style="transform:translate(-10px,-10px) rotate(${ang.toFixed(1)}deg)"><polygon points="8,0 -5.5,5.5 -2.5,0 -5.5,-5.5" fill="${col}" stroke="#14202b" stroke-width="1.8"/></svg>`
    });
    L.marker(mid,{icon:aIcon,interactive:false,zIndexOffset:150}).addTo(lRouteLayer);
  }
}
function drawTourEdges(nodes,ord,col,w=6.5,open=false,dash='',arrow=true,al=.96){
  const end=ord.length-(open?1:0);
  for(let i=0;i<end;i++)drawSegment(nodes[ord[i]],nodes[ord[(i+1)%ord.length]],col,w,dash,arrow,al);
}
/* Fit the planned route into the part of the map not covered by the compare panel. */
function fitRouteAboveCmp(){
  fitSelectedPlaces();
}
function drawActiveRoute(){
  clearRouteVisuals();
  const p=APP.plan,c=APP.compare;if(!p)return;
  const optRes=c&&(c.dp||c.bf);
  if(APP.diffMode&&c&&c.greedy&&optRes){
    const d=routeDiff(p.nodes,p.M,c.greedy.tour,optRes.tour);
    d.shared.forEach(([a,b])=>drawSegment(p.nodes[a],p.nodes[b],'#94a3b8',4.5,'',false,.9));
    d.gOnly.forEach(([a,b])=>drawSegment(p.nodes[a],p.nodes[b],'#ea580c',8,'12 7',true,.96));
    d.oOnly.forEach(([a,b])=>drawSegment(p.nodes[a],p.nodes[b],'#7c3aed',8,'',true,.96));
    d.gOnly.forEach(([a,b])=>drawEdgeLabel(p.nodes[a],p.nodes[b],`Greedy ${p.M[a][b].toFixed(1)} km`,'g'));
    d.oOnly.forEach(([a,b])=>drawEdgeLabel(p.nodes[a],p.nodes[b],`Optimal ${p.M[a][b].toFixed(1)} km`,'o'));
  }else if(APP.overlayAll&&c){
    if(c.greedy)drawTourEdges(p.nodes,c.greedy.tour,'#ea580c',6.5,false,'10 6',true,.92);
    if(c.bf)drawTourEdges(p.nodes,c.bf.tour,'#2563eb',6,false,'6 6',false,.85);
    if(c.dp)drawTourEdges(p.nodes,c.dp.tour,'#7c3aed',5.5,false,'',true,.96);
  }else{
    const isOpt=p.cost<=p.optCost+1e-6;
    const col=isOpt?'#15803d':ALGO_META[p.algo].col;
    drawTourEdges(p.nodes,p.order,col,7,false,'',true,1);
  }
  if(useFallback)renderFallbackMap();
}

// --- Solver Frame Animation & Sync Planning ---
const solverAnim={active:false,timer:0,frames:[],k:0,nodes:[],M:null,algo:'dp',res:null};
function stopSolverAnim(){
  solverAnim.active=false;
  if(solverAnim.timer){clearTimeout(solverAnim.timer);solverAnim.timer=0}
  $('#btn-skip-anim').hidden=true;
}
function planCore(animate){
  const nodes=getActiveNodes();
  if(nodes.length<2)return null;
  stopTrip();stopSolverAnim();
  const M=buildDistMatrix(nodes);
  const k=nodes.length-1;
  if(APP.algo==='bf'&&k>9)APP.algo=k<=15?'dp':'greedy';
  if(APP.algo==='dp'&&k>15)APP.algo='greedy';
  const algo=APP.algo;
  const cmp=runAllAlgorithms(nodes,M);
  const chosen=cmp[algo]||cmp.dp||cmp.greedy;
  const built=animate?buildSolverFrames(M,algo,nodes):{frames:[]};

  solverAnim.nodes=nodes;solverAnim.M=M;solverAnim.algo=algo;
  solverAnim.res={nodes,M,algo,order:chosen.tour,ids:chosen.ids,cost:chosen.cost,work:chosen.work,optCost:cmp.optCost,cmp};

  if(!animate||RM||!built.frames.length){
    return finishPlanning();
  }
  solverAnim.active=true;solverAnim.frames=built.frames;solverAnim.k=0;
  $('#btn-skip-anim').hidden=false;
  stepSolverFrame();
  return null;
}

function stepSolverFrame(){
  if(!solverAnim.active)return;
  if(solverAnim.k>=solverAnim.frames.length){finishPlanning();return}
  const f=solverAnim.frames[solverAnim.k++],nodes=solverAnim.nodes;
  clearRouteVisuals();
  $('#map-pill').textContent=f.pill;
  if(f.kind==='sample'){drawTourEdges(nodes,f.tour,'#2563eb',5,false,'',false);tone(480+Math.random()*500,.025,'square',.015)}
  else if(f.kind==='rec'){drawTourEdges(nodes,f.tour,'#d97706',6.5,false,'',true);tone(660+solverAnim.k*12,.12,'triangle',.05)}
  else if(f.kind==='g_pick'){
    f.cands.forEach(cd=>{if(cd.to!==f.pick)drawSegment(nodes[f.from],nodes[cd.to],'#64748b',2.5,'6 6',false)});
    if(f.path.length>1)drawTourEdges(nodes,f.path,'#ea580c',6.5,true,'',true);
    drawSegment(nodes[f.from],nodes[f.pick],'#ea580c',7.5,'10 5',true);
    tone(560+solverAnim.k*35,.09,'triangle',.045);
  }else if(f.kind==='g_close'){
    drawTourEdges(nodes,f.tour,'#ea580c',6.5,true,'',true);
    drawSegment(nodes[f.from],nodes[f.to],f.isTrap?'#dc2626':'#ea580c',7.5,f.isTrap?'9 5':'',true);
    tone(f.isTrap?300:720,.14,'triangle',.05);
  }else if(f.kind==='dp_k'){
    (f.samplePaths||[]).forEach((p,idx)=>drawTourEdges(nodes,p,'#7c3aed',idx===0?6:3.5,true,'',idx===0));
    tone(440+f.k*45,.09,'sine',.045);
  }else if(f.kind==='dp_bt'){
    for(let i=0;i<f.edgeCount;i++)drawSegment(nodes[f.tour[i]],nodes[f.tour[(i+1)%f.tour.length]],i===f.edgeCount-1?'#15803d':'#7c3aed',7,'',true);
    tone(600+f.edgeCount*55,.09,'triangle',.05);
  }
  if(useFallback)renderFallbackMap();
  solverAnim.timer=setTimeout(stepSolverFrame,Math.max(35,(f.dt*1000)/APP.speed));
}

function selectRouteFromCompare(algoKey){
  if(!APP.plan||!APP.compare||!APP.compare[algoKey])return;
  const c=APP.compare[algoKey];
  APP.algo=algoKey;
  const driveHrs=c.cost/34;
  const sightHrs=APP.plan.nodes.slice(1).reduce((s,nd)=>s+(nd.hours||1.5),0);
  APP.plan={...APP.plan,algo:algoKey,order:c.tour,ids:c.ids,cost:c.cost,work:c.work,driveHrs,sightHrs,totalHrs:Math.round((driveHrs+sightHrs)*10)/10};
  APP.budget=computeBudget(APP.plan,APP.compare,APP.homeCity,APP.place,APP.intercity);
  drawActiveRoute();
  renderPins(false);
  renderSidePanel();
  renderResultsCard();
  renderComparePanel();
}

function finishPlanning(){
  stopSolverAnim();
  const r=solverAnim.res;if(!r)return null;
  const driveHrs=r.cost/34;
  const sightHrs=r.nodes.slice(1).reduce((s,nd)=>s+(nd.hours||1.5),0);
  const totalHrs=Math.round((driveHrs+sightHrs)*10)/10;
  APP.plan={...r,driveHrs,sightHrs,totalHrs};
  APP.compare=r.cmp;
  APP.budget=computeBudget(APP.plan,APP.compare,APP.homeCity,APP.place,APP.intercity);
  drawActiveRoute();
  fitSelectedPlaces();
  const isOpt=r.cost<=r.optCost+1e-6;
  const gapPct=r.optCost>0?((r.cost-r.optCost)/r.optCost*100):0;
  $('#map-pill').textContent=`✅ ${ALGO_META[r.algo].short}: ${r.cost.toFixed(1)} km · ~${totalHrs.toFixed(1)} h`+(isOpt?' (Optimal!)':` (+${gapPct.toFixed(1)}% vs optimal)`);
  ka();
  renderPins(false);
  renderSidePanel();
  renderResultsCard();
  renderComparePanel();
  $('#cmp-panel').classList.add('show');
  $('#map-wrap').classList.add('cmp-open');
  // phones: the dock would cover almost the whole map (and the route): open it collapsed, one tap expands it
  const small=matchMedia('(max-width:600px)').matches;
  $('#cmp-panel').classList.toggle('collapsed',small);
  $('#btn-cmp-toggle').textContent=small?'Expand ▴':'Collapse ▾';$('#btn-cmp-toggle').setAttribute('aria-expanded',String(!small));
  fitSelectedPlaces();
  return APP.plan;
}

function buildMiniMapSvg(nodes,tour,col){
  const W=240,H=96,pad=14;
  const lats=nodes.map(n=>n.lat),lons=nodes.map(n=>n.lon),minLa=Math.min(...lats),maxLa=Math.max(...lats),minLo=Math.min(...lons),maxLo=Math.max(...lons);
  const scale=Math.min((W-pad*2)/Math.max(.015,maxLo-minLo),(H-pad*2)/Math.max(.015,maxLa-minLa));
  const ox=(W-(maxLo-minLo)*scale)/2-minLo*scale,oy=(H-(maxLa-minLa)*scale)/2+maxLa*scale;
  const pts=nodes.map(n=>[ox+n.lon*scale,oy-n.lat*scale]);
  let lines='';
  for(let i=0;i<tour.length;i++){
    const a=pts[tour[i]],b=pts[tour[(i+1)%tour.length]];
    lines+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="#14202b" stroke-width="4.5" stroke-linecap="round"/>`
      +`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  let dots='';
  tour.forEach((ni,rank)=>{
    const p=pts[ni],isH=ni===0;
    dots+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${isH?6.5:5}" fill="${isH?'#dc2626':col}" stroke="#fff" stroke-width="1.5"/>`
      +(isH?'':`<text x="${p[0].toFixed(1)}" y="${(p[1]+3).toFixed(1)}" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff">${rank}</text>`);
  });
  return `<svg class="mini-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true">${lines}${dots}</svg>`;
}

function renderComparePanel(){
  const p=APP.plan,c=APP.compare;if(!p||!c)return;
  const k=p.nodes.length-1;
  const gDiffKm=c.greedy?Math.round((c.greedy.cost-c.optCost)*10)/10:0;
  const gDiffRs=Math.round(gDiffKm*RATES.localCabPerKm);
  $('#cmp-summary-text').textContent=gDiffKm>0.05?`Greedy is ${gDiffKm.toFixed(1)} km longer than optimal`:'Greedy and optimal are tied this time';
  const diffEl=$('#cmp-diff');
  const optRes=c.dp||c.bf;
  if(APP.diffMode&&optRes&&c.greedy){
    const d=routeDiff(p.nodes,p.M,c.greedy.tour,optRes.tour);
    diffEl.className='cmp-diff'+(d.same?' lucky':'');
    diffEl.innerHTML=d.same?'🍀 No difference: Greedy found the optimal route this time!':`🔍 <b>Spot the difference</b> (grey = same in both, <span class="dg">orange dashed = only Greedy</span>, <span class="do">purple = only optimal</span>):<ul>${d.sentences.map(t=>`<li>${t}</li>`).join('')}</ul>`;
  }else if(gDiffKm>0.05){
    diffEl.className='cmp-diff';
    diffEl.textContent=`💡 Greedy route is ${gDiffKm.toFixed(1)} km longer (${fmINR(gDiffRs)} more in local cab fare) than the optimal route.`;
  }else{
    diffEl.className='cmp-diff lucky';
    diffEl.textContent='🍀 This time Greedy got lucky: same distance as the optimal route!';
  }

  const card=(key)=>{
    const meta=ALGO_META[key],res=c[key],chosen=p.algo===key;
    if(!res){
      return `<div class="acard">
        <div class="ahd"><span><i class="adot" style="background:${meta.col}"></i>${meta.short}</span><span class="abadge cap">${meta.cx}</span></div>
        <div style="font-size:12.5px;color:var(--mut);padding:18px 6px;text-align:center">Too many stops: <b>${k}! = ${bigFactStr(k)}</b> tours.<br>Capped at ${meta.maxStops} stops.</div>
      </div>`;
    }
    const ordNames=res.tour.map(i=>i===0?'Home':esc(p.nodes[i].name)).concat('Home').join(' → ');
    const tStr=fmtMs(res.ms);
    const gap=c.optCost>0?(res.cost-c.optCost)/c.optCost*100:0;
    return `<div class="acard${chosen?' chosen':''}">
      <div class="ahd"><span><i class="adot" style="background:${meta.col}"></i>${meta.short} <small style="font-weight:600;color:var(--mut)">${meta.cx}</small></span><span class="abadge ${res.opt?'yes':'no'}">${res.opt?'Optimal ✓':'Suboptimal ✗'}</span></div>
      ${buildMiniMapSvg(p.nodes,res.tour,meta.col)}
      <div class="aord" title="${ordNames}">${ordNames}</div>
      <div class="amets">
        <div><b>${res.cost.toFixed(1)} km</b><span>Local distance</span></div>
        <div><b>${fmINR(res.localRs)}</b><span>Local cab cost</span></div>
        <div><b>${res.work}</b><span>Work done</span></div>
        <div><b>${tStr}</b><span>Time taken</span></div>
        <div><b>${gap>0.05?'+'+gap.toFixed(1)+'%':'0%'}</b><span>Gap vs optimal</span></div>
        <div><b>${meta.guaranteed?'Always best':'No promise'}</b><span>Guarantee</span></div>
      </div>
      <button type="button" class="pick-btn ${chosen?'primary':''}" data-pick-algo="${key}">${chosen?'✓ Selected for trip':'Use this route'}</button>
    </div>`;
  };
  $('#cmp-cards').innerHTML=card('bf')+card('greedy')+card('dp');
}

function renderResultsCard(){
  const p=APP.plan,w=$('#res-wrap');
  if(!p){w.hidden=true;w.innerHTML='';return}
  const b=APP.budget||computeBudget(p,APP.compare,APP.homeCity,APP.place,APP.intercity);
  let daysHtml='';
  if(p.totalHrs>8){
    const days=[];let cur=[],hrs=0;
    p.order.slice(1).forEach((ni,idx)=>{
      const nd=p.nodes[ni];
      const legH=(p.M[p.order[idx]][ni]/34)+(nd.hours||1.5);
      if(cur.length&&hrs+legH>7.8){days.push({stops:cur,hrs});cur=[];hrs=0}
      cur.push(nd.name);hrs+=legH;
    });
    if(cur.length)days.push({stops:cur,hrs});
    daysHtml=`<div class="day-list">${days.map((d,i)=>`<div class="day-pill"><b>Day ${i+1} (~${d.hrs.toFixed(1)} h):</b> ${d.stops.map(esc).join(' → ')}</div>`).join('')}</div>`;
  }
  w.innerHTML=`<div class="rcard">
    <div class="rh"><span>Chosen: ${ALGO_META[p.algo].short}</span><span class="tag">${fmINR(b.grandTotal)} est.</span></div>
    <div class="rgrid">
      <div class="rk"><b>${p.cost.toFixed(1)} km</b><span>Local sightseeing</span></div>
      <div class="rk"><b>~${p.totalHrs.toFixed(1)} h</b><span>${b.tripDays}d / ${b.nights}n stay</span></div>
    </div>
    ${daysHtml}
    <div style="display:flex;gap:6px">
      <button id="btn-show-cmp" type="button" style="flex:1;font-size:12.5px">⚖️ Compare 3</button>
      <button id="btn-open-diary" type="button" class="go" style="flex:1.3;font-size:13.5px">📔 Budget Diary ▶</button>
    </div>
  </div>`;
  w.hidden=false;
  $('#btn-show-cmp').onclick=()=>{$('#cmp-panel').classList.add('show');$('#map-wrap').classList.add('cmp-open')};
  $('#btn-open-diary').onclick=()=>goScene(72);
}

