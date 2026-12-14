/* js/characters.js: Characters & data-driven outfit system, cartoon family SVGs, reusable animated SVG vignettes.
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === CHARACTERS & DATA-DRIVEN OUTFIT SYSTEM ===
// ============================================================================
const CHAR_OUTFITS={boy:'uniform',girl:'uniform',dad:'office',mom:'home'};
const OUTFITS={
  boy:{
    uniform:{label:'School Uniform',top:'#ffffff',bot:'#1e3a5f',tie:'#dc2626',bag:true},
    home:{label:'Home T-shirt',top:'#14b8a6',stripe:'#fde047',bot:'#2563eb'},
    pajama:{label:'Night Pajamas',top:'#60a5fa',bot:'#3b82f6',stars:true},
    beach:{label:'Beach Gear',top:'#f97316',flower:'#fef08a',bot:'#0284c7',cap:'#fbbf24',shades:true},
    hills:{label:'Winter Jacket',top:'#dc2626',bot:'#1e293b',beanie:'#1d4ed8',scarf:'#fde047',gloves:true},
    desert:{label:'Sun Cotton',top:'#fbbf24',bot:'#92400e',sunhat:'#fde68a',shades:true},
    temple:{label:'Festive Kurta',top:'#fef3c7',trim:'#ea580c',bot:'#f8fafc',kurta:true},
    city:{label:'Casual Jacket',top:'#0284c7',bot:'#1e293b',backpack:'#ea580c'}
  },
  girl:{
    uniform:{label:'School Uniform',top:'#ffffff',bot:'#1e3a5f',tie:'#dc2626',bag:true,skirt:true},
    home:{label:'Floral Frock',top:'#f43f5e',trim:'#fde047',frock:true,leggings:'#f8fafc'},
    pajama:{label:'Night Suit',top:'#c084fc',bot:'#a855f7',dots:true},
    beach:{label:'Beach Sundress',top:'#ec4899',flower:'#fde047',frock:true,cap:'#fbbf24',shades:true},
    hills:{label:'Winter Jacket',top:'#db2777',bot:'#334155',beanie:'#e11d48',scarf:'#a7f3d0',gloves:true},
    desert:{label:'Cotton Kurti',top:'#fb923c',trim:'#fef08a',frock:true,sunhat:'#fde68a'},
    temple:{label:'Festive Salwar',top:'#f59e0b',trim:'#dc2626',frock:true,dupatta:'#ec4899'},
    city:{label:'Casual Hoodie',top:'#0d9488',bot:'#1e293b',backpack:'#f43f5e'}
  },
  dad:{
    office:{label:'Office Clothes',top:'#3b82f6',bot:'#1e293b',collar:true},
    kurta:{label:'Kurta-Pyjama',top:'#fef3c7',trim:'#d97706',bot:'#f1f5f9',kurta:true},
    home:{label:'Home Kurta',top:'#e0f2fe',trim:'#0284c7',bot:'#f1f5f9',kurta:true},
    pajama:{label:'Night Kurta',top:'#93c5fd',trim:'#1e40af',bot:'#dbeafe',kurta:true},
    beach:{label:'Floral Shirt',top:'#06b6d4',flower:'#fb7185',bot:'#d97706',cap:'#f59e0b',shades:true},
    hills:{label:'Winter Jacket',top:'#15803d',bot:'#1e293b',beanie:'#0f172a',scarf:'#f97316',gloves:true},
    desert:{label:'Desert Linen',top:'#fef9c3',bot:'#a16207',sunhat:'#fde68a',shades:true},
    temple:{label:'Silk Kurta',top:'#fde68a',trim:'#b45309',bot:'#fffbeb',kurta:true},
    city:{label:'City Polo',top:'#2563eb',bot:'#1e293b',backpack:'#475569'}
  },
  mom:{
    home:{label:'Home Saree',top:'#0d9488',trim:'#f59e0b',saree:true},
    pajama:{label:'Cotton Suit',top:'#f472b6',trim:'#fde047',saree:true},
    beach:{label:'Resort Kurti',top:'#14b8a6',flower:'#fde047',saree:true,sunhat:'#fef08a',shades:true},
    hills:{label:'Woollen Shawl',top:'#9f1239',trim:'#f43f5e',saree:true,scarf:'#fde68a',gloves:true},
    desert:{label:'Bandhani Suit',top:'#ec4899',trim:'#fbbf24',saree:true,headDupatta:'#f97316',shades:true},
    temple:{label:'Festive Silk Saree',top:'#ea580c',trim:'#fde047',saree:true},
    city:{label:'Smart Kurti',top:'#4f46e5',trim:'#e0e7ff',saree:true,backpack:'#0f172a'}
  }
};
function setOutfit(character,name){
  if(!OUTFITS[character])return null;
  const key=OUTFITS[character][name]?name:(Object.keys(OUTFITS[character])[0]);
  CHAR_OUTFITS[character]=key;
  return key;
}
function outfitForPlace(placeName,spot){
  if(spot){
    if(spot.type==='temple')return'temple';
    if(spot.type==='snow')return'hills';
    if(spot.type==='beach')return'beach';
  }
  const pn=String(placeName||'').toLowerCase();
  if(/goa/.test(pn))return'beach';
  if(/manali|kashmir|gulmarg|shimla|leh|ladakh/.test(pn))return'hills';
  if(/jaipur|udaipur|jaisalmer|jodhpur|bikaner/.test(pn))return'desert';
  if(/varanasi|banaras|kashi|haridwar|rishikesh/.test(pn))return'temple';
  return'city';
}
function setTripOutfits(placeName,spot){
  const k=outfitForPlace(placeName,spot);
  ['boy','girl','dad','mom'].forEach(c=>setOutfit(c,k));
  return k;
}
function miniCharIcon(role,outfitKey){
  return `<svg viewBox="-32 -78 64 110" aria-hidden="true">${charSvg(role,{outfit:outfitKey,bag:false,scale:0.9})}</svg>`;
}

function charSvg(role,o={}){
  const x=o.x||0,y=o.y||0,sc=o.scale||1,flip=o.flip?-1:1,pose=o.pose||'',id=o.id?' id="'+o.id+'"':'';
  const outKey=o.outfit||(o.vac?outfitForPlace(APP&&APP.place?APP.place.name:'goa'):CHAR_OUTFITS[role]);
  const O=(OUTFITS[role]&&(OUTFITS[role][outKey]||OUTFITS[role].home||Object.values(OUTFITS[role])[0]))||{top:'#3b82f6',bot:'#1e293b'};
  const bag=(o.bag!==undefined?o.bag:!!O.bag);
  const sleep=/\bpose-sleep\b/.test(pose),sit=/\bpose-sit\b/.test(pose),sulk=!!o.sulk,tired=!!o.tired;
  const prop=o.prop?`<g transform="translate(23,16) rotate(${o.propRot||0})">${o.prop}</g>`:'';
  const eyes=sleep
    ?'<path d="M-11,-50 Q-7,-46 -3,-50 M3,-50 Q7,-46 11,-50" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>'
    :tired
    ?'<line x1="-11" y1="-50" x2="-4" y2="-50" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/><line x1="4" y1="-50" x2="11" y2="-50" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>'
    :'<circle cx="-8" cy="-50" r="2.7" fill="#1e293b"/><circle cx="8" cy="-50" r="2.7" fill="#1e293b"/>';
  const smile=sleep
    ?'<path d="M-4,-40 Q0,-37 4,-40" fill="none" stroke="#9a3412" stroke-width="2" stroke-linecap="round"/>'
    :(sulk||tired)
    ?'<path d="M-6,-37 Q0,-42 6,-37" fill="none" stroke="#9a3412" stroke-width="2.2" stroke-linecap="round"/>'
    :'<path d="M-7,-41 Q0,-34 7,-41" fill="none" stroke="#9a3412" stroke-width="2.4" stroke-linecap="round"/>';
  const hasShades=o.shades||O.shades;
  const shadesSvg=hasShades?'<rect x="-15" y="-55" width="12" height="8" rx="2.5" fill="#0f172a"/><rect x="3" y="-55" width="12" height="8" rx="2.5" fill="#0f172a"/><line x1="-3" y1="-51" x2="3" y2="-51" stroke="#0f172a" stroke-width="2"/>':'';
  const hatSvg=O.beanie
    ?`<path d="M-21,-60 Q0,-86 21,-60 Z" fill="${O.beanie}" stroke="#14202b" stroke-width="1.4"/><circle cx="0" cy="-77" r="5" fill="#fff"/>`
    :O.cap
    ?`<path d="M-20,-61 Q0,-80 20,-61 Z" fill="${O.cap}" stroke="#14202b" stroke-width="1.2"/><rect x="-2" y="-64" width="26" height="5" rx="2.5" fill="${O.cap}" stroke="#14202b" stroke-width="1.2"/>`
    :O.sunhat
    ?`<ellipse cx="0" cy="-64" rx="28" ry="6" fill="${O.sunhat}" stroke="#92400e" stroke-width="1.4"/><path d="M-15,-64 Q0,-82 15,-64 Z" fill="${O.sunhat}" stroke="#92400e" stroke-width="1.4"/>`
    :'';
  const scarfSvg=O.scarf?`<rect x="-18" y="-27" width="36" height="9" rx="4" fill="${O.scarf}" stroke="#14202b" stroke-width="1"/><path d="M6,-20 L15,2 L5,4 Z" fill="${O.scarf}" stroke="#14202b" stroke-width="1"/>`:'';
  const strapsSvg=O.backpack?`<line x1="-13" y1="-22" x2="-15" y2="14" stroke="${O.backpack}" stroke-width="4" stroke-linecap="round"/><line x1="13" y1="-22" x2="15" y2="14" stroke="${O.backpack}" stroke-width="4" stroke-linecap="round"/>`:'';

  let body='',headExtra='',skin=role==='dad'||role==='girl'?'var(--skin-2)':'var(--skin-1)',armCol=O.top,botCol=O.bot||skin;
  if(role==='mom'){
    headExtra=`<circle cx="-18" cy="-64" r="12" fill="var(--hair)"/>
      <path d="M-22,-54 Q-20,-78 0,-78 Q20,-78 22,-54 Q10,-64 -22,-54Z" fill="var(--hair)"/>
      ${O.headDupatta?`<path d="M-24,-50 Q-22,-80 0,-80 Q22,-80 24,-50 L22,-22 L-22,-22 Z" fill="${O.headDupatta}" opacity=".85"/>`:''}
      <circle cx="0" cy="-55" r="2.4" fill="#dc2626"/>${hatSvg}${shadesSvg}`;
    body=`<path d="M-24,-24 Q-28,28 -22,64 L22,64 Q28,28 24,-24 Z" fill="${O.top}"/>
      <path d="M-22,-22 L20,30 L10,40 L-24,-10 Z" fill="${O.trim||'#f59e0b'}" opacity=".92"/>
      ${O.flower?`<circle cx="-10" cy="6" r="4" fill="${O.flower}"/><circle cx="10" cy="18" r="4" fill="${O.flower}"/>`:''}
      <rect x="-22" y="56" width="44" height="8" rx="3" fill="${O.trim||'#f59e0b'}"/>${strapsSvg}${scarfSvg}`;
  }else if(role==='dad'){
    headExtra=`<path d="M-22,-56 Q-20,-79 0,-79 Q22,-79 22,-56 Q12,-66 -12,-65 Z" fill="var(--hair)"/>
      <path d="M-9,-43 Q0,-46 9,-43" fill="none" stroke="var(--hair)" stroke-width="3.2" stroke-linecap="round"/>${hatSvg}${shadesSvg}`;
    body=O.kurta
      ?`<rect x="-24" y="-24" width="48" height="62" rx="12" fill="${O.top}" stroke="#cbd5e1" stroke-width="1"/><path d="M-8,-24 L0,-6 L8,-24" fill="none" stroke="${O.trim||'#d97706'}" stroke-width="3"/><line x1="0" y1="-6" x2="0" y2="10" stroke="${O.trim||'#d97706'}" stroke-width="2.5"/>`
      :`<rect x="-24" y="-24" width="48" height="48" rx="12" fill="${O.top}"/>
        ${O.collar?'<path d="M-8,-24 L0,-14 L8,-24" fill="#fff"/>':''}
        ${O.flower?`<circle cx="-12" cy="-6" r="4.5" fill="${O.flower}"/><circle cx="12" cy="6" r="4.5" fill="${O.flower}"/><circle cx="-6" cy="12" r="3.5" fill="#fde047"/>`:''}
        <rect x="-22" y="20" width="44" height="14" rx="4" fill="${O.bot}"/>`;
    body+=strapsSvg+scarfSvg;
  }else if(role==='boy'){
    headExtra=`<path d="M-20,-54 Q-18,-76 2,-76 Q22,-75 20,-54 Q6,-64 -20,-54Z" fill="var(--hair)"/>${hatSvg}${shadesSvg}`;
    body=`<rect x="-19" y="-22" width="38" height="${O.kurta?46:38}" rx="9" fill="${O.top}" stroke="#cbd5e1" stroke-width="1.2"/>
      ${O.tie?`<polygon points="0,-20 4,-6 0,2 -4,-6" fill="${O.tie}"/>`:''}
      ${O.stripe?`<rect x="-18" y="-4" width="36" height="7" fill="${O.stripe}"/>`:''}
      ${O.stars?'<text x="-8" y="4" font-size="11" fill="#fef08a">★</text><text x="4" y="-6" font-size="9" fill="#fef08a">★</text>':''}
      ${O.flower?`<circle cx="-9" cy="-4" r="4" fill="${O.flower}"/><circle cx="9" cy="4" r="3.5" fill="#fde047"/>`:''}
      ${O.trim?`<path d="M-6,-22 L0,-8 L6,-22" fill="none" stroke="${O.trim}" stroke-width="2.6"/>`:''}
      <rect x="-18" y="${O.kurta?20:12}" width="36" height="16" rx="4" fill="${O.bot}"/>${strapsSvg}${scarfSvg}`;
  }else{
    headExtra=`<circle cx="-24" cy="-54" r="9" fill="var(--hair)"/><circle cx="24" cy="-54" r="9" fill="var(--hair)"/>
      <circle cx="-19" cy="-58" r="3.5" fill="#f43f5e"/><circle cx="19" cy="-58" r="3.5" fill="#f43f5e"/>
      <path d="M-20,-54 Q-18,-76 0,-76 Q18,-76 20,-54 Q0,-64 -20,-54Z" fill="var(--hair)"/>${hatSvg}${shadesSvg}`;
    body=O.frock
      ?`<path d="M-17,-22 L17,-22 L25,30 L-25,30 Z" fill="${O.top}"/>
        ${O.trim?`<rect x="-19" y="8" width="38" height="6" fill="${O.trim}"/>`:''}
        ${O.flower?`<circle cx="-7" cy="2" r="4" fill="${O.flower}"/><circle cx="8" cy="14" r="4" fill="${O.flower}"/>`:''}
        ${O.dupatta?`<path d="M-17,-20 L18,22 L10,28 L-19,-10 Z" fill="${O.dupatta}" opacity=".9"/>`:''}`
      :`<rect x="-17" y="-22" width="34" height="34" rx="8" fill="${O.top}" stroke="#cbd5e1" stroke-width="1.2"/>
        ${O.tie?`<polygon points="0,-20 3.5,-8 0,-1 -3.5,-8" fill="${O.tie}"/>`:''}
        ${O.dots?'<circle cx="-7" cy="-6" r="3" fill="#fde047"/><circle cx="7" cy="4" r="3" fill="#fde047"/>':''}
        ${O.skirt?`<path d="M-17,10 L17,10 L23,32 L-23,32 Z" fill="${O.bot}"/>`:`<rect x="-17" y="10" width="34" height="20" rx="4" fill="${O.bot}"/>`}`;
    body+=strapsSvg+scarfSvg;
  }
  const gloveCol=O.gloves?(O.beanie||'#f43f5e'):skin;
  const handGlove=gloveCol;
  const boyBotPant=(role==='boy'&&(outKey==='pajama'||outKey==='hills'||outKey==='temple'||outKey==='city'))?O.bot:skin;
  const girlLeg=(role==='girl'&&(O.leggings||outKey==='pajama'||outKey==='hills'||outKey==='city'))?(O.leggings||O.bot):skin;
  const legFill=role==='dad'?O.bot:(role==='boy'?boyBotPant:girlLeg);
  const bagSvg=bag?`<g class="ch-bag"><rect x="-29" y="-18" width="16" height="28" rx="6" fill="${role==='boy'?'var(--bag-boy)':'var(--bag-girl)'}" stroke="#14202b" stroke-width="1.5"/><rect x="-26" y="-8" width="10" height="8" rx="2" fill="rgba(255,255,255,.35)"/></g>`:'';
  const legs=role==='mom'
    ?`<g class="ch-leg-l" style="transform-origin:-9px 58px"><ellipse cx="-10" cy="67" rx="8" ry="4.5" fill="#7c2d12"/></g>
      <g class="ch-leg-r" style="transform-origin:9px 58px"><ellipse cx="10" cy="67" rx="8" ry="4.5" fill="#7c2d12"/></g>`
    :sit
    ?`<g class="ch-leg-l"><rect x="-14" y="24" width="11" height="26" rx="5" fill="${legFill}" transform="rotate(-55 -10 26)"/></g>
      <g class="ch-leg-r"><rect x="4" y="24" width="11" height="26" rx="5" fill="${legFill}" transform="rotate(-55 8 26)"/></g>`
    :`<g class="ch-leg-l" style="transform-origin:-9px 26px"><rect x="-14" y="24" width="10" height="${role==='dad'?38:28}" rx="5" fill="${legFill}"/><ellipse cx="-9" cy="${role==='dad'?64:54}" rx="8" ry="4.5" fill="#1e293b"/></g>
      <g class="ch-leg-r" style="transform-origin:9px 26px"><rect x="4" y="24" width="10" height="${role==='dad'?38:28}" rx="5" fill="${legFill}"/><ellipse cx="9" cy="${role==='dad'?64:54}" rx="8" ry="4.5" fill="#1e293b"/></g>`;
  return `<g${id} data-outfit="${outKey}" transform="translate(${x},${y}) scale(${sc*flip},${sc})"><g class="ch-root ${pose}">
    ${bagSvg}${legs}
    <g class="ch-arm-l" style="transform-origin:-19px -16px"><rect x="-28" y="-18" width="10" height="32" rx="5" fill="${armCol}" stroke="#14202b" stroke-width="1"/><circle cx="-23" cy="14" r="5" fill="${handGlove}"/></g>
    <g class="ch-body">${body}</g>
    <g class="ch-arm-r" style="transform-origin:19px -16px"><rect x="18" y="-18" width="10" height="32" rx="5" fill="${armCol}" stroke="#14202b" stroke-width="1"/><circle cx="23" cy="14" r="5" fill="${handGlove}"/>${prop}</g>
    <g class="ch-head">
      <circle cx="0" cy="-50" r="21" fill="${skin}"/>
      <circle cx="-13" cy="-45" r="3.2" fill="#f43f5e" opacity=".28"/><circle cx="13" cy="-45" r="3.2" fill="#f43f5e" opacity=".28"/>
      ${headExtra}${eyes}${smile}
    </g>
  </g></g>`;
}
function schoolBagSvg(x,y,col,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="-16" y="-20" width="32" height="36" rx="8" fill="${col}" stroke="#14202b" stroke-width="2"/><rect x="-11" y="-6" width="22" height="14" rx="4" fill="rgba(255,255,255,.32)"/><path d="M-8,-20 Q0,-30 8,-20" fill="none" stroke="#14202b" stroke-width="3"/></g>`;
}

// ============================================================================
// === VIGNETTES (REUSABLE ANIMATED SVG FUN MOMENTS) ===
// ============================================================================
function buildVignetteSvg(type){
  const conf=Array.from({length:14},(_,i)=>{
    const cols=['#f59e0b','#ef4444','#10b981','#3b82f6','#ec4899','#8b5cf6'];
    return `<rect class="vig-conf" x="${24+i*34}" y="${10+(i%3)*12}" width="9" height="6" rx="2" fill="${cols[i%cols.length]}" style="animation-delay:${(i*.17).toFixed(2)}s"/>`;
  }).join('');
  let bg='';
  if(type==='beach'){
    bg=`<rect width="500" height="310" fill="#bae6fd"/><circle cx="430" cy="54" r="28" fill="#fde047"/>
      <rect y="150" width="500" height="68" fill="#38bdf8"/>
      <path class="vig-wave" d="M-20,175 Q30,165 80,175 T180,175 T280,175 T380,175 T480,175" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="4" stroke-linecap="round"/>
      <path d="M0,205 Q250,190 500,205 L500,310 L0,310 Z" fill="#fcd34d"/>
      <path d="M40,220 L10,130" stroke="#92400e" stroke-width="8" stroke-linecap="round"/>
      <path d="M10,130 Q65,112 95,142 Q55,140 10,130Z" fill="#16a34a"/><path d="M10,130 Q45,95 82,102 Q44,118 10,130Z" fill="#22c55e"/>
      <g transform="translate(245,258)"><rect x="-26" y="-22" width="52" height="24" rx="3" fill="#d97706"/><rect x="-28" y="-32" width="14" height="14" fill="#f59e0b"/><rect x="-7" y="-36" width="14" height="18" fill="#f59e0b"/><rect x="14" y="-32" width="14" height="14" fill="#f59e0b"/><polygon points="0,-46 12,-41 0,-36" fill="#ef4444"/><line x1="0" y1="-46" x2="0" y2="-35" stroke="#14202b" stroke-width="2"/></g>
      ${charSvg('dad',{x:108,y:212,scale:.88,vac:true,shades:true,pose:'pose-wave'})}${charSvg('mom',{x:392,y:212,scale:.88,vac:true,pose:'pose-wave'})}${charSvg('boy',{x:194,y:232,scale:.72,vac:true,pose:'pose-jump'})}${charSvg('girl',{x:304,y:232,scale:.72,vac:true,pose:'pose-jump'})}`;
  }else if(type==='monument'){
    bg=`<rect width="500" height="310" fill="#dbeafe"/><circle cx="80" cy="58" r="24" fill="#fef08a"/>
      <rect y="220" width="500" height="90" fill="#86efac"/><rect x="215" y="220" width="70" height="90" fill="#7dd3fc"/>
      <g transform="translate(250,210)"><rect x="-110" y="-12" width="220" height="16" rx="3" fill="#e2e8f0" stroke="#94a3b8"/><rect x="-62" y="-76" width="124" height="64" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><path d="M-24,-12 L-24,-48 Q0,-68 24,-48 L24,-12 Z" fill="#cbd5e1"/><path d="M-38,-76 Q0,-142 38,-76 Z" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><rect x="-102" y="-102" width="12" height="90" fill="#fff" stroke="#cbd5e1"/><rect x="90" y="-102" width="12" height="90" fill="#fff" stroke="#cbd5e1"/></g>
      ${charSvg('dad',{x:155,y:238,scale:.82,vac:true})}${charSvg('mom',{x:345,y:238,scale:.82,vac:true})}${charSvg('boy',{x:220,y:248,scale:.68,vac:true,pose:'pose-wave'})}${charSvg('girl',{x:280,y:248,scale:.68,vac:true,pose:'pose-wave'})}<text x="250" y="54" text-anchor="middle" font-size="26">📸 ✨</text>`;
  }else if(type==='boat'){
    bg=`<rect width="500" height="310" fill="#fed7aa"/><circle cx="250" cy="145" r="46" fill="#fb923c" opacity=".85"/>
      <rect y="160" width="500" height="150" fill="#0284c7"/>
      <path class="vig-wave" d="M-20,248 Q40,236 100,248 T220,248 T340,248 T460,248" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="4"/>
      <g transform="translate(250,218)"><g class="vig-wave"><path d="M-135,0 Q-110,48 0,48 Q110,48 135,0 Z" fill="#92400e" stroke="#451a03" stroke-width="3"/><path d="M-85,0 Q-70,-68 0,-68 Q70,-68 85,0 Z" fill="#d97706" stroke="#78350f" stroke-width="3"/><g transform="translate(0,-8)">${charSvg('dad',{x:-52,y:-6,scale:.62,vac:true,pose:'pose-wave'})}${charSvg('boy',{x:-16,y:-2,scale:.54,vac:true,pose:'pose-wave'})}${charSvg('girl',{x:18,y:-2,scale:.54,vac:true,pose:'pose-wave'})}${charSvg('mom',{x:54,y:-6,scale:.62,vac:true})}</g></g></g>`;
  }else if(type==='snow'){
    bg=`<rect width="500" height="310" fill="#dbeafe"/><polygon points="0,230 130,65 260,230" fill="#94a3b8"/><polygon points="130,65 92,115 168,115" fill="#fff"/><polygon points="180,230 340,48 500,230" fill="#64748b"/><polygon points="340,48 292,106 388,106" fill="#fff"/><path d="M0,215 Q250,198 500,215 L500,310 L0,310 Z" fill="#f8fafc"/>
      <g transform="translate(252,248)"><circle cx="0" cy="0" r="22" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><circle cx="0" cy="-26" r="15" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><polygon points="0,-26 16,-22 0,-19" fill="#f97316"/><rect x="-14" y="-14" width="28" height="6" rx="3" fill="#ef4444"/></g>
      ${charSvg('dad',{x:96,y:222,scale:.8,vac:true})}${charSvg('mom',{x:406,y:222,scale:.8,vac:true})}${charSvg('boy',{x:176,y:236,scale:.68,vac:true,pose:'pose-jump'})}${charSvg('girl',{x:326,y:236,scale:.68,vac:true,pose:'pose-jump'})}<circle cx="235" cy="180" r="6" fill="#fff" stroke="#93c5fd" stroke-width="2"/>`;
  }else if(type==='food'){
    bg=`<rect width="500" height="310" fill="#fef3c7"/><rect y="220" width="500" height="90" fill="#fde68a"/><rect x="110" y="65" width="280" height="155" rx="10" fill="#fff7ed" stroke="#9a3412" stroke-width="3"/><path d="M98,65 L402,65 L388,102 L112,102 Z" fill="#ea580c"/><text x="250" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">🍲 LOCAL STREET TREATS 🍡</text><rect x="135" y="168" width="230" height="16" rx="4" fill="#b45309"/><text x="190" y="160" font-size="26">🥙</text><text x="240" y="160" font-size="26">🍛</text><text x="292" y="160" font-size="26">🍧</text>
      ${charSvg('dad',{x:115,y:230,scale:.8,vac:true})}${charSvg('boy',{x:205,y:242,scale:.68,vac:true,pose:'pose-jump'})}${charSvg('girl',{x:295,y:242,scale:.68,vac:true,pose:'pose-jump'})}${charSvg('mom',{x:385,y:230,scale:.8,vac:true})}`;
  }else if(type==='fort'){
    bg=`<rect width="500" height="310" fill="#ffedd5"/><circle cx="420" cy="60" r="28" fill="#fbbf24"/><path d="M0,215 L500,215 L500,310 L0,310 Z" fill="#f59e0b" opacity=".35"/>
      <g fill="#d97706" stroke="#92400e" stroke-width="2"><rect x="70" y="95" width="360" height="120"/><rect x="70" y="72" width="42" height="24"/><rect x="148" y="72" width="42" height="24"/><rect x="229" y="72" width="42" height="24"/><rect x="310" y="72" width="42" height="24"/><rect x="388" y="72" width="42" height="24"/><path d="M210,215 L210,145 Q250,115 290,145 L290,215 Z" fill="#78350f"/></g><text x="250" y="205" text-anchor="middle" font-size="46">🐘</text>
      ${charSvg('dad',{x:115,y:236,scale:.82,vac:true,pose:'pose-wave'})}${charSvg('boy',{x:192,y:246,scale:.68,vac:true,pose:'pose-jump'})}${charSvg('girl',{x:308,y:246,scale:.68,vac:true,pose:'pose-jump'})}${charSvg('mom',{x:385,y:236,scale:.82,vac:true,pose:'pose-wave'})}`;
  }else if(type==='temple'){
    bg=`<rect width="500" height="310" fill="#1e1b4b"/><circle cx="84" cy="54" r="20" fill="#fef08a"/><rect y="220" width="500" height="90" fill="#312e81"/>
      <g transform="translate(250,215)"><polygon points="-75,0 -45,-120 45,-120 75,0" fill="#f59e0b" stroke="#fde68a" stroke-width="2"/><polygon points="-32,-120 0,-168 32,-120" fill="#fbbf24"/><rect x="-24" y="-58" width="48" height="58" rx="22" fill="#7c2d12"/></g><text x="120" y="286" font-size="24">🪔</text><text x="242" y="290" font-size="24">🪔</text><text x="364" y="286" font-size="24">🪔</text>
      ${charSvg('dad',{x:135,y:234,scale:.8,vac:true})}${charSvg('boy',{x:212,y:244,scale:.66,vac:true})}${charSvg('girl',{x:288,y:244,scale:.66,vac:true})}${charSvg('mom',{x:365,y:234,scale:.8,vac:true})}`;
  }else if(type==='market'){
    bg=`<rect width="500" height="310" fill="#fce7f3"/><rect y="220" width="500" height="90" fill="#f1f5f9"/><path d="M0,45 Q125,95 250,45 Q375,95 500,45" fill="none" stroke="#db2777" stroke-width="3"/><g fill="#f59e0b"><circle cx="95" cy="70" r="10"/><circle cx="190" cy="64" r="10"/><circle cx="310" cy="64" r="10"/><circle cx="405" cy="70" r="10"/></g><rect x="40" y="108" width="180" height="112" rx="8" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><rect x="40" y="108" width="180" height="24" fill="#ec4899"/><rect x="280" y="108" width="180" height="112" rx="8" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><rect x="280" y="108" width="180" height="24" fill="#0d9488"/><text x="130" y="176" text-anchor="middle" font-size="30">🧣💍</text><text x="370" y="176" text-anchor="middle" font-size="30">🎨🪁</text>
      ${charSvg('mom',{x:132,y:234,scale:.8,vac:true,pose:'pose-wave'})}${charSvg('girl',{x:212,y:244,scale:.68,vac:true,pose:'pose-jump'})}${charSvg('boy',{x:288,y:244,scale:.68,vac:true,pose:'pose-jump'})}${charSvg('dad',{x:368,y:234,scale:.8,vac:true})}`;
  }else{
    bg=`<rect width="500" height="310" fill="#e0f2fe"/><circle cx="426" cy="56" r="24" fill="#fde047"/><path d="M0,200 Q140,160 280,195 T500,190 L500,310 L0,310 Z" fill="#4ade80"/><circle cx="78" cy="145" r="42" fill="#16a34a"/><rect x="71" y="175" width="14" height="44" fill="#92400e"/><circle cx="430" cy="150" r="38" fill="#15803d"/><rect x="424" y="178" width="12" height="40" fill="#92400e"/><text x="255" y="88" font-size="34">🪁</text>
      ${charSvg('dad',{x:148,y:234,scale:.82,vac:true})}${charSvg('boy',{x:218,y:244,scale:.68,vac:true,pose:'pose-jump'})}${charSvg('girl',{x:286,y:244,scale:.68,vac:true,pose:'pose-jump'})}${charSvg('mom',{x:356,y:234,scale:.82,vac:true,pose:'pose-wave'})}`;
  }
  return `<svg viewBox="0 0 500 310" aria-hidden="true">${bg}${conf}</svg>`;
}

