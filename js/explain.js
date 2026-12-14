/* js/explain.js: Route difference (Greedy vs optimal), S7 story hook “Papa, which way?”, Explain view (BF / Greedy / Held–Karp step by step + comparison).
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === ROUTE DIFFERENCE (GREEDY vs OPTIMAL) — shared by planner map & Explain ===
// ============================================================================
const ekey=(a,b)=>a<b?a+'-'+b:b+'-'+a;
function tourEdgeList(t){const E=[];for(let i=0;i<t.length;i++)E.push([t[i],t[(i+1)%t.length]]);return E}
function routeDiff(nodes,M,gT,oT,nameOf){
  const nm=nameOf||(i=>i===0?'Home':nodes[i].name);
  const gE=tourEdgeList(gT),oE=tourEdgeList(oT);
  const gS=new Set(gE.map(([a,b])=>ekey(a,b))),oS=new Set(oE.map(([a,b])=>ekey(a,b)));
  const shared=gE.filter(([a,b])=>oS.has(ekey(a,b)));
  const gOnly=gE.filter(([a,b])=>!oS.has(ekey(a,b)));
  const oOnly=oE.filter(([a,b])=>!gS.has(ekey(a,b)));
  const sentences=[],used=new Set();
  gOnly.forEach(([a,b])=>{
    if(sentences.length>=4)return;
    // the optimal route leaves this same place a differently
    const alt=oOnly.find(([x,y],i)=>!used.has(i)&&(x===a||y===a));
    if(!alt){sentences.push(`Greedy drives <span class="dg">${esc(nm(a))} → ${esc(nm(b))} (${M[a][b].toFixed(1)} km)</span>, which the best route never uses.`);return}
    used.add(oOnly.indexOf(alt));
    const c=alt[0]===a?alt[1]:alt[0];
    sentences.push(`Greedy goes <span class="dg">${esc(nm(a))} → ${esc(nm(b))} (${M[a][b].toFixed(1)} km)</span>, optimal goes <span class="do">${esc(nm(a))} → ${esc(nm(c))} (${M[a][c].toFixed(1)} km)</span>.`);
  });
  return{shared,gOnly,oOnly,sentences,same:gOnly.length===0};
}
function drawEdgeLabel(a,b,txt,kind){
  if(useFallback){
    const pts=getAllPlacePoints(),[x1,y1]=fbProject(a.lat,a.lon,pts),[x2,y2]=fbProject(b.lat,b.lon,pts);
    const mx=(x1+x2)/2,my=(y1+y2)/2,w=txt.length*7+20,col=kind==='g'?'#ea580c':'#7c3aed';
    fbRoutesHtml+=`<g transform="translate(${mx.toFixed(1)},${my.toFixed(1)})"><rect x="${(-w/2).toFixed(1)}" y="-12" width="${w.toFixed(1)}" height="24" rx="12" fill="#fff" stroke="${col}" stroke-width="2.5"/><text y="5" text-anchor="middle" font-size="12.5" font-weight="800" fill="${kind==='g'?'#9a3412':'#5b21b6'}">${esc(txt)}</text></g>`;
    return;
  }
  if(!lRouteLayer)return;
  L.marker([(a.lat+b.lat)/2,(a.lon+b.lon)/2],{icon:L.divIcon({className:'pin-wrap',iconSize:[0,0],html:`<div class="edge-lbl ${kind}">${esc(txt)}</div>`}),interactive:false,keyboard:false,zIndexOffset:300}).addTo(lRouteLayer);
}

// ============================================================================
// === S7 STORY HOOK: "PAPA, WHICH WAY SHOULD WE GO?" (choice-free, skippable) ===
// ============================================================================
function avatarSvg(role){return `<svg viewBox="-34 -86 68 68" aria-hidden="true">${charSvg(role,{vac:true,bag:false})}</svg>`}
function scene70(cam){
  setOutfit('boy','home');setOutfit('girl','home');setOutfit('dad','kurta');setOutfit('mom','home');
  updateExplainMusic();
  const k=getActiveNodes().length-1,tours=k>=2?FACT(k)/2:1;
  const famPos={dad:{x:435,y:410,s:1.3,pose:'pose-sit'},mom:{x:605,y:410,s:1.3,pose:'pose-sit'},boy:{x:345,y:455,s:1.08,pose:''},girl:{x:695,y:455,s:1.08,pose:''}};
  const famSvg=(r,talk)=>charSvg(r,{x:famPos[r].x,y:famPos[r].y,scale:famPos[r].s,pose:(famPos[r].pose+(talk?' pose-wave':'')).trim(),vac:true,bag:false});
  cam.innerHTML=`
    ${renderHouseRoomSvg({sofa:true})}
    ${['dad','mom','boy','girl'].map(r=>`<g id="h-${r}">${famSvg(r,false)}</g>`).join('')}
    <rect x="330" y="510" width="420" height="24" rx="8" fill="#7c2d12" stroke="#451a03" stroke-width="3"/>
    <rect x="360" y="534" width="18" height="86" fill="#451a03"/><rect x="702" y="534" width="18" height="86" fill="#451a03"/>
    <g id="s6-laptop" transform="translate(525,484)">
      <rect x="-126" y="-56" width="252" height="96" rx="10" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
      <rect x="-116" y="-46" width="232" height="76" rx="6" fill="#ecfeff"/>
      <path d="M-84,6 L-20,-16 L40,8 L92,-12 L-84,6" fill="none" stroke="#7c3aed" stroke-width="3.5" stroke-dasharray="7 5"/>
      <circle cx="-84" cy="6" r="7.5" fill="#dc2626"/><circle cx="-20" cy="-16" r="6.5" fill="#2563eb"/><circle cx="40" cy="8" r="6.5" fill="#ea580c"/><circle cx="92" cy="-12" r="6.5" fill="#7c3aed"/>
      <text x="0" y="24" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a5f">? WHICH ORDER ?</text>
      <polygon points="-138,40 138,40 150,52 -150,52" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
    </g>`;
  startAmbient({timeOfDay:0.92,catMode:'active',dogMode:'sit',dogX:245,dogY:562});
  const talk=who=>['dad','mom','boy','girl'].forEach(r=>{const g=$('#h-'+r);if(g)g.innerHTML=famSvg(r,who.includes(r))});
  const card=(key,ic,kicker,title,sub)=>{
    const el=$('#analogy-card'),col={bf:'#2563eb',greedy:'#ea580c',dp:'#7c3aed'}[key];
    el.style.setProperty('--ac',col);
    el.innerHTML=`<div class="an-ic" aria-hidden="true">${ic}</div><div><div class="an-k">${kicker}</div><b>${title}</b><span>${sub}</span></div>`;
    el.classList.add('show');
  };
  const lines=[
    {who:['boy','girl'],name:'Aarav & Diya',cls:'spk-boy',pitch:1.28,txt:'Papa, which way should we go so we don’t waste time and money?'},
    {who:['dad'],name:'Papa',cls:'spk-dad',pitch:.92,txt:'Great question! Let’s try three ways and see which is best!'},
    {who:['dad'],name:'Papa',cls:'spk-dad',pitch:.92,txt:'Brute Force: let’s write down EVERY possible order and check them all.',
      card:['bf','🔑','Papa’s way · Brute Force','Like trying every key on a keyring until the lock opens',`Slow but sure. For our ${k} stop${k>1?'s':''}: ${tours.toLocaleString('en-US')} different round trip${tours>1?'s':''} to check!`]},
    {who:['boy'],name:'Aarav',cls:'spk-boy',pitch:1.26,txt:'Greedy: just go to the nearest place each time!',
      card:['greedy','🍬','Aarav’s way · Greedy','Like always running to the closest sweet shop','Super quick! But is nearest-first really the shortest trip?']},
    {who:['mom'],name:'Mummy',cls:'spk-mom',pitch:1.08,txt:'Dynamic Programming: let’s remember the best way to reach each group of places, so we never calculate the same thing twice.',
      card:['dp','📔','Mummy’s way · Dynamic Programming','Like my diary of shortcuts','Write each small answer down once, then reuse it to build bigger answers.']},
    {who:['girl'],name:'Diya',cls:'spk-girl',pitch:1.35,txt:'Let’s watch all three on our map!'}
  ];
  let i=0;
  const next=()=>{
    if(APP.scene!==70)return;
    if(i>=lines.length){$('#analogy-card').classList.remove('show');startExplain('bf',true);return}
    const L=lines[i++];
    talk(L.who);showSpeech(L.name,L.cls,L.txt,L.pitch);
    if(L.card)card(...L.card);else $('#analogy-card').classList.remove('show');
    tone(560+i*40,.08,'triangle',.04);
    afterMs(RM?2600:Math.max(2900,1500+L.txt.length*46),next);
  };
  if(!RM&&window.gsap){
    APP.tweens.push(gsap.fromTo(cam,{scale:5.4,x:555,y:-650},{duration:1.3,scale:1,x:0,y:0,ease:'power2.out'}));
    afterMs(1350,next);
  }else afterMs(250,next);
}

// ============================================================================
// === EXPLAIN VIEW: STEP-BY-STEP BRUTE FORCE / GREEDY / HELD–KARP + COMPARISON ===
// ============================================================================
const XP={tab:'bf',mode:'detailed',idx:0,playing:false,timer:0,speed:1,D:null,frames:{},plusN:0,pendingTab:'bf',autoplay:false};
const fmtCount=x=>Number(x).toLocaleString('en-US');
const SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const supNum=x=>String(x).split('').map(c=>SUP[c]||c).join('');
const binom=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r)};
const bitsOf=(S,m)=>{const r=[];for(let j=0;j<m;j++)if(S>>j&1)r.push(j);return r};
function fmtBig(v){if(v<1e3)return String(Math.round(v));const u=[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']];for(const[d,s]of u)if(v>=d)return(v/d).toFixed(v/d<10?1:0)+s;return String(v)}
function humanTime(sec){
  if(sec<1e-3)return'< 1 ms';if(sec<1)return Math.round(sec*1000)+' ms';if(sec<60)return sec.toFixed(1)+' s';
  if(sec<3600)return(sec/60).toFixed(1)+' min';if(sec<86400)return(sec/3600).toFixed(1)+' hours';
  if(sec<31557600)return(sec/86400).toFixed(1)+' days';const y=sec/31557600;return(y<1e6?Math.round(y).toLocaleString('en-US'):y.toExponential(1))+' years';
}
let OPS_PER_SEC=0;
/* Live speed test: how many simple steps this computer does per second (≈25 ms, once). */
function measureOps(){
  if(OPS_PER_SEC)return OPS_PER_SEC;
  const a=new Float64Array(1024);for(let i=0;i<1024;i++)a[i]=Math.random();
  let s=0,it=0,el=0;const t0=performance.now();
  while(el<25){for(let k=0;k<50000;k++)s+=a[k&1023];it+=50000;el=performance.now()-t0}
  window.__opsSink=s;
  OPS_PER_SEC=Math.max(1e6,Math.round(it/(el/1000)));
  return OPS_PER_SEC;
}

