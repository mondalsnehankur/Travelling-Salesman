/* ==========================================================================
   MOVIE MODE, part 2: shot library (SVG built from the app's family, outfits,
   real photos and maps), the seven chapters, end credits, Settings and hooks.
   ========================================================================== */
'use strict';

/* ---------- small helpers ---------- */
function mvRand(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const svgBox=(w=1280,h=720,inner='')=>`<svg class="mv-abs" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`;
/* Parallax layer: two identical 1280px tiles side by side, scrolled one tile per loop (compositor only). */
function par(d,h,tile,o={}){
  return `<div class="mv-par${o.rev?' rev':''}${o.cls?' '+o.cls:''}" style="--d:${d}s;top:${o.top||0}px;height:${h}px"><svg width="2560" height="${h}" viewBox="0 0 2560 ${h}" aria-hidden="true">${tile(0)}${tile(1280)}</svg></div>`;
}
function hillsTile(h,base,amp,col,k1,k2,ph){
  return ox=>{let d=`M${ox},${h}`;for(let x=0;x<=1280;x+=16){const y=base-amp*(.55+.45*Math.sin(2*Math.PI*k1*x/1280+ph))-amp*.45*(.5+.5*Math.sin(2*Math.PI*k2*x/1280+ph*2.3));d+=` L${ox+x},${y.toFixed(1)}`}return`<path d="${d} L${ox+1280},${h} Z" fill="${col}"/>`};
}
function treeSvg(x,y,s,c,kind){
  if(kind==='palm')return`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})"><path d="M0,0 Q6,-60 -4,-120" fill="none" stroke="#6b4423" stroke-width="9" stroke-linecap="round"/><g fill="${c}"><path d="M-4,-120 Q-50,-130 -78,-98 Q-40,-118 -4,-112Z"/><path d="M-4,-120 Q40,-134 74,-104 Q36,-120 -4,-112Z"/><path d="M-4,-120 Q-30,-160 -62,-158 Q-26,-146 -4,-114Z"/><path d="M-4,-120 Q22,-164 58,-160 Q20,-146 -4,-114Z"/></g></g>`;
  if(kind==='pine')return`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})"><rect x="-5" y="-14" width="10" height="16" fill="#3f2a17"/><path d="M0,-130 L34,-60 L18,-60 L42,-14 L-42,-14 L-18,-60 L-34,-60Z" fill="${c}"/></g>`;
  if(kind==='shrub')return`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})"><ellipse cx="0" cy="-12" rx="34" ry="18" fill="${c}"/><ellipse cx="22" cy="-18" rx="20" ry="14" fill="${c}" opacity=".85"/></g>`;
  return`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})"><rect x="-6" y="-40" width="12" height="42" fill="#5b3a1e"/><circle cx="0" cy="-66" r="36" fill="${c}"/><circle cx="-26" cy="-50" r="24" fill="${c}"/><circle cx="26" cy="-48" r="24" fill="${c}"/></g>`;
}
function treesTile(seed,n,yBase,sc,cols,kinds){
  return ox=>{const r=mvRand(seed);let s='';for(let i=0;i<n;i++){const x=40+r()*1200,ss=sc*(.75+r()*.5),k=kinds[Math.floor(r()*kinds.length)];s+=treeSvg(ox+x,yBase+r()*14,ss,cols[i%cols.length],k)}return s};
}
function polesTile(h){
  return ox=>{let s='';for(let i=0;i<4;i++){const x=ox+160+i*320;s+=`<rect x="${x-4}" y="40" width="8" height="${h-40}" fill="#111827"/><rect x="${x-46}" y="62" width="92" height="8" fill="#111827"/>`;
    if(i<3)s+=`<path d="M${x-40},70 Q${x+120},112 ${x+280},70 M${x+40},70 Q${x+200},104 ${x+360},70" fill="none" stroke="#111827" stroke-width="2.4"/>`;else s+=`<path d="M${x-40},70 Q${x+120},112 ${x+280},70 M${x+40},70 Q${x+200},104 ${x+360},70" fill="none" stroke="#111827" stroke-width="2.4"/>`}return s};
}
function villageTile(seed,yb,col){
  return ox=>{const r=mvRand(seed);let s='';
    for(let i=0;i<7;i++){const x=ox+60+i*170+r()*40,w=34+r()*30,h=22+r()*20,c=['#f5d0a9','#fde68a','#fecaca','#e0f2fe','#ddd6fe'][i%5];
      s+=`<rect x="${x}" y="${yb-h}" width="${w}" height="${h}" fill="${c}" stroke="#7c2d12" stroke-width="1.5"/><path d="M${x-4},${yb-h} L${x+w/2},${yb-h-16} L${x+w+4},${yb-h}Z" fill="#b45309"/>`}
    // a small temple and a river bridge in every tile
    const tx=ox+520;s+=`<path d="M${tx},${yb} L${tx},${yb-40} Q${tx+18},${yb-96} ${tx+36},${yb-40} L${tx+36},${yb}Z" fill="#fb923c" stroke="#9a3412" stroke-width="1.5"/><rect x="${tx+16}" y="${yb-112}" width="4" height="18" fill="#9a3412"/><path d="M${tx+20},${yb-112} l14,5 l-14,5Z" fill="#dc2626"/>`;
    const bx=ox+820;s+=`<rect x="${bx-40}" y="${yb+4}" width="360" height="22" fill="#60a5fa" opacity=".85"/><path d="M${bx},${yb} h280 v8 h-280z" fill="#475569"/>`+[0,1,2,3].map(k=>`<path d="M${bx+k*70},${yb+8} q35,18 70,0" fill="none" stroke="#475569" stroke-width="4"/>`).join('');
    return s};
}
function fieldsTile(seed,y0,h,cols){
  return ox=>{const r=mvRand(seed);let s=`<rect x="${ox}" y="${y0}" width="1280" height="${h}" fill="${cols[0]}"/>`;
    for(let i=0;i<6;i++){s+=`<rect x="${ox+i*214}" y="${y0+8}" width="200" height="${h}" fill="${cols[1+(i%2)]}" opacity=".75"/>`}
    for(let i=0;i<14;i++){const x=ox+30+r()*1220;s+=`<ellipse cx="${x.toFixed(0)}" cy="${y0+14+r()*30}" rx="${22+r()*26}" ry="${12+r()*10}" fill="${cols[3]||'#166534'}"/>`}
    return s};
}
function cloudsTile(seed,n,y0,y1,sc,op){
  return ox=>{const r=mvRand(seed);let s='';for(let i=0;i<n;i++){const x=ox+60+r()*1160,y=y0+r()*(y1-y0),k=sc*(.7+r()*.6);
    s+=`<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${k.toFixed(2)})" opacity="${op}"><ellipse cx="0" cy="0" rx="90" ry="34" fill="#fff"/><ellipse cx="-50" cy="8" rx="56" ry="26" fill="#fff"/><ellipse cx="52" cy="6" rx="60" ry="28" fill="#f8fafc"/><ellipse cx="10" cy="-22" rx="50" ry="30" fill="#fff"/></g>`}return s};
}
function sunDisc(x,y,r,tod){
  const c=tod==='sunset'?'#fb923c':tod==='golden'?'#fdba74':tod==='dawn'?'#fda4af':'#fef08a';
  return`<circle cx="${x}" cy="${y}" r="${r*3}" fill="url(#mv-g-flare)" opacity=".7"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
}
const skyFill=t=>`<rect width="1280" height="720" fill="url(#mv-sky-${t})"/>`;
function starsSvg(seed,n){const r=mvRand(seed);let s='';for(let i=0;i<n;i++)s+=`<circle cx="${(r()*1280).toFixed(0)}" cy="${(r()*380).toFixed(0)}" r="${(.8+r()*1.6).toFixed(1)}" fill="#fff" opacity="${(.4+r()*.6).toFixed(2)}"${i%5===0?' class="mv-blink"':''}/>`;return s}
const FLORA=f=>({beach:['palm','round'],hills:['pine'],desert:['shrub','round'],temple:['round','palm'],city:['round']}[f]||['round']);
const LAND=f=>({beach:['#86c66b','#a3d977','#d9e88f','#3f8f3a'],hills:['#7fae6b','#9cc283','#c4d6a0','#2f5f2c'],desert:['#e3c58a','#edd59f','#d9b26f','#a3843b'],temple:['#8cc46f','#a6d27f','#d7e59a','#3f7f35']}[f]||['#86c06e','#a3d27b','#d6e292','#3f8237']);

/* ---------- characters & props ---------- */
function famRow(x,y,s,o={}){
  const ok=o.outfit||MV.d.out,gap=(o.gap||78)*s;
  return['dad','boy','girl','mom'].map((r,i)=>{const kid=r==='boy'||r==='girl';
    return charSvg(r,{x:x+i*gap,y:y+(kid?17*s:0),scale:(kid?.84:1)*s,outfit:(o.outfits&&o.outfits[r])||ok,bag:!!o.bags&&kid,pose:(o.poses&&o.poses[r])||o.pose||'',flip:o.flip,prop:o.props&&o.props[r],propRot:o.propRot&&o.propRot[r]})}).join('');
}
const KULHAD='<g><path d="M-8,-9 L8,-9 L5.5,9 L-5.5,9 Z" fill="#b45309" stroke="#7c2d12" stroke-width="1.4"/><ellipse cx="0" cy="-9" rx="8" ry="2.4" fill="#f5deb3"/><path class="mv-steam" d="M-2,-14 q-5,-8 1,-16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path class="mv-steam" style="animation-delay:.7s" d="M3,-14 q5,-8 -1,-16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>';
const POLAS='<g><rect x="-13" y="-15" width="24" height="28" fill="#fff" stroke="#94a3b8" transform="rotate(-10)"/><rect x="-10" y="-13" width="26" height="30" fill="#fff" stroke="#94a3b8" transform="rotate(6)"/><rect x="-7" y="-10" width="20" height="16" fill="#38bdf8" transform="rotate(6)"/></g>';
const PHONE='<g><rect x="-9" y="-16" width="18" height="30" rx="3" fill="#0f172a" stroke="#fff" stroke-width="1.4"/><rect x="-6" y="-12" width="12" height="20" fill="#38bdf8"/></g>';
function suitcaseSvg(x,y,w,h,c,rot=0){return`<g transform="translate(${x},${y}) rotate(${rot})"><rect x="${-w/2}" y="${-h}" width="${w}" height="${h}" rx="8" fill="${c}" stroke="#14202b" stroke-width="2.5"/><rect x="${-w/2+6}" y="${-h+8}" width="${w-12}" height="4" fill="rgba(255,255,255,.35)"/><path d="M${-w/5},${-h} v-10 h${w*.4} v10" fill="none" stroke="#14202b" stroke-width="3"/><circle cx="${-w/3}" cy="3" r="4" fill="#111"/><circle cx="${w/3}" cy="3" r="4" fill="#111"/></g>`}
const DOG_SVG='<g><path class="mv-sway" d="M-22,-2 Q-38,-20 -30,-30" fill="none" stroke="#92400e" stroke-width="6" stroke-linecap="round"/><ellipse rx="26" ry="15" fill="#d97706" stroke="#78350f" stroke-width="2"/><rect x="-18" y="8" width="8" height="18" rx="4" fill="#b45309"/><rect x="10" y="8" width="8" height="18" rx="4" fill="#b45309"/><circle cx="23" cy="-12" r="14" fill="#d97706" stroke="#78350f" stroke-width="2"/><ellipse cx="33" cy="-9" rx="7" ry="5" fill="#fef3c7"/><circle cx="38" cy="-11" r="2.8" fill="#1e293b"/><circle cx="25" cy="-15" r="2.2" fill="#1e293b"/><ellipse cx="14" cy="-9" rx="5.5" ry="11" fill="#78350f" transform="rotate(14 14 -9)"/><rect x="11" y="-1" width="16" height="5" rx="2" fill="#dc2626"/></g>';
const headSvg=(x,y,r,skin,hair,o={})=>`<g transform="translate(${x},${y})"><circle r="${r}" fill="${skin}"/><path d="M${-r},${-r*.15} Q${-r*.9},${-r*1.15} 0,${-r*1.1} Q${r*.9},${-r*1.15} ${r},${-r*.15} Q${r*.3},${-r*.6} ${-r},${-r*.15}Z" fill="${hair}"/>${o.sleep?`<path d="M${-r*.45},${-r*.05} q${r*.18},${r*.16} ${r*.36},0 M${r*.1},${-r*.05} q${r*.18},${r*.16} ${r*.36},0" stroke="#1e293b" stroke-width="2" fill="none"/>`:`<circle cx="${-r*.32}" cy="${-r*.05}" r="${r*.11}" fill="#1e293b"/><circle cx="${r*.32}" cy="${-r*.05}" r="${r*.11}" fill="#1e293b"/><path d="M${-r*.3},${r*.35} q${r*.3},${r*.25} ${r*.6},0" stroke="#9a3412" stroke-width="2" fill="none"/>`}</g>`;
/* Side view of a cab (Indian black-and-yellow taxi) or the family car, facing left. */
function vehicleSvg(o={}){
  const car=!!o.car,body=car?'#ea580c':'#111827',cabin=car?'#fdba74':'#facc15';
  const heads=o.heads===false?'':`${headSvg(-40,-62,13,car?'var(--skin-2)':'#a16207','#231b18')}${headSvg(22,-62,11,'var(--skin-1)','#231b18',{sleep:o.sleep})}${headSvg(52,-60,11,'var(--skin-2)','#231b18',{sleep:o.sleep})}`;
  const wheel=x=>`<g transform="translate(${x},24)"><g class="${o.still?'':'mv-spin'}"><circle r="27" fill="#1e293b" stroke="#0b1120" stroke-width="3"/><circle r="11" fill="#cbd5e1"/><rect x="-2" y="-24" width="4" height="48" fill="#64748b"/><rect x="-24" y="-2" width="48" height="4" fill="#64748b"/></g></g>`;
  return`<g><ellipse cx="0" cy="50" rx="170" ry="10" fill="rgba(0,0,0,.28)"/>
    ${o.roof!==false?`<rect x="-62" y="-112" width="118" height="12" rx="3" fill="#57534e"/><rect x="-56" y="-134" width="50" height="22" rx="4" fill="#2563eb" stroke="#14202b" stroke-width="1.5"/><rect x="-2" y="-130" width="46" height="18" rx="4" fill="#e11d48" stroke="#14202b" stroke-width="1.5"/>`:''}
    <path d="M-104,-40 L-76,-100 L66,-100 L108,-40 Z" fill="${cabin}" stroke="#14202b" stroke-width="3"/>
    <path d="M-90,-44 L-66,-92 L-8,-92 L-8,-44 Z" fill="#bfdbfe" opacity=".9"/><path d="M2,-44 L2,-92 L60,-92 L94,-44 Z" fill="#bfdbfe" opacity=".9"/>
    ${heads}
    <rect x="-166" y="-46" width="332" height="68" rx="22" fill="${body}" stroke="#14202b" stroke-width="3"/>
    ${car?'<rect x="-166" y="-20" width="332" height="5" fill="#fde68a"/>':'<rect x="-166" y="-20" width="332" height="7" fill="#facc15"/>'}
    <rect x="-172" y="-10" width="20" height="13" rx="4" fill="#fef08a"/>${o.lights?'<path d="M-172,-6 L-460,-50 L-460,60 Z" fill="#fef9c3" opacity=".22"/>':''}
    <rect x="152" y="-12" width="16" height="13" rx="3" fill="#dc2626"/>
    ${wheel(-104)}${wheel(104)}</g>`;
}
function familyCarSide(o={}){return vehicleSvg({...o,car:true})}

/* ---------- house (dawn / night), built from the story's own house ---------- */
function houseSvg(tod,o={}){
  let s=renderHouseAfternoonSvg(APP.homeCity);
  s=s.replace('url(#g-sky-aft)',`url(#mv-sky-${tod})`)
     .replace('<circle cx="1065" cy="118" r="48" fill="#fde047" opacity=".95"/>',tod==='night'?'<circle cx="1065" cy="118" r="30" fill="#f8fafc" opacity=".95"/>':'<circle id="mv-house-sun" cx="1065" cy="300" r="64" fill="#fdba74" opacity=".97"/>')
     .replace('<circle cx="1065" cy="118" r="68" fill="#fef08a" opacity=".28"/>',tod==='night'?'<circle cx="1065" cy="118" r="54" fill="#e0f2fe" opacity=".18"/>':'<circle cx="1065" cy="300" r="150" fill="url(#mv-g-flare)" opacity=".55"/>');
  const night=tod==='night';
  const dim=night?`<rect width="1280" height="720" fill="#0b1630" opacity=".58"/>${starsSvg(7,60)}`:'<rect width="1280" height="720" fill="#f97316" opacity=".1"/>';
  const win=o.lights?`<g class="mv-lights-on"><rect x="447" y="396" width="110" height="92" rx="6" fill="#fde68a"/><rect x="723" y="396" width="110" height="92" rx="6" fill="#fde68a"/><circle cx="640" cy="560" r="190" fill="url(#mv-g-lamp)"/></g>`:'';
  const door=`<g transform="translate(598,438)"><rect width="84" height="114" fill="${o.doorOpen?'#fde68a':'#1c1917'}"/><rect class="${o.doorAnim||''}" width="84" height="114" rx="4" fill="#7c2d12" stroke="#451a03" stroke-width="2"/></g>`;
  return s+dim+win+door;
}

/* ---------- arrival / day cards: destination skylines ---------- */
function skylineSvg(f,col,y=520){
  if(f==='beach')return`<rect y="${y}" width="1280" height="${720-y}" fill="${col}" opacity=".55"/><path d="M0,${y} L1280,${y}" stroke="#fde68a" stroke-width="2" opacity=".5"/>`+treeSvg(150,y+10,1.4,col,'palm')+treeSvg(260,y+14,1.1,col,'palm')+treeSvg(1110,y+12,1.5,col,'palm');
  if(f==='hills')return`<path d="M0,${y} L180,${y-170} L330,${y-60} L520,${y-240} L700,${y-70} L880,${y-200} L1060,${y-90} L1280,${y-180} L1280,720 L0,720Z" fill="${col}"/>`;
  if(f==='desert')return`<path d="M0,${y} Q320,${y-60} 640,${y} T1280,${y-10} L1280,720 L0,720Z" fill="${col}"/><path d="M820,${y-12} v-90 h28 v-18 h16 v18 h40 v-18 h16 v18 h40 v-18 h16 v18 h28 v108Z" fill="${col}"/><path d="M300,${y-40} q30,-50 60,0 z M290,${y-40} h80 v10 h-80z" fill="${col}"/>`;
  if(f==='temple')return`<path d="M0,${y} h1280 v${720-y} h-1280z" fill="${col}"/>`+[180,420,700,980].map((x,i)=>`<path d="M${x},${y} L${x},${y-70-i%2*30} Q${x+30},${y-170-i%2*40} ${x+60},${y-70-i%2*30} L${x+60},${y}Z" fill="${col}"/>`).join('')+`<rect y="${y+20}" width="1280" height="60" fill="${col}" opacity=".5"/>`;
  return[60,190,300,420,560,660,800,930,1050,1170].map((x,i)=>`<rect x="${x}" y="${y-60-(i*53%140)}" width="${80+i%3*20}" height="${80+(i*53%140)}" fill="${col}"/>`).join('')+`<path d="M600,${y-120} a50,50 0 0 1 100,0 z" fill="${col}"/><rect y="${y}" width="1280" height="${720-y}" fill="${col}"/>`;
}

/* ==========================================================================
   SHOTS
   ========================================================================== */
const S={};
/* --- cold open (night before) --- */
S.packSuitcase=()=>mkShot(svgBox(1280,720,`<rect width="1280" height="720" fill="#2a2140"/><circle cx="1050" cy="120" r="260" fill="url(#mv-g-lamp)"/>
  <rect y="560" width="1280" height="160" fill="#3b2f4a"/>
  <g transform="translate(640,430)">
    <path d="M-340,-40 L-300,-250 L300,-250 L340,-40 Z" fill="#0f766e" stroke="#042f2e" stroke-width="5"/>
    <rect x="-340" y="-40" width="680" height="200" rx="18" fill="#14b8a6" stroke="#042f2e" stroke-width="5"/>
    <rect x="-300" y="-30" width="260" height="70" rx="10" fill="#f97316"/><rect x="-20" y="-28" width="200" height="64" rx="10" fill="#ec4899"/><rect x="190" y="-24" width="110" height="60" rx="10" fill="#fde047"/>
    <rect x="-280" y="40" width="300" height="60" rx="10" fill="#60a5fa"/><rect x="40" y="44" width="250" height="56" rx="10" fill="#a3e635"/>
    <text x="-150" y="20" font-size="34" text-anchor="middle">🩴</text><text x="235" y="14" font-size="30" text-anchor="middle">🧢</text>
    <line x1="-300" y1="150" x2="300" y2="150" stroke="#042f2e" stroke-width="6" stroke-dasharray="6 4"/>
    <g class="mv-zip"><g transform="translate(-300,150)"><rect x="-12" y="-14" width="30" height="28" rx="6" fill="#cbd5e1" stroke="#334155" stroke-width="2"/><rect x="0" y="12" width="7" height="22" rx="3" fill="#94a3b8"/></g></g>
  </g>`),{});
S.packToys=()=>{const toss=(e,x,y,tx,ty,d)=>`<text class="mv-toss" x="${x}" y="${y}" font-size="54" style="--tx:${tx}px;--ty:${ty}px;--tx2:${tx*1.08}px;--ty2:${ty+170}px;animation-delay:${d}s">${e}</text>`;
  return mkShot(svgBox(1280,720,`<rect width="1280" height="720" fill="#2f2648"/><circle cx="640" cy="140" r="300" fill="url(#mv-g-lamp)"/><rect y="580" width="1280" height="140" fill="#3b2f4a"/>
  ${charSvg('boy',{x:370,y:520,scale:2,outfit:'pajama',bag:false,pose:'pose-cheer'})}${charSvg('girl',{x:910,y:520,scale:2,outfit:'pajama',bag:false,pose:'pose-jump',flip:true})}
  <g transform="translate(640,600)"><path d="M-130,-150 Q0,-190 130,-150 L150,40 L-150,40 Z" fill="#e11d48" stroke="#14202b" stroke-width="4"/><rect x="-90" y="-80" width="180" height="70" rx="14" fill="rgba(255,255,255,.3)"/></g>
  ${toss('🧸',380,330,230,-60,0)}${toss('⚽',900,330,-240,-80,.35)}${toss('🪁',420,300,200,-110,.75)}${toss('🎲',880,320,-230,-50,1.05)}${toss('📚',400,340,220,-40,1.3)}`));};
/* Packing list: the heading is there, then each line is written (.mv-write) and ticked (.mv-tick) in turn.
   The SFX follow these animations' own events (see packSfxAttach), so pause / speed / reduced motion stay in sync. */
const PACK={line0:.35,step:.56,write:.42,tickGap:.06,zipAt:3.25,zipLen:.8,hold:4100};
S.packDiary=()=>{const d=MV.d,items=[`Tickets: ${d.ic.sameCity?'city cab':d.ic.label}`,d.out==='hills'?'Woollens & gloves':d.out==='beach'?'Sunscreen & caps':'Comfy shoes & caps','Snacks for the journey','Chargers & power bank',"Diya's teddy (!!)"];
  const P=PACK;
  return mkShot(svgBox(1280,720,`<rect width="1280" height="720" fill="#3a2a1e"/><circle cx="300" cy="80" r="380" fill="url(#mv-g-lamp)"/>
  <g transform="translate(640,370) rotate(-4)"><rect x="-330" y="-300" width="660" height="600" rx="10" fill="#fffdf5" stroke="#9a3412" stroke-width="4"/>
   ${Array.from({length:11},(_,i)=>`<line x1="-300" y1="${-200+i*48}" x2="300" y2="${-200+i*48}" stroke="#bfdbfe" stroke-width="2"/>`).join('')}
   <line x1="-240" y1="-290" x2="-240" y2="290" stroke="#fca5a5" stroke-width="2.5"/>
   <text x="-210" y="-222" font-family="var(--hand)" font-size="40" font-weight="700" fill="#1e3a5f">Packing list ✈ ${esc(d.dest)}</text>
   ${items.map((t,i)=>{const w0=P.line0+i*P.step,t0=w0+P.write+P.tickGap;
     return`<g transform="translate(-200,${-150+i*82})"><rect x="0" y="-26" width="30" height="30" rx="4" fill="none" stroke="#1e3a5f" stroke-width="3"/><path class="mv-tick" data-i="${i}" style="animation-delay:${t0.toFixed(2)}s" d="M4,-12 L13,-2 L34,-34" fill="none" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/><text class="mv-write" data-i="${i}" style="animation-delay:${w0.toFixed(2)}s;animation-duration:${P.write}s" x="50" y="0" font-family="var(--hand)" font-size="34" fill="#1e293b">${esc(t)}</text></g>`}).join('')}
  </g>
  <g transform="translate(985,520) rotate(-38)"><rect x="-4.5" y="-150" width="9" height="122" rx="4.5" fill="#1d4ed8"/><rect x="-4.5" y="-150" width="9" height="34" rx="4.5" fill="#0f172a"/><rect x="2.5" y="-146" width="2.5" height="40" rx="1.2" fill="#cbd5e1"/>
   <path d="M-4.5,-28 L4.5,-28 L1.4,-6 L-1.4,-6Z" fill="#94a3b8"/><path d="M-1.4,-6 L0,0 L1.4,-6Z" fill="#0f172a"/></g>`));};
S.packPhone=()=>{const d=MV.d,ic=d.ic,mode=ic.mode==='flight'?'✈ Flight 6E 2145':ic.mode==='train'?`🚆 ${ic.label} · PNR 428 1735 902`:'🚗 Road trip · Fastag ✓';
  return mkShot(svgBox(1280,720,`<rect width="1280" height="720" fill="#0b1224"/><circle cx="700" cy="360" r="420" fill="url(#mv-g-glow)"/>
  ${charSvg('dad',{x:300,y:620,scale:4.2,outfit:'kurta',bag:false})}
  <g transform="translate(760,380) rotate(6)"><rect x="-170" y="-300" width="340" height="600" rx="40" fill="#111827" stroke="#334155" stroke-width="6"/><rect x="-150" y="-270" width="300" height="540" rx="18" fill="#f8fafc"/>
   <rect x="-150" y="-270" width="300" height="90" rx="18" fill="#1e3a5f"/><text x="0" y="-216" text-anchor="middle" fill="#fff" font-size="30" font-weight="800">e-Ticket</text>
   <text x="0" y="-130" text-anchor="middle" font-size="30" font-weight="800" fill="#0f172a">${esc(d.home)}</text><text x="0" y="-92" text-anchor="middle" font-size="26" fill="#64748b">↓</text><text x="0" y="-52" text-anchor="middle" font-size="30" font-weight="800" fill="#0f172a">${esc(d.dest)}</text>
   <text x="0" y="4" text-anchor="middle" font-size="19" fill="#334155">${esc(mode)}</text><text x="0" y="40" text-anchor="middle" font-size="19" fill="#334155">${esc(d.date)} · 2 adults + 2 kids</text>
   <g transform="translate(0,150) rotate(-10)"><rect x="-120" y="-40" width="240" height="70" rx="10" fill="none" stroke="#16a34a" stroke-width="6"/><text x="0" y="10" text-anchor="middle" font-size="32" font-weight="900" fill="#16a34a">CONFIRMED ✓</text></g></g>`));};
S.clock=()=>mkShot(svgBox(1280,720,`<rect width="1280" height="720" fill="#2a2140"/><rect y="600" width="1280" height="120" fill="#3b2f4a"/>
  <g transform="translate(640,360)"><circle r="168" fill="#7c2d12"/><circle r="150" fill="#fff7ed" stroke="#451a03" stroke-width="6"/>
  ${Array.from({length:12},(_,i)=>`<rect x="-4" y="-140" width="8" height="${i%3?16:28}" fill="#451a03" transform="rotate(${i*30})"/>`).join('')}
  <rect x="-5" y="-82" width="10" height="92" rx="5" fill="#1e293b" transform="rotate(165)"/>
  <g><rect x="-3" y="-128" width="6" height="138" rx="3" fill="#1e293b" transform="rotate(174)"><animateTransform attributeName="transform" type="rotate" from="174" to="180" dur="1.2s" fill="freeze"/></rect></g>
  <circle r="10" fill="#dc2626"/><text y="70" text-anchor="middle" font-size="26" font-weight="800" fill="#9a3412">5:30 AM</text></g>`));

/* --- departure --- */
S.departHouse=()=>{const d=MV.d;return mkShot(svgBox(1280,720,houseSvg('dawn',{doorAnim:'mv-door-close'})+
  famRow(480,598,1.0,{bags:true})+suitcaseSvg(820,622,58,74,'#0d9488')+suitcaseSvg(880,622,46,60,'#e11d48')))};
S.departCab=()=>{const d=MV.d,car=d.ic.mode==='car'||d.ic.sameCity;return mkShot(svgBox(1280,720,houseSvg('dawn',{})+
  `<g transform="translate(860,610)"><g class="mv-drive-off" style="animation-delay:.5s">${car?familyCarSide():vehicleSvg()}
   <g class="mv-fadein" style="animation-delay:.9s">${[0,1,2].map(i=>`<circle cx="${190+i*34}" cy="${30-i*6}" r="${14+i*6}" fill="#e7d3b1" opacity="${.6-i*.15}"/>`).join('')}</g></g></g>`))};

/* --- train journey --- */
function landLayers(o={}){
  const L=LAND(o.flavor||''),rev=!!o.rev,tk=FLORA(o.treeFlavor||'');
  return par(70,720,hillsTile(720,o.hy||400,110,o.hill||'#8aa5c9',2,5,1.1),{rev})+
    par(34,720,hillsTile(720,(o.hy||400)+40,70,o.hill2||'#6f9a7a',3,7,.4),{rev})+
    (o.village!==false?par(20,720,villageTile(11,(o.hy||400)+70,'#000'),{rev}):'')+
    par(10,720,treesTile(21,9,(o.hy||400)+112,1,[L[3],'#2f6f3a','#3c8a40'],tk),{rev,cls:o.dof?'dof':''})+
    par(4.2,720,fieldsTile(31,(o.hy||400)+118,720,L),{rev,cls:o.dof?'dof':''});
}
function trainWindowShot(o={}){
  const d=MV.d,sky=o.sky||'day',rev=!!o.rev,ac=d.ic.tClass!=='sleeper';
  const sunY=sky==='sunset'?420:sky==='golden'?330:sky==='dusk'?470:180;
  const out=`<div class="mv-full">${svgBox(1280,720,skyFill(sky)+(sky==='night'||sky==='dusk'?starsSvg(3,50):'')+(sky!=='night'?sunDisc(sky==='day'?980:860,sunY,sky==='day'?40:58,sky):''))}</div>`+
    landLayers({rev,dof:o.dof,treeFlavor:o.treeFlavor,hy:320})+par(1.3,720,polesTile(720),{rev,cls:'mv-flick'+(o.dof?' dof':'')});
  const night=sky==='dusk'||sky==='night';
  const fam=o.home?
    charSvg('dad',{x:300,y:548,scale:1.9,outfit:d.out,bag:false,flip:true})+charSvg('boy',{x:560,y:592,scale:1.55,outfit:d.out,bag:false,pose:'pose-sleep'})+charSvg('girl',{x:690,y:600,scale:1.55,outfit:d.out,bag:false,pose:'pose-sleep'})+charSvg('mom',{x:950,y:548,scale:1.9,outfit:d.out,bag:false,pose:'pose-eat',prop:POLAS,propRot:118})+`<text class="mv-zzz" x="600" y="440" font-size="30" font-weight="800" fill="#fde047">z</text> <text class="mv-zzz" style="animation-delay:.9s" x="728" y="450" font-size="26" font-weight="800" fill="#fde047">z</text>`
    :`<g class="mv-sil">${charSvg('dad',{x:300,y:548,scale:1.9,outfit:d.out,bag:false,pose:'pose-eat',prop:KULHAD,propRot:118})}${charSvg('boy',{x:560,y:590,scale:1.55,outfit:d.out,bag:false,pose:'pose-point'})}${charSvg('girl',{x:700,y:590,scale:1.55,outfit:d.out,bag:false,pose:'pose-point',flip:true})}${charSvg('mom',{x:950,y:548,scale:1.9,outfit:d.out,bag:false,flip:true})}</g>`;
  const interior=svgBox(1280,720,`<path fill-rule="evenodd" d="M0,0H1280V720H0Z M250,140 h780 a28,28 0 0 1 28,28 v300 a28,28 0 0 1 -28,28 h-780 a28,28 0 0 1 -28,-28 v-300 a28,28 0 0 1 28,-28Z" fill="${ac?'#28455f':'#4a5a3a'}"/>
    <rect x="222" y="140" width="836" height="356" rx="28" fill="none" stroke="#94a3b8" stroke-width="12"/>
    <path d="M300,150 L420,150 L260,486 L222,486 L222,330Z" fill="#fff" opacity=".07"/>
    ${ac?'':'<rect x="222" y="262" width="836" height="7" fill="#64748b"/><rect x="222" y="378" width="836" height="7" fill="#64748b"/>'}
    <rect x="160" y="500" width="960" height="22" rx="6" fill="#cbd5e1"/><rect x="0" y="0" width="1280" height="40" fill="#0f2235"/>
    ${night?'<circle cx="640" cy="20" r="260" fill="url(#mv-g-lamp)" opacity=".6"/><rect width="1280" height="720" fill="#0b1630" opacity=".15"/>':''}
    <g class="mv-bob-slow">${fam}</g>`);
  const tint=sky==='night'?'rgba(6,12,36,.6)':sky==='dusk'?'rgba(20,18,60,.38)':'';
  return mkShot(out+(tint?`<div class="mv-full" style="background:${tint}"></div>`:'')+`<div class="mv-full">${interior}</div>`);
}
function trainOutsideShot(o={}){
  const d=MV.d,rev=!!o.rev,sky=o.sky||'day',night=sky==='dusk'||sky==='night';
  const coach=(x,lab)=>`<g transform="translate(${x},0)"><rect x="0" y="-150" width="400" height="150" rx="14" fill="${d.ic.tClass==='sleeper'?'#7f1d1d':'#1d4ed8'}" stroke="#0b1120" stroke-width="3"/><rect x="0" y="-40" width="400" height="10" fill="#facc15"/>
    ${[0,1,2,3,4,5].map(i=>`<rect x="${22+i*62}" y="-120" width="44" height="40" rx="6" fill="${night?'#fde68a':'#bfdbfe'}"/>`).join('')}<text x="380" y="-130" font-size="16" font-weight="800" fill="#fff" text-anchor="end">${lab}</text>
    ${[40,90,310,360].map(x=>`<g transform="translate(${x},4)"><g class="mv-spin"><circle r="18" fill="#111827"/><rect x="-2" y="-16" width="4" height="32" fill="#64748b"/></g></g>`).join('')}</g>`;
  const train=`<g transform="translate(${rev?1300:-20},560) scale(${rev?-1:1},1)"><g class="mv-bob">${coach(0,'B2')}${coach(410,'B3')}
    <g transform="translate(820,0)"><rect x="0" y="-160" width="300" height="160" rx="16" fill="#b91c1c" stroke="#0b1120" stroke-width="3"/><rect x="0" y="-44" width="300" height="12" fill="#fde047"/><path d="M300,-160 Q350,-150 352,-40 L352,0 L300,0Z" fill="#b91c1c" stroke="#0b1120" stroke-width="3"/><rect x="240" y="-130" width="54" height="50" rx="6" fill="#bfdbfe"/>${night?'<circle cx="346" cy="-70" r="10" fill="#fef08a"/><path d="M350,-70 L760,-130 L760,10Z" fill="#fef9c3" opacity=".18"/>':''}</g>
    ${headSvg(476,-100,11,'var(--skin-1)','#231b18')}${headSvg(498,-98,10,'var(--skin-2)','#231b18')}</g></g>`;
  const L=LAND('');
  return mkShot(`<div class="mv-full">${svgBox(1280,720,skyFill(sky)+(night?starsSvg(4,60):sunDisc(1000,sky==='golden'?300:170,40,sky)))}</div>`+
    par(70,720,hillsTile(720,420,110,night?'#3b4466':'#8aa5c9',2,5,1.1),{rev})+par(14,720,treesTile(41,10,520,1.1,[night?'#1f3a2a':'#2f6f3a','#3c8a40'],FLORA(d.out)),{rev})+
    (o.bridge?par(3,720,ox=>`<rect x="${ox}" y="560" width="1280" height="160" fill="${night?'#1e3a5f':'url(#mv-g-sea)'}"/>`+Array.from({length:10},(_,i)=>`<path d="M${ox+i*128},600 q30,-8 60,0" stroke="#fff" opacity=".4" stroke-width="3" fill="none"/>`).join(''),{rev})
      :par(3,720,ox=>`<rect x="${ox}" y="560" width="1280" height="160" fill="${night?'#1f2d1f':L[0]}"/>`+Array.from({length:32},(_,i)=>`<rect x="${ox+i*40}" y="566" width="22" height="8" fill="#57534e"/>`).join(''),{rev}))+
    `<div class="mv-full">${svgBox(1280,720,`<rect y="566" width="1280" height="6" fill="#78716c"/>${train}`)}</div>`+
    (o.bridge?par(.9,720,ox=>Array.from({length:8},(_,i)=>`<path d="M${ox+i*160},250 L${ox+i*160+80},560 M${ox+i*160+160},250 L${ox+i*160+80},560" stroke="#334155" stroke-width="16"/>`).join('')+`<rect x="${ox}" y="240" width="1280" height="18" fill="#334155"/><rect x="${ox}" y="556" width="1280" height="20" fill="#334155"/>`,{rev}):''));
}
function platformShot(){
  const d=MV.d;
  return mkShot(svgBox(1280,720,`<rect width="1280" height="720" fill="#efe2c4"/>
    ${[0,1,2,3,4].map(i=>`<path d="M${40+i*260},430 L${40+i*260},250 Q${170+i*260},150 ${300+i*260},250 L${300+i*260},430" fill="#e2cfa6" stroke="#b08d57" stroke-width="5"/>`).join('')}
    <rect y="0" width="1280" height="120" fill="#374151"/>${Array.from({length:9},(_,i)=>`<path d="M${i*160},120 L${i*160+80},40 L${i*160+160},120" fill="none" stroke="#1f2937" stroke-width="8"/>`).join('')}
    <g transform="translate(360,236)"><rect x="-190" y="-34" width="380" height="68" rx="6" fill="#facc15" stroke="#111" stroke-width="4"/><text y="14" text-anchor="middle" font-size="38" font-weight="900" fill="#111" letter-spacing="3">${esc(d.home.toUpperCase())} JN.</text><line x1="-120" y1="-34" x2="-120" y2="-60" stroke="#111" stroke-width="4"/><line x1="120" y1="-34" x2="120" y2="-60" stroke="#111" stroke-width="4"/></g>
    <g transform="translate(980,236)"><circle r="40" fill="#fff" stroke="#111" stroke-width="5"/><line y2="-26" stroke="#111" stroke-width="5"/><line x2="18" y2="8" stroke="#111" stroke-width="4"/><text y="72" text-anchor="middle" font-size="26" font-weight="900" fill="#1e3a5f">PF 2</text></g>
    <rect y="430" width="1280" height="110" fill="#57534e"/><rect y="500" width="1280" height="6" fill="#a8a29e"/><rect y="522" width="1280" height="6" fill="#a8a29e"/>
    <g class="mv-train-in"><g transform="translate(-10,520)">${[0,1,2].map(i=>`<g transform="translate(${i*430},0)"><rect y="-170" width="420" height="170" rx="14" fill="#1d4ed8" stroke="#0b1120" stroke-width="3"/><rect y="-44" width="420" height="10" fill="#facc15"/>${[0,1,2,3,4,5].map(k=>`<rect x="${24+k*64}" y="-138" width="46" height="44" rx="6" fill="#bfdbfe"/>`).join('')}</g>`).join('')}</g></g>
    <rect y="540" width="1280" height="180" fill="#a8a29e"/><rect y="540" width="1280" height="12" fill="#fde047"/>
    <g opacity=".55">${charSvg('dad',{x:120,y:640,scale:1.1,outfit:'office',bag:false})}${charSvg('mom',{x:1180,y:640,scale:1.05,outfit:'city',bag:false})}</g>
    <g transform="translate(1040,600)"><rect x="-70" y="-70" width="140" height="70" rx="8" fill="#b45309"/><text y="-28" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">CHAI ☕</text><rect x="-60" y="0" width="120" height="40" fill="#78350f"/></g>
    ${famRow(380,606,1.1,{bags:true})}${suitcaseSvg(740,628,62,80,'#0d9488')}${suitcaseSvg(800,628,48,64,'#e11d48')}`));
}
function boardingShot(){
  const d=MV.d;
  return mkShot(svgBox(1280,720,`<rect width="1280" height="720" fill="#a8a29e"/><rect y="0" width="1280" height="560" fill="#1d4ed8"/><rect y="430" width="1280" height="16" fill="#facc15"/>
    ${[0,1,2,3].map(i=>`<rect x="${60+i*170}" y="150" width="120" height="130" rx="12" fill="#bfdbfe" stroke="#0b1120" stroke-width="3"/>`).join('')}
    <rect x="760" y="110" width="150" height="330" rx="10" fill="#0f172a"/><rect x="740" y="440" width="190" height="20" fill="#475569"/><rect x="755" y="470" width="160" height="16" fill="#475569"/>
    <circle cx="835" cy="190" r="70" fill="url(#mv-g-lamp)"/>
    <rect x="960" y="200" width="240" height="70" rx="8" fill="#fef3c7" stroke="#0b1120" stroke-width="3"/><text x="1080" y="246" text-anchor="middle" font-size="34" font-weight="900" fill="#1e3a5f">B2 · ${d.ic.tClass==='sleeper'?'SL':'3A'}</text>
    <rect y="560" width="1280" height="160" fill="#a8a29e"/><rect y="560" width="1280" height="10" fill="#fde047"/>
    <g class="mv-board" style="animation-delay:.6s">${famRow(400,604,1.2,{bags:true,pose:'pose-run'})}</g>`));
}

/* --- flight --- */
const OVAL_WIN=(col)=>`<path fill-rule="evenodd" d="M0,0H1280V720H0Z M640,110 C820,110 860,170 860,260 L860,470 C860,560 820,620 640,620 C460,620 420,560 420,470 L420,260 C420,170 460,110 640,110Z" fill="${col}"/>
  <path d="M640,110 C820,110 860,170 860,260 L860,470 C860,560 820,620 640,620 C460,620 420,560 420,470 L420,260 C420,170 460,110 640,110Z" fill="none" stroke="#cbd5e1" stroke-width="22"/>`;
function airportShot(){
  const d=MV.d;
  return mkShot(svgBox(1280,720,`${skyFill('day')}
    <g transform="translate(640,380)"><ellipse rx="420" ry="56" fill="#f8fafc" stroke="#94a3b8" stroke-width="3"/><rect x="-420" y="-4" width="840" height="14" fill="#2563eb"/>${Array.from({length:18},(_,i)=>`<circle cx="${-330+i*38}" cy="-18" r="7" fill="#1e3a5f"/>`).join('')}<path d="M300,-40 L420,-170 L460,-170 L420,-30Z" fill="#2563eb"/><path d="M-60,20 L120,20 L40,120 L-20,120Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/><ellipse cx="-420" cy="0" rx="40" ry="50" fill="#f8fafc"/></g>
    <rect y="470" width="1280" height="70" fill="#64748b"/>
    ${Array.from({length:9},(_,i)=>`<rect x="${i*160}" y="40" width="10" height="520" fill="#334155"/>`).join('')}<rect y="40" width="1280" height="10" fill="#334155"/><rect y="300" width="1280" height="6" fill="#334155" opacity=".6"/>
    <rect y="0" width="1280" height="40" fill="#1e293b"/><rect y="540" width="1280" height="180" fill="#e2e8f0"/><rect y="540" width="1280" height="180" fill="url(#mv-g-glow)" opacity=".4"/>
    <g transform="translate(60,150)"><rect width="360" height="150" rx="8" fill="#0b1120" stroke="#475569" stroke-width="3"/><text x="18" y="36" font-size="20" font-weight="800" fill="#fbbf24" font-family="monospace">DEPARTURES</text>
    <text x="18" y="74" font-size="19" fill="#fde68a" font-family="monospace">06:45 ${esc(d.dest.toUpperCase().slice(0,10))}</text><text x="250" y="74" font-size="17" fill="#4ade80" font-family="monospace" class="mv-blink">BOARDING</text>
    <text x="18" y="106" font-size="19" fill="#fde68a" font-family="monospace">07:10 DELHI</text><text x="250" y="106" font-size="17" fill="#e2e8f0" font-family="monospace">ON TIME</text>
    <text x="18" y="138" font-size="19" fill="#fde68a" font-family="monospace">07:35 KOLKATA</text><text x="250" y="138" font-size="17" fill="#e2e8f0" font-family="monospace">ON TIME</text></g>
    <g class="mv-walk-in">${famRow(470,604,1.15,{pose:'pose-run'})}<g transform="translate(830,626)"><rect x="-60" y="-60" width="120" height="50" rx="6" fill="#94a3b8"/><rect x="-50" y="-112" width="56" height="54" rx="8" fill="#0d9488" stroke="#14202b" stroke-width="2"/><rect x="10" y="-100" width="44" height="42" rx="8" fill="#e11d48" stroke="#14202b" stroke-width="2"/><circle cx="-40" cy="-2" r="9" fill="#111"/><circle cx="40" cy="-2" r="9" fill="#111"/></g></g>`));
}
function takeoffShot(){
  return mkShot(`<div class="mv-full">${svgBox(1280,720,skyFill('day')+sunDisc(1000,200,40,'day'))}</div>`+
    par(30,720,cloudsTile(5,5,120,300,1,.9))+
    `<div class="mv-full mv-takeoff" style="transform-origin:640px 720px">${svgBox(1280,720,`<rect y="430" width="1280" height="300" fill="#4d7c3a"/><rect y="470" width="1280" height="130" fill="#374151"/>`)}
      ${par(.55,720,ox=>Array.from({length:8},(_,i)=>`<rect x="${ox+i*160}" y="530" width="90" height="10" fill="#f8fafc"/><circle cx="${ox+i*160+40}" cy="478" r="5" fill="#fde047"/><circle cx="${ox+i*160+40}" cy="592" r="5" fill="#fde047"/>`).join(''))}</div>`+
    `<div class="mv-full">${svgBox(1280,720,OVAL_WIN('#e5e7eb')+'<rect y="640" width="1280" height="80" fill="#d1d5db"/>')}</div>`);
}
function cloudsShot(o={}){
  const sky=o.sky||'day',rev=!!o.rev,night=sky==='night';
  const below=o.lights?par(26,720,ox=>{const r=mvRand(9);let s=`<rect x="${ox}" y="470" width="1280" height="250" fill="#0b1224"/>`;for(let i=0;i<140;i++)s+=`<circle cx="${(ox+r()*1280).toFixed(0)}" cy="${(480+r()*230).toFixed(0)}" r="${(1+r()*2.2).toFixed(1)}" fill="${['#fde68a','#fbbf24','#fff'][i%3]}"${i%7===0?' class="mv-blink"':''}/>`;return s},{rev}):'';
  return mkShot(`<div class="mv-full">${svgBox(1280,720,skyFill(sky)+(night||sky==='dusk'?starsSvg(5,70):'')+(sky==='night'?'':`<g class="${o.flare?'mv-blink':''}">${sunDisc(sky==='day'?860:780,sky==='day'?230:400,sky==='day'?46:62,sky)}<circle cx="700" cy="330" r="26" fill="#fde68a" opacity=".22"/><circle cx="600" cy="390" r="14" fill="#fff" opacity=".2"/></g>`))}</div>`+
    below+par(90,720,cloudsTile(12,6,430,560,1.6,night?.35:.95),{rev})+par(34,720,cloudsTile(13,5,520,640,2.1,night?.3:1),{rev})+
    `<div class="mv-full">${svgBox(1280,720,`<path d="M430,560 L700,470 L760,480 L470,600Z" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>`+OVAL_WIN(night||sky==='dusk'?'#475569':'#e5e7eb')+'<rect y="640" width="1280" height="80" fill="#d1d5db"/>')}</div>`);
}
function cabinShot(o={}){
  const d=MV.d,night=!!o.night;
  return mkShot(svgBox(1280,720,`<rect width="1280" height="720" fill="${night?'#334155':'#e5e7eb'}"/>
    <rect y="0" width="1280" height="110" rx="0" fill="${night?'#1e293b':'#cbd5e1'}"/>${[0,1,2,3].map(i=>`<rect x="${40+i*320}" y="20" width="290" height="70" rx="12" fill="${night?'#475569':'#f1f5f9'}" stroke="#94a3b8" stroke-width="3"/>`).join('')}
    <ellipse cx="110" cy="330" rx="70" ry="100" fill="${night?'#fb923c':'#e0f2fe'}" stroke="#94a3b8" stroke-width="10"/>${night?'<circle cx="110" cy="330" r="160" fill="url(#mv-g-lamp)"/>':''}
    ${[300,520,740].map(x=>`<rect x="${x-95}" y="250" width="190" height="380" rx="40" fill="#1e40af" stroke="#172554" stroke-width="4"/><rect x="${x-80}" y="262" width="160" height="50" rx="16" fill="#f8fafc" opacity=".9"/>`).join('')}
    <g transform="rotate(10 300 520)">${charSvg('boy',{x:300,y:520,scale:1.5,outfit:d.out,bag:false,pose:'pose-sleep'})}</g>
    ${charSvg('mom',{x:520,y:500,scale:1.75,outfit:d.out,bag:false,pose:o.polas?'pose-eat':'',prop:o.polas?POLAS:'',propRot:118})}
    <g transform="rotate(-12 740 520)">${charSvg('girl',{x:740,y:520,scale:1.5,outfit:d.out,bag:false,pose:'pose-sleep'})}</g>
    <rect x="980" y="250" width="190" height="380" rx="40" fill="#1e40af" stroke="#172554" stroke-width="4"/>${charSvg('dad',{x:1075,y:500,scale:1.75,outfit:d.out,bag:false,flip:true})}
    <text class="mv-zzz" x="330" y="380" font-size="34" font-weight="800" fill="#2563eb">z</text><text class="mv-zzz" style="animation-delay:.8s" x="760" y="380" font-size="34" font-weight="800" fill="#2563eb">z</text>
    <rect y="630" width="1280" height="90" fill="${night?'#1e293b':'#94a3b8'}"/>`));
}
function landscapeBelow(f){
  if(f==='beach')return`<rect width="1280" height="720" fill="#0e7490"/><path d="M640,0 Q560,180 600,360 T560,720 L1280,720 L1280,0Z" fill="#e9d8a6"/><path d="M700,0 Q620,180 660,360 T620,720 L1280,720 L1280,0Z" fill="#65a30d"/>`+Array.from({length:40},(_,i)=>`<circle cx="${720+(i*97%520)}" cy="${(i*53%700)+10}" r="8" fill="#166534"/>`).join('')+Array.from({length:8},(_,i)=>`<path d="M${520+i*8},${i*90} q20,20 0,40" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>`).join('');
  if(f==='hills')return`<rect width="1280" height="720" fill="#64748b"/>`+Array.from({length:9},(_,i)=>`<path d="M${i*150-60},720 L${i*150+90},${200+(i*71%160)} L${i*150+240},720Z" fill="${i%2?'#475569':'#334155'}"/><path d="M${i*150+60},${250+(i*71%160)} L${i*150+90},${200+(i*71%160)} L${i*150+120},${250+(i*71%160)}Z" fill="#f8fafc"/>`).join('');
  if(f==='desert')return`<rect width="1280" height="720" fill="#e7c88d"/>`+Array.from({length:10},(_,i)=>`<path d="M0,${80+i*70} Q320,${40+i*70} 640,${80+i*70} T1280,${70+i*70}" stroke="#d2ab66" stroke-width="10" fill="none"/>`).join('')+'<rect x="760" y="300" width="160" height="110" fill="#c2884f" stroke="#7c4a26" stroke-width="5"/>';
  return`<rect width="1280" height="720" fill="#7aa45a"/>`+Array.from({length:24},(_,i)=>`<rect x="${(i%6)*220}" y="${Math.floor(i/6)*180}" width="200" height="160" fill="${['#8fbf63','#a9cc6f','#6f9b4d','#c8d98a'][i%4]}"/>`).join('')+'<path d="M0,420 Q300,300 640,420 T1280,380" stroke="#38bdf8" stroke-width="26" fill="none"/>';
}
function descentShot(){
  const d=MV.d;
  return mkShot(`<div class="mv-full mv-descend" style="transform-origin:640px 380px">${svgBox(1280,720,landscapeBelow(d.out))}</div>`+
    par(3.2,720,cloudsTile(17,4,200,560,2.2,.85))+`<div class="mv-full">${svgBox(1280,720,OVAL_WIN('#e5e7eb')+'<rect y="640" width="1280" height="80" fill="#d1d5db"/>')}</div>`);
}

/* --- car --- */
function highwayShot(o={}){
  const d=MV.d,rev=!!o.rev,sky=o.sky||'day',night=sky==='night'||sky==='dusk',L=LAND(d.out);
  return mkShot(`<div class="mv-full">${svgBox(1280,720,skyFill(sky)+(night?starsSvg(6,70):sunDisc(1000,180,40,sky)))}</div>`+
    par(70,720,hillsTile(720,430,110,night?'#334155':'#8aa5c9',2,5,1.1),{rev})+par(12,720,treesTile(51,10,540,1.1,[night?'#1f3a2a':L[3],night?'#14281d':'#3c8a40'],FLORA(d.out)),{rev,cls:o.dof?'dof':''})+
    par(2.4,720,ox=>`<rect x="${ox}" y="560" width="1280" height="160" fill="${night?'#1f2937':'#4b5563'}"/><rect x="${ox}" y="556" width="1280" height="6" fill="#e5e7eb"/>`+Array.from({length:8},(_,i)=>`<rect x="${ox+i*160}" y="636" width="90" height="10" fill="#f8fafc"/>`).join(''),{rev})+
    `<div class="mv-full">${svgBox(1280,720,`<g transform="translate(640,610) scale(${rev?1:-1},1)"><g class="mv-bob">${familyCarSide({lights:night,sleep:!!o.sleep})}</g></g>`)}</div>`);
}
function povShot(){
  const d=MV.d;
  return mkShot(`<div class="mv-full">${svgBox(1280,720,skyFill('day')+sunDisc(900,190,38,'day')+hillsTile(720,380,80,'#8aa5c9',2,5,.3)(0)+`<rect y="380" width="1280" height="340" fill="${LAND(d.out)[0]}"/>
    <path d="M600,380 L680,380 L1180,720 L100,720Z" fill="#4b5563"/><path d="M640,380 L640,720" stroke="#f8fafc" stroke-width="12" stroke-dasharray="40 40" class="mv-dash"/>
    <path d="M603,380 L110,720 M677,380 L1170,720" stroke="#e5e7eb" stroke-width="6"/>`)}</div>`+
    `<div class="mv-full">${svgBox(1280,720,`<path fill-rule="evenodd" d="M0,0H1280V720H0Z M120,90 Q640,40 1160,90 L1220,560 Q640,600 60,560Z" fill="#111827"/>
     <rect y="560" width="1280" height="160" fill="#1f2937"/><g transform="translate(360,700)"><circle r="150" fill="none" stroke="#0b1120" stroke-width="26"/><rect x="-150" y="-14" width="300" height="28" fill="#0b1120"/></g>
     <rect x="560" y="96" width="160" height="40" rx="10" fill="#334155"/><g class="mv-sway" style="transform-origin:640px 136px"><line x1="640" y1="136" x2="640" y2="196" stroke="#f59e0b" stroke-width="3"/><text x="640" y="222" font-size="30" text-anchor="middle">🪔</text></g>`)}</div>`);
}
function dhabaShot(){
  const d=MV.d;
  return mkShot(svgBox(1280,720,`${skyFill('golden')}${sunDisc(1100,250,46,'golden')}<rect y="470" width="1280" height="250" fill="#d6b37a"/>
    <g transform="translate(330,470)"><rect x="-200" y="-200" width="400" height="200" fill="#fef3c7" stroke="#7c2d12" stroke-width="4"/><path d="M-240,-190 L0,-290 L240,-190Z" fill="#a16207" stroke="#713f12" stroke-width="4"/>
     <rect x="-170" y="-266" width="340" height="56" rx="6" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/><text y="-228" text-anchor="middle" font-size="28" font-weight="900" fill="#fef08a">HIGHWAY DHABA · 24 HRS</text>
     <rect x="-150" y="-150" width="100" height="150" fill="#7c2d12"/><rect x="20" y="-150" width="140" height="80" fill="#fde68a"/><text x="90" y="-100" text-anchor="middle" font-size="40">🍲</text></g>
    <g transform="translate(1040,560) scale(-1,1) scale(.8)">${familyCarSide({heads:false,still:true,roof:true})}</g>
    <g transform="translate(700,600)"><rect x="-230" y="0" width="460" height="26" rx="6" fill="#a16207" stroke="#713f12" stroke-width="3"/><path d="M-220,6 h440 M-220,16 h440" stroke="#fde68a" stroke-width="2"/><rect x="-220" y="26" width="12" height="60" fill="#713f12"/><rect x="208" y="26" width="12" height="60" fill="#713f12"/></g>
    ${famRow(520,578,1.15,{pose:'pose-eat',props:{dad:KULHAD,boy:'<text x="0" y="8" font-size="22" text-anchor="middle">🫓</text>',girl:'<text x="0" y="8" font-size="22" text-anchor="middle">🥛</text>',mom:KULHAD},propRot:{dad:118,boy:118,girl:118,mom:118}})}`));
}
function handsShot(o={}){
  const d=MV.d,L=LAND(d.out);
  const arm=(x,y,c,dl)=>`<g transform="translate(${x},${y})"><g class="mv-wave-hand" style="animation-delay:${dl}s"><rect x="-9" y="-120" width="18" height="120" rx="9" fill="${c}"/><circle cy="-126" r="16" fill="var(--skin-1)"/></g></g>`;
  return mkShot(`<div class="mv-full">${svgBox(1280,720,skyFill('day'))}</div>`+par(2.2,720,treesTile(61,8,520,2.2,[L[3],'#3c8a40'],FLORA(d.out)),{cls:'dof'})+par(1,720,fieldsTile(62,560,720,L),{cls:'dof'})+
    `<div class="mv-full">${svgBox(1280,720,`<rect x="0" y="360" width="1280" height="360" fill="#ea580c" stroke="#14202b" stroke-width="5"/><path d="M200,360 L330,140 L1100,140 L1180,360Z" fill="#fdba74" stroke="#14202b" stroke-width="5"/>
      <path d="M260,350 L360,170 L700,170 L700,350Z" fill="#bfdbfe" opacity=".85"/><path d="M730,350 L730,170 L1080,170 L1140,350Z" fill="#bfdbfe" opacity=".85"/>
      ${headSvg(520,280,52,'var(--skin-1)','#231b18',{sleep:o.sleep})}${headSvg(900,285,48,'var(--skin-2)','#231b18',{sleep:o.sleep})}
      ${o.sleep?'<text class="mv-zzz" x="590" y="220" font-size="40" font-weight="800" fill="#1e3a5f">z</text><text class="mv-zzz" style="animation-delay:.9s" x="960" y="225" font-size="36" font-weight="800" fill="#1e3a5f">z</text>':`${arm(470,380,OUTFITS.boy[d.out]?OUTFITS.boy[d.out].top:'#f97316',0)}${arm(950,380,OUTFITS.girl[d.out]?OUTFITS.girl[d.out].top:'#ec4899',.2)}`}
      <rect y="470" width="1280" height="12" fill="#fde68a"/>`)}</div>`);
}
function milestoneShot(km,toName,o={}){
  const d=MV.d,L=LAND(o.home?'':d.out),night=!!o.night;
  return mkShot(`<div class="mv-full">${svgBox(1280,720,skyFill(night?'night':'day')+(night?starsSvg(8,60):''))}</div>`+par(60,720,hillsTile(720,430,90,night?'#334155':'#8aa5c9',2,5,.8))+
    par(9,720,treesTile(71,8,540,1,[night?'#14281d':L[3]],FLORA(o.home?'':d.out)))+par(1.6,720,ox=>`<rect x="${ox}" y="560" width="1280" height="160" fill="${night?'#1f2937':'#4b5563'}"/>`+Array.from({length:8},(_,i)=>`<rect x="${ox+i*160}" y="640" width="90" height="10" fill="#f8fafc"/>`).join(''))+
    `<div class="mv-full">${svgBox(1280,720,`<g transform="translate(640,560)"><g class="mv-milestone"><path d="M-110,0 L-110,-200 Q0,-300 110,-200 L110,0Z" fill="#f8fafc" stroke="#1f2937" stroke-width="5"/><path d="M-110,-200 Q0,-300 110,-200Z" fill="#facc15" stroke="#1f2937" stroke-width="5"/>
      <text y="-120" text-anchor="middle" font-size="${toName.length>9?28:36}" font-weight="900" fill="#111827">${esc(toName.toUpperCase())}</text><text y="-62" text-anchor="middle" font-size="46" font-weight="900" fill="#111827">${km} km</text></g></g>`)}</div>`);
}

/* --- arrival, map montage, photo stops, days, hotel --- */
function arrivalShot(ph){
  const d=MV.d;
  if(ph&&ph.url)return mkShot(`<img class="mv-photo" alt="" src="${esc(safeUrl(ph.url))}" style="--kb:9s;--kbs:1.22;--kbx:0%;--kby:-2%">`+`<div class="mv-full" style="background:linear-gradient(0deg,rgba(0,0,0,.45),rgba(0,0,0,.05) 60%,rgba(0,0,0,.35))"></div>`);
  return mkShot(svgBox(1280,720,skyFill('golden')+sunDisc(900,300,60,'golden')+skylineSvg(d.out,'#3b2a3f',520)));
}
function sunsetShot(){const d=MV.d;return mkShot(svgBox(1280,720,skyFill('sunset')+`<g class="mv-sunset-sun" style="--d:3.2s">${sunDisc(640,420,70,'sunset')}</g>`+skylineSvg(d.out,'#1c1426',520)))}
function sunriseShot(){const d=MV.d;return mkShot(svgBox(1280,720,skyFill('dawn')+`<g class="mv-sunrise-sun" style="--d:3s">${sunDisc(640,380,66,'dawn')}</g>`+skylineSvg(d.out,'#2a2238',530)))}
function hotelShot(){
  const lie=(r,x,y,s)=>`<g transform="translate(${x},${y}) rotate(-90)">${charSvg(r,{scale:s,outfit:'pajama',bag:false,pose:'pose-sleep'})}</g>`;
  return mkShot(svgBox(1280,720,`<rect width="1280" height="720" fill="#1b2547"/><rect y="520" width="1280" height="200" fill="#272f55"/>
    <g transform="translate(640,170)"><rect x="-150" y="-100" width="300" height="200" rx="10" fill="url(#mv-sky-night)" stroke="#94a3b8" stroke-width="10"/>${'<circle cx="60" cy="-30" r="26" fill="#f8fafc"/>'}<line x1="0" y1="-100" x2="0" y2="100" stroke="#94a3b8" stroke-width="6"/></g>
    ${[330,950].map(x=>`<rect x="${x-230}" y="380" width="460" height="170" rx="16" fill="#e0e7ff"/><rect x="${x-250}" y="330" width="40" height="230" rx="10" fill="#7c2d12"/>`).join('')}
    ${lie('dad',220,430,1.15)}${lie('boy',370,440,.95)}${lie('girl',840,440,.95)}${lie('mom',990,430,1.15)}
    ${[330,950].map(x=>`<rect x="${x-130}" y="420" width="350" height="120" rx="20" fill="#6366f1" opacity=".95"/>`).join('')}
    <text class="mv-zzz" x="400" y="380" font-size="34" font-weight="800" fill="#fde047">Z</text><text class="mv-zzz" style="animation-delay:1s" x="880" y="380" font-size="30" font-weight="800" fill="#fde047">z</text>
    <circle cx="640" cy="170" r="300" fill="url(#mv-g-glow)" opacity=".35"/>`));
}
const KID_LINES={beach:['Waves! Race you to the water!','Let’s build the biggest sandcastle ever!'],fort:['Look how high the walls are!','Papa, did real kings live here?'],monument:['Everyone smile, selfie time!','It’s even bigger than in my book!'],temple:['Listen to the bells, Mummy!','Can I ring the big bell?'],boat:['We’re on a boat! Wave, everyone!','Look, the water is sparkling!'],market:['Mummy, can I get one of those?','So many colours!'],food:['This is the best thing I’ve ever eaten!','One more plate, please!'],snow:['Snowball fight! Papa, you’re it!','It’s so cold, I love it!'],park:['My kite is flying the highest!','Can we stay here forever?']};
function photoShot(sp,ph,ok,o={}){
  const kb=`--kb:${o.slow?15:6.5}s;--kbs:${o.slow?1.26:1.14};--kbx:${o.dir>0?'-1.8%':'1.8%'};--kby:-1.2%`;
  const bg=ph&&ph.url?`<img class="mv-photo" alt="${esc(sp.name)}" src="${esc(safeUrl(ph.url))}" style="${kb}" decoding="async">`:`<div class="mv-photo-fb">${buildVignetteSvg(sp.type)}</div>`;
  const spark=o.slow?Array.from({length:12},(_,i)=>`<span class="mv-spark" style="left:${8+(i*83)%84}%;top:${10+(i*37)%60}%;animation-delay:${(i*.37).toFixed(2)}s;font-size:${26+(i%3)*12}px">✨</span>`).join(''):'';
  const cr=ph&&ph.url?`<div style="position:absolute;left:22px;top:100px;font:500 11px Inter,system-ui,sans-serif;color:rgba(255,255,255,.72);text-shadow:0 1px 3px #000;max-width:520px">${esc(creditText(ph))}</div>`:'';
  const el=mkShot(bg+'<div class="mv-grad-b"></div>'+`<div class="mv-fam">${buildFamilyActivitySvg(sp.type,ok)}</div>`+spark+cr);
  const im=el.querySelector('img.mv-photo');
  if(im)im.onerror=()=>{const fb=document.createElement('div');fb.className='mv-photo-fb';fb.innerHTML=buildVignetteSvg(sp.type);im.replaceWith(fb)};
  return el;
}
/* Stylised destination map (big world, the camera follows the vehicle). */
function buildMap(){
  const d=MV.d,W=2600,H=1600,pad=330,pts=[d.base,...d.stops];
  const lat0=pts.reduce((s,p)=>s+p.lat,0)/pts.length,kx=Math.cos(lat0*Math.PI/180);
  const xs=pts.map(p=>p.lon*kx),ys=pts.map(p=>p.lat);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const sc=Math.min((W-2*pad)/Math.max(maxX-minX,.02),(H-2*pad)/Math.max(maxY-minY,.02));
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  const P=p=>({x:W/2+(p.lon*kx-cx)*sc,y:H/2-(p.lat-cy)*sc});
  const r=mvRand(99);let bg=`<rect width="${W}" height="${H}" fill="#efe6cf"/>`;
  for(let i=0;i<26;i++)bg+=`<ellipse cx="${(r()*W).toFixed(0)}" cy="${(r()*H).toFixed(0)}" rx="${80+r()*220}" ry="${60+r()*140}" fill="${['#dfe9c3','#e6dcc0','#d5e6bd'][i%3]}" opacity=".8"/>`;
  const beach=d.stops.filter(s=>s.type==='beach'||s.type==='boat').map(P);
  if(beach.length){const left=beach.reduce((s,p)=>s+p.x,0)/beach.length<W/2;const ex=left?Math.min(...beach.map(p=>p.x))-110:Math.max(...beach.map(p=>p.x))+110;
    let path=left?`M0,0 L${ex},0`:`M${W},0 L${ex},0`;for(let y=0;y<=H;y+=80)path+=` L${(ex+Math.sin(y/170)*40).toFixed(0)},${y}`;path+=left?` L0,${H}Z`:` L${W},${H}Z`;
    bg+=`<path d="${path}" fill="#7cc6e8"/><path d="${path}" fill="none" stroke="#e9d8a6" stroke-width="26"/>`;}
  for(let i=0;i<16;i++){const y=r()*H,x=r()*W;bg+=`<path d="M${(x-700).toFixed(0)},${y.toFixed(0)} Q${x.toFixed(0)},${(y+(r()-.5)*500).toFixed(0)} ${(x+700).toFixed(0)},${(y+(r()-.5)*300).toFixed(0)}" fill="none" stroke="#fffaf0" stroke-width="12" opacity=".9"/>`}
  bg+=`<path d="M${-50},${H*.62} Q${W*.3},${H*.48} ${W*.55},${H*.7} T${W+60},${H*.58}" fill="none" stroke="#9ed4ee" stroke-width="30" opacity=".85"/>`;
  // one leg list per day: hotel → stops of the day
  const legs=[];d.days.forEach(day=>{let a=d.base;day.forEach(s=>{legs.push([a,s]);a=s})});
  const legGeo=legs.map(([a,b],i)=>{const A=P(a),B=P(b),dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy)||1,k=(i%2?-1:1)*.16;
    const C={x:(A.x+B.x)/2-dy*k,y:(A.y+B.y)/2+dx*k};let L=0,px=A.x,py=A.y;for(let t=1;t<=24;t++){const u=t/24,q=1-u,x=q*q*A.x+2*q*u*C.x+u*u*B.x,y=q*q*A.y+2*q*u*C.y+u*u*B.y;L+=Math.hypot(x-px,y-py);px=x;py=y}
    return{a,b,A,B,C,L:Math.max(1,L),d:`M${A.x.toFixed(1)},${A.y.toFixed(1)} Q${C.x.toFixed(1)},${C.y.toFixed(1)} ${B.x.toFixed(1)},${B.y.toFixed(1)}`}});
  const routes=legGeo.map((g,i)=>`<path d="${g.d}" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" opacity=".95"/><path d="${g.d}" fill="none" stroke="#94a3b8" stroke-width="7" stroke-dasharray="14 12" stroke-linecap="round"/><path id="mv-leg-${i}" d="${g.d}" fill="none" stroke="#f59e0b" stroke-width="12" stroke-linecap="round" stroke-dasharray="${g.L.toFixed(1)}" stroke-dashoffset="${g.L.toFixed(1)}"/>`).join('');
  const pins=d.stops.map((s,i)=>{const p=P(s);return`<g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})"><circle r="34" fill="#fff" stroke="#14202b" stroke-width="4"/><text y="12" text-anchor="middle" font-size="34">${TYPE_ICONS[s.type]||'📍'}</text>
    <circle cx="26" cy="-26" r="15" fill="#dc2626" stroke="#fff" stroke-width="3"/><text x="26" y="-20" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">${i+1}</text>
    <text y="68" text-anchor="middle" font-size="30" font-weight="900" fill="#1e293b" stroke="#fff" stroke-width="8" paint-order="stroke" font-family="Inter,system-ui,sans-serif">${esc(s.name)}</text></g>`}).join('');
  const B0=P(d.base);
  const base=`<g transform="translate(${B0.x.toFixed(1)},${B0.y.toFixed(1)})"><rect x="-34" y="-34" width="68" height="68" rx="14" fill="#1e3a5f" stroke="#fff" stroke-width="4"/><text y="13" text-anchor="middle" font-size="36">🏨</text><text y="72" text-anchor="middle" font-size="26" font-weight="900" fill="#1e3a5f" stroke="#fff" stroke-width="8" paint-order="stroke" font-family="Inter,system-ui,sans-serif">Hotel</text></g>`;
  const veh=`<g id="mv-veh" transform="translate(${B0.x},${B0.y})"><g id="mv-veh-f"><g transform="scale(2.4) translate(-23,-22)">${CAR_SVG.replace(/<svg[^>]*>|<\/svg>/g,'')}</g></g></g>`;
  const el=mkShot(`<svg class="mv-abs" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${bg}${routes}${base}${pins}${veh}</svg>`,{w:W,h:H});
  return{el,W,H,P,legs:legGeo,legIdx:0};
}

/* ==========================================================================
   DATA FOR ONE MOVIE RUN
   ========================================================================== */
const TYPE_FUN={beach:10,snow:10,boat:9,park:8,food:7.5,market:6.5,fort:6,monument:5.5,temple:5};
function prepMovieData(){
  const p=APP.plan,ic=APP.intercity,pl=APP.place;
  const stops=p.order.slice(1).map(i=>p.nodes[i]);
  const base=p.nodes[p.order[0]];
  // split into days (~7.5 h of sightseeing + local driving per day)
  const idx=new Map(p.nodes.map((n,i)=>[n,i])),cap=7.5,days=[[]];let h=0,prev=p.order[0];
  stops.forEach(s=>{const i=idx.get(s),drive=(p.M[prev]&&p.M[prev][i]||0)/28,cost=(+s.hours||1.5)+drive;
    if(days[days.length-1].length&&h+cost>cap&&days.length<5){days.push([]);h=(p.M[p.order[0]][i]||0)/28+(+s.hours||1.5)}else h+=cost;
    days[days.length-1].push(s);prev=i});
  let fav=stops[0],best=-1;stops.forEach(s=>{const sc=(TYPE_FUN[s.type]||5)+(+s.hours||1)*.4+(s.child===0?.3:0);if(sc>best){best=sc;fav=s}});
  const dEl=document.getElementById('diary-date');
  const date=(dEl&&dEl.textContent.trim())||new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
  const km=ic.km||0;
  const jDur=ic.sameCity?0:Math.round(Math.max(12000,Math.min(30000,12000+(km-150)/1650*18000)));
  return{ic,pl,home:APP.homeCity.name,dest:pl.name,stops,base,days,fav,date,out:outfitForPlace(pl.name,null),
    from:{name:APP.homeCity.name,lat:APP.homeCity.lat,lon:APP.homeCity.lon},to:{name:pl.name,lat:pl.home.lat,lon:pl.home.lon},
    jDur,rDur:ic.sameCity?0:Math.max(10000,Math.round(jDur*.65)),algo:p.algo,localKm:p.cost};
}
const photoMap=new Map();
function photoFor(sp){
  if(photoMap.has(sp.id))return Promise.resolve(photoMap.get(sp.id));
  return Promise.race([getPhoto(sp),new Promise(r=>setTimeout(()=>r(photoNow(sp)),1500))]).then(ph=>{photoMap.set(sp.id,ph||null);return ph||null});
}

/* ==========================================================================
   MUSIC: cue-based travel song + procedural themes for each context
   ========================================================================== */
function travelThemeId(){const m=MV.d&&MV.d.ic.mode;return m==='train'?'travel_train':m==='flight'?'travel_flight':'travel_car'}
function destThemeId(){return typeof themeForPlace==='function'?themeForPlace(MV.d&&MV.d.dest):'dest_fallback'}
const CH_THEME={journey:travelThemeId,arrival:destThemeId,sightseeing:destThemeId};
/* The procedural theme for the current context. While a cue plays, it only becomes the theme the cue hands back to. */
function mvContextTheme(id,why){
  if(!id)return;MV.ctxTheme=id;
  const c=SONG.cue;
  if(c&&!c.ending&&!c.themeStarted){slog('theme-held',{theme:id,why,cue:c.moment});return}
  if(MV.cuePendingAt&&MV.cuePendingAt>=MV.clock&&MV.cuePendingAt-MV.clock<4500){slog('theme-held',{theme:id,why,cue:'pending'});return}
  if(AUDIO.currentTheme===id&&AUDIO.activeTrack)return;
  setMusicTheme(id,{fadeIn:CUE_XFADE});slog('theme',{theme:id,why});
}
async function songWhenReady(ms=1500){
  if(SONG.status==='unknown')songProbe();
  if(SONG.status==='probing'&&SONG.probeP)await Promise.race([SONG.probeP,new Promise(r=>setTimeout(r,ms))]);
  return songReady();
}
/* Play a cue if the song is there and the cue is on; otherwise the procedural theme carries the moment. */
async function cueOrTheme(moment,theme,o){
  if(theme)MV.ctxTheme=theme;
  const c=(await songWhenReady())&&MV.active&&!MV.ended?songCue(moment,o):null;
  if(!c&&MV.active){MV.fallback=true;slog('fallback-procedural',{moment,why:'song '+SONG.status+(cueOn(moment)?'':' / cue off'),theme:MV.ctxTheme});mvContextTheme(MV.ctxTheme,moment)}
  return c;
}
/* Homecoming is BACK-TIMED: start = door-close time − section length; if there isn't that much time left,
   start later inside the section. The door-close itself then waits for the song (the picture follows the music). */
const JH_SHOT_OVERHEAD=450,HOME_TO_DOOR=8600,DOOR_CLOSE_MS=1200;
function planHomecomingCue(msToDoor,why){
  MV.homePlan=null;MV.cuePendingAt=0;
  if(!songReady()||!cueOn('homecoming'))return null;
  const[a,b]=cueSection(cueDef('homecoming')),L=b-a,rem=msToDoor/1000;
  const delay=Math.max(0,rem-L),offset=Math.max(0,L-rem);
  const plan=MV.homePlan={doorAt:MV.clock+msToDoor,startAt:MV.clock+delay*1000,offset,len:L};
  slog('cue-plan',{moment:'homecoming',why,doorInSec:+rem.toFixed(2),sectionLen:+L.toFixed(2),startInSec:+delay.toFixed(2),offset:+offset.toFixed(2)});
  const go=()=>{if(MV.homePlan===plan&&MV.active&&!MV.ended){MV.cuePendingAt=0;songCue('homecoming',{offset})}};
  if(delay<.05)go();
  else{MV.cuePendingAt=plan.startAt;wait(delay*1000).then(go,()=>{if(MV.homePlan===plan){MV.homePlan=null;MV.cuePendingAt=0}})}
  return plan;
}
const homeCue=()=>SONG.cue&&SONG.cue.moment==='homecoming'?SONG.cue:null;

/* ==========================================================================
   CHAPTERS
   ========================================================================== */
async function chColdOpen(){
  setOutfit('boy','pajama');setOutfit('girl','pajama');
  await show(S.packSuitcase(),{tr:'black',name:'cold-suitcase',tod:'night',bed:'house',cam:{x:640,y:400,s:1.08}});
  mvTitle('The night before…','',null);camTo(640,380,1.16,2400);
  if(typeof noise==='function'){noise(1.6,2600,.05,1.4,'bandpass')}
  await hold(2400);mvTitleOff();
  await show(S.packToys(),{tr:'cut',name:'cold-toys',cam:{x:640,y:380,s:1.04}});camTo(640,400,1.12,2400);
  await hold(2400);
  // packing list: soft 'planning' theme from here until the departure cue takes over (2 s crossfade)
  setMusicTheme('planning',{fadeIn:1.5,level:.5});MV.ctxTheme='planning';slog('theme',{theme:'planning',why:'packing list',level:.5});
  const pk=await show(S.packDiary(),{tr:'cut',name:'cold-diary',cam:{x:640,y:334,s:1}});camTo(632,334,1.05,PACK.hold);
  packSfxAttach(pk);
  wait(PACK.zipAt*1000).then(()=>packSfx('zip'),()=>{});
  await hold(PACK.hold);
  await show(S.packPhone(),{tr:'cut',name:'cold-phone',cam:{x:700,y:360,s:1.05}});camTo(760,330,1.18,2400);
  wait(900).then(()=>{if(typeof ka==='function')ka()},()=>{});
  await hold(2400);
  await show(S.clock(),{tr:'cut',name:'cold-clock',cam:{x:640,y:360,s:1}});camTo(640,360,1.6,1700,easeIOs);
  wait(500).then(()=>{[0,.18,.36,.54].forEach(t=>tone(1568,.08,'square',.05,t))},()=>{});
  await wait(1800);
}
async function chDeparture(){
  const d=MV.d;setTripOutfits(d.dest,null);
  // match cut: the round clock face → the round rising sun, same place on screen
  await show(S.departHouse(),{tr:'match',name:'depart-door',tod:'dawn',bed:'birds',cam:{x:1065,y:300,s:2.4}});
  MV.ctxTheme=travelThemeId();
  camTo(640,400,1,3000);
  wait(1150).then(()=>{if(typeof keyLockSfx==='function')keyLockSfx()},()=>{});
  await hold(3600);
  await show(S.departCab(),{tr:'cut',name:'depart-cab',cam:{x:700,y:420,s:1.05}});
  if(typeof carHornSfx==='function')wait(400).then(carHornSfx,()=>{});
  camTo(560,400,1.1,4800);
  wait(900).then(()=>{mvTitle('',`${esc(d.home)}<span class="t-arrow">→</span>${esc(d.dest)}`,d.date,{spread:true});
    cueOrTheme('departure',travelThemeId(),{xfade:CUE_XFADE}); // ← the departure cue starts on the title card and runs over the first journey shots; the planning theme crossfades out over 2 s
  },()=>{});
  await hold(5400);mvTitleOff();await wait(500);
}
function fitSeq(seq,total){
  const sum=seq.reduce((s,x)=>s+x[1],0),k=total/sum;
  return seq.map(([n,ms])=>[n,Math.max(1800,Math.round(ms*k))]);
}
async function chJourney(){
  const d=MV.d;if(d.ic.sameCity)return;
  insetShow(d.from,d.to,false,d.jDur);
  const mode=d.ic.mode;
  if(mode==='train'){
    await show(platformShot(),{tr:'black',name:'train-platform',tod:'day',bed:'station',cam:{x:640,y:400,s:1.06}});
    [0,.42,.84].forEach((t,i)=>tone([659,784,1047][i],.5,'sine',.07,t+.4));
    camTo(600,420,1.12,4000);await hold(4000);
    await show(boardingShot(),{tr:'cut',name:'train-boarding',cam:{x:640,y:420,s:1.05}});camTo(760,400,1.12,2400);await hold(2400);
    const rest=Math.max(4800,d.jDur-6400);
    for(const [n,ms] of fitSeq([['wide',4800],['outside',2400],['kids',2400],['bridge',2400],['chai',2400],['sunset',4800]],rest)){
      if(n==='wide'){await show(trainWindowShot({sky:'day'}),{tr:'cut',name:'train-window',tod:'day',bed:'train',cam:{x:640,y:330,s:1}});camTo(640,350,1.08,ms)}
      else if(n==='outside'){await show(trainOutsideShot({sky:'day'}),{tr:'whip',name:'train-outside',bed:'train'});camTo(660,380,1.04,ms)}
      else if(n==='kids'){await show(trainWindowShot({sky:'golden',dof:true}),{tr:'cut',name:'train-kids',tod:'golden',cam:{x:640,y:470,s:1.5}});mvSay('Aarav','Look, Diya! A river and a little temple!',2600,1.3);camTo(620,450,1.6,ms)}
      else if(n==='bridge'){await show(trainOutsideShot({sky:'golden',bridge:true}),{tr:'cut',name:'train-bridge'});camTo(640,400,1.06,ms)}
      else if(n==='chai'){await show(trainWindowShot({sky:'golden',dof:true}),{tr:'cut',name:'train-chai',cam:{x:330,y:440,s:1.9}});camTo(345,430,2,ms)}
      else{await show(trainWindowShot({sky:'sunset'}),{tr:'cut',name:'train-sunset',tod:'golden',cam:{x:640,y:360,s:1.08}});camTo(640,340,1,ms)}
      await hold(ms);
    }
  }else if(mode==='flight'){
    await show(airportShot(),{tr:'black',name:'flight-airport',tod:'day',bed:'station',cam:{x:640,y:380,s:1.05}});camTo(700,380,1.1,3600);await hold(3600);
    await show(takeoffShot(),{tr:'cut',name:'flight-takeoff',bed:'plane',cam:{x:640,y:370,s:1.04}});
    if(typeof noise==='function')noise(3.5,400,.08,.6,'lowpass');
    await hold(4200);
    const rest=Math.max(6000,d.jDur-7800);
    for(const [n,ms] of fitSeq([['clouds',5400],['asleep',3600],['descent',4800]],rest)){
      if(n==='clouds'){await show(cloudsShot({sky:'day',flare:true}),{tr:'xfade',name:'flight-clouds',tod:'day',cam:{x:640,y:360,s:1.02}});camTo(640,360,1.12,ms)}
      else if(n==='asleep'){await show(cabinShot(),{tr:'cut',name:'flight-asleep',cam:{x:520,y:420,s:1.3}});camTo(520,430,1.4,ms)}
      else{await show(descentShot(),{tr:'cut',name:'flight-descent',tod:'golden',cam:{x:640,y:360,s:1}});if(typeof cabinChimeSfx==='function')cabinChimeSfx()}
      await hold(ms);
    }
  }else{
    const kms=[...new Set([Math.round(d.ic.km*.6/10)*10,Math.round(d.ic.km*.3/10)*10,40])].filter(k=>k>0&&k<d.ic.km).sort((a,b)=>b-a);
    const seq=[['highway',4800],['pov',2400],['dhaba',3000],['hands',2400],...kms.map(k=>['ms'+k,2600])];
    await show(highwayShot(),{tr:'black',name:'car-highway',tod:'day',bed:'road',cam:{x:640,y:440,s:1.08}});
    let first=true;
    for(const [n,ms] of fitSeq(seq,d.jDur)){
      if(!first){
        if(n==='highway')await show(highwayShot(),{tr:'cut',name:'car-highway'});
        else if(n==='pov')await show(povShot(),{tr:'cut',name:'car-pov',bed:'road'});
        else if(n==='dhaba'){await show(dhabaShot(),{tr:'whip',name:'car-dhaba',tod:'golden',bed:'dhaba',cam:{x:640,y:420,s:1.05}});camTo(560,470,1.22,ms)}
        else if(n==='hands'){await show(handsShot(),{tr:'cut',name:'car-hands',tod:'day',bed:'road',cam:{x:700,y:320,s:1.04}});mvSay('Diya','Wheee! The wind is tickling my hands!',2400,1.4)}
        else await show(milestoneShot(n.slice(2),d.dest),{tr:'cut',name:'car-milestone'});
      }
      first=false;
      if(n==='highway')camTo(640,420,1,ms);
      await hold(ms);
    }
  }
  insetHide();
}
async function chArrival(){
  const d=MV.d;
  const est=d.stops.slice(1).find(s=>/beach|park|fort|monument|boat|snow/.test(s.type))||d.stops[1]||d.stops[0];
  const ph=est?await photoFor(est):null;
  await show(arrivalShot(ph),{tr:'black',name:'arrival',tod:'golden',bed:bedForType(est&&est.type),fadeIn:1.2});
  if(!ph)camTo(640,380,1.2,6000);
  wait(700).then(()=>mvTitle('Day 1',esc(d.dest),d.pl.tagline||'',{spread:true}),()=>{});
  await hold(6000);mvTitleOff();mvDay('Day 1');await wait(400);
}
async function mapLeg(M,leg,gi){
  const g=M.legs[gi];if(!g)return;
  await show(M.el,{tr:gi===0?'black':'whip',name:'map-follow',w:M.W,h:M.H,cam:{x:g.A.x,y:g.A.y,s:1.25},tod:'day',bed:'road'});
  const veh=M.el.querySelector('#mv-veh'),vf=M.el.querySelector('#mv-veh-f'),trail=M.el.querySelector('#mv-leg-'+gi);
  vf.setAttribute('transform',g.B.x<g.A.x?'scale(-1,1)':'');
  const pos={x:g.A.x,y:g.A.y};
  MV.follow=()=>({x:pos.x,y:pos.y,s:1.12});
  if(typeof carHornSfx==='function'&&gi%2===0)carHornSfx();
  const dur=Math.max(1900,Math.min(3400,1500+g.L*1.3));
  const step=p=>{const q=1-p;pos.x=q*q*g.A.x+2*q*p*g.C.x+p*p*g.B.x;pos.y=q*q*g.A.y+2*q*p*g.C.y+p*p*g.B.y;
    veh.setAttribute('transform',`translate(${pos.x.toFixed(1)},${pos.y.toFixed(1)})`);trail.setAttribute('stroke-dashoffset',(g.L*(1-p)).toFixed(1))};
  if(RM){step(1);camSet(g.B.x,g.B.y,1.2);await hold(1400)}
  else{await animate(dur,step,easeIOs);MV.follow=null;camTo(g.B.x,g.B.y-20,1.7,650,easeIOs);await wait(600)}
}
async function stopShot(sp,i){
  const d=MV.d,fav=sp===d.fav,ok=setTripOutfits(d.dest,sp);
  const ph=await photoFor(sp);
  const el=photoShot(sp,ph,ok,{slow:fav,dir:i%2?1:-1});
  if(typeof footstepsSfx==='function')footstepsSfx(ok==='hills');
  if(!fav){
    await show(el,{tr:'cut',name:'stop-photo',bed:bedForType(sp.type),cam:{x:640,y:360,s:1}});
    camTo(640,370,1.05,4800);
    mvLower(sp.name,sp.desc||'');
    await hold(1200);
    const lines=KID_LINES[sp.type]||KID_LINES.park;
    mvSay(i%2?'Diya':'Aarav',lines[i%lines.length],2500,i%2?1.4:1.3);
    await hold(2600);
    mvSnap(sp,ph);
    await hold(1400);mvLowerOff();
    return;
  }
  // FAVOURITE MOMENT: half-speed, the 'favourite' cue swells in and the section's loudest second lands on the push-in
  await show(el,{tr:'black',name:'favourite-slowmo',bed:bedForType(sp.type),cam:{x:640,y:380,s:1},fadeIn:.9});
  try{el.getAnimations({subtree:true}).forEach(a=>{if(!a.animationName||!/mvKB/.test(a.animationName))a.playbackRate=.5})}catch(e){}
  mvId('mv-bloom').classList.add('on');
  let P=4.8,offset=0,loud=null;
  if(songReady()&&cueOn('favourite')){
    const sec=cueSection(cueDef('favourite')),Ls=Math.max(0,Math.min(sec[1]-1.5,songParams().loudest)-sec[0]);
    P=Math.min(Ls,7);offset=Math.max(0,Ls-7);loud=sec[0]+Ls; // push-in ≤ 7 s in; a later loudest second → start later in the section
  }
  const cue=loud!=null?songCue('favourite',{offset}):null;
  if(cue)songSwellTo(cue.swell,1.6);
  else{loud=null;P=4.8;slog('swell-fallback');try{AUDIO.duckGain.gain.setTargetAtTime(1.3,AUDIO.ctx.currentTime,.6)}catch(e){}}
  camTo(650,392,1.1,Math.max(400,P*1000),p=>p);
  mvDay('✨ Favourite moment ✨');
  if(cue)await songAt(loud);else await wait(P*1000);
  if(cue&&SONG.cue===cue)slog('push-in',{loudest:+loud.toFixed(2),songPos:+SONG.el.currentTime.toFixed(3),err:+(SONG.el.currentTime-loud).toFixed(3)});
  else slog('push-in',{fallback:true});
  camTo(700,420,1.34,1000,easeIOs);mvFlash();
  await wait(1000);
  mvLower(sp.name,sp.fun||sp.desc||'');
  await hold(3400);
  mvSnap(sp,ph);
  await hold(2400);
  mvLowerOff();mvId('mv-bloom').classList.remove('on');
  if(cue){if(SONG.cue===cue)songSwellTo(1,1.6)}else try{AUDIO.duckGain.gain.setTargetAtTime(1,AUDIO.ctx.currentTime,.6)}catch(e){}
}
async function dayBreak(n){
  mvDay('');
  await show(sunsetShot(),{tr:'xfade',name:'day-sunset',tod:'golden',bed:'birds',cam:{x:640,y:380,s:1.04}});camTo(640,400,1.08,2600);await hold(2600);
  setTod('dusk');
  await show(hotelShot(),{tr:'black',name:'hotel-night',tod:'night',bed:'room',cam:{x:640,y:420,s:1.06}});camTo(640,430,1.12,2000);await wait(2000);
  await show(sunriseShot(),{tr:'black',name:'day-sunrise',tod:'dawn',bed:'birds',cam:{x:640,y:380,s:1}});
  mvTitle(MV.d.dest,'Day '+n,null);await hold(2800);mvTitleOff();mvDay('Day '+n);
}
async function chSightseeing(){
  const d=MV.d;if(!d.stops.length)return;
  const M=buildMap();let gi=0,si=0;
  for(let di=0;di<d.days.length;di++){
    if(di>0)await dayBreak(di+1);
    for(const sp of d.days[di]){await mapLeg(M,null,gi++);await stopShot(sp,si++)}
  }
  mvDay('');
}
async function chJourneyHome(){
  const d=MV.d;if(d.ic.sameCity)return;
  setTripOutfits(d.dest,null);
  insetShow(d.to,d.from,false,d.rDur);
  const m=d.ic.mode;
  const seq=m==='train'?fitSeq([['tw',4200],['tmom',2400],['tout',2400],['tnight',3000]],d.rDur)
    :m==='flight'?fitSeq([['fclouds',3600],['fcabin',3600],['flights',3600]],d.rDur)
    :fitSeq([['chigh',3600],['ccabin',3000],['cms',3000]],d.rDur);
  // back-time the homecoming cue from here (estimate; the door shot absorbs the difference)
  planHomecomingCue(seq.reduce((t,x)=>t+x[1],0)+seq.length*JH_SHOT_OVERHEAD+HOME_TO_DOOR,'journey home');
  mvContextTheme(travelThemeId(),'chapter journeyHome');
  let first=true;
  for(const [n,ms] of seq){
    const tr=first?'black':'cut';first=false;
    if(n==='tw'){await show(trainWindowShot({sky:'dusk',rev:true,home:true}),{tr,name:'home-train-window',tod:'dusk',bed:'train-soft',cam:{x:640,y:360,s:1.04}});camTo(640,370,1.1,ms)}
    else if(n==='tmom'){await show(trainWindowShot({sky:'dusk',rev:true,home:true,dof:true}),{tr,name:'home-train-mom',cam:{x:930,y:450,s:1.8}});mvSay('Mummy','Look at this one… we’ll remember this trip forever.',2600,1);camTo(940,440,1.9,ms)}
    else if(n==='tout'){await show(trainOutsideShot({sky:'dusk',rev:true}),{tr,name:'home-train-outside'})}
    else if(n==='tnight'){await show(trainWindowShot({sky:'night',rev:true,home:true}),{tr,name:'home-train-night',tod:'night',cam:{x:330,y:430,s:1.6}});camTo(330,430,1.5,ms)}
    else if(n==='fclouds'){await show(cloudsShot({sky:'dusk',rev:true}),{tr,name:'home-flight-dusk',tod:'dusk',bed:'plane'})}
    else if(n==='fcabin'){await show(cabinShot({night:true,polas:true}),{tr,name:'home-flight-cabin',cam:{x:640,y:420,s:1.15}});mvSay('Mummy','Look at this one… we’ll remember this trip forever.',2600,1);camTo(560,420,1.3,ms)}
    else if(n==='flights'){await show(cloudsShot({sky:'night',rev:true,lights:true}),{tr,name:'home-flight-lights',tod:'night'})}
    else if(n==='chigh'){await show(highwayShot({sky:'night',rev:true,sleep:true}),{tr,name:'home-car-night',tod:'night',bed:'road'})}
    else if(n==='ccabin'){await show(handsShot({sleep:true}),{tr,name:'home-car-hands',tod:'dusk'});mvSay('Papa','Sleep, champs. We’re almost home.',2400,.9)}
    else{await show(milestoneShot(40,d.home,{home:true,night:true}),{tr,name:'home-car-milestone',tod:'night'})}
    await hold(ms);
  }
  insetHide();
}
async function chHomecoming(){
  const d=MV.d;
  // no cue yet (journey home skipped, or a same-city trip): plan it now → it starts later inside its section
  if(!homeCue()&&!MV.cuePendingAt)planHomecomingCue(HOME_TO_DOOR,'homecoming');
  MV.ctxTheme='night_lullaby';
  if(!homeCue()&&!MV.cuePendingAt)mvContextTheme('night_lullaby','chapter homecoming');
  await show(mkShot(svgBox(1280,720,houseSvg('night',{})+`<g transform="translate(560,620)"><g class="mv-drive-in">${d.ic.mode==='car'||d.ic.sameCity?familyCarSide({lights:true,sleep:true}):vehicleSvg({lights:true,sleep:true})}</g></g>`)),{tr:'black',name:'home-arrive',tod:'night',bed:'night',cam:{x:640,y:420,s:1.02}});
  camTo(640,430,1.08,2600);
  // the picture follows the music: a shorter arrival if the song is already close to its end
  let c=homeCue();const left=c?c.b-SONG.el.currentTime:null;
  await wait(left!=null?Math.max(1200,Math.min(2600,(left-5.6)*1000)):2600);
  await show(mkShot(svgBox(1280,720,houseSvg('night',{doorOpen:true,doorAnim:'mv-door-open',lights:true})+
    famRow(470,598,1.0,{bags:false,outfits:{boy:d.out,girl:d.out},poses:{boy:'pose-jump',girl:'pose-cheer'}})+`<g transform="translate(640,500)"><g class="mv-dog-run">${DOG_SVG}</g></g>`)),{tr:'cut',name:'home-door',cam:{x:640,y:480,s:1.45}});
  wait(700).then(()=>{if(typeof dogBarkSfx==='function')dogBarkSfx()},()=>{});
  wait(1500).then(()=>{if(typeof dogBarkSfx==='function')dogBarkSfx()},()=>{});
  camTo(640,470,1.2,4200);
  const lead=RM?0:DOOR_CLOSE_MS,shotLead=600;
  c=homeCue();
  if(c)await Promise.all([wait(1600),songAt(c.b-(lead+shotLead)/1000)]);else await wait(3600);
  // everyone is inside: the front door swings shut on the song's last note
  const sh=mkShot(svgBox(1280,720,houseSvg('night',{doorOpen:true,doorAnim:'mv-door-leaf',lights:true})));
  await show(sh,{tr:'cut',name:'home-door-close',cam:{x:640,y:470,s:1.3}});
  camTo(640,440,1.14,3000);
  c=homeCue();
  // arm 0.4 s early, then hand the rest of the wait to the compositor (animation-delay), so main-thread
  // jank can't make the door late: it finishes closing exactly when the section ends
  if(c)await songAt(c.b-lead/1000-.4);else await wait(shotLead);
  const rem=c&&SONG.cue===c&&SONG.el?Math.max(0,c.b-lead/1000-SONG.el.currentTime)/Math.max(.25,SONG.el.playbackRate||1):0;
  const leaf=sh.querySelector('.mv-door-leaf');
  const closed=new Promise(r=>{if(leaf)leaf.addEventListener('animationend',r,{once:true});setTimeout(r,rem*1000+lead+600)});
  if(leaf){leaf.style.animationDelay=rem.toFixed(3)+'s';leaf.classList.add('mv-door-shut')}
  const an=leaf&&leaf.getAnimations?leaf.getAnimations()[0]:null;
  if(typeof keyLockSfx==='function')setTimeout(keyLockSfx,Math.max(0,rem*1000+lead-60));
  await closed;
  // true closing time from the animation's own timeline (performance.now clock), not from when the event got handled
  const at=an&&an.startTime!=null?+((an.startTime+rem*1000+lead-MV.t0)/1000).toFixed(3):null;
  slog('door-closed',{cue:c?c.moment:null,sectionEnd:c?+c.b.toFixed(2):null,songPos:SONG.el?+SONG.el.currentTime.toFixed(3):null,at});
  mvEmit('door-closed',{});
  await wait(1900);
}
const CHAPTERS=[['coldopen',chColdOpen],['departure',chDeparture],['journey',chJourney],['arrival',chArrival],['sightseeing',chSightseeing],['journeyHome',chJourneyHome],['homecoming',chHomecoming]];

/* ==========================================================================
   PLAY / SKIP / PAUSE / END
   ========================================================================== */
function moviePlay(){
  if(MV.active)return true;
  if(!APP.plan||!MOVIE_PREFS.enabled)return false;
  mvBuildDom();
  try{unlockAudio()}catch(e){}
  try{stopSolverAnim();stopTrip();clearSceneRunners();clearSpeech()}catch(e){}
  ['#cmp-panel'].forEach(s=>{const e=document.querySelector(s);if(e)e.classList.remove('show')});
  APP.scene=8;APP.memories=[];
  Object.assign(MV,{active:true,paused:false,ended:false,abort:false,finishing:false,clock:0,last:0,t0:performance.now(),waiters:[],anims:[],camAnim:null,follow:null,
    shot:null,shotName:'',fps:{},beatIdx:-1,beats:0,cuts:0,album:0,songStarted:false,fallback:false,inset:null,shotLog:[],ctxTheme:null,cuePendingAt:0,homePlan:null});
  if(SONG.cue)songCueStop(.4,'movie-start',false);SONG.creditsOn=false;
  MV.d=prepMovieData();photoMap.clear();
  MV.d.stops.forEach(s=>photoFor(s));
  stopMusic(.8);AUDIO.currentTheme=null;
  AUDIO.duckLevel=.25;duckN=0;
  slog('movie-start',{song:SONG.status,mode:MV.d.ic.mode,stops:MV.d.stops.length,days:MV.d.days.length,journeyMs:MV.d.jDur});
  songProbe();
  const m=mvId('movie');
  mvId('mv-cam').innerHTML='';mvId('mv-black').style.opacity='1';mvId('mv-album').textContent='📸 0';mvId('mv-album').classList.remove('on');
  document.body.classList.add('movie-on');m.classList.add('on');m.classList.remove('paused','bars');m.setAttribute('aria-hidden','false');
  mvLayout();setTimeout(()=>m.classList.add('bars'),250);
  cancelAnimationFrame(MV.raf);MV.raf=requestAnimationFrame(mvTick);
  mvId('mv-pause').textContent='⏸';
  runMovie();
  return true;
}
async function runMovie(){
  for(let i=0;i<CHAPTERS.length;i++){
    if(MV.ended)return;
    const[name,fn]=CHAPTERS[i];
    MV.abort=false;MV.chapter=name;mvEmit('chapter',{name});
    if(MV.jumpTo&&MV.jumpTo!==name)continue;
    MV.jumpTo=null;
    if(CH_THEME[name])mvContextTheme(CH_THEME[name](),'chapter '+name);
    try{await fn()}catch(e){if(e!==SKIP)console.error('[movie]',e)}
    if(MV.ended)return;
    mvSayClear();mvTitleOff();mvLowerOff();MV.follow=null;mvId('mv-bloom').classList.remove('on');
    if(SONG.swell!==1&&SONG.cue)songSwellTo(1,.8);
  }
  movieFinish();
}
function movieSkip(){if(!MV.active||MV.finishing)return;slog('skip',{chapter:MV.chapter});if(typeof voiceStop==='function')voiceStop();MV.abort=true;MV.cuePendingAt=0;MV.homePlan=null;if(SONG.cue)songCueStop(.6,'skip');rejectAll()}
function movieEnd(){if(!MV.active||MV.finishing)return;slog('end-early',{chapter:MV.chapter});if(typeof voiceStop==='function')voiceStop();MV.ended=true;rejectAll();movieFinish()}
function moviePause(on){
  if(!MV.active)return;MV.paused=!!on;
  const m=mvId('movie');m.classList.toggle('paused',MV.paused);
  try{m.getAnimations({subtree:true}).forEach(a=>MV.paused?a.pause():a.play())}catch(e){}
  songPause(MV.paused);
  if(typeof voicePause==='function')voicePause(MV.paused);
  if(AUDIO.ctx){if(MV.paused)AUDIO.ctx.suspend().catch(()=>{});else AUDIO.ctx.resume().catch(()=>{})}
  mvId('mv-pause').textContent=MV.paused?'▶':'⏸';mvId('mv-pause').setAttribute('aria-label',MV.paused?'Play':'Pause');
}
function movieFinish(){
  if(MV.finishing)return;MV.finishing=true;
  if(MV.paused)moviePause(false);
  if(SONG.cue)songCueStop(1.5,'movie-end',false);
  if(AUDIO.activeTrack&&MV.chapter!=='homecoming')stopMusic(1.5);
  const b=mvId('mv-black');b.style.transition='opacity .7s ease';b.style.opacity='1';
  setTimeout(()=>{
    MV.active=false;MV.ended=true;rejectAll();cancelAnimationFrame(MV.raf);
    bedStop(.6);insetHide();mvTitleOff();mvLowerOff();mvDay('');mvSayClear();
    duckN=0;setMusicDuck(false);AUDIO.duckLevel=.3;
    const m=mvId('movie');m.classList.remove('bars','show-ctrl','paused');m.setAttribute('aria-hidden','true');
    slog('movie-end',{memories:APP.memories.length,beats:MV.beats,cuts:MV.cuts});
    goScene(9);
    document.body.classList.remove('movie-on');m.classList.remove('on');
    setTimeout(()=>{if(!MV.active)mvId('mv-cam').innerHTML=''},700);
  },750);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&MV.active&&!MV.paused)moviePause(true)});
