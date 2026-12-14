/* js/trip.js: Trip (scene 7 → 8): family car animation along the legs, fun-moment pop-ups, trip outfits.
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === TRIP (SCENE 7: FAMILY CAR ANIMATION & FUN MOMENT POPUPS) ===
// ============================================================================
const tripState={active:false,legIdx:0,raf:0,carMk:null,t0:0,momTimer:0,clickTimer:0};
const CAR_SVG=`<svg width="46" height="32" viewBox="0 0 46 32" style="transform:translate(-23px,-22px);filter:drop-shadow(0 3px 5px rgba(0,0,0,.35))">
  <rect x="4" y="13" width="38" height="13" rx="5" fill="#f59e0b" stroke="#14202b" stroke-width="2"/>
  <path d="M10,13 L15,4 L31,4 L36,13 Z" fill="#fef3c7" stroke="#14202b" stroke-width="2"/>
  <circle cx="17" cy="10" r="2.6" fill="#e5a97c"/><circle cx="22" cy="10" r="2.4" fill="#d99564"/><circle cx="26.5" cy="10" r="2.4" fill="#e5a97c"/><circle cx="30.5" cy="10" r="2.6" fill="#d99564"/>
  <circle cx="13" cy="26" r="4.8" fill="#1e293b" stroke="#fff" stroke-width="1.5"/>
  <circle cx="33" cy="26" r="4.8" fill="#1e293b" stroke="#fff" stroke-width="1.5"/>
</svg>`;

function stopTrip(){
  tripState.active=false;
  if(tripState.raf){cancelAnimationFrame(tripState.raf);tripState.raf=0}
  if(tripState.momTimer){clearTimeout(tripState.momTimer);tripState.momTimer=0}
  if(tripState.clickTimer){clearTimeout(tripState.clickTimer);tripState.clickTimer=0}
  if(lCarLayer)lCarLayer.clearLayers();
  fbCarHtml='';
  $('#trip-bar').classList.remove('show');
  const dlg=$('#moment-dlg');if(dlg.open)dlg.close();
}
function setCarPos(lat,lon){
  if(useFallback){
    const pts=getAllPlacePoints(),[x,y]=fbProject(lat,lon,pts);
    fbCarHtml=`<g transform="translate(${(x-23).toFixed(1)},${(y-22).toFixed(1)})">${CAR_SVG.replace(/<svg[^>]*>|<\/svg>/g,'')}</g>`;
    renderFallbackMap();return;
  }
  if(!lCarLayer)return;
  if(!tripState.carMk)tripState.carMk=L.marker([lat,lon],{icon:L.divIcon({className:'car-icon',iconSize:[0,0],html:CAR_SVG}),zIndexOffset:1200}).addTo(lCarLayer);
  else tripState.carMk.setLatLng([lat,lon]);
}

function startTrip(){
  if(!APP.plan)return;
  if(window.MOVIE&&MOVIE.enabled()&&MOVIE.play())return; // Movie mode (default ON): cinematic sequence → S9
  stopSolverAnim();stopTrip();
  APP.overlayAll=false;$('#chk-overlay').checked=false;
  $('#cmp-panel').classList.remove('show');$('#map-wrap').classList.remove('cmp-open');
  goScene(8);
  drawActiveRoute();
  if(lMap&&!useFallback){afterMs(60,()=>{lMap.invalidateSize();lMap.fitBounds(APP.plan.nodes.map(nd=>[nd.lat,nd.lon]),{padding:[64,64],maxZoom:13})})}
  $('#trip-bar').classList.add('show');
  tripState.active=true;tripState.legIdx=0;tripState.carMk=null;
  APP.memories=[];
  setTripOutfits(APP.place.name,null);
  setMusicTheme('travel_car');
  carHornSfx();
  APP.plan.order.slice(1,3).forEach(i=>getPhoto(APP.plan.nodes[i])); // warm the first stops' photos
  renderSidePanel();
  runTripLeg();
}

function runTripLeg(){
  if(!tripState.active||!APP.plan)return;
  const p=APP.plan,ord=p.order,n=ord.length;
  if(tripState.legIdx>=n){
    stopTrip();
    goScene(APP.intercity.sameCity?9:85);
    return;
  }
  const from=p.nodes[ord[tripState.legIdx]],to=p.nodes[ord[(tripState.legIdx+1)%n]];
  const isRet=(tripState.legIdx===n-1);
  if(!isRet){getPhoto(to);const nx=p.nodes[ord[(tripState.legIdx+2)%n]];if(nx&&!nx.isHome)getPhoto(nx)} // preload during the drive
  $('#trip-status').textContent=isRet?'🏠 Returning to base…':`🚗 Leg ${tripState.legIdx+1}/${n}: ${from.name} → ${to.name}`;
  $('#map-pill').textContent=$('#trip-status').textContent;
  setMusicTheme('travel_car');
  carHornSfx();
  tone(380,.12,'triangle',.05,0,520);

  if(RM){setCarPos(to.lat,to.lon);afterMs(450,()=>onArriveLeg(to,isRet));return}
  const dur=Math.max(600,Math.min(1600,(850+p.M[ord[tripState.legIdx]][ord[(tripState.legIdx+1)%n]]*12)/APP.speed));
  tripState.t0=performance.now();
  const anim=(now)=>{
    if(!tripState.active)return;
    const t=Math.max(0,Math.min(1,(now-tripState.t0)/dur)),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    setCarPos(from.lat+(to.lat-from.lat)*e,from.lon+(to.lon-from.lon)*e);
    if(t<1)tripState.raf=requestAnimationFrame(anim);
    else onArriveLeg(to,isRet);
  };
  tripState.raf=requestAnimationFrame(anim);
}
function onArriveLeg(node,isRet){
  if(!tripState.active)return;
  tripState.legIdx++;
  if(isRet){ka();afterMs(500,()=>{stopTrip();goScene(APP.intercity.sameCity?9:85)});return}
  showFunMoment(node,tripState.legIdx,APP.plan.order.length-1);
}
/* Fun moment: real photo (Ken Burns) + cartoon family activity + polaroid "click" into the memories album.
 * The photo never blocks the trip: shimmer while loading, SVG vignette if it fails or is slow. */