const XP_META={
  bf:{name:'Brute Force',who:'Papa',role:'dad',col:'#2563eb',
    quote:'Let’s write down EVERY possible order and check them all.',
    analogy:'🔑 Like trying every key on a keyring until the lock opens: slow, but you can never miss the right key.',
    code:['best ← ∞','for each order of the stops (each loop counted once):','    length ← drive Home → … → Home, adding every leg','    if length < best:','        best ← length;  remember this order','return the remembered order'],
    notes:['Fix Home as the start. Every ordering of the other n−1 places is a candidate: (n−1)! orders, halved because each loop can be driven both ways → (n−1)!/2.',
      'It is guaranteed optimal because it is exhaustive. Use it as the “answer key” to check other methods.',
      'Growth is factorial: each extra place multiplies the work by the number of places. Press “+1 place” and ask the class to predict the next number before revealing it.',
      'Real solvers prune hopeless partial routes (branch and bound) — the planner’s quick animation does that — but the worst case is still factorial.']},
  greedy:{name:'Greedy (nearest neighbour)',who:'Aarav',role:'boy',col:'#ea580c',
    quote:'Just go to the nearest place each time!',
    analogy:'🍬 Like always running to the closest sweet shop: quick, but maybe not the best route overall.',
    code:['here ← Home;  route ← [Home]','while some places are still unvisited:','    measure the distance from here to every unvisited place','    go to the NEAREST one;  add it to the route','drive back Home  (the closing leg)','return route'],
    notes:['From where you are, always pick the closest unvisited place. About n steps × up to n comparisons → O(n²) work.',
      'It never reconsiders a choice and never looks ahead, so it can finish far from Home and pay for it on the closing leg.',
      'No guarantee: on typical maps it is often 10–25% worse than optimal, and on tricky maps much worse. Challenge: can the class draw a map where Greedy is terrible?',
      'Very useful as a fast first guess, and as the starting route for improvement methods such as 2-opt (swap two edges if it helps).']},
  dp:{name:'Dynamic Programming (Held–Karp)',who:'Mummy',role:'mom',col:'#7c3aed',
    quote:'Let’s remember the best way to reach each group of places, so we never calculate the same thing twice.',
    analogy:'📔 Like Mummy’s diary of shortcuts: write each small answer down once, then reuse it.',
    code:['for each place j:   C({j}, j) ← d(Home, j)','for group size s ← 2 … all stops:','    for each group S of size s, each last place j in S:','        C(S, j) ← min over k in S−{j} of C(S−{j}, k) + d(k, j);  parent ← best k','best ← min over j of  C(All, j) + d(j, Home)','while the group is not empty:   k ← parent(S, j)','    draw edge k → j;   S ← S − {j};   j ← k'],
    notes:['State C(S, j) = the shortest way to start at Home, visit every place in group S exactly once, and finish at j.',
      'Recurrence: C(S, j) = min over k in S−{j} of C(S−{j}, k) + d(k, j). Small groups are filled first, so every answer we need is already in the table (memoisation).',
      'About n·2ⁿ⁻¹ states, each needing up to n comparisons → O(n²·2ⁿ). Still exponential, but hugely better than n!: for 15 places ≈ 7 million steps instead of 43 billion tours.',
      'Each cell also stores a parent pointer (who came just before). Walking those pointers backwards from the best final cell rebuilds the route.']},
  cmp:{notes:['Both exact methods (Brute Force and DP) must give the same km — that is how we check our code.',
      'The trade-off is accuracy vs speed: Greedy is instant but can be wrong; exact methods are always right but their work explodes as n grows.',
      'Read the growth chart: Brute Force crosses the “1 second” line first; DP survives to about 20 places; Greedy handles thousands.',
      'Real navigation and delivery apps use fast heuristics plus improvement steps for many stops, and exact methods (DP, integer programming) for small, high-value problems.']}
};
const XP_EDGE={
  'bf-cur':{c:'#2563eb',w:6},'bf-best':{c:'#f59e0b',w:16,o:.5},
  'g-cand':{c:'#64748b',w:3.5,d:'9 9'},'g-near':{c:'#ea580c',w:8,d:'16 9'},'g-path':{c:'#ea580c',w:7},'g-trap':{c:'#dc2626',w:9,d:'16 9'},
  'dp-base':{c:'#a78bfa',w:4,d:'9 8'},'dp-cand':{c:'#a78bfa',w:4,d:'9 8'},'dp-path':{c:'#7c3aed',w:7},'dp-win':{c:'#6d28d9',w:9},
  'opt':{c:'#15803d',w:8},'sh':{c:'#94a3b8',w:6},'dg':{c:'#ea580c',w:10,d:'18 10'},'do':{c:'#7c3aed',w:10}
};
const XP_W=1000,XP_H=620;

