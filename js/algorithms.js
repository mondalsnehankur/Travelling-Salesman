/* js/algorithms.js: TSP engine (Brute Force, Greedy, Held–Karp DP), cost matrix, intercity legs, budget.
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === ALGORITHMS (TSP ENGINE + INTERCITY + BUDGET) ===
// ============================================================================
const hv=(a,b)=>{
  const k=Math.PI/180,dLa=(b.lat-a.lat)*k,dLo=(b.lon-a.lon)*k;
  const u=Math.sin(dLa/2)**2+Math.cos(a.lat*k)*Math.cos(b.lat*k)*Math.sin(dLo/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,u)));
};
const LOCAL_ROAD_FACTOR=1.22;
function buildDistMatrix(nodes){
  const n=nodes.length;
  return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:Math.round(hv(nodes[i],nodes[j])*LOCAL_ROAD_FACTOR*10)/10));
}
const tourLen=(M,t)=>{let s=0;for(let i=0;i<t.length;i++)s+=M[t[i]][t[(i+1)%t.length]];return Math.round(s*10)/10};
const FACT=n=>{let f=1;for(let i=2;i<=n;i++)f*=i;return f};
const bigFactStr=n=>{let f=1n;for(let i=2n;i<=BigInt(n);i++)f*=i;return f<1000000000n?Number(f).toLocaleString('en-IN'):Number(f).toExponential(2)};

/* nnT: Nearest-Neighbour greedy heuristic in O(n²) time. */
function nnT(M,s=0){
  const t=[s],l=M.map((_,i)=>i).filter(i=>i!==s);
  while(l.length){
    const p=t[t.length-1];let bi=0;
    for(let i=1;i<l.length;i++)if(M[p][l[i]]<M[p][l[bi]])bi=i;
    t.push(l.splice(bi,1)[0]);
  }
  return t;
}

/* hkF & hk: Exact Held–Karp dynamic programming in O(n²·2ⁿ) time, O(n·2ⁿ) space. */
function hkF(M,s=0){
  const n=M.length,o=[...Array(n).keys()].filter(i=>i!==s),m=o.length,F=1<<m;
  const dp=new Float64Array(F*m).fill(Infinity),par=new Int8Array(F*m).fill(-1);
  for(let j=0;j<m;j++)dp[(1<<j)*m+j]=M[s][o[j]];
  for(let S=1;S<F;S++)for(let j=0;j<m;j++){
    if(!(S>>j&1))continue;
    const v=dp[S*m+j];if(v===Infinity)continue;
    for(let k=0;k<m;k++){
      if(S>>k&1)continue;
      const T=S|(1<<k),w=v+M[o[j]][o[k]];
      if(w<dp[T*m+k]){dp[T*m+k]=w;par[T*m+k]=j}
    }
  }
  return{M,s,o,m,F,dp,par};
}
const hkT=(H,S,j)=>{const t=[];while(j>=0){t.push(H.o[j]);const pj=H.par[S*H.m+j];S^=1<<j;j=pj}t.push(H.s);return t.reverse()};
const hkBest=(H,S)=>{let b=Infinity,bj=-1;for(let j=0;j<H.m;j++)if(S>>j&1){const w=H.dp[S*H.m+j]+H.M[H.o[j]][H.s];if(w<b){b=w;bj=j}}return[Math.round(b*10)/10,bj]};
function hk(M,s=0){if(M.length<2)return{c:0,t:[s],states:0};const H=hkF(M,s),[c,j]=hkBest(H,H.F-1);return{c,t:hkT(H,H.F-1,j),H,states:H.m*(1<<(H.m-1))}}