let momentToken=0,momentSaved=false,momentPhoto=null,momentSpot=null,momentFbTimer=0;
function showFunMoment(spot,idx,total){
  const dlg=$('#moment-dlg'),art=$('#moment-art'),img=$('#moment-img'),cr=$('#moment-credit'),tok=++momentToken;
  momentSaved=false;momentPhoto=null;momentSpot=spot;
  const stopOutfit=setTripOutfits(APP.place.name,spot);
  playDestinationStinger(APP.place.name,spot.type,'travel_car');
  footstepsSfx(stopOutfit==='hills');
  $('#moment-title').textContent=spot.name;
  $('#moment-step').innerHTML=`${TYPE_ICONS[spot.type]||'✨'} Stop ${idx} of ${total}<span class="outfit-badge">${(OUTFITS.dad[stopOutfit]&&OUTFITS.dad[stopOutfit].label)||stopOutfit}</span>`;
  $('#moment-fact').textContent=spot.desc||'';
  $('#moment-cap').textContent=spot.fun||spot.desc;
  speakLines([['mom',spot.fun||spot.desc]]);   // the caption has no speaker: Mom narrates
  $('#moment-saved').textContent='';
  art.className='mom-photo loading';
  art.style.setProperty('--kb-x',((idx%2?-1:1)*(1.5+idx%3))+'%');
  art.style.setProperty('--kb-y',(-1-idx%2)+'%');
  img.onload=img.onerror=null;img.removeAttribute('src');img.alt=`Photo of ${spot.name}`;
  $('#moment-svgfb').innerHTML='';
  $('#moment-family').innerHTML=buildFamilyActivitySvg(spot.type,stopOutfit);
  cr.hidden=true;cr.removeAttribute('href');
  const pi=$('#moment-polaroid i');pi.style.backgroundImage='';pi.textContent='';
  $('#moment-polaroid span').textContent=spot.name;
  const fallback=()=>{
    if(tok!==momentToken||art.classList.contains('ready'))return;
    art.classList.remove('loading');art.classList.add('fallback');
    $('#moment-svgfb').innerHTML=buildVignetteSvg(spot.type);
    pi.textContent=TYPE_ICONS[spot.type]||'📸';cr.hidden=true;
  };
  if(momentFbTimer)clearTimeout(momentFbTimer);
  momentFbTimer=setTimeout(fallback,2600);
  getPhoto(spot).then(ph=>{
    if(tok!==momentToken)return;
    if(!ph){fallback();return}
    img.onload=()=>{
      if(tok!==momentToken||art.classList.contains('fallback'))return;
      clearTimeout(momentFbTimer);momentPhoto=ph;
      art.classList.remove('loading');art.classList.add('ready','kb');
      cr.href=safeUrl(ph.source);cr.textContent=creditText(ph);cr.title=creditText(ph);cr.hidden=false;
      pi.style.backgroundImage=`url("${String(ph.url).replace(/"/g,'%22')}")`;
    };
    img.onerror=fallback;
    img.src=ph.url;
  });
  ka();
  const bar=$('#moment-prog-bar');
  bar.style.transition='none';bar.style.transform='scaleX(0)';
  if(!dlg.open)dlg.showModal();
  const waitMs=RM?4200:5600,clickAt=waitMs-1800;
  requestAnimationFrame(()=>{bar.style.transition=`transform ${waitMs}ms linear`;bar.style.transform='scaleX(1)'});
  if(tripState.momTimer)clearTimeout(tripState.momTimer);
  if(tripState.clickTimer)clearTimeout(tripState.clickTimer);
  tripState.clickTimer=setTimeout(()=>polaroidClick(true),clickAt);
  tripState.momTimer=setTimeout(()=>{if(dlg.open)dlg.close()},waitMs);
}
function polaroidClick(animate){
  if(momentSaved||!momentSpot)return;
  momentSaved=true;
  const sp=momentSpot;
  if(!APP.memories.some(m=>m.id===sp.id))APP.memories.push({id:sp.id,name:sp.name,type:sp.type,photo:momentPhoto,outfits:{...CHAR_OUTFITS}});
  if(!animate)return;
  shutterSfx();
  const art=$('#moment-art');art.classList.remove('clicked');void art.offsetWidth;art.classList.add('clicked');
  $('#moment-saved').textContent='📸 Click! Saved to the memories album';
}