function xpShortNames(nodes){
  const GENERIC=new Set(['india','marine','old','city','lake','sri','the','new','royal','grand','red','great','fort']);
  const first=nodes.map((nd,i)=>{
    if(i===0)return'Home';
    const w=nd.name.replace(/[’']s\b/g,'').split(/[\s,&–-]+/).filter(Boolean);
    return(w[0]&&w[0].length>=5&&!GENERIC.has(w[0].toLowerCase()))?w[0]:w.slice(0,2).join(' ');
  });
  const cnt={};first.forEach(f=>{cnt[f]=(cnt[f]||0)+1});
  return nodes.map((nd,i)=>i===0?'Home':cnt[first[i]]>1?nd.name.split(/\s+/).slice(0,2).join(' '):first[i]);
}
/* True relative positions, then gently pushed apart so close attractions stay readable (not to scale). */
function xpLayout(nodes){
  const L=90,R=910,T=150,B=545;
  const lat0=nodes.reduce((s,p)=>s+p.lat,0)/nodes.length,kx=Math.cos(lat0*Math.PI/180);
  const xs=nodes.map(p=>p.lon*kx),ys=nodes.map(p=>-p.lat);
  const mnX=Math.min(...xs),mxX=Math.max(...xs),mnY=Math.min(...ys),mxY=Math.max(...ys);
  const sp=Math.max(mxX-mnX,1e-5),sq=Math.max(mxY-mnY,1e-5),sc=Math.min((R-L)/sp,(B-T)/sq);
  const ox=L+((R-L)-sp*sc)/2,oy=T+((B-T)-sq*sc)/2;
  const P=nodes.map((_,i)=>[ox+(xs[i]-mnX)*sc,oy+(ys[i]-mnY)*sc]),O=P.map(p=>[...p]);
  const minD=nodes.length>9?118:nodes.length>7?136:164;
  for(let it=0;it<240;it++){
    for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){
      let dx=P[j][0]-P[i][0],dy=P[j][1]-P[i][1],d=Math.hypot(dx,dy);
      if(d<1e-6){const a=(i*2.399+j);dx=Math.cos(a);dy=Math.sin(a);d=1}
      if(d<minD){const push=(minD-d)/2,ux=dx/d,uy=dy/d;P[i][0]-=ux*push;P[i][1]-=uy*push;P[j][0]+=ux*push;P[j][1]+=uy*push}
    }
    for(let i=0;i<P.length;i++){
      P[i][0]+=(O[i][0]-P[i][0])*.015;P[i][1]+=(O[i][1]-P[i][1])*.015;
      P[i][0]=Math.max(L,Math.min(R,P[i][0]));P[i][1]=Math.max(T,Math.min(B,P[i][1]));
    }
  }
  return P;
}
function xpPrepare(nodes){
  const M=buildDistMatrix(nodes),n=nodes.length,m=n-1;
  return{nodes,M,n,m,short:xpShortNames(nodes),letters:nodes.map((_,i)=>i===0?'H':String.fromCharCode(64+i)),pos:xpLayout(nodes),cmp:runAllAlgorithms(nodes,M)};
}
const xpRouteNames=(D,t)=>t.concat(t[0]).map(i=>esc(D.short[i])).join(' → ');
const xpRouteLetters=(D,t)=>t.concat(t[0]).map(i=>D.letters[i]).join('→');
function xpTourEdges(t,cls,open=false){const E=[],end=t.length-(open?1:0);for(let i=0;i<end;i++)E.push({a:t[i],b:t[(i+1)%t.length],cls,arrow:true});return E}
function xpSet(D,S){return'{'+bitsOf(S,D.m).map(j=>esc(D.short[j+1])).join(', ')+'}'}

/* Map drawing for one step: edges (with km labels), nodes (Home + lettered stops), legend. */
function xpMapInner(D,spec,o={}){
  const P=D.pos,R=26,labs=[];let bg='',E='',N='',Lb='',leg='';
  if(!o.mini){
    bg=`<rect width="${XP_W}" height="${XP_H}" fill="#f5f9fd"/>`;
    for(let x=50;x<XP_W;x+=50)bg+=`<line x1="${x}" y1="0" x2="${x}" y2="${XP_H}" stroke="#e2e8f0" stroke-width="1"/>`;
    for(let y=50;y<XP_H;y+=50)bg+=`<line x1="0" y1="${y}" x2="${XP_W}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`;
    bg+=`<g transform="translate(962,40)"><circle r="21" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><path d="M0,-15 L6,4 L0,0 L-6,4 Z" fill="#dc2626"/><text y="17" text-anchor="middle" font-size="13" font-weight="800" fill="#475569">N</text></g>`
      +`<text x="928" y="30" text-anchor="end" font-size="17" font-weight="600" fill="#64748b">Not to scale · km = estimated road distance</text>`;
  }
  (spec.edges||[]).forEach(e=>{
    const st=XP_EDGE[e.cls]||XP_EDGE.sh,[x1,y1]=P[e.a],[x2,y2]=P[e.b];
    const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
    const sx=x1+ux*R,sy=y1+uy*R,ex=x2-ux*R,ey=y2-uy*R,dash=st.d?` stroke-dasharray="${st.d}"`:'';
    const ln=(col,w,op,da)=>`<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"${da}/>`;
    if(!st.o&&!st.d)E+=ln('#0f172a',st.w+4,.55,'');
    E+=ln(o.col&&e.cls!=='sh'?o.col:st.c,st.w,st.o||1,dash);
    if(e.arrow&&!st.o){
      const t=.6,ax=sx+(ex-sx)*t,ay=sy+(ey-sy)*t,ang=Math.atan2(dy,dx)*180/Math.PI,k=st.w*1.15+7;
      E+=`<polygon points="${k.toFixed(1)},0 ${(-k*.8).toFixed(1)},${(k*.75).toFixed(1)} ${(-k*.35).toFixed(1)},0 ${(-k*.8).toFixed(1)},${(-k*.75).toFixed(1)}" transform="translate(${ax.toFixed(1)},${ay.toFixed(1)}) rotate(${ang.toFixed(1)})" fill="${o.col||st.c}" stroke="#0f172a" stroke-width="2"/>`;
    }
    if(e.label&&!o.mini)labs.push({sx,sy,ex,ey,ux,uy,txt:e.label,col:st.c});
  });
  // Place km labels: try spots along / beside each edge, avoiding nodes, place names and earlier labels.
  if(labs.length){
    const obs=[];
    D.nodes.forEach((nd,i)=>{const[x,y]=P[i],nw=D.short[i].length*11.5+8;obs.push([x-R-6,y-R-6,x+R+6,y+R+6],[x-nw/2,y+R+6,x+nw/2,y+R+34])});
    if(spec.legend)obs.push([14,14,314,30+spec.legend.length*30]);
    const ovl=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
    labs.forEach(l=>{
      const w=l.txt.length*10.6+22,hh=17;let best=null;
      for(const t of[.5,.4,.6,.3,.7,.22,.78])for(const off of[0,26,-26,46,-46]){
        const cx=l.sx+(l.ex-l.sx)*t-l.uy*off,cy=l.sy+(l.ey-l.sy)*t+l.ux*off,r=[cx-w/2,cy-hh,cx+w/2,cy+hh];
        let sc=obs.reduce((s,b)=>s+ovl(r,b),0)+Math.abs(off)*3+Math.abs(t-.5)*120;
        if(r[0]<4||r[2]>XP_W-4||r[1]<4||r[3]>XP_H-4)sc+=1e5;
        if(!best||sc<best.sc)best={sc,cx,cy,r};
      }
      obs.push(best.r);
      Lb+=`<g transform="translate(${best.cx.toFixed(1)},${best.cy.toFixed(1)})"><rect x="${(-w/2).toFixed(1)}" y="-17" width="${w.toFixed(1)}" height="34" rx="17" fill="#fff" stroke="${l.col}" stroke-width="3"/><text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="#0f172a">${esc(l.txt)}</text></g>`;
    });
  }
  D.nodes.forEach((nd,i)=>{
    const[x,y]=P[i],cls=(spec.nodes&&spec.nodes[i])||'';
    const fill=i===0?'#dc2626':cls==='j'?'#7c3aed':cls==='pick'?'#ea580c':cls==='done'?'#fed7aa':cls==='in'?'#ede9fe':cls==='cur'?'#fde047':'#fff';
    const txtC=(i===0||cls==='j'||cls==='pick')?'#fff':'#0f172a';
    if(cls==='cur')N+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R+9}" fill="none" stroke="#facc15" stroke-width="7"/>`;
    if(cls==='in'||cls==='j')N+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R+7}" fill="none" stroke="#7c3aed" stroke-width="4" stroke-dasharray="6 4"/>`;
    N+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i===0?R+3:R}" fill="${fill}" stroke="#0f172a" stroke-width="3.5"/>`
      +`<text x="${x.toFixed(1)}" y="${(y+8).toFixed(1)}" text-anchor="middle" font-size="23" font-weight="800" fill="${txtC}">${D.letters[i]}</text>`;
    if(!o.mini)N+=`<text x="${x.toFixed(1)}" y="${(y+R+27).toFixed(1)}" text-anchor="middle" font-size="21" font-weight="800" fill="#0f172a" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${esc(D.short[i])}</text>`;
  });
  if(spec.legend&&!o.mini){
    const items=spec.legend,h=items.length*30+16;
    leg=`<g transform="translate(14,14)"><rect width="300" height="${h}" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="2" opacity=".95"/>`
      +items.map((it,k)=>`<line x1="14" x2="52" y1="${24+k*30}" y2="${24+k*30}" stroke="${it.c}" stroke-width="7" stroke-linecap="round"${it.d?' stroke-dasharray="9 7"':''}/><text x="62" y="${30+k*30}" font-size="18" font-weight="700" fill="#0f172a">${esc(it.l)}</text>`).join('')+'</g>';
  }
  return bg+E+N+Lb+leg;
}
const xpMiniMap=(D,tour,cls)=>`<svg viewBox="0 0 ${XP_W} ${XP_H}" aria-hidden="true"><rect width="${XP_W}" height="${XP_H}" fill="#f8fbff"/>${xpMapInner(D,{edges:xpTourEdges(tour,cls)},{mini:true})}</svg>`;

// --- Frame builders: each frame = {line, say, map, counters, widget data, why?, dt}. Pseudo-code line always changes between frames.
function xpBuildBF(D,quick){
  const F=[],{M,m,n}=D,total=m>=2?FACT(m)/2:1;
  const legend=[{c:'#2563eb',l:'Route being checked'},{c:'#f59e0b',l:'Best so far'}];
  const ctr=(checked,best,cur)=>[['Tours checked',`${fmtCount(checked)} / ${fmtCount(total)}`],['Best so far',best===Infinity?'∞':best.toFixed(1)+' km'],['This tour',cur==null?'–':cur.toFixed(1)+' km'],['(n−1)!/2',`${m}!/2 = ${fmtCount(total)}`]];
  const tours=[];
  if(m===1)tours.push({t:[0,1],c:Math.round(2*M[0][1]*10)/10});
  else{
    const used=new Uint8Array(m+1),path=[];
    (function rec(prev,cum){
      if(path.length===m){if(path[0]<path[m-1])tours.push({t:[0,...path],c:Math.round((cum+M[prev][0])*10)/10});return}
      for(let x=1;x<=m;x++){if(used[x])continue;used[x]=1;path.push(x);rec(x,cum+M[prev][x]);path.pop();used[x]=0}
    })(0,0);
  }
  let best=Infinity,bi=-1;const isNew=[],bestBefore=[];
  tours.forEach((T,i)=>{bestBefore.push(bi);if(T.c<best-1e-9){best=T.c;bi=i;isNew.push(true)}else isNew.push(false)});
  const show=new Set([0,tours.length-1]);
  if(!quick){
    if(tours.length<=120)tours.forEach((_,i)=>show.add(i));
    else{const st=Math.ceil(tours.length/70);tours.forEach((_,i)=>{if(i%st===0||isNew[i])show.add(i)})}
  }else{
    const nb=tours.map((_,i)=>i).filter(i=>isNew[i]);
    (nb.length>7?[...nb.slice(0,3),...nb.slice(-4)]:nb).forEach(i=>show.add(i));
    const nonB=tours.map((_,i)=>i).filter(i=>!isNew[i]);
    if(nonB.length){show.add(nonB[0]);show.add(nonB[Math.floor(nonB.length/2)])}
  }
  const order=[...show].sort((a,b)=>a-b),sampled=order.length<tours.length;
  F.push({line:1,say:`Papa writes <b>best = ∞</b> (infinity) at the top of the page — any real route will beat it! There are <b>${fmtCount(total)}</b> different round trip${total>1?'s':''} to check.`,
    map:{edges:[],legend,nodes:{0:'cur'}},counters:ctr(0,Infinity,null),ticker:[],dt:2000});
  let ticker=[],prevShown=-1,gapWhy=false;
  order.forEach((i,k)=>{
    const T=tours[i],bb=bestBefore[i],prevC=bb>=0?tours[bb].c:Infinity;
    const bestE=bb>=0?xpTourEdges(tours[bb].t,'bf-best'):[];
    let why=null;
    if(k===0)why={role:'girl',who:'Diya',q:'Papa, why check EVERY order?',a:'Because it’s the only way to be 100% sure we found the shortest one!'};
    else if(!quick&&sampled&&!gapWhy&&i-prevShown>1){gapWhy=true;why={role:'boy',who:'Aarav',q:'Why did the counter jump?',a:`There are too many routes to draw one by one — but the computer still measured every single one of the ${fmtCount(total)}.`}}
    F.push({line:3,say:`Order #${fmtCount(i+1)}: ${xpRouteNames(D,T.t)}<span class="xp-sum">${xpLegsSum(D,T.t)} = <b>${T.c.toFixed(1)} km</b></span>`,
      map:{edges:[...bestE,...xpTourEdges(T.t,'bf-cur')],legend},counters:ctr(i+1,prevC,T.c),ticker:ticker.slice(),dt:quick?1500:750,why});
    ticker=[{n:i+1,r:xpRouteLetters(D,T.t),c:T.c,best:isNew[i]},...ticker].slice(0,8);
    F.push({line:isNew[i]?5:4,
      say:isNew[i]?`${T.c.toFixed(1)} km is shorter than ${prevC===Infinity?'∞':prevC.toFixed(1)+' km'} → <b>new best!</b> Papa circles it ⭐`:`${T.c.toFixed(1)} km is not shorter than ${prevC.toFixed(1)} km → cross it out ✗`,
      map:{edges:isNew[i]?xpTourEdges(T.t,'bf-best').concat(xpTourEdges(T.t,'bf-cur')):[...bestE,...xpTourEdges(T.t,'bf-cur')],legend},
      counters:ctr(i+1,isNew[i]?T.c:prevC,T.c),ticker:ticker.slice(),dt:isNew[i]?(quick?1700:1100):(quick?1300:650)});
    prevShown=i;
  });
  const bt=tours[bi];
  F.push({line:6,say:`All ${fmtCount(total)} round trips checked ✔ The shortest is <b>${bt.c.toFixed(1)} km</b>: ${xpRouteNames(D,bt.t)}`,
    map:{edges:xpTourEdges(bt.t,'opt'),legend:[{c:'#15803d',l:'Shortest route found'}]},counters:ctr(total,bt.c,null),ticker:ticker.slice(),dt:2400,result:bt.c,
    why:{role:'boy',who:'Aarav',q:'Then why not always use Brute Force?',a:`It explodes! With 15 places there are ${fmtCount(FACT(14)/2)} round trips — that would take ages.`}});
  return F;
}
function xpLegsSum(D,t){const p=[];for(let i=0;i<t.length;i++)p.push(D.M[t[i]][t[(i+1)%t.length]].toFixed(1));return p.join(' + ')}