/* Exact Brute Force with branch-and-bound pruning for <= 9 stops (n <= 10 nodes). */
function bfSolve(M,s=0){
  const n=M.length,idx=M.map((_,i)=>i).filter(i=>i!==s),m=idx.length;
  const totalPerms=FACT(m),every=Math.max(1,Math.floor(totalPerms/36));
  const used=new Uint8Array(n),path=[s],samples=[],recs=[];
  used[s]=1;
  let bestC=Infinity,bestT=null,checked=0,pruned=0;
  function dfs(cur,cum){
    if(path.length===n){
      checked++;
      const tot=Math.round((cum+M[cur][s])*10)/10;
      if(tot<bestC-1e-9){bestC=tot;bestT=[...path];recs.push({tour:[...path],cost:tot,checked})}
      if(checked%every===0)samples.push({tour:[...path],cost:tot,checked});
      return;
    }
    for(const x of idx){
      if(used[x])continue;
      const nc=cum+M[cur][x];
      if(nc>=bestC-1e-9){pruned+=FACT(n-path.length-1);continue}
      used[x]=1;path.push(x);dfs(x,nc);path.pop();used[x]=0;
    }
  }
  dfs(s,0);
  if(!samples.length&&bestT)samples.push({tour:bestT,cost:bestC,checked});
  return{c:bestC,t:bestT,checked,pruned,totalPerms,samples,recs};
}

const ALGO_META={
  bf:{name:'Brute Force',short:'Brute Force',cx:'O(n!)',guaranteed:true,maxStops:9,col:'#2563eb'},
  greedy:{name:'Greedy (NN)',short:'Greedy',cx:'O(n²)',guaranteed:false,maxStops:999,col:'#ea580c'},
  dp:{name:'Dynamic Programming',short:'DP (Held–Karp)',cx:'O(n²·2ⁿ)',guaranteed:true,maxStops:15,col:'#7c3aed'}
};

function buildSolverFrames(M,algo,nodes){
  const n=nodes.length,m=n-1,frames=[];
  if(algo==='bf'){
    const res=bfSolve(M,0);
    const keepR=res.recs.length>6?res.recs.filter((_,i)=>i%Math.ceil(res.recs.length/5)===0||i===res.recs.length-1):res.recs;
    res.samples.slice(0,20).forEach(s=>frames.push({
      kind:'sample',tour:s.tour,cost:s.cost,dt:.06,
      pill:`Brute Force · Checking ${s.checked.toLocaleString('en-IN')} tours (${s.cost.toFixed(1)} km)`
    }));
    keepR.forEach(r=>frames.push({
      kind:'rec',tour:r.tour,cost:r.cost,dt:.32,
      pill:`⭐ New shortest tour: ${r.cost.toFixed(1)} km`
    }));
    return{frames,tour:res.t,cost:res.c};
  }
  if(algo==='greedy'){
    const path=[0],unvis=nodes.map((_,i)=>i).filter(i=>i!==0);
    let cum=0,maxLeg=0;
    for(let step=1;step<n;step++){
      const cur=path[path.length-1];
      const cands=unvis.map(u=>({to:u,cost:M[cur][u]})).sort((a,b)=>a.cost-b.cost);
      const pick=cands[0];if(pick.cost>maxLeg)maxLeg=pick.cost;
      frames.push({
        kind:'g_pick',path:[...path],from:cur,cands,pick:pick.to,pickCost:pick.cost,dt:.45,
        pill:`Greedy step ${step}/${m}: ${nodes[cur].name} → ${nodes[pick.to].name} (${pick.cost.toFixed(1)} km)`
      });
      path.push(pick.to);cum+=pick.cost;unvis.splice(unvis.indexOf(pick.to),1);
    }
    const last=path[path.length-1],ret=M[last][0],tot=Math.round((cum+ret)*10)/10;
    frames.push({
      kind:'g_close',tour:[...path],from:last,to:0,retCost:ret,isTrap:ret>=maxLeg,cost:tot,dt:.55,
      pill:`Greedy closing leg: ${ret.toFixed(1)} km · Total ${tot.toFixed(1)} km`
    });
    return{frames,tour:path,cost:tot};
  }
  const H=hkF(M,0),F=H.F,totStates=m*(1<<(m-1));
  const byK=Array.from({length:m+1},()=>({cnt:0,bestPerJ:Array.from({length:m},()=>({c:Infinity,S:0}))}));
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  for(let S=1;S<F;S++){
    const k=pop(S),bk=byK[k];
    for(let j=0;j<m;j++){if(!(S>>j&1))continue;bk.cnt++;const v=H.dp[S*m+j];if(v<bk.bestPerJ[j].c)bk.bestPerJ[j]={c:v,S}}
  }
  let cumSt=0;
  for(let k=1;k<=m;k++){
    cumSt+=byK[k].cnt;
    const samplePaths=[];
    byK[k].bestPerJ.forEach((bp,j)=>{if(bp.S)samplePaths.push(hkT(H,bp.S,j))});
    frames.push({
      kind:'dp_k',k,m,cumStates:cumSt,totalStates:totStates,samplePaths:samplePaths.slice(0,4),dt:.35,
      pill:`Held–Karp DP · Subsets size ${k}/${m}: ${cumSt.toLocaleString('en-IN')}/${totStates.toLocaleString('en-IN')} states`
    });
  }
  const[optC,bj]=hkBest(H,F-1),optT=hkT(H,F-1,bj);
  for(let e=1;e<=n;e++){
    frames.push({
      kind:'dp_bt',tour:optT,edgeCount:e,totalEdges:n,cost:optC,dt:.24,
      pill:`Backtracking optimal route: edge ${e}/${n} · ${optC.toFixed(1)} km`
    });
  }
  return{frames,tour:optT,cost:optC};
}