/* Cartoon family doing an activity that matches the attraction type & wearing current trip outfits. */
function buildFamilyActivitySvg(type,outfitKey){
  const ok=outfitKey||CHAR_OUTFITS.boy;
  const phone='<rect x="-7" y="-14" width="14" height="25" rx="3" fill="#0f172a" stroke="#fff" stroke-width="1.6"/><circle cx="0" cy="-8" r="2.4" fill="#38bdf8"/>';
  const emo=(e,sz=22)=>`<text x="0" y="8" font-size="${sz}" text-anchor="middle">${e}</text>`;
  const bag=(c)=>`<path d="M-10,0 L10,0 L12,22 L-12,22 Z" fill="${c}" stroke="#14202b" stroke-width="1.6"/><path d="M-5,0 Q0,-11 5,0" fill="none" stroke="#14202b" stroke-width="2"/>`;
  const ball='<circle r="8" fill="#fff" stroke="#93c5fd" stroke-width="2.2"/>';
  const P={dad:{x:470,y:352,s:1.28},boy:{x:560,y:380,s:1.06},girl:{x:636,y:380,s:1.06},mom:{x:712,y:352,s:1.28}};
  const ch=(r,o={})=>charSvg(r,{x:P[r].x,y:P[r].y,scale:P[r].s,outfit:ok,bag:false,...o});
  const spark=(x,y,d=0,sz=26)=>`<text class="star-tw" x="${x}" y="${y}" font-size="${sz}" style="animation-delay:${d}s">✨</text>`;
  const conf=Array.from({length:22},(_,i)=>{const cols=['#f59e0b','#ef4444','#10b981','#3b82f6','#ec4899','#8b5cf6'];return `<rect class="vig-conf" x="${(18+i*36.5).toFixed(1)}" y="${8+(i%4)*10}" width="10" height="7" rx="2" fill="${cols[i%cols.length]}" style="animation-delay:${(i*.19).toFixed(2)}s"/>`}).join('');
  let back='',fam='',front='';
  if(type==='monument'){ // group selfie
    fam=ch('mom',{pose:'pose-wave'})+ch('girl',{pose:'pose-wave'})+ch('boy',{pose:'pose-jump'})+ch('dad',{pose:'pose-selfie',prop:phone,propRot:140});
    front=`<g transform="translate(516,298)"><circle r="20" fill="#fff" opacity=".55" class="star-tw"/><text x="22" y="-14" font-size="24">📸</text></g>`+spark(430,250,.3)+spark(690,236,.9);
  }else if(type==='fort'||type==='temple'){ // pointing up at it
    fam=ch('mom',{pose:'pose-wave'})+ch('girl',{pose:'pose-point',flip:true})+ch('boy',{pose:'pose-point',flip:true})+ch('dad',{pose:'pose-point',flip:true});
    front=spark(380,170,0,30)+spark(450,120,.6,24)+spark(330,230,1.1,22)+'<text x="392" y="214" font-size="30" font-weight="800" fill="#fde047" stroke="#14202b" stroke-width="1.5" paint-order="stroke">Wow!</text>';
  }else if(type==='boat'){ // waving from a boat
    fam=ch('dad',{pose:'pose-wave'})+ch('boy',{pose:'pose-wave'})+ch('girl',{pose:'pose-wave'})+ch('mom',{pose:'pose-wave'});
    front=`<g class="vig-wave"><path d="M400,392 Q420,450 590,452 Q760,450 790,392 Z" fill="#92400e" stroke="#451a03" stroke-width="4"/><path d="M412,404 L780,404" stroke="#fbbf24" stroke-width="5"/></g>
      <path class="vig-wave" d="M380,440 Q420,430 460,440 T540,440 T620,440 T700,440 T780,440 T820,440" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="4" stroke-linecap="round"/>`;
  }else if(type==='beach'){ // kids splashing
    back='<rect x="380" y="418" width="420" height="32" fill="rgba(56,189,248,.55)"/>';
    fam=ch('dad',{pose:'pose-wave',shades:true})+ch('boy',{pose:'pose-cheer'})+ch('girl',{pose:'pose-cheer'})+ch('mom',{pose:'pose-wave'});
    front=Array.from({length:10},(_,i)=>`<circle class="vig-splash" cx="${530+(i%5)*30}" cy="${430-(i%3)*6}" r="${4+i%3}" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5" style="animation-delay:${(i*.13).toFixed(2)}s"/>`).join('')
      +'<path class="vig-wave" d="M380,424 Q420,414 460,424 T540,424 T620,424 T700,424 T780,424" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
  }else if(type==='food'){ // eating
    fam=ch('dad',{pose:'pose-eat',prop:emo('🌽'),propRot:118})+ch('boy',{pose:'pose-eat',prop:emo('🍦'),propRot:118})+ch('girl',{pose:'pose-eat',prop:emo('🍡'),propRot:118})+ch('mom',{pose:'pose-eat',prop:emo('🍵'),propRot:118});
    front='<text x="590" y="250" font-size="28">😋</text>'+spark(700,240,.5,22);
  }else if(type==='market'){ // shopping bags
    fam=ch('dad',{pose:'pose-bag',prop:bag('#0d9488'),propRot:16})+ch('boy',{pose:'pose-jump'})+ch('girl',{pose:'pose-jump'})+ch('mom',{pose:'pose-bag',prop:bag('#ec4899'),propRot:16});
    front='<text x="590" y="262" font-size="28">🛍️</text>'+spark(520,244,.4,22);
  }else if(type==='snow'){ // snowball fun
    back=Array.from({length:14},(_,i)=>`<circle class="snow-fall" cx="${400+i*28}" cy="${40+(i%4)*20}" r="${3+i%3}" fill="#fff" opacity=".9" style="animation-delay:${(i*.23).toFixed(2)}s"/>`).join('');
    fam=ch('dad',{pose:'pose-wave'})+ch('boy',{pose:'pose-cheer',prop:ball,propRot:150})+ch('girl',{pose:'pose-cheer',prop:ball,propRot:150})+ch('mom',{pose:'pose-wave'});
  }else{ // park: kite flying
    fam=ch('dad',{pose:'pose-wave'})+ch('girl',{pose:'pose-cheer'})+ch('mom',{pose:'pose-wave'})+ch('boy',{pose:'pose-point',flip:true});
    front='<path d="M532,330 Q450,230 380,120" fill="none" stroke="#f8fafc" stroke-width="2" stroke-dasharray="4 3"/><text x="356" y="124" font-size="44">🪁</text>';
  }
  return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${back}${fam}${front}${conf}</svg>`;
}