function xpBuildGreedy(D,quick){
  const F=[],{M,m}=D;
  const legend=[{c:'#64748b',l:'Distances measured',d:1},{c:'#ea580c',l:'Greedy’s route'},{c:'#dc2626',l:'Expensive drive home',d:1}];
  let here=0,km=0,comps=0;const route=[0],unvis=[],legs=[];for(let i=1;i<=m;i++)unvis.push(i);
  const pathE=()=>xpTourEdges(route,'g-path',true);
  const doneN=()=>{const o={};route.forEach(i=>{if(i)o[i]='done'});o[here]='cur';return o};
  const ctr=()=>[['Step',`${route.length-1} / ${m}`],['Km so far',`${km.toFixed(1)} km`],['Distances compared',fmtCount(comps)],['Places left',String(unvis.length)]];
  F.push({line:1,say:`Aarav starts at <b>Home</b>. His rule: always drive to the <b>nearest</b> place we haven’t visited yet.`,map:{edges:[],legend,nodes:{0:'cur'}},counters:ctr(),dt:1800});
  for(let step=1;step<=m;step++){
    if(!quick)F.push({line:2,say:`${unvis.length} place${unvis.length>1?'s are':' is'} still unvisited, so we keep going.`,map:{edges:pathE(),legend,nodes:doneN()},counters:ctr(),dt:800});
    const cands=unvis.map(u=>({to:u,km:M[here][u]})).sort((a,b)=>a.km-b.km||a.to-b.to);
    comps+=cands.length;
    F.push({line:3,from:here,cands,pick:null,say:`From <b>${esc(D.short[here])}</b>, measure the distance to every unvisited place: ${cands.length} distance${cands.length>1?'s':''}.`,
      map:{edges:[...pathE(),...cands.map(c=>({a:here,b:c.to,cls:'g-cand',label:c.km.toFixed(1)+' km'}))],legend,nodes:doneN()},counters:ctr(),dt:1500,
      why:step===1?{role:'girl',who:'Diya',q:'Why only look at the nearest one?',a:'Greedy only thinks one step ahead. It’s quick and easy — no planning the whole trip!'}:null});
    const pk=cands[0],from=here;
    route.push(pk.to);km+=pk.km;legs.push(pk.km);unvis.splice(unvis.indexOf(pk.to),1);here=pk.to;
    F.push({line:4,from,cands,pick:pk.to,say:`The nearest is <b>${esc(D.short[pk.to])}</b> (${pk.km.toFixed(1)} km). Lock it in 🔒 and drive there.`,
      map:{edges:[...xpTourEdges(route.slice(0,-1),'g-path',true),{a:from,b:pk.to,cls:'g-near',arrow:true,label:pk.km.toFixed(1)+' km'},...cands.slice(1).map(c=>({a:from,b:c.to,cls:'g-cand'}))],legend,nodes:doneN()},counters:ctr(),dt:1500});
  }
  if(!quick)F.push({line:2,say:'Every place is visited, so the loop ends.',map:{edges:pathE(),legend,nodes:doneN()},counters:ctr(),dt:900});
  const ret=M[here][0],maxLeg=legs.length?Math.max(...legs):0,avg=legs.length?legs.reduce((a,b)=>a+b,0)/legs.length:0;
  const long=m>=2&&(ret>=maxLeg||ret>1.4*avg);
  km+=ret;
  const total=Math.round(km*10)/10,opt=D.cmp.optCost,gap=Math.round((total-opt)*10)/10,pct=opt>0?gap/opt*100:0;
  F.push({line:5,say:long?`Now drive back Home: <b class="xp-bad">${ret.toFixed(1)} km</b> — ${ret>=maxLeg?'the longest':'one of the longest'} drives of the trip! <b>Greedy never looks ahead, so the last leg can be expensive.</b>`:`Now drive back Home: ${ret.toFixed(1)} km. Greedy never looks ahead — this time the last leg happens to be short.`,
    map:{edges:[...pathE(),{a:here,b:0,cls:long?'g-trap':'g-path',arrow:true,label:ret.toFixed(1)+' km'}],legend,nodes:{...doneN(),0:'cur'}},counters:[['Step','closing leg'],['Total',`${total.toFixed(1)} km`],['Distances compared',fmtCount(comps)],['Closing leg',`${ret.toFixed(1)} km`]],dt:2200,
    why:{role:'girl',who:'Diya',q:'Why not just use greedy?',a:'Because nearest-first can trap you far from home!'}});
  F.push({line:6,say:gap>0.05?`Greedy’s route: ${xpRouteNames(D,route)} = <b>${total.toFixed(1)} km</b>. That’s ${gap.toFixed(1)} km (${pct.toFixed(0)}%) longer than the best route = <b>${fmINR(gap*RATES.localCabPerKm)}</b> extra cab fare.`:`Greedy’s route: ${xpRouteNames(D,route)} = <b>${total.toFixed(1)} km</b> — the same as the best route this time. Lucky! But Greedy can’t promise that.`,
    map:{edges:xpTourEdges(route,'g-path'),legend:[{c:'#ea580c',l:'Greedy’s full route'}]},counters:[['Total',`${total.toFixed(1)} km`],['Best possible',`${opt.toFixed(1)} km`],['Gap',gap>0.05?`+${pct.toFixed(1)}%`:'0%'],['Distances compared',fmtCount(comps)]],dt:2600,result:total,
    why:gap>0.05?{role:'boy',who:'Aarav',q:'So is Greedy bad?',a:'Not bad — super fast and often close. Maps apps use ideas like it for a quick first guess.'}:{role:'boy',who:'Aarav',q:'So Greedy was perfect?',a:'This time! Add or move a place and nearest-first can go wrong. It can’t promise the best.'}});
  return F;
}