addEventListener('keydown',e=>{
  if(document.getElementById('mv-credits')&&mvId('mv-credits').classList.contains('on')){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();creditsClose()}return}
  if(!MV.active)return;
  if(e.key===' '){e.preventDefault();e.stopImmediatePropagation();moviePause(!MV.paused)}
  else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();movieEnd()}
  else if(e.key==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();movieSkip()}
},true);

/* ==========================================================================
   END CREDITS (S9 "▶ Roll credits")
   ========================================================================== */
function creditsHtml(){
  const p=APP.plan,ic=APP.intercity,pl=APP.place;
  const b=APP.budget||(p?computeBudget(p,APP.compare,APP.homeCity,pl,ic):null);
  const stops=p?p.order.slice(1).map(i=>p.nodes[i]):[];
  const km=Math.round((ic&&!ic.sameCity?ic.km*2:0)+(p?p.cost:0));
  const meta=p&&ALGO_META[p.algo];
  const ph=stops.map(s=>{const c=PHOTO_LOCAL[s.id],l=photoDone.get(s.id);
    if(c)return`<p class="sm">${esc(s.name)}: “${esc(String(c.title||'').replace(/^File:/,''))}” by ${esc(c.artist||'unknown')}, ${esc(c.license||'')}, via Wikimedia Commons</p>`;
    if(l)return`<p class="sm">${esc(s.name)}: ${esc(creditText(l))}</p>`;
    return`<p class="sm">${esc(s.name)}: illustrated vignette (no photo)</p>`}).join('');
  const themes=Object.values(THEME_SPECS).map(t=>t.name).join(' · ');
  const songUsed=SONG.used||SONG.status==='ok';
  return`<h2 class="mv-type">OUR FAMILY VACATION</h2><p class="mv-type" style="letter-spacing:.3em">${esc(APP.homeCity.name.toUpperCase())} → ${esc(pl.name.toUpperCase())}</p>
   <h3>Starring</h3><p class="mv-type">Aarav</p><p class="mv-type">Diya</p><p class="mv-type">Papa</p><p class="mv-type">Mummy</p><p class="mv-type">and the family dog</p>
   <h3>Directed by</h3><p class="mv-type">Brute Force, Greedy &amp; Dynamic Programming</p>
   <h3>Route optimised by</h3><p class="mv-type">${esc(meta?meta.name:'—')}${meta&&meta.guaranteed?' (guaranteed shortest)':''}</p>
   <h3>The journey</h3><p>${ic&&!ic.sameCity?`${esc(ic.label)} · ${ic.km.toLocaleString('en-IN')} km each way`:'A trip in our own city'}</p>
   <p>Total distance: ${km.toLocaleString('en-IN')} km</p><p>${stops.length} places: ${esc(stops.map(s=>s.name).join(' · '))}</p>
   ${b?`<p>Budget: ${fmINR(b.grandTotal)}${b.hasCap?` (cap ${fmINR(b.budgetCap)})`:''} · kept by Mummy’s diary</p>`:''}
   <h3>Photographs</h3>${ph||'<p class="sm">Illustrated vignettes</p>'}
   <h3>Music</h3><p>${songUsed?'Travel song: user-supplied':'Travel theme: procedural (no travel song added)'}</p>
   <p class="sm">Procedural Indian themes generated live by this app with the Web Audio API (sitar, bansuri, tabla, dholak, tanpura):<br>${esc(themes)}</p>
   <h3>Maps</h3><p class="sm">Map data © OpenStreetMap contributors · India inset drawn by the app</p>
   <h3>Fonts</h3><p class="sm">Kalam (SIL Open Font License)</p>
   <p class="cr-end mv-type">THE END</p><p class="sm" style="margin-bottom:45vh">Thanks for travelling with us.</p>`;
}
let crAnim=null;
function rollCredits(){
  let c=mvId('mv-credits');
  if(!c){c=document.createElement('div');c.id='mv-credits';c.setAttribute('role','dialog');c.setAttribute('aria-label','End credits');
    c.innerHTML='<button type="button" id="mv-cr-close">✕ Close</button><div id="mv-cr-roll"></div>';document.body.appendChild(c);
    mvId('mv-cr-close').onclick=creditsClose;}
  const roll=mvId('mv-cr-roll');roll.innerHTML=creditsHtml();
  c.classList.add('on');document.body.classList.add('movie-on');
  try{unlockAudio()}catch(e){}
  MV.t0=MV.t0||performance.now();SONG.creditsOn=true;
  // the 'credits' cue (then the lullaby when it ends); without the song, just the lullaby
  songWhenReady(2500).then(ok=>{
    if(!SONG.creditsOn)return;
    const c=ok&&!SONG.cue?songCue('credits'):null;
    if(c)slog('credits-song');else if(!SONG.cue&&!(AUDIO.currentTheme==='night_lullaby'&&AUDIO.activeTrack))setMusicTheme('night_lullaby');
  });
  if(RM){roll.style.cssText='position:absolute;inset:0;top:0;overflow-y:auto;padding:12vh 6%';return}
  requestAnimationFrame(()=>{
    const h=roll.scrollHeight,vh=innerHeight;
    crAnim=roll.animate([{transform:'translateY(0)'},{transform:`translateY(${-(h+vh)}px)`}],{duration:(h+vh)/62*1000,easing:'linear'});
    crAnim.onfinish=creditsClose;
  });
}
function creditsClose(){
  const c=mvId('mv-credits');if(!c||!c.classList.contains('on'))return;
  c.classList.remove('on');document.body.classList.remove('movie-on');
  if(crAnim){try{crAnim.cancel()}catch(e){}crAnim=null}
  SONG.creditsOn=false;
  // credits ended (or closed) before the credits section did: fade out over the cue's fadeOut (3 s)
  if(SONG.cue){const d=cueDef(SONG.cue.moment);songCueStop(d&&d.fadeOut!=null?+d.fadeOut:2,'credits-close',false)}
  stopMusic(2);
}