/* Pure Brute Force: measures EVERY distinct round trip ((n-1)!/2 of them, each loop counted once).
 * (bfSolve above adds branch-and-bound pruning and is used for the quick planner animation.) */
function bfPure(M,s=0){
  const n=M.length,idx=M.map((_,i)=>i).filter(i=>i!==s),m=idx.length;
  if(m===0)return{c:0,t:[s],checked:1};
  if(m===1)return{c:Math.round(2*M[s][idx[0]]*10)/10,t:[s,idx[0]],checked:1};
  const used=new Uint8Array(n),path=new Array(m);
  let best=Infinity,bestT=null,checked=0;
  (function rec(d,prev,cum){
    if(d===m){
      if(path[0]>path[m-1])return; // the same loop driven backwards: already counted
      checked++;
      const tot=cum+M[prev][s];
      if(tot<best-1e-9){best=tot;bestT=[s,...path]}
      return;
    }
    for(const x of idx){if(used[x])continue;used[x]=1;path[d]=x;rec(d+1,x,cum+M[prev][x]);used[x]=0}
  })(0,s,0);
  return{c:Math.round(best*10)/10,t:bestT,checked};
}
/* Average wall-clock time of fn: repeats tiny runs so sub-millisecond algorithms get a real number. */
function timeIt(fn){
  let r=fn();const t0=performance.now();let reps=0,el=0;
  do{r=fn();reps++;el=performance.now()-t0}while(el<4&&reps<400);
  return{r,ms:el/reps};
}
const fmtMs=ms=>ms<0.001?'< 0.001 ms':ms<1?ms.toFixed(3)+' ms':ms<100?ms.toFixed(1)+' ms':Math.round(ms).toLocaleString('en-US')+' ms';

function runAllAlgorithms(nodes,M){
  const k=nodes.length-1,out={};
  const pack=(algo,tour,cost,ms,extra)=>({algo,tour,ids:tour.map(i=>nodes[i].id),cost,localRs:Math.round(cost*RATES.localCabPerKm),ms,...extra});
  // Held-Karp DP
  if(k<=15){
    const{r,ms}=timeIt(()=>hk(M,0));
    out.dp=pack('dp',r.t,r.c,ms,{states:r.states,work:`${r.states.toLocaleString('en-US')} states`,opt:true});
  }
  // Brute Force (every distinct round trip)
  if(k<=9){
    const{r,ms}=timeIt(()=>bfPure(M,0));
    out.bf=pack('bf',r.t,r.c,ms,{checked:r.checked,work:`${r.checked.toLocaleString('en-US')} tours`,opt:true});
  }
  // Greedy nearest neighbour
  const{r:gt,ms:gms}=timeIt(()=>nnT(M,0)),gc=tourLen(M,gt);
  const optC=out.dp?out.dp.cost:(out.bf?out.bf.cost:gc);
  const comps=k*(k+1)/2;
  out.greedy=pack('greedy',gt,gc,gms,{comps,work:`${comps} comparisons`,opt:gc<=optC+1e-6});
  out.optCost=optC;
  return out;
}