function xpDpInfo(D){
  if(D.dpI)return D.dpI;
  const m=D.m,H=hkF(D.M,0),pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const masks=[];for(let S=1;S<H.F;S++)masks.push(S);
  masks.sort((a,b)=>pc(a)-pc(b)||a-b);
  const cells=[],cellIdx=new Map(),sizeStart=[];
  masks.forEach(S=>{const sz=pc(S);if(sizeStart[sz]==null)sizeStart[sz]=cells.length;for(let j=0;j<m;j++)if(S>>j&1){cellIdx.set(S*m+j,cells.length);cells.push({S,j,sz})}});
  const compsBefore=[0];cells.forEach((c,i)=>compsBefore.push(compsBefore[i]+Math.max(0,c.sz-1)));
  return(D.dpI={H,m,masks,cells,cellIdx,sizeStart,compsBefore,pc});
}
function xpSample(arr,k){if(arr.length<=k)return arr.slice();const out=[];for(let i=0;i<k;i++)out.push(arr[Math.round(i*(arr.length-1)/(k-1))]);return[...new Set(out)]}
function xpBuildDP(D,quick){
  const F=[],{M,m,n}=D;
  const I=xpDpInfo(D),{H,cells,cellIdx,sizeStart,compsBefore}=I,total=cells.length;
  const bfTours=m>=2?FACT(m)/2:1,bound=n*2**(n-1);
  const legend=[{c:'#a78bfa',l:'Options being compared',d:1},{c:'#7c3aed',l:'Best way into this group'},{c:'#15803d',l:'Final best route'}];
  const ctr=fill=>[['Cells filled',`${fmtCount(fill)} / ${fmtCount(total)}`],['Comparisons',fmtCount(compsBefore[Math.min(fill,total)])],['States n·2ⁿ⁻¹',`${n}·2${supNum(n-1)} = ${fmtCount(bound)}`],['Brute Force tours',fmtCount(bfTours)]];
  const sn=j=>esc(D.short[j+1]),V=(S,j)=>H.dp[S*m+j];
  const groupNodes=(S,j)=>{const o={0:''};bitsOf(S,m).forEach(b=>{o[b+1]='in'});if(j!=null)o[j+1]='j';return o};
  const All=H.F-1;
  F.push({line:1,fill:m,cur:null,
    say:`Mummy’s diary, first row: the cost of going from <b>Home</b> straight to each place. For example C(${xpSet(D,1)}, ${sn(0)}) = d(Home, ${sn(0)}) = <b>${M[0][1].toFixed(1)} km</b>.`,
    fx:{head:'C({j}, j) = d(Home, j)',rows:bitsOf(All,m).map(j=>({t:`C({${sn(j)}}, ${sn(j)})`,v:`${M[0][j+1].toFixed(1)} km`}))},
    map:{edges:bitsOf(All,m).map(j=>({a:0,b:j+1,cls:'dp-base',label:M[0][j+1].toFixed(1)+' km'})),legend,nodes:{0:'cur'}},counters:ctr(m),dt:2400});
  let firstWhy=true;
  for(let s=2;s<=m;s++){
    const start=sizeStart[s],end=s<m?sizeStart[s+1]:total,idxs=[];for(let i=start;i<end;i++)idxs.push(i);
    const groups=binom(m,s);
    F.push({line:2,fill:start,cur:null,sizeHi:s,say:`Now groups of <b>${s}</b> places: ${groups} group${groups>1?'s':''} × ${s} possible last places = <b>${end-start}</b> cells. Each one only needs answers already in the diary!`,
      map:{edges:[],legend},counters:ctr(start),dt:1600});
    const pick=quick?[idxs[0]]:(m<=5?idxs:xpSample(idxs,6));
    pick.forEach(ci=>{
      const{S,j}=cells[ci],prevS=S^(1<<j),ks=bitsOf(prevS,m),win=H.par[S*m+j];
      const rows=ks.map(k=>({k,t:`C(${xpSet(D,prevS)}, ${sn(k)}) + d(${sn(k)}, ${sn(j)})`,a:V(prevS,k),b:M[k+1][j+1]}));
      const head=`C(${xpSet(D,S)}, ${sn(j)}) = min over k of C(S−{${sn(j)}}, k) + d(k, ${sn(j)})`;
      const cand=ks.map(k=>({a:k+1,b:j+1,cls:'dp-cand',label:M[k+1][j+1].toFixed(1)+' km'}));
      F.push({line:3,fill:ci,cur:ci,sizeHi:s,say:`Group <b>${xpSet(D,S)}</b>, finishing at <b>${sn(j)}</b>. Which place should come just before ${sn(j)}? There ${ks.length===1?'is 1 option':`are ${ks.length} options`}.`,
        fx:{head,rows:rows.map(r=>({t:r.t,v:'?'}))},map:{edges:cand,legend,nodes:groupNodes(S,j)},counters:ctr(ci),dt:1200});
      const best=V(S,j),pathT=hkT(H,S,j),pe=xpTourEdges(pathT,'dp-path',true);
      pe[pe.length-1]={...pe[pe.length-1],cls:'dp-win',label:M[win+1][j+1].toFixed(1)+' km'};
      F.push({line:4,fill:ci+1,cur:ci,sizeHi:s,
        say:`C(${xpSet(D,S)}, ${sn(j)}) = min(${rows.map(r=>(r.a+r.b).toFixed(1)).join(', ')}) = <b>${best.toFixed(1)} km</b>, coming from <b>${sn(win)}</b>. Mummy writes it down, with a note: “${sn(win)} came just before.”`,
        fx:{head,rows:rows.map(r=>({t:r.t,v:`${r.a.toFixed(1)} + ${r.b.toFixed(1)} = ${(r.a+r.b).toFixed(1)}`,win:r.k===win})),res:`= ${best.toFixed(1)} km`},
        map:{edges:[...cand.filter(e=>e.a!==win+1).map(e=>({...e,label:null})),...pe],legend,nodes:groupNodes(S,j)},counters:ctr(ci+1),dt:1600,
        why:firstWhy?{role:'boy',who:'Aarav',q:'Mummy, why write everything in a table?',a:'So we never solve the same small puzzle twice — like my diary of shortcuts! Bigger groups just look up smaller answers.'}:null});
      firstWhy=false;
    });
  }
  const fin=bitsOf(All,m).map(j=>({j,a:V(All,j),b:M[j+1][0]}));
  let bj=fin[0].j,bv=Infinity;fin.forEach(r=>{if(r.a+r.b<bv){bv=r.a+r.b;bj=r.j}});
  const answer=Math.round(bv*10)/10;
  F.push({line:5,fill:total,cur:null,answer,
    say:`Every cell is filled! Last step: finish at each place and add the drive back Home. The smallest total is <b>${answer.toFixed(1)} km</b>, finishing at ${sn(bj)}.`,
    fx:{head:'best = min over j of C(All, j) + d(j, Home)',rows:fin.map(r=>({t:`C(All, ${sn(r.j)}) + d(${sn(r.j)}, Home)`,v:`${r.a.toFixed(1)} + ${r.b.toFixed(1)} = ${(r.a+r.b).toFixed(1)}`,win:r.j===bj})),res:`= ${answer.toFixed(1)} km`},
    map:{edges:fin.map(r=>({a:r.j+1,b:0,cls:r.j===bj?'dp-win':'dp-cand',arrow:r.j===bj,label:M[r.j+1][0].toFixed(1)+' km'})),legend,nodes:{0:'cur'}},counters:ctr(total),dt:2400,
    why:{role:'girl',who:'Diya',q:'Why add the drive home at the end?',a:'Because every trip has to finish back at Home — the table only counted the way out!'}});
  let S=All,j=bj;const drawn=[{a:bj+1,b:0,cls:'opt',arrow:true,label:M[bj+1][0].toFixed(1)+' km'}],bt=[cellIdx.get(All*m+bj)];
  F.push({line:6,fill:total,bt:bt.slice(),answer,say:`Now rebuild the route backwards. The best finish is <b>${sn(bj)}</b>, so the last drive is ${sn(bj)} → Home.`,
    map:{edges:[],legend,nodes:{[bj+1]:'cur'}},counters:ctr(total),dt:1700,
    why:{role:'boy',who:'Aarav',q:'How do we get the route back?',a:'Each cell remembers who came just before it — a “parent” note. We follow the notes backwards!'}});
  F.push({line:7,fill:total,bt:bt.slice(),answer,say:`Draw ${sn(bj)} → Home (${M[bj+1][0].toFixed(1)} km).`,map:{edges:drawn.slice(),legend,nodes:{[bj+1]:'cur'}},counters:ctr(total),dt:1100});
  for(let guard=0;guard<=m;guard++){
    const k=H.par[S*m+j];
    if(k<0){
      F.push({line:6,fill:total,bt:bt.slice(),answer,say:`C(${xpSet(D,S)}, ${sn(j)}) is in the first row: we came straight from <b>Home</b>.`,map:{edges:drawn.slice(),legend,nodes:{[j+1]:'cur',0:'cur'}},counters:ctr(total),dt:1300});
      drawn.push({a:0,b:j+1,cls:'opt',arrow:true,label:M[0][j+1].toFixed(1)+' km'});
      F.push({line:7,fill:total,bt:bt.slice(),answer,say:`Draw Home → ${sn(j)} (${M[0][j+1].toFixed(1)} km). The loop is complete!`,map:{edges:drawn.slice(),legend},counters:ctr(total),dt:1300});
      break;
    }
    F.push({line:6,fill:total,bt:bt.slice(),answer,say:`The note in C(${xpSet(D,S)}, ${sn(j)}) says the place before ${sn(j)} was <b>${sn(k)}</b>.`,map:{edges:drawn.slice(),legend,nodes:{[j+1]:'cur',[k+1]:'in'}},counters:ctr(total),dt:1300});
    drawn.push({a:k+1,b:j+1,cls:'opt',arrow:true,label:M[k+1][j+1].toFixed(1)+' km'});
    const jOld=j;S^=1<<j;j=k;bt.push(cellIdx.get(S*m+j));
    F.push({line:7,fill:total,bt:bt.slice(),answer,say:`Draw ${sn(k)} → ${sn(jOld)} (${M[k+1][jOld+1].toFixed(1)} km). Cross ${sn(jOld)} off the group and continue from ${sn(k)}.`,map:{edges:drawn.slice(),legend,nodes:{[k+1]:'cur'}},counters:ctr(total),dt:1100});
  }
  const optT=hkT(H,All,bj);
  F.push({line:5,fill:total,answer,result:answer,
    say:`Optimal route: ${xpRouteNames(D,optT)} = <b>${answer.toFixed(1)} km</b> — exactly what Brute Force found. `+(total<bfTours?`DP needed only ${fmtCount(total)} table cells instead of ${fmtCount(bfTours)} full routes.`:`For a small trip the work is similar (${fmtCount(total)} cells vs ${fmtCount(bfTours)} routes), but DP wins hugely as trips grow — see Compare!`),
    map:{edges:xpTourEdges(optT,'opt'),legend:[{c:'#15803d',l:'Optimal route'}]},counters:ctr(total),dt:2600});
  return F;
}