/* ==========================================================================
   SETTINGS (movie mode toggle + travel song instructions + local file picker)
   ========================================================================== */
function buildSettings(){
  if(mvId('settings-dlg'))return;
  const d=document.createElement('dialog');d.id='settings-dlg';d.setAttribute('closedby','any');d.setAttribute('aria-labelledby','set-title');
  d.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h1 id="set-title" style="margin:0;font-size:19px;color:var(--acc)">⚙ Settings</h1><button type="button" class="pill" id="set-close">✕ Close</button></div>
   <div class="set-sec"><h3>🎬 Movie mode</h3>
     <label class="set-row"><input type="checkbox" id="chk-movie"> Play the trip as a cinematic travel sequence</label>
     <p class="set-note" style="margin:6px 0 0">On: letterboxed movie with camera moves, parallax, beat-synced cuts and your travel song. Off: the simple map trip with photo pop-ups. Reduced-motion settings swap camera moves for cross-fades.</p></div>
   <div class="set-sec" id="song-sec"><h3 id="song-head">🎵 Add your travel song</h3>
     <p id="song-status" style="margin:0 0 6px;font-weight:700"></p>
     <p id="song-meas" class="set-note" style="margin:0 0 8px"></p>
     <h4 style="margin:8px 0 4px;font-size:14px">Cues: the song is theme music at these moments (never looped)</h4>
     <div id="cue-list"></div>
     <p class="set-note" style="margin:4px 0 8px">Between cues, the procedural theme for the moment plays (train/flight/road trip, destination, lullaby), with 2 s crossfades. Only one music source plays at a time.</p>
     <ol><li>Put your own copy of the song at <code>assets/music/ilahi.mp3</code> (a single-file build carries it inside <code>dist/index.html</code>).</li>
       <li>The <code>travel</code> entry in <code>assets/music/tracks.json</code> (and <code>tracks.js</code> for <code>file://</code>) holds the measured <code>gain</code>, <code>sections</code>, <code>loudest</code> second and the editable <code>cues</code> list.</li>
       <li>If the file is missing, the movie uses the built-in procedural themes throughout.</li></ol>
     <p class="set-note">Personal tracks are for local/classroom playback only; don’t commit them (they are listed in <code>.gitignore</code>). The app never downloads, uploads or shows lyrics.</p>
     <label class="song-file">Or play a local file for this session only (re-measured, same cues): <input type="file" id="song-file" accept="audio/*"></label>
     <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button type="button" id="song-recheck" class="pill">↻ Check again</button></div></div>
   <div class="set-sec" id="voice-sec"></div>`;
  document.body.appendChild(d);
  if(typeof voiceSettingsMount==='function')voiceSettingsMount(mvId('voice-sec'));
  mvId('set-close').onclick=()=>d.close();
  const chk=mvId('chk-movie');chk.checked=MOVIE_PREFS.enabled;
  chk.onchange=()=>{MOVIE_PREFS.enabled=chk.checked;saveMoviePrefs()};
  mvId('song-file').onchange=e=>{const f=e.target.files&&e.target.files[0];if(f)songPick(f)};
  mvId('song-recheck').onclick=()=>{if(SONG.picked){songDetach();SONG.picked=false;SONG.pickedFile=null}songProbe(true)};
  const cl=mvId('cue-list');
  cl.innerHTML=Object.keys(CUE_LABEL).map(m=>`<div class="cue-row"><label><input type="checkbox" data-cue="${m}"> <b>${m[0].toUpperCase()+m.slice(1)}</b> <span class="cue-lbl">${esc(CUE_LABEL[m])}</span></label><span class="cue-sec" id="cue-sec-${m}"></span><button type="button" class="pill cue-prev" data-cue="${m}" aria-label="Preview the ${m} cue">▶</button></div>`).join('');
  cl.querySelectorAll('input[data-cue]').forEach(x=>x.onchange=()=>{MOVIE_PREFS.cues[x.dataset.cue]=x.checked;saveMoviePrefs();slog('cue-toggle',{moment:x.dataset.cue,on:x.checked})});
  cl.querySelectorAll('button[data-cue]').forEach(x=>x.onclick=()=>cuePreview(x.dataset.cue));
  d.addEventListener('close',()=>{clearTimeout(SONG.prevT);if(SONG.cue&&SONG.cue.preview)songCueStop(.6,'preview-closed')});
}
function updateSongUi(){
  const st=mvId('song-status'),hd=mvId('song-head');if(!st)return;
  const c=songCfg(),fmt=x=>x==null?'end':`${Math.floor(x/60)}:${(x%60).toFixed(1).padStart(4,'0')}`;
  const ok=songReady();
  if(ok){hd.textContent='🎵 Travel song';st.className='song-ok';
    st.textContent=SONG.source==='picked'?`✅ Session file: ${SONG.pickedName} (local, not uploaded)`
      :SONG.source==='embedded'?`✅ Embedded copy: “${c.title}” ${c.artist} (inside this single file)`
      :`✅ Ready: ${SONG.shownUrl||songLocalUrl(c.file)} “${c.title}” ${c.artist}`}
  else if(SONG.status==='probing'){hd.textContent='🎵 Travel song';st.className='';st.textContent='Checking the travel song …'}
  else{hd.textContent='🎵 Add your travel song';st.className='song-miss';st.textContent=`Not found: ${window.TSP_SINGLE?'no song embedded in this file':(songLocalUrl(c.file)||c.file)}. The movie will use the procedural travel themes.`}
  const P=songParams(),m=SONG.meas||c.measured,ms=mvId('song-meas');
  if(ms){
    const lufs=m?(m.integratedLufs!=null?m.integratedLufs:m.lufs):null,tp=m?(m.truePeakDbtp!=null?m.truePeakDbtp:m.truePeak):null;
    ms.textContent=!ok?'':(SONG.measP&&!SONG.meas&&SONG.source==='picked'?'Measuring loudness and sections …':
      `Loudness ${lufs!=null?lufs+' LUFS':'?'}${tp!=null?`, true peak ${tp>0?'+':''}${tp} dBTP`:''} → gain ${P.gain} (≈ −18 LUFS) + limiter · `+
      Object.entries(SONG.meas?SONG.meas.sections:(Object.keys(c.sections).length?c.sections:P.sections)).map(([k,v])=>`${k} ${fmt(v[0])}–${fmt(v[1])}`).join(' · ')+` · loudest second ${fmt(P.loudest)}`+
      `${SONG.bpm||c.bpm?` · ${Math.round(SONG.bpm||c.bpm)} BPM`:''} (${P.src})`);
  }
  Object.keys(CUE_LABEL).forEach(mo=>{
    const def=cueDef(mo),chk=document.querySelector(`#cue-list input[data-cue="${mo}"]`),btn=document.querySelector(`#cue-list button[data-cue="${mo}"]`),sec=mvId('cue-sec-'+mo);
    if(chk){chk.checked=MOVIE_PREFS.cues[mo]!==false;chk.disabled=!def}
    if(btn)btn.disabled=!ok||MV.active||!def;
    if(sec){const r=def?cueSection(def):null;sec.textContent=r?`${def.section||'full'} ${fmt(r[0])}–${fmt(r[1])}${def.backtime?' · back-timed':''}${def.swell?` · swell ×${def.swell}`:''}`:'not in tracks.json'}
  });
  const sb=mvId('btn-settings');if(sb)sb.classList.toggle('song-hint',SONG.status==='missing'||SONG.status==='error');
}
/* ▶ per cue: ~8 s of what that moment will sound like (homecoming: its real back-timed ending). */
function cuePreview(moment){
  if(!songReady()||MV.active)return;
  unlockAudio();clearTimeout(SONG.prevT);
  const def=cueDef(moment);if(!def)return;
  const[a,b]=cueSection(def),P=songParams(),len=8;
  let offset=0;
  if(moment==='favourite')offset=Math.max(0,Math.min(b-a-len,P.loudest-a-3));
  if(def.backtime)offset=Math.max(0,b-a-len);
  const c=songCue(moment,{preview:true,offset});if(!c)return;
  if(def.swell)songSwellTo(+def.swell,1);
  if(!def.backtime)SONG.prevT=setTimeout(()=>{if(SONG.cue===c)songCueStop(1,'preview-end')},len*1000);
}
function openSettings(){buildSettings();if(typeof voiceSettingsRender==='function')voiceSettingsRender();mvId('chk-movie').checked=MOVIE_PREFS.enabled;updateSongUi();if(SONG.status==='unknown')songProbe();mvId('settings-dlg').showModal()}