// Intercity travel computation (straight-line * 1.3; <30 km = own city)
function computeIntercity(homeCity,destPlace,overrideMode,trainClass){
  const straightKm=hv(homeCity,destPlace.home);
  const sameCity=homeCity.name.toLowerCase()===destPlace.name.toLowerCase()||straightKm<30;
  const km=sameCity?0:Math.round(straightKm*RATES.intercityRoadFactor);
  const autoMode=sameCity?'none':km<300?'car':km<=1000?'train':'flight';
  const mode=sameCity?'none':(overrideMode||autoMode);
  const tClass=trainClass||'ac';
  let hrs=0,icon='🏡',label='Own city';
  if(mode==='car'){hrs=km/55;icon='🚗';label='Car'}
  else if(mode==='train'){hrs=km/65;icon='🚆';label=tClass==='ac'?'Train (AC)':'Train (Sleeper)'}
  else if(mode==='flight'){hrs=km/650+2.5;icon='✈️';label='Flight'}
  return{sameCity,straightKm:Math.round(straightKm),km,mode,autoMode,tClass,hrs:Math.round(hrs*10)/10,icon,label};
}

// Full Family Budget Computation
function computeBudget(plan,compare,homeCity,destPlace,ic){
  const adults=Math.max(1,Number(RATES.adults)||2);
  const kids=Math.max(0,Number(RATES.kids)||0);
  const ppl=adults+kids;
  const fareEq=adults+kids*0.5; // kids 50% on train/flight
  const totalHrs=plan.totalHrs;
  const tripDays=Math.max(1,Math.ceil(totalHrs/8));
  const nights=Math.max(1,Math.ceil(totalHrs/8)-1);

  // 1. Intercity round trip
  let icCost=0,icLabel='Own city (no intercity travel)';
  if(!ic.sameCity){
    const rtKm=ic.km*2;
    if(ic.mode==='train'){
      const rate=ic.tClass==='ac'?RATES.trainAcPerKm:RATES.trainSleeperPerKm;
      icCost=Math.round(rtKm*rate*fareEq);
      icLabel=`${ic.label} (${ppl} people, RT ${rtKm.toLocaleString('en-IN')} km)`;
    }else if(ic.mode==='flight'){
      icCost=Math.round(2*(RATES.flightBase+ic.km*RATES.flightPerKm)*fareEq);
      icLabel=`Flight (${ppl} people, RT ${rtKm.toLocaleString('en-IN')} km)`;
    }else{
      const driveDays=Math.max(2,Math.ceil(rtKm/450));
      icCost=Math.round(rtKm*RATES.carPerKm+driveDays*RATES.carDriverPerDay);
      icLabel=`Car + tolls (RT ${rtKm.toLocaleString('en-IN')} km, ${driveDays}d)`;
    }
  }
  // 2. Local cab travel
  const localCost=Math.round(plan.cost*RATES.localCabPerKm);
  // 3. Entry tickets
  const stops=plan.order.slice(1).map(i=>plan.nodes[i]);
  const ticketItems=stops.map(st=>({spot:st,cost:adults*(st.adult!=null?st.adult:RATES.defaultTicketAdult)+kids*(st.child!=null?st.child:RATES.defaultTicketChild)}));
  const ticketsCost=ticketItems.reduce((s,t)=>s+t.cost,0);
  // 4. Stay
  const stayCost=nights*RATES.roomPerNight;
  // 5. Food
  const foodCost=ppl*tripDays*RATES.foodPerPersonPerDay;

  const subtotal=icCost+localCost+ticketsCost+stayCost+foodCost;
  const buffer=Math.round(subtotal*RATES.bufferPct/100);
  const grandTotal=subtotal+buffer;

  // Greedy comparison margin note
  const optKm=compare?compare.optCost:plan.cost;
  const gKm=compare&&compare.greedy?compare.greedy.cost:plan.cost;
  const greedyKmDiff=Math.max(0,Math.round((gKm-optKm)*10)/10);
  const greedyExtraRs=Math.round(greedyKmDiff*RATES.localCabPerKm);

  const lines=[
    {key:'intercity',label:icLabel,cost:icCost},
    {key:'local',label:`Local cab (${plan.cost.toFixed(1)} km × ₹${RATES.localCabPerKm})`,cost:localCost},
    {key:'tickets',label:`Entry tickets (${stops.length} places)`,cost:ticketsCost},
    {key:'stay',label:`Hotel stay (${nights} night${nights>1?'s':''} × ${fmINR(RATES.roomPerNight)})`,cost:stayCost},
    {key:'food',label:`Food (${ppl} × ${tripDays} day${tripDays>1?'s':''} × ₹${RATES.foodPerPersonPerDay})`,cost:foodCost}
  ];

  // Choice 3A: Budget cap = round-up(intercity round-trip cost + ₹15,000 to ₹1,000)
  const hasCap=(typeof STORY!=='undefined'&&STORY.c3==='A');
  const budgetCap=hasCap?Math.ceil((icCost+15000)/1000)*1000:null;
  const remaining=hasCap?(budgetCap-grandTotal):null;
  const overCap=hasCap&&grandTotal>budgetCap;
  if(overCap){
    // Mark lines that push running total (with 10% buffer) over budget cap in red
    let run=0;
    const effFactor=1+RATES.bufferPct/100;
    lines.forEach(l=>{run+=l.cost;if(run*effFactor>budgetCap&&l.cost>0)l.over=true});
    if(!lines.some(l=>l.over)&&lines.length)lines[lines.length-1].over=true;
  }

  // Mom's one-click fix when over budget cap
  let momFix=null;
  if(overCap){
    if(!ic.sameCity&&ic.mode==='flight'){
      const rtKm=ic.km*2;
      const acCost=Math.round(rtKm*RATES.trainAcPerKm*fareEq);
      const rawSave=icCost-acCost;
      if(rawSave>0){
        const totalSave=Math.round(rawSave*(1+RATES.bufferPct/100));
        momFix={kind:'train',label:`Switch Flight → Train (AC) to save ~${fmINR(totalSave)}`,save:totalSave};
      }
    }
    if(!momFix&&stops.length>1){
      // Evaluate dropping each stop: find the costliest-per-km / highest-saving stop
      let bestDrop=null,bestSave=-1;
      for(const st of stops){
        const remStops=stops.filter(x=>x.id!==st.id);
        const subNodes=[plan.nodes[0],...remStops];
        const subM=buildDistMatrix(subNodes);
        const subRes=remStops.length<=15?hk(subM,0):{c:tourLen(subM,nnT(subM,0))};
        const subDriveH=subRes.c/34;
        const subSightH=remStops.reduce((s,nd)=>s+(nd.hours||1.5),0);
        const subTotH=Math.round((subDriveH+subSightH)*10)/10;
        const subDays=Math.max(1,Math.ceil(subTotH/8));
        const subNights=Math.max(1,Math.ceil(subTotH/8)-1);
        const subLocal=Math.round(subRes.c*RATES.localCabPerKm);
        const subTix=remStops.reduce((s,nd)=>s+adults*(nd.adult!=null?nd.adult:RATES.defaultTicketAdult)+kids*(nd.child!=null?nd.child:RATES.defaultTicketChild),0);
        const subStay=subNights*RATES.roomPerNight;
        const subFood=ppl*subDays*RATES.foodPerPersonPerDay;
        const subTot=icCost+subLocal+subTix+subStay+subFood;
        const subGrand=subTot+Math.round(subTot*RATES.bufferPct/100);
        const save=grandTotal-subGrand;
        const kmDrop=Math.max(0.1,plan.cost-subRes.c);
        const score=save*10+save/kmDrop;
        if(save>0&&score>bestSave){bestSave=score;bestDrop={stop:st,save,kmDrop:Math.round(kmDrop*10)/10}}
      }
      if(bestDrop){
        momFix={kind:'drop',stopId:bestDrop.stop.id,stopName:bestDrop.stop.name,save:bestDrop.save,label:`Drop “${bestDrop.stop.name}” to save ~${fmINR(bestDrop.save)}`};
      }
    }
    if(!momFix&&!ic.sameCity&&ic.mode==='train'&&ic.tClass==='ac'){
      const rtKm=ic.km*2;
      const slCost=Math.round(rtKm*RATES.trainSleeperPerKm*fareEq);
      const totalSave=Math.round((icCost-slCost)*(1+RATES.bufferPct/100));
      if(totalSave>0)momFix={kind:'sleeper',label:`Switch Train AC → Sleeper to save ~${fmINR(totalSave)}`,save:totalSave};
    }
  }

  return{
    adults,kids,ppl,tripDays,nights,
    lines,ticketItems,subtotal,buffer,grandTotal,greedyKmDiff,greedyExtraRs,
    hasCap,budgetCap,remaining,overCap,momFix
  };
}