// --- Widgets (right panel)
function xpBfWidget(f){
  const D=XP.D,n=D.n,m=D.m,total=m>=2?FACT(m)/2:1,ops=measureOps();
  let rows=`<tr class="you"><td>${n} places</td><td>${fmtCount(total)}</td><td><div class="bar" style="width:${Math.max(3,Math.log10(total+1)/17*100).toFixed(1)}%"></div></td><td>${humanTime(total*n/ops)}</td></tr>`;
  for(let k=1;k<=XP.plusN;k++){const nn=n+k,t=FACT(nn-1)/2;rows+=`<tr><td>${nn} places</td><td>${t<1e15?fmtCount(t):t.toExponential(2)}</td><td><div class="bar" style="width:${Math.min(100,Math.log10(t+1)/17*100).toFixed(1)}%"></div></td><td>${humanTime(t*nn/ops)}</td></tr>`}
  return `<div class="xp-formula"><div class="xp-fx">(n − 1)! / 2</div><div>n = <b>${n}</b> places (Home + ${m} stop${m>1?'s':''})</div><div>= ${m}! / 2 = ${fmtCount(FACT(m))} / 2 = <b>${fmtCount(total)}</b> round trip${total>1?'s':''}</div></div>
    <div class="xp-plus"><button type="button" class="xp-btn" data-act="plus1" ${n+XP.plusN>=20?'disabled':''}>＋1 place</button>${XP.plusN?'<button type="button" class="xp-btn" data-act="plus0">Reset</button>':''}<span style="color:var(--mut)">How does the count explode?</span></div>
    <table class="xp-grow"><tr><td><b>Places</b></td><td><b>Round trips</b></td><td></td><td><b>Time here</b></td></tr>${rows}</table>
    <ol class="xp-ticker" aria-label="Recently checked tours">${(f.ticker||[]).map(t=>`<li class="${t.best?'best':''}"><span>#${fmtCount(t.n)}</span><code>${t.r}</code><b>${t.c.toFixed(1)} km</b>${t.best?'⭐':''}</li>`).join('')}</ol>`;
}
function xpGreedyWidget(f){
  const D=XP.D;if(!f.cands)return '';
  return `<table class="xp-cand"><caption>Distances from <b>${esc(D.short[f.from])}</b>, nearest first</caption><tr><th>Unvisited place</th><th>km</th><th></th></tr>${f.cands.map((c,i)=>{
    const isPick=f.pick!=null&&c.to===f.pick,near=f.pick==null&&i===0;
    return `<tr class="${isPick?'pick':near?'near':''}"><td><span class="xp-let">${D.letters[c.to]}</span> ${esc(D.short[c.to])}</td><td>${c.km.toFixed(1)}</td><td>${isPick?'🔒 nearest':near?'← nearest':''}</td></tr>`}).join('')}</table>`;
}
function xpDpWidget(f){
  const D=XP.D,I=xpDpInfo(D),{H,m,masks,cells,cellIdx,sizeStart,pc}=I,total=cells.length;
  let fx='';
  if(f.fx)fx=`<div class="xp-formula dp"><div class="xp-fx" style="font-size:18px">${f.fx.head}</div>${f.fx.rows.map(r=>`<div class="fx-row${r.win?' win':''}"><span>${r.t}</span><b>${r.v}</b></div>`).join('')}${f.fx.res?`<div class="fx-res">${f.fx.res}</div>`:''}</div>`;
  let tbl='';
  if(m<=5){
    let h=`<table class="xp-dp"><thead><tr><th>Group S ↓ · ends at j →</th>${bitsOf((1<<m)-1,m).map(j=>`<th>${esc(D.short[j+1])}</th>`).join('')}</tr></thead><tbody>`,last=0;
    masks.forEach(S=>{
      const sz=pc(S);
      if(sz!==last){last=sz;h+=`<tr class="sz"><td colspan="${m+1}">Groups of ${sz} · ${binom(m,sz)} group${binom(m,sz)>1?'s':''}</td></tr>`}
      h+=`<tr><th>${xpSet(D,S)}</th>${bitsOf((1<<m)-1,m).map(j=>{
        if(!(S>>j&1))return'<td class="na">·</td>';
        const ci=cellIdx.get(S*m+j),filled=ci<(f.fill||0),cur=ci===f.cur,bt=f.bt&&f.bt.includes(ci);
        return `<td class="${filled?'f':''}${cur?' cur':''}${bt?' bt':''}">${filled?H.dp[S*m+j].toFixed(1):cur?'?':''}</td>`;
      }).join('')}</tr>`;
    });
    tbl=`<div class="xp-dpwrap" id="xp-dpwrap">${h}</tbody></table></div>`;
  }else{
    let h=`<table class="xp-dp"><thead><tr><th>Group size</th><th>Groups</th><th>Cells</th><th>Filled</th></tr></thead><tbody>`;
    for(let s=1;s<=m;s++){
      const st=sizeStart[s],cnt=(s<m?sizeStart[s+1]:total)-st,fl=Math.max(0,Math.min(cnt,(f.fill||0)-st));
      h+=`<tr class="${f.sizeHi===s?'hi':''}"><th>${s} place${s>1?'s':''}</th><td>${fmtCount(binom(m,s))}</td><td>${fmtCount(cnt)}</td><td><div class="bar"><i style="width:${(fl/cnt*100).toFixed(1)}%"></i></div>${fmtCount(fl)}/${fmtCount(cnt)}</td></tr>`;
    }
    tbl=`<div class="xp-dpwrap" id="xp-dpwrap">${h}</tbody></table></div><div style="color:var(--mut)">With ${m} stops the full table has ${fmtCount(total)} cells, so it is shown grouped by size; the formula box shows the cell being filled.</div>`;
  }
  const ans=f.answer!=null?`<div class="xp-answer" id="xp-dp-final">Final cell: best round trip = ${f.answer.toFixed(1)} km</div>`:'';
  return fx+tbl+ans;
}

// --- Rendering & playback
function xpFramesFor(tab){
  const key=tab+'|'+XP.mode;
  if(!XP.frames[key]){
    const q=XP.mode==='quick';
    XP.frames[key]=tab==='bf'?xpBuildBF(XP.D,q):tab==='greedy'?xpBuildGreedy(XP.D,q):xpBuildDP(XP.D,q);
  }
  return XP.frames[key];
}
function xpWhyHtml(w){return `<div class="xp-av">${avatarSvg(w.role)}</div><div class="xp-why-b"><b>${esc(w.who)}: “${esc(w.q)}”</b><span>${esc(w.a)}</span></div>`}
function xpRender(){
  const F=xpFramesFor(XP.tab),f=F[XP.idx],D=XP.D,meta=XP_META[XP.tab];
  $('#xp-map').innerHTML=xpMapInner(D,f.map||{});
  $('#xp-say').innerHTML=f.say;
  $('#xp-code').innerHTML=meta.code.map((ln,i)=>`<div role="listitem" class="${f.line===i+1?'on':''}" data-ln="${i+1}"${f.line===i+1?' aria-current="step"':''}><span class="ln">${i+1}</span>${esc(ln)}</div>`).join('');
  $('#xp-counters').innerHTML=(f.counters||[]).map(([k,v])=>`<div class="xp-counter"><b>${v}</b><span>${esc(k)}</span></div>`).join('');
  const wHtml=XP.tab==='bf'?xpBfWidget(f):XP.tab==='greedy'?xpGreedyWidget(f):xpDpWidget(f),under=$('#xp-under');
  // Wide screens: the DP table sits under the map so formula, code and the current cell are visible together.
  const split=XP.tab==='dp'&&matchMedia('(min-width:821px)').matches&&wHtml.includes('id="xp-dpwrap"');
  if(split){
    const tmp=document.createElement('div');tmp.innerHTML=wHtml;
    const tw=tmp.querySelector('#xp-dpwrap'),note=tw.nextElementSibling&&!tw.nextElementSibling.id?tw.nextElementSibling:null;
    under.replaceChildren(tw);if(note)under.append(note);under.hidden=false;
    $('#xp-widget').replaceChildren(...tmp.childNodes);
  }else{under.hidden=true;under.replaceChildren();$('#xp-widget').innerHTML=wHtml}
  const wrap=$('#xp-dpwrap');
  if(wrap){const tgt=wrap.querySelector('td.cur')||[...wrap.querySelectorAll('td.bt')].pop()||wrap.querySelector('tr.hi');if(tgt){const row=tgt.closest('tr');wrap.scrollTop=Math.max(0,row.offsetTop-wrap.clientHeight/2)}}
  const w=$('#xp-why');
  if(f.why){w.innerHTML=xpWhyHtml(f.why);w.classList.add('show');
    // the child's question in their own voice, then the answer (no speaker shown) read by Mom
    if(XP.saidWhy!==f.why){XP.saidWhy=f.why;speakLines([[voiceKeyFor(f.why.who,'spk-'+f.why.role),f.why.q],['mom',f.why.a]])}
  }else w.classList.remove('show');
  $('#xp-step').textContent=`Step ${XP.idx+1} / ${F.length}`;
  $('#xp-prog').style.transform=`scaleX(${((XP.idx+1)/F.length).toFixed(4)})`;
  $('#xp-prev').disabled=XP.idx===0;$('#xp-next').disabled=XP.idx>=F.length-1;
  const nb=$('#xp-nextalgo'),end=XP.idx>=F.length-1;
  nb.hidden=!end;
  nb.textContent={bf:'Next: Greedy (Aarav’s way) ▶',greedy:'Next: DP (Mummy’s way) ▶',dp:'Compare all three 🏆 ▶'}[XP.tab];
}
function xpRenderSide(){
  const mt=XP_META[XP.tab];
  const intro=$('#xp-intro');intro.style.setProperty('--ac',mt.col);
  intro.innerHTML=`<div class="xp-av">${avatarSvg(mt.role)}</div><div><div class="xp-who" style="color:${mt.col}">${mt.who} · ${mt.name}</div><div class="xp-quote">“${esc(mt.quote)}”</div><div class="xp-analogy">${esc(mt.analogy)}</div></div>`;
  $('#xp-notes-list').innerHTML=mt.notes.map(t=>`<li>${esc(t)}</li>`).join('');
}
function xpSyncHead(){
  $$('.xp-tab').forEach(b=>{const on=b.dataset.xt===XP.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on))});
  $$('.xp-seg button').forEach(b=>b.classList.toggle('on',b.dataset.xm===XP.mode));
}
function xpSetTab(tab,play){
  xpPause();
  XP.tab=XP_META[tab]?tab:'bf';XP.idx=0;
  xpSyncHead();
  const isCmp=XP.tab==='cmp';
  $('#xp-main').hidden=isCmp;$('#xp-compare').hidden=!isCmp;$('#xp-ctrl').hidden=isCmp;
  if(isCmp){xpRenderCompare();$('#xp-compare').scrollTop=0;return}
  xpRenderSide();xpRender();
  if(play)xpPlay();
}
function xpSetMode(md){
  if(md!=='quick'&&md!=='detailed')return;
  XP.mode=md;xpSyncHead();
  if(XP.tab!=='cmp'){const was=XP.playing;xpPause();XP.idx=0;xpRender();if(was)xpPlay()}
}
function xpTick(){const f=xpFramesFor(XP.tab)[XP.idx];if(f)tone(420+f.line*70,.06,'triangle',.035)}
function xpSchedule(){
  clearTimeout(XP.timer);if(!XP.playing)return;
  const F=xpFramesFor(XP.tab),f=F[XP.idx];
  XP.timer=setTimeout(()=>{
    if(!XP.playing||APP.scene!==75)return;
    if(XP.idx<F.length-1){XP.idx++;xpRender();xpTick();xpSchedule()}else xpPause();
  },((f.dt||1300)+(f.why?2800:0))/XP.speed);
}
function xpPlay(){
  if(XP.tab==='cmp'||!XP.D)return;
  const F=xpFramesFor(XP.tab);
  if(XP.idx>=F.length-1){XP.idx=0;xpRender()}
  XP.playing=true;$('#xp-play').textContent='⏸ Pause';
  xpSchedule();
}
function xpPause(){XP.playing=false;clearTimeout(XP.timer);XP.timer=0;const b=$('#xp-play');if(b)b.textContent='▶ Play'}
function xpTogglePlay(){XP.playing?xpPause():xpPlay()}
function xpStep(d){
  if(XP.tab==='cmp'||!XP.D)return;
  xpPause();
  const F=xpFramesFor(XP.tab),ni=Math.max(0,Math.min(F.length-1,XP.idx+d));
  if(ni!==XP.idx){XP.idx=ni;xpRender();xpTick()}
}
function startExplain(tab,autoplay){XP.pendingTab=tab||'bf';XP.autoplay=!!autoplay;goScene(75)}
function xpEnter(){
  const nodes=getActiveNodes();
  if(nodes.length<2){goScene(7);return}
  if(!APP.plan)planCore(false);
  updateExplainMusic();
  XP.D=xpPrepare(nodes);XP.frames={};XP.plusN=0;
  xpSetTab(XP.pendingTab||'bf',XP.autoplay);
  XP.autoplay=false;
}