/* ---------- wiring into the existing app ---------- */
(function wire(){
  const sb=document.getElementById('btn-settings');
  if(sb){sb.title='Settings (movie mode, travel song, voices)';
    sb.onclick=()=>{if(matchMedia('(max-width:600px)').matches){const h=document.getElementById('hud'),open=h.classList.toggle('settings-open');sb.setAttribute('aria-expanded',String(open))}else openSettings()};
    const b=document.createElement('button');b.type='button';b.id='btn-movie-set';b.textContent='🎬 Settings';b.onclick=openSettings;sb.parentNode.insertBefore(b,sb);}
  const acts=document.querySelector('#mem-overlay .mem-actions');
  if(acts&&!document.getElementById('btn-credits-roll')){const b=document.createElement('button');b.type='button';b.id='btn-credits-roll';b.textContent='▶ Roll credits';b.onclick=rollCredits;acts.insertBefore(b,acts.firstChild)}
  const st=document.createElement('style');st.textContent='#btn-settings.song-hint{position:relative}#btn-settings.song-hint::after{content:"🎵";position:absolute;right:-4px;top:-6px;font-size:10px}';document.head.appendChild(st);
})();

/* Public API used by index.html (startTrip, music guards) */
window.MOVIE={
  enabled:()=>MOVIE_PREFS.enabled,
  play:moviePlay,
  active:()=>MV.active,
  /* While a song cue plays, no procedural theme starts (one music source at a time); the cue hands back at its end. */
  blocksTheme:id=>{if(SONG.resuming)return false;const c=SONG.cue;if(c&&!c.ending&&!c.themeStarted){if(!MV.active&&id&&!SONG.creditsOn)AUDIO.currentTheme=id;return true}return false},
  openSettings,rollCredits
};
/* Test hooks */
window.__movie={
  state:()=>({active:MV.active,paused:MV.paused,chapter:MV.chapter,shot:MV.shotName,clock:Math.round(MV.clock),fallback:MV.fallback,songStarted:MV.songStarted,
    song:{status:SONG.status,source:SONG.source,playing:SONG.playing,cue:SONG.cue?{moment:SONG.cue.moment,from:SONG.cue.from,to:SONG.cue.b,ending:SONG.cue.ending}:null,
      pos:SONG.el?+SONG.el.currentTime.toFixed(2):null,paused:SONG.el?SONG.el.paused:null,bpm:SONG.bpm,bpmSrc:SONG.bpmSrc,url:SONG.url,graph:SONG.graphOk,picked:SONG.picked,
      params:songReady()?songParams():null,meas:SONG.meas?{lufs:SONG.meas.integratedLufs,gain:SONG.meas.gain,sections:SONG.meas.sections,loudest:SONG.meas.loudest}:null},
    music:{theme:AUDIO.currentTheme,procedural:!!AUDIO.activeTrack,ctxTheme:MV.ctxTheme||null},
    ducked:AUDIO.ducked,duckLevel:AUDIO.duckLevel,beats:MV.beats,cuts:MV.cuts,album:MV.album,enabled:MOVIE_PREFS.enabled,
    days:MV.d?MV.d.days.map(x=>x.map(s=>s.name)):null,fav:MV.d&&MV.d.fav?MV.d.fav.name:null,jDur:MV.d?MV.d.jDur:null}),
  log:()=>SONG.log.slice(),shots:()=>MV.shotLog.slice(),
  fps:name=>{const out={};Object.entries(MV.fps).forEach(([k,v])=>{out[k]={fps:+(v.n/(v.ms/1000||1)).toFixed(1),frames:v.n,worstMs:+v.worst.toFixed(1)}});return name?out[name]:out},
  skip:movieSkip,end:movieEnd,pause:moviePause,jump:name=>{MV.jumpTo=name;movieSkip()},
  setEnabled:on=>{MOVIE_PREFS.enabled=!!on;saveMoviePrefs()},speed:x=>{MV.speed=x},
  probe:()=>songProbe(true),credits:rollCredits,closeCredits:creditsClose,settings:openSettings,cuePreview,songGain:()=>SONG.gain?SONG.gain.gain.value:null,
  on:(type,fn)=>{(MV.listeners[type]||(MV.listeners[type]=[])).push(fn)}
};