// --- Comparison (the climax)
function growthChartSvg(nUser,ops,o={}){
  const W=o.W||860,H=o.H||450,pL=86,pR=176,pT=24,pB=66,N0=3,N1=15,DEC=13;
  const X=n=>pL+(n-N0)/(N1-N0)*(W-pL-pR),Y=v=>pT+(1-Math.log10(Math.max(1,v))/DEC)*(H-pT-pB);
  const fns={bf:n=>FACT(n)/2,greedy:n=>n*n,dp:n=>n*n*2**n},cols={bf:'#2563eb',greedy:'#ea580c',dp:'#7c3aed'};
  const lbl={bf:'Brute Force n!/2',greedy:'Greedy n²',dp:'DP n²·2ⁿ'};
  const yo=Y(ops);let g='';
  g+=`<rect x="${pL}" y="${pT}" width="${W-pL-pR}" height="${Math.max(0,yo-pT).toFixed(1)}" fill="#fee2e2" opacity=".7"/>`;
  for(let p=0;p<=DEC;p++){const y=Y(10**p).toFixed(1);g+=`<line x1="${pL}" x2="${W-pR}" y1="${y}" y2="${y}" stroke="#e2e8f0" stroke-width="${p%3===0?1.8:.8}"/>`;if(p%3===0)g+=`<text x="${pL-10}" y="${(+y+6).toFixed(1)}" text-anchor="end" font-size="17" font-weight="700" fill="#475569">${['1','1K','1M','1B','1T'][p/3]}</text>`}
  for(let n=N0;n<=N1;n++)g+=`<text x="${X(n).toFixed(1)}" y="${H-pB+26}" text-anchor="middle" font-size="16" font-weight="700" fill="#475569">${n}</text>`;
  g+=`<text x="${((pL+W-pR)/2).toFixed(1)}" y="${H-10}" text-anchor="middle" font-size="17" font-weight="800" fill="#334155">n = number of places (Home + stops)</text>`;
  g+=`<text transform="translate(22,${((pT+H-pB)/2).toFixed(1)}) rotate(-90)" text-anchor="middle" font-size="17" font-weight="800" fill="#334155">work (steps, log scale)</text>`;
  g+=`<text x="${pL+10}" y="${pT+24}" font-size="17" font-weight="800" fill="#b91c1c">TOO SLOW: more than 1 second</text>`;
  g+=`<line x1="${pL}" x2="${W-pR}" y1="${yo.toFixed(1)}" y2="${yo.toFixed(1)}" stroke="#dc2626" stroke-width="3.5" stroke-dasharray="11 7"/><text x="${W-pR+8}" y="${(yo+6).toFixed(1)}" font-size="16" font-weight="800" fill="#b91c1c">≈ 1 second</text><text x="${W-pR+8}" y="${(yo+26).toFixed(1)}" font-size="14" font-weight="700" fill="#b91c1c">on this computer</text>`;
  if(nUser>=N0&&nUser<=N1){const x=X(nUser).toFixed(1);g+=`<line x1="${x}" x2="${x}" y1="${pT}" y2="${H-pB}" stroke="#0f172a" stroke-width="2.5" stroke-dasharray="4 5"/><rect x="${(+x-74).toFixed(1)}" y="${H-pB-36}" width="148" height="30" rx="15" fill="#0f172a"/><text x="${x}" y="${H-pB-15}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Your trip: n = ${nUser}</text>`}
  for(const k of['greedy','dp','bf']){
    const pts=[];for(let n=N0;n<=N1;n++)pts.push(`${X(n).toFixed(1)},${Y(fns[k](n)).toFixed(1)}`);
    g+=`<polyline points="${pts.join(' ')}" fill="none" stroke="${cols[k]}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
    g+=`<text x="${W-pR+8}" y="${(Math.max(pT+14,Y(fns[k](N1)))+6).toFixed(1)}" font-size="16" font-weight="800" fill="${cols[k]}">${lbl[k]}</text>`;
    if(nUser>=N0&&nUser<=N1)g+=`<circle cx="${X(nUser).toFixed(1)}" cy="${Y(fns[k](nUser)).toFixed(1)}" r="8" fill="${cols[k]}" stroke="#fff" stroke-width="3"/>`;
  }
  let nc=N0;while(nc<=N1&&fns.bf(nc)<=ops)nc++;
  if(nc<=N1){const x=X(nc),y=Y(fns.bf(nc));g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="none" stroke="#b91c1c" stroke-width="3.5"/><text x="${(x-18).toFixed(1)}" y="${(y+5).toFixed(1)}" text-anchor="end" font-size="16" font-weight="800" fill="#b91c1c">BF impossible from n = ${nc}</text>`}
  return `<svg ${o.attrs||''} viewBox="0 0 ${W} ${H}" role="img" aria-label="Growth chart: work needed by each method as the number of places grows" font-family="Inter,system-ui,Segoe UI,Arial,sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>${g}</svg>`;
}
function xpMaxN(f,ops){let n=2;while(n<200&&f(n+1)<=ops)n++;return n}
function xpWhenTable(){
  const ops=measureOps(),bfN=xpMaxN(n=>FACT(n)/2,ops),dpN=xpMaxN(n=>n*n*2**n,ops),gN=Math.floor(Math.sqrt(ops));
  const r=(h,a,b,c)=>`<tr><th>${h}</th><td>${a}</td><td>${b}</td><td>${c}</td></tr>`;
  return `<thead><tr><th></th><th>Brute Force</th><th>Greedy</th><th>Dynamic Programming</th></tr></thead><tbody>`
    +r('Accuracy','✓ Always the best route','✗ Usually close, sometimes far off','✓ Always the best route')
    +r('Speed','Explodes: (n−1)!/2 routes','Lightning fast: about n² steps','Medium: about n²·2ⁿ steps')
    +r('Max practical stops<br><small>(~1 s on this computer)</small>',`about ${bfN-1} stops`,`thousands (~${fmtCount(gN)})`,`about ${dpN-1} stops`)
    +r('Guarantee','Optimal','None','Optimal')
    +r('Real-life use','Tiny problems, and checking other methods (the answer key)','Quick estimates; a maps app’s first guess','Exact answers for small–medium trips: delivery rounds, school-bus stops')
    +'</tbody>';
}
function xpVerdictText(D){
  const c=D.cmp,n=D.n,g=c.greedy,opt=c.optCost,gap=Math.round((g.cost-opt)*10)/10,pct=opt>0?gap/opt*100:0,rs=Math.round(gap*RATES.localCabPerKm);
  const parts=[];
  if(c.bf)parts.push(`Brute Force checked <b>${fmtCount(c.bf.checked)}</b> tours`);
  if(c.dp)parts.push(`DP checked <b>${fmtCount(c.dp.states)}</b> states (at most n·2ⁿ⁻¹ = ${fmtCount(n*2**(n-1))})`);
  const exact=c.bf&&c.dp?'both found':'found';
  return `For your ${n} places (Home + ${n-1} stops): ${parts.join(', ')}, ${exact} <b>${opt.toFixed(1)} km</b>. `
    +(gap>0.05?`Greedy took ${fmtMs(g.ms)} but drove <b>${gap.toFixed(1)} km (${pct.toFixed(0)}%) more = ${fmINR(rs)} extra</b>.`:`Greedy took ${fmtMs(g.ms)} and got lucky: the same ${opt.toFixed(1)} km!`);
}
function xpCardHtml(D,key){
  const meta=ALGO_META[key],res=D.cmp[key],col=meta.col,opt=D.cmp.optCost;
  const name={bf:'Brute Force',greedy:'Greedy',dp:'Dynamic Programming'}[key];
  if(!res)return `<div class="xp-card" style="--ac:${col}"><h3>${name}</h3><p>Too many stops: ${fmtCount(FACT(D.m)/2)} tours. Capped at ${meta.maxStops} stops.</p></div>`;
  const gap=opt>0?(res.cost-opt)/opt*100:0,cls={bf:'bf-cur',greedy:'g-path',dp:'dp-path'}[key];
  return `<div class="xp-card" style="--ac:${col}">
    <h3><span>${name}</span><span class="badge ${res.opt?'yes':'no'}">${res.opt?'Optimal ✓':'Not optimal ✗'}</span></h3>
    ${xpMiniMap(D,res.tour,cls)}
    <div class="ord">${xpRouteNames(D,res.tour)}</div>
    <div class="xp-mets">
      <div><b>${res.cost.toFixed(1)} km</b><span>Distance</span></div>
      <div><b>${fmINR(res.localRs)}</b><span>Local cab cost</span></div>
      <div><b>${fmtMs(res.ms)}</b><span>Time taken</span></div>
      <div><b>${esc(res.work)}</b><span>Work done</span></div>
      <div><b>${meta.cx}</b><span>Complexity</span></div>
      <div><b>${gap>0.05?'+'+gap.toFixed(1)+'%':'0%'}</b><span>Gap vs optimal</span></div>
    </div></div>`;
}
function xpRenderCompare(){
  const D=XP.D,c=D.cmp,optRes=c.dp||c.bf;
  $('#xp-verdict').innerHTML='🏆 '+xpVerdictText(D);
  $('#xp-cards').innerHTML=['bf','greedy','dp'].map(k=>xpCardHtml(D,k)).join('');
  const d=routeDiff(D.nodes,D.M,c.greedy.tour,optRes.tour,i=>D.short[i]);
  $('#xp-diff-map').innerHTML=xpMapInner(D,{edges:[...d.shared.map(([a,b])=>({a,b,cls:'sh'})),...d.gOnly.map(([a,b])=>({a,b,cls:'dg',arrow:true,label:`Greedy ${D.M[a][b].toFixed(1)} km`})),...d.oOnly.map(([a,b])=>({a,b,cls:'do',arrow:true,label:`Optimal ${D.M[a][b].toFixed(1)} km`}))],
    legend:[{c:'#94a3b8',l:'Same in both routes'},{c:'#ea580c',l:'Only in Greedy',d:1},{c:'#7c3aed',l:'Only in optimal'}]});
  $('#xp-diff-list').innerHTML=d.same?'<li>🍀 No difference: Greedy found the optimal route this time!</li>':d.sentences.map(t=>`<li>${t}</li>`).join('');
  const ops=measureOps();
  $('#xp-chart').innerHTML=growthChartSvg(D.n,ops);
  let nc=3;while(nc<=40&&FACT(nc)/2<=ops)nc++;
  $('#xp-chart-note').innerHTML=`The red line is measured live: this computer did about <b>${fmtBig(ops)}</b> simple steps in one second. Brute Force crosses it at <b>n = ${nc}</b> places; DP stays below it until about n = ${xpMaxN(n=>n*n*2**n,ops)+1}.`;
  $('#xp-when').innerHTML=xpWhenTable();
  $('#xp-cmp-notes-list').innerHTML=XP_META.cmp.notes.map(t=>`<li>${esc(t)}</li>`).join('');
}
/* "Download comparison as image": one SVG (cards + chart + verdict) rasterised to PNG for slides. */
function xpWrap(text,max){const w=String(text).split(/\s+/),out=[];let cur='';w.forEach(x=>{if((cur+' '+x).trim().length>max){out.push(cur.trim());cur=x}else cur+=' '+x});if(cur.trim())out.push(cur.trim());return out}
function xpExportSvg(){
  const D=XP.D,c=D.cmp,W=1600,H=1000,optRes=c.dp||c.bf;
  const plain=h=>plainText(h);
  let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Inter,Segoe UI,Arial,sans-serif"><rect width="${W}" height="${H}" fill="#f8fafc"/>`;
  s+=`<text x="40" y="58" font-size="34" font-weight="800" fill="#1e3a5f">Which route method wins? ${esc(APP.homeCity.name)} to ${esc(APP.place.name)}, ${D.m} stops</text>`;
  xpWrap(plain(xpVerdictText(D)),128).forEach((ln,i)=>{s+=`<text x="40" y="${98+i*28}" font-size="21" font-weight="600" fill="#0f172a">${esc(ln)}</text>`});
  ['bf','greedy','dp'].forEach((k,i)=>{
    const res=c[k],meta=ALGO_META[k],x=40+i*515,y=170,name={bf:'Brute Force',greedy:'Greedy',dp:'Dynamic Programming'}[k];
    s+=`<rect x="${x}" y="${y}" width="495" height="400" rx="18" fill="#fff" stroke="${meta.col}" stroke-width="4"/><text x="${x+18}" y="${y+38}" font-size="26" font-weight="800" fill="${meta.col}">${name}</text>`;
    if(!res){s+=`<text x="${x+18}" y="${y+80}" font-size="20" fill="#334155">Too many stops to run</text>`;return}
    s+=`<text x="${x+477}" y="${y+38}" text-anchor="end" font-size="20" font-weight="800" fill="${res.opt?'#166534':'#991b1b'}">${res.opt?'Optimal':'Not optimal'}</text>`;
    s+=`<svg x="${x+18}" y="${y+52}" width="459" height="214" viewBox="0 0 ${XP_W} ${XP_H}"><rect width="${XP_W}" height="${XP_H}" fill="#f8fbff"/>${xpMapInner(D,{edges:xpTourEdges(res.tour,{bf:'bf-cur',greedy:'g-path',dp:'dp-path'}[k])},{mini:true})}</svg>`;
    const gap=c.optCost>0?(res.cost-c.optCost)/c.optCost*100:0;
    [[`${res.cost.toFixed(1)} km`,'distance'],[fmINR(res.localRs),'local cab'],[fmtMs(res.ms),'time'],[res.work,'work'],[meta.cx,'complexity'],[gap>0.05?'+'+gap.toFixed(1)+'%':'0%','gap vs optimal']].forEach(([v,l],q)=>{
      const cx=x+18+(q%2)*235,cy=y+300+Math.floor(q/2)*34;
      s+=`<text x="${cx}" y="${cy}" font-size="21" font-weight="800" fill="#0f172a">${esc(v)}<tspan font-size="16" font-weight="600" fill="#64748b"> ${l}</tspan></text>`;
    });
  });
  s+=growthChartSvg(D.n,measureOps(),{attrs:`x="40" y="590" width="860" height="390"`,W:860,H:450});
  s+=`<text x="940" y="625" font-size="24" font-weight="800" fill="#1e3a5f">Spot the difference (Greedy vs optimal)</text>`;
  const d=routeDiff(D.nodes,D.M,c.greedy.tour,optRes.tour,i=>D.short[i]);
  const lines=d.same?['No difference: Greedy found the optimal route this time.']:d.sentences.map(plain);
  let yy=662;lines.forEach(t=>xpWrap(t,52).forEach(ln=>{s+=`<text x="940" y="${yy}" font-size="19" fill="#334155">${esc(ln)}</text>`;yy+=27}));
  s+=`<text x="1560" y="980" text-anchor="end" font-size="14" fill="#94a3b8">Our Family Vacation Planner · distances are estimated road km</text></svg>`;
  return s;
}
function xpExportPng(){
  const btn=$('#xp-export');btn.disabled=true;
  const url=URL.createObjectURL(new Blob([xpExportSvg()],{type:'image/svg+xml;charset=utf-8'}));
  const img=new Image();
  const done=()=>{URL.revokeObjectURL(url);btn.disabled=false};
  img.onload=()=>{
    try{
      const cv=document.createElement('canvas');cv.width=3200;cv.height=2000;
      cv.getContext('2d').drawImage(img,0,0,3200,2000);
      cv.toBlob(b=>{
        done();if(!b)return;
        const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`route-comparison-${slug(APP.place.name)}.png`;
        document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
      },'image/png');
    }catch(e){done()}
  };
  img.onerror=done;
  img.src=url;
}

