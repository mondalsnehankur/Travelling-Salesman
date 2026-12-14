/* ==========================================================================
   MOVIE MODE: the trip (intercity out → sightseeing → intercity back) as a
   cinematic travel sequence with a user-supplied background song.
   Loaded after the main inline script of index.html, so it can use its globals
   (APP, AUDIO, $, RM, charSvg, setOutfit, getPhoto, buildFamilyActivitySvg, …).
   Part 1: travel song + ambient beds + engine core. Part 2 (movie-shots.js):
   the shot library, chapters, credits and settings UI.
   ========================================================================== */
'use strict';

/* ---------- Preferences (movie mode ON by default) ---------- */
const MV_PREF_KEY='fv_movie_v1';
const MOVIE_PREFS=(()=>{let p={};try{p=JSON.parse(localStorage.getItem(MV_PREF_KEY)||'{}')||{}}catch(e){}return{enabled:p.enabled!==false,cues:p.cues&&typeof p.cues==='object'?p.cues:{}}})();
function saveMoviePrefs(){try{localStorage.setItem(MV_PREF_KEY,JSON.stringify(MOVIE_PREFS))}catch(e){}}
const mvId=id=>document.getElementById(id);
const SKIP={skip:true};

/* ==========================================================================
   TRAVEL SONG: the user's own short clip, used as cue-based theme music.
   Never looped: a cue plays one measured section of the clip once, then the
   procedural theme for the current context takes over with a 2 s crossfade.
   Source order: file picked in Settings > embedded copy (single-file build)
   > assets/music/<file> > procedural themes only. Never fetched from the network.
   Graph: <audio> → MediaElementSource → SONG.gain → limiter → makeup-undo
          → AUDIO.musicGain → duckGain (so volume, mute and ducking apply).
   ========================================================================== */
const SONG={
  status:'unknown',   // unknown | probing | ok | missing | error
  el:null,src:null,srcEl:null,gain:null,lim:null,an:null,url:null,
  source:null,        // picked | embedded | file
  picked:false,pickedName:'',pickedFile:null,probeP:null,graphOk:true,
  meas:null,measP:null,playing:false,cue:null,cueN:0,swell:1,creditsOn:false,
  watchIv:0,estIv:0,env:[],bpm:null,bpmSrc:null,phase:0,posWaiters:[],
  log:[],used:false
};
const CUE_DEFAULTS=[
  {moment:'departure',section:'full',fadeIn:1.5},
  {moment:'favourite',section:'peak',fadeIn:.8,swell:1.25},
  {moment:'homecoming',section:'full',backtime:true,fadeOut:3},
  {moment:'credits',section:'full',fadeIn:1}];
const CUE_LABEL={departure:'Departure: title card → first journey shots',favourite:'Favourite moment: loudest second on the slow-mo push-in',
  homecoming:'Homecoming: back-timed to end as the front door closes',credits:'End credits (▶ Roll credits)'};
const CUE_XFADE=2;            // s: cue ⇄ procedural theme crossfade
const LIMIT={thr:-3,ratio:12,attack:.002,release:.1};
function songCfg(){
  const t=(AUDIO.userTracks||[]).find(x=>x&&x.id==='travel')||{};
  const num=(v,d)=>(v==null||v===''||isNaN(+v))?d:+v;
  const sec=v=>Array.isArray(v)&&v.length===2&&v.every(x=>x!==null&&isFinite(+x))&&+v[1]>+v[0]?[+v[0],+v[1]]:null;
  const sections={};if(t.sections&&typeof t.sections==='object')for(const k in t.sections){const s=sec(t.sections[k]);if(s)sections[k]=s}
  return{id:'travel',file:t.file||'ilahi.mp3',title:t.title||'Ilahi',artist:t.artist||"(user's own copy)",
    gain:Math.max(.05,Math.min(1.5,num(t.gain,1))),bpm:t.bpm?num(t.bpm,null):null,beat0:num(t.beat0,0),
    sections,loudest:t.loudest==null?null:num(t.loudest,null),measured:t.measured||null,
    cues:(Array.isArray(t.cues)&&t.cues.length?t.cues:CUE_DEFAULTS).filter(c=>c&&CUE_LABEL[c.moment]),
    personal:t.personal!==false};
}
/* Effective numbers: a runtime measurement (picked file, or a song without sections in tracks.json) wins. */
function songParams(){
  const c=songCfg(),m=SONG.meas;
  const dur=SONG.el&&isFinite(SONG.el.duration)?SONG.el.duration:(m?m.dur:null);
  // a measured file (picked, or a different file than tracks.json describes) uses only its own sections;
  // a cue whose section it doesn't have falls back to `full` (cueSection)
  const S=m?{...m.sections}:{...c.sections};
  if(!S.full)S.full=[0,dur||30];
  if(!S.peak)S.peak=[S.full[0]+(S.full[1]-S.full[0])/2,S.full[1]];
  if(dur)for(const k in S)S[k]=[Math.max(0,Math.min(S[k][0],dur-.5)),Math.min(S[k][1],dur)];
  const loudest=m?m.loudest:(c.loudest!=null?c.loudest:S.peak[0]);
  return{gain:m?m.gain:c.gain,sections:S,loudest,dur,src:m?'measured now':'tracks.json'};
}
/* Only a relative path inside the app is accepted: the song is never fetched from the network. */
function songLocalUrl(file){
  const f=String(file||'').trim();
  if(!f||/^[a-z][a-z0-9+.-]*:/i.test(f)||f.startsWith('//')||f.includes('..'))return null;
  return f.includes('/')?f:'assets/music/'+f;
}
function slog(ev,extra){
  const e={ev,t:MV.t0?+((performance.now()-MV.t0)/1000).toFixed(2):null,
    pos:SONG.el&&!isNaN(SONG.el.currentTime)?+SONG.el.currentTime.toFixed(2):null,
    ctx:AUDIO.ctx?+AUDIO.ctx.currentTime.toFixed(2):null,...(extra||{})};
  SONG.log.push(e);if(SONG.log.length>400)SONG.log.shift();
  try{console.info('[travel-song] '+ev+' '+JSON.stringify(e))}catch(_){}
  return e;
}
function songDetach(){
  const el=SONG.el;if(!el)return;
  if(SONG.cue)songCueStop(.05,'detach',false);
  try{el.pause()}catch(e){}
  try{if(SONG.src)SONG.src.disconnect()}catch(e){}
  try{if(SONG.an)SONG.an.disconnect()}catch(e){}
  // only a picked file's URL is ours to revoke (embedded URLs are cached by EMBED and stay valid)
  if(SONG.ownBlob&&SONG.url&&SONG.url.startsWith('blob:'))try{URL.revokeObjectURL(SONG.url)}catch(e){}
  SONG.el=null;SONG.src=null;SONG.srcEl=null;SONG.an=null;SONG.url=null;SONG.source=null;
}
function songAdopt(el,url,source,name,shownUrl){
  if(source===true)source='picked';
  if(SONG.el&&SONG.el!==el)songDetach();
  SONG.el=el;SONG.url=url;SONG.status='ok';SONG.source=source||'file';SONG.picked=SONG.source==='picked';
  if(SONG.picked)SONG.pickedName=name||SONG.pickedName;
  el.loop=false;el.preload='auto';
  el.onerror=()=>{if(SONG.el===el){slog('media-error',{code:el.error&&el.error.code});songFail('media-error')}};
  SONG.meas=null;SONG.bpm=null;SONG.bpmSrc=null;SONG.env=[];
  SONG.shownUrl=shownUrl||(SONG.source==='file'?url:null);
  slog('song-source',{source:SONG.source,url:SONG.source==='file'?SONG.shownUrl:SONG.source,blob:url.startsWith('blob:')});
}
function songLoad(url,source,name,shownUrl,bytes){
  SONG.status='probing';updateSongUi();
  return new Promise(res=>{
    const el=new Audio();let done=false;
    const fin=ok=>{
      if(done)return;done=true;clearTimeout(tm);el.onloadeddata=el.onerror=null;
      if(ok){
        songAdopt(el,url,source,name,shownUrl);SONG.ownBlob=url.startsWith('blob:')&&source!=='embedded';SONG.fileBlob=bytes||null;
        if(source==='picked')SONG.measP=songMeasure(SONG.pickedFile,'picked file');
        else{
          // tracks.json holds the numbers measured for one particular file: re-measure if this file is a different one
          const c=songCfg(),md=c.measured&&+c.measured.duration,dur=el.duration;
          const why=!Object.keys(c.sections).length?'no sections in tracks.json':(md&&isFinite(dur)&&Math.abs(dur-md)>.5)?`file is ${dur.toFixed(1)} s, tracks.json was measured on ${md} s`:null;
          if(why){
            const src=source==='embedded'?EMBED.blob('embedded-song'):(bytes||(/^https?:$/.test(location.protocol)?url:null));
            if(src)SONG.measP=songMeasure(src,why);else slog('measure-unavailable',{why,note:'file:// cannot read the bytes: using tracks.json sections clipped to the file'});
          }
        }
      }else{
        if(url.startsWith('blob:')&&source!=='embedded')try{URL.revokeObjectURL(url)}catch(e){}
        try{el.removeAttribute('src');el.load()}catch(e){}
        SONG.status=SONG.el?'ok':'missing';
      }
      updateSongUi();res(ok);
    };
    const tm=setTimeout(()=>fin(el.readyState>=2),7000);
    el.onloadeddata=()=>fin(true);el.onerror=()=>fin(false);
    el.preload='auto';el.src=url;try{el.load()}catch(e){fin(false)}
  });
}
function songProbe(force){
  if(SONG.picked&&SONG.status==='ok')return Promise.resolve(true);
  if(SONG.probeP&&!force)return SONG.probeP;
  // 1) the embedded copy of a single-file build: a blob: URL, so Web Audio can read it even on file://
  if(window.EMBED&&EMBED.has('embedded-song')){const u=EMBED.url('embedded-song');if(u)return(SONG.probeP=songLoad(u,'embedded'))}
  // 2) the local file next to index.html (a single-file build has no folder next to it)
  const url=window.TSP_SINGLE?null:songLocalUrl(songCfg().file);
  if(!url){SONG.status='missing';updateSongUi();return(SONG.probeP=Promise.resolve(false))}
  // served over http(s): read the same local path into a blob: URL. Many simple local servers send no
  // Accept-Ranges header, which leaves an <audio> unseekable (cues start mid-song); a blob is always seekable.
  if(/^https?:$/.test(location.protocol)){
    SONG.status='probing';updateSongUi();
    return(SONG.probeP=fetch(url).then(r=>r.ok?r.blob():null).catch(()=>null).then(b=>{
      if(!b||!b.size){SONG.status='missing';updateSongUi();return false}
      return songLoad(URL.createObjectURL(b),'file',null,url,b);
    }));
  }
  return(SONG.probeP=songLoad(url,'file'));
}
/* A local file chosen in Settings: object URL for this session only (never uploaded); its sections are re-measured. */
function songPick(file){
  if(!file)return Promise.resolve(false);
  SONG.pickedFile=file;
  return songLoad(URL.createObjectURL(file),'picked',file.name).then(ok=>{if(ok){SONG.probeP=Promise.resolve(true);slog('picked',{name:file.name})}return ok});
}
/* Decode once and measure loudness / sections / loudest second / tempo (the same code that filled tracks.json). */
async function songMeasure(src,why){
  try{
    const ctx=ensureAudioGraph();if(!ctx||!src)return null;
    const ab=src instanceof Blob?await src.arrayBuffer():await(await fetch(src)).arrayBuffer();
    const buf=await ctx.decodeAudioData(ab);
    const m=songAnalyze(buf,{truePeak:true});
    SONG.meas=m;
    if(m.tempo&&!songCfg().bpm||SONG.picked&&m.tempo){SONG.bpm=m.tempo.bpm;SONG.phase=m.tempo.phase;SONG.bpmSrc='measured'}
    slog('measured',{why,lufs:m.integratedLufs,truePeak:m.truePeakDbtp,gain:m.gain,full:m.sections.full,peak:m.sections.peak,loudest:m.loudest,bpm:m.tempo&&m.tempo.bpm});
    updateSongUi();return m;
  }catch(e){slog('measure-failed',{why,err:String(e&&e.message||e)});return null}
}
function songGraph(){
  const ctx=ensureAudioGraph();if(!ctx||!SONG.el)return false;
  if(SONG.src&&SONG.srcEl===SONG.el)return true;
  // file:// pages: Chrome treats a file:// <audio> as cross-origin for Web Audio and outputs silence,
  // so a plain local file plays through the element and its volume (blob: URLs are fine).
  if(location.protocol==='file:'&&SONG.source==='file'&&!String(SONG.url).startsWith('blob:')){
    if(SONG.graphOk!==false)slog('graph-skipped',{why:'file:// media is opaque to Web Audio; using element volume'});
    SONG.graphOk=false;return false;
  }
  try{
    if(!SONG.gain){
      SONG.gain=ctx.createGain();SONG.gain.gain.value=0;
      // safety limiter after the song gain (Web Audio adds makeup gain: undone by the next node)
      const lim=ctx.createDynamicsCompressor();lim.threshold.value=LIMIT.thr;lim.knee.value=0;lim.ratio.value=LIMIT.ratio;lim.attack.value=LIMIT.attack;lim.release.value=LIMIT.release;
      const mk=ctx.createGain();mk.gain.value=1/limiterMakeup(LIMIT.thr,LIMIT.ratio);
      SONG.gain.connect(lim);lim.connect(mk);mk.connect(AUDIO.musicGain);SONG.lim=lim;
    }
    SONG.src=ctx.createMediaElementSource(SONG.el);SONG.srcEl=SONG.el;
    SONG.src.connect(SONG.gain);
    SONG.an=ctx.createAnalyser();SONG.an.fftSize=1024;SONG.an.smoothingTimeConstant=0;
    SONG.src.connect(SONG.an);
    SONG.graphOk=true;return true;
  }catch(e){SONG.graphOk=false;slog('graph-failed',{err:String(e&&e.message||e)});return false}
}
function songRamp(to,sec,from){
  const ctx=AUDIO.ctx;
  if(SONG.graphOk&&SONG.gain&&ctx){
    const g=SONG.gain.gain,now=ctx.currentTime;
    try{g.cancelScheduledValues(now);g.setValueAtTime(from!=null?from:Math.max(.0001,g.value),now);g.linearRampToValueAtTime(Math.max(.0001,to),now+Math.max(.02,sec))}catch(e){}
  }else if(SONG.el){ // no Web Audio graph: drive the element volume instead (follows duck/mute/volume live)
    const v0=from!=null?from:(SONG.elLevel||0),t0=performance.now(),dur=Math.max(20,sec*1000);
    SONG.elRamp={v0,to,t0,dur};
    if(from!=null&&from<.01)try{SONG.el.volume=0}catch(e){}
    if(!SONG.volIv)SONG.volIv=setInterval(()=>{
      const el=SONG.el,r=SONG.elRamp;if(!el||!r){clearInterval(SONG.volIv);SONG.volIv=null;return}
      const p=Math.min(1,(performance.now()-r.t0)/r.dur);SONG.elLevel=r.v0+(r.to-r.v0)*p;
      const base=AUDIO.muted?0:AUDIO.musicVol*(AUDIO.calmAudio?.45:1)*(AUDIO.ducked?(AUDIO.duckLevel||.3):1);
      const want=Math.max(0,Math.min(1,SONG.elLevel*base)),cur=el.volume;
      try{el.volume=Math.abs(want-cur)<.01?want:cur+(want-cur)*.3}catch(e){}
    },40);
  }
}

/* ---------- Cues ---------- */
function songReady(){return SONG.status==='ok'&&!!SONG.el}
function cueDef(moment){return songCfg().cues.find(c=>c.moment===moment)||null}
function cueOn(moment){return!!cueDef(moment)&&MOVIE_PREFS.cues[moment]!==false}
function cueSection(def){const P=songParams();return P.sections[(def&&def.section)||'full']||P.sections.full}
/* Start a cue: offset = seconds into its section (back-timing / alignment). Returns the cue, or null. */
function songCue(moment,o={}){
  const def=cueDef(moment);
  if(!def||(!o.preview&&!cueOn(moment))){slog('cue-off',{moment});return null}
  if(!songReady()){slog('cue-unavailable',{moment,status:SONG.status});return null}
  const P=songParams(),[a,b]=cueSection(def),el=SONG.el;
  const from=Math.max(a,Math.min(b-.5,a+(o.offset||0)));
  const fadeIn=o.fadeIn!=null?o.fadeIn:def.fadeIn!=null?+def.fadeIn:(from>a+.05?1:.25);
  const replacing=!!SONG.cue;if(replacing)songCueStop(.12,'replaced by '+moment,false);
  songGraph();
  const cue={n:++SONG.cueN,moment,section:def.section||'full',a,b,from,fadeIn,fadeOut:def.fadeOut!=null?+def.fadeOut:null,
    swell:def.swell?+def.swell:1,level:P.gain,ending:false,themeStarted:false,started:false,t0:performance.now(),preview:!!o.preview};
  SONG.cue=cue;SONG.swell=1;SONG.playing=true;SONG.used=true;
  const c=songCfg();
  if(c.bpm){SONG.bpm=c.bpm;SONG.phase=c.beat0;SONG.bpmSrc='tracks.json'}
  const go=()=>{
    if(SONG.cue!==cue)return;
    try{el.currentTime=from}catch(e){}
    if(Math.abs(el.currentTime-from)>.25)slog('seek-failed',{want:+from.toFixed(2),got:+el.currentTime.toFixed(2)});
    songRamp(cue.level,fadeIn,.0001);
    const p=el.play();if(p&&p.catch)p.catch(err=>{if(SONG.cue===cue){slog('play-rejected',{err:String(err&&err.name)});songFail('play-rejected')}});
    cue.started=true;cue.t0=performance.now();
    // crossfade out of the procedural theme: only one music source is audible at a time
    if(AUDIO.activeTrack){const sec=o.xfade?+o.xfade:Math.max(.4,fadeIn);slog('xfade',{from:'procedural:'+(AUDIO.currentTheme||'?'),to:'cue:'+moment,sec});stopTrack(AUDIO.activeTrack,sec);AUDIO.activeTrack=null}
    slog('cue-start',{moment,section:cue.section,from:+from.toFixed(2),to:+b.toFixed(2),len:+(b-from).toFixed(2),fadeIn,gain:cue.level,graph:SONG.graphOk});
    if(!SONG.bpm&&!SONG.estIv)songEstimateStart();
  };
  if(replacing)setTimeout(go,130);else go();
  clearInterval(SONG.watchIv);SONG.watchIv=setInterval(songCueWatch,20);
  return cue;
}
/* Polled every 20 ms: tail fade, hand-off to the procedural theme 2 s before the end, then stop (never loops). */
function songCueWatch(){
  const cue=SONG.cue,el=SONG.el;
  if(!cue||!el){clearInterval(SONG.watchIv);SONG.watchIv=0;return}
  if(!cue.started)return;
  const pos=el.currentTime;
  songPosTick(pos);
  const fo=cue.fadeOut!=null?cue.fadeOut:CUE_XFADE;
  if(!cue.ending&&pos>=cue.b-fo){cue.ending=true;const tail=Math.max(.05,cue.b-pos);songRamp(.0001,tail);slog('cue-fade',{moment:cue.moment,sec:+tail.toFixed(2)})}
  if(!cue.themeStarted&&!cue.preview&&pos>=cue.b-CUE_XFADE){cue.themeStarted=true;songThemeResume(Math.max(.3,cue.b-pos),'cue-end:'+cue.moment)}
  if(pos>=cue.b-.012||el.ended){
    SONG.cue=null;SONG.playing=false;try{el.pause()}catch(e){}
    clearInterval(SONG.watchIv);SONG.watchIv=0;
    // `at` = when the section really ended (the 20 ms poll may notice it a little late)
    const late=el.ended?0:Math.max(0,pos-cue.b)/Math.max(.25,el.playbackRate||1);
    slog('cue-end',{moment:cue.moment,end:+pos.toFixed(3),played:+((performance.now()-cue.t0)/1000).toFixed(2),at:MV.t0?+((performance.now()-late*1000-MV.t0)/1000).toFixed(3):null});
    songPosTick(Infinity);
    if(cue.preview)songThemeResume(1,'preview-end');
    if(typeof mvEmit==='function')mvEmit('cue-end',{moment:cue.moment});
  }
}
/* Stop the current cue cleanly (skip, Esc, pause-free end, replaced by another cue). */
function songCueStop(sec,why,resume=true){
  const cue=SONG.cue;if(!cue)return;
  SONG.cue=null;cue.ending=true;
  const el=SONG.el;songRamp(.0001,sec);
  slog('cue-stop',{moment:cue.moment,why,sec});
  songPosTick(Infinity);
  if(resume)songThemeResume(sec,'cue-stop:'+cue.moment);
  clearTimeout(SONG.stopT);SONG.stopT=setTimeout(()=>{if(!SONG.cue&&SONG.el===el){try{el.pause()}catch(e){}SONG.playing=false}},sec*1000+60);
}
const songFadeOut=(sec,why)=>songCueStop(sec,why,false);
/* Hand the music back to the procedural theme of the current context. */
function songThemeResume(sec,why){
  const th=MV.active?MV.ctxTheme:SONG.creditsOn?'night_lullaby':AUDIO.currentTheme;
  if(!th||!AUDIO.unlocked){slog('xfade',{from:'cue',to:'silence',why});return}
  SONG.resuming=true;
  try{AUDIO.currentTheme=null;setMusicTheme(th,{fadeIn:Math.max(.3,sec)})}finally{SONG.resuming=false}
  slog('xfade',{from:'cue',to:'procedural:'+th,sec:+sec.toFixed(2),why});
}
/* Resolve when the song reaches `pos` (s), or when the cue ends/stops. Rejected with SKIP on skip/end. */
function songAt(pos){return new Promise((res,rej)=>{if(!SONG.cue||!SONG.el||(SONG.cue.started&&SONG.el.currentTime>=pos)){res();return}SONG.posWaiters.push({pos,res,rej})})}
function songPosTick(pos){if(!SONG.posWaiters.length)return;const due=SONG.posWaiters.filter(w=>w.pos<=pos);if(due.length){SONG.posWaiters=SONG.posWaiters.filter(w=>w.pos>pos);due.forEach(w=>w.res())}}
function songSwellTo(mul,sec){const c=SONG.cue;SONG.swell=mul;if(c&&!c.ending){songRamp(c.level*mul,sec);slog(mul>1?'swell':'swell-end',{mul})}}
function songPause(on){
  const el=SONG.el;if(!el||!SONG.cue)return;
  if(on){try{el.pause()}catch(e){}slog('pause')}else{el.play().catch(()=>{});slog('resume')}
}
function songFail(why){
  const was=!!SONG.cue;
  SONG.cue=null;SONG.playing=false;SONG.status='error';clearInterval(SONG.watchIv);clearInterval(SONG.estIv);songPosTick(Infinity);
  updateSongUi();
  if(was)songThemeResume(1,'song-'+why);
}

/* ---------- Tempo: `bpm` from tracks.json, else measured from the decoded clip, else estimated live from ~10 s of onsets ---------- */
function songEstimateStart(){
  clearInterval(SONG.estIv);SONG.env=[];
  if(!SONG.an){SONG.bpmSrc='unavailable';slog('tempo-unavailable',{why:'no analyser (element-volume mode)'});return}
  const an=SONG.an,bins=new Uint8Array(an.frequencyBinCount),prev=new Uint8Array(an.frequencyBinCount);
  const hi=Math.min(bins.length,Math.round(4000/(AUDIO.ctx.sampleRate/2)*bins.length));
  let first=null,energy=0;
  SONG.estIv=setInterval(()=>{
    const el=SONG.el;if(!el||el.paused)return;
    an.getByteFrequencyData(bins);
    let flux=0,sum=0;for(let i=1;i<hi;i++){const d=bins[i]-prev[i];if(d>0)flux+=d;sum+=bins[i]}
    prev.set(bins);energy+=sum;
    const t=el.currentTime;if(first==null)first=t;
    SONG.env.push([t,flux]);
    if(t-first>=10||SONG.env.length>800){
      clearInterval(SONG.estIv);
      if(energy<50){SONG.bpmSrc='unavailable';slog('tempo-unavailable',{why:'analyser silent'});return}
      const r=estimateTempo(SONG.env);
      if(r){SONG.bpm=r.bpm;SONG.phase=r.phase;SONG.bpmSrc='estimated';slog('tempo',{bpm:+r.bpm.toFixed(1),phase:+r.phase.toFixed(2),conf:+r.conf.toFixed(2)})}
      else{SONG.bpmSrc='unavailable';slog('tempo-unavailable',{why:'no periodicity'})}
      updateSongUi();
    }
  },20);
}
/* Onset envelope → 50 Hz grid → autocorrelation over 60–180 BPM → phase by comb sum. */
function estimateTempo(env){
  if(env.length<120)return null;
  const t0=env[0][0],t1=env[env.length-1][0],dt=.02,N=Math.floor((t1-t0)/dt);
  if(N<200)return null;
  const g=new Float32Array(N);let j=0;
  for(let i=0;i<N;i++){const t=t0+i*dt;while(j<env.length-1&&env[j+1][0]<=t)j++;g[i]=env[j][1]}
  const w=10,h=new Float32Array(N);
  for(let i=0;i<N;i++){let s=0,c=0;for(let k=Math.max(0,i-w);k<Math.min(N,i+w);k++){s+=g[k];c++}h[i]=Math.max(0,g[i]-s/c)}
  const minL=Math.round(60/180/dt),maxL=Math.round(60/60/dt),ac=new Float32Array(maxL+2);
  let best=-1,bestL=0,mean=0;
  for(let L=minL;L<=maxL+1;L++){let s=0;for(let i=0;i+L<N;i++)s+=h[i]*h[i+L];ac[L]=s/(N-L)}
  for(let L=minL;L<=maxL;L++){mean+=ac[L];if(ac[L]>best){best=ac[L];bestL=L}}
  mean/=(maxL-minL+1);
  if(best<=0)return null;
  const a=ac[bestL-1]||0,b=ac[bestL],c=ac[bestL+1]||0,den=a-2*b+c,off=den?.5*(a-c)/den:0;
  let bpm=60/((bestL+Math.max(-.5,Math.min(.5,off)))*dt);
  while(bpm<75)bpm*=2;while(bpm>165)bpm/=2;
  const P=60/bpm,steps=Math.max(1,Math.round(P/dt));let bp=0,bs=-1;
  for(let o=0;o<steps;o++){let s=0;for(let i=o;i<N;i+=P/dt)s+=h[Math.round(i)]||0;if(s>bs){bs=s;bp=o}}
  return{bpm,phase:t0+bp*dt,conf:mean>0?best/mean:0};
}
/* ---------- Loudness & sections: measured from the decoded clip (BS.1770-style K-weighting) ----------
   Used once at build/measure time for tracks.json, and at runtime for a file picked in Settings. */
function kWeightCoefs(fs){
  // ITU-R BS.1770 pre-filter (high shelf) + RLB high-pass, re-derived for any sample rate
  let f0=1681.974450955533,G=3.999843853973347,Q=.7071752369554196,K=Math.tan(Math.PI*f0/fs);
  const Vh=Math.pow(10,G/20),Vb=Math.pow(Vh,.4996667741545416),a0=1+K/Q+K*K;
  const pre={b:[(Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0],a:[2*(K*K-1)/a0,(1-K/Q+K*K)/a0]};
  f0=38.13547087602444;Q=.5003270373238773;K=Math.tan(Math.PI*f0/fs);const d=1+K/Q+K*K;
  const rlb={b:[1,-2,1],a:[2*(K*K-1)/d,(1-K/Q+K*K)/d]};
  return[pre,rlb];
}
function biquadRun(x,c){
  const y=new Float32Array(x.length),[b0,b1,b2]=c.b,[a1,a2]=c.a;let x1=0,x2=0,y1=0,y2=0;
  for(let i=0;i<x.length;i++){const v=x[i],o=b0*v+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=o;y[i]=o}
  return y;
}
/* Web Audio's DynamicsCompressorNode always applies makeup gain = (1/curve(1))^0.6 (hard knee):
   undo it so the limiter only limits. threshold/ratio in dB / ratio units. */
function limiterMakeup(thrDb,ratio){const t=Math.pow(10,thrDb/20),y=t*Math.pow(1/t,1/ratio);return Math.pow(1/y,.6)}
const dB=v=>v>0?20*Math.log10(v):-Infinity,lufsOf=ms=>ms>0?-.691+10*Math.log10(ms):-Infinity;
/* buf: AudioBuffer-like {sampleRate,numberOfChannels,length,getChannelData}. Returns loudness stats,
   per-second table, sections {full,peak}, the loudest second, a tempo guess and the gain for targetLufs. */
function songAnalyze(buf,opt={}){
  const fs=buf.sampleRate,nc=Math.min(2,buf.numberOfChannels),N=buf.length,dur=N/fs,target=opt.target!=null?opt.target:-18;
  const chans=[],kw=[],[pre,rlb]=kWeightCoefs(fs);
  for(let c=0;c<nc;c++){const x=buf.getChannelData(c);chans.push(x);kw.push(biquadRun(biquadRun(x,pre),rlb))}
  // 100 ms mean-square slices (K-weighted, summed over channels) + raw peak per slice
  const hop=Math.round(fs*.1),S=Math.floor(N/hop),msK=new Float64Array(S),msRaw=new Float64Array(S),pk=new Float32Array(S);
  for(let s=0;s<S;s++){let k=0,r=0,p=0;for(let c=0;c<nc;c++){const a=kw[c],x=chans[c];for(let i=s*hop,e=i+hop;i<e;i++){k+=a[i]*a[i];r+=x[i]*x[i];const v=Math.abs(x[i]);if(v>p)p=v}}
    msK[s]=k/hop;msRaw[s]=r/hop/nc;pk[s]=p}
  const win=(arr,s,n)=>{let t=0,c=0;for(let i=s;i<s+n&&i<arr.length;i++){t+=arr[i];c++}return c?t/c:0};
  // momentary (400 ms) blocks every 100 ms → gated integrated loudness
  const mom=[];for(let s=0;s+4<=S;s++)mom.push(win(msK,s,4));
  const abs=mom.filter(m=>lufsOf(m)>-70),rel=lufsOf(abs.reduce((a,b)=>a+b,0)/Math.max(1,abs.length))-10;
  const gated=abs.filter(m=>lufsOf(m)>rel),I=lufsOf(gated.reduce((a,b)=>a+b,0)/Math.max(1,gated.length));
  let samplePeak=0;for(let s=0;s<S;s++)if(pk[s]>samplePeak)samplePeak=pk[s];
  // true peak ≈ 4× oversampled (windowed-sinc, 32 taps) around the loudest slices only
  let tp=samplePeak;
  if(opt.truePeak!==false){
    const taps=16,ker=[];for(let ph=1;ph<4;ph++){const k=[];for(let j=-taps+1;j<=taps;j++){const t=j-ph/4,x=Math.PI*t,w=.5+.5*Math.cos(Math.PI*t/taps);k.push(t===0?1:Math.sin(x)/x*w)}ker.push(k)}
    const hot=[...pk.keys()].filter(s=>pk[s]>=samplePeak*.7);
    for(const s of hot)for(let c=0;c<nc;c++){const x=chans[c];for(let i=Math.max(taps,s*hop),e=Math.min(N-taps,(s+1)*hop);i<e;i++){if(Math.abs(x[i])<samplePeak*.6)continue;
      for(const k of ker){let v=0;for(let j=0;j<k.length;j++)v+=k[j]*x[i-taps+1+j];v=Math.abs(v);if(v>tp)tp=v}}}
  }
  // per-second table
  const perSec=[];for(let t=0;t<Math.ceil(dur);t++){const s=t*10,n=Math.min(10,S-s);if(n<=0)break;let p=0;for(let i=s;i<s+n;i++)p=Math.max(p,pk[i]);
    perSec.push({t,rmsDb:+dB(Math.sqrt(win(msRaw,s,n))).toFixed(1),peakDb:+dB(p).toFixed(1),lufs1s:+lufsOf(win(msK,s,n)).toFixed(1)})}
  // 1 s loudness curve (step 100 ms) for section finding
  const L1=[];for(let s=0;s+10<=S;s++)L1.push(lufsOf(win(msK,s,10)));
  const thrA=Math.max(-60,I-30);let a0=0,a1=L1.length-1;
  while(a0<L1.length&&L1[a0]<thrA)a0++;while(a1>0&&L1[a1]<thrA)a1--;
  const fullA=Math.max(0,a0*.1),fullB=Math.min(dur,a1*.1+1);
  // peak = the fullest stretch that runs to the end: change-point of the 1 s loudness curve that maximises
  // (mean level after − mean level before), at least 3 s in and leaving ≥ 6 s
  const L3=[];for(let s=0;s+30<=S;s++)L3.push(lufsOf(win(msK,s,30)));
  const i0=Math.round(fullA*10),i1=Math.min(L1.length,Math.round((fullB-1)*10));let pkStart=null,best=-Infinity;
  for(let s=i0+30;s<=Math.round((fullB-6)*10)&&s<i1;s++){
    let pre=0,post=0;for(let j=i0;j<s;j++)pre+=L1[j];for(let j=s;j<i1;j++)post+=L1[j];
    const d=post/(i1-s)-pre/(s-i0);if(d>best){best=d;pkStart=s*.1}
  }
  if(pkStart==null||best<.5)pkStart=Math.max(fullA,fullB-12); // no clear lift: use the last ~12 s
  // snap the peak start onto the strongest onset within ±0.6 s (10 ms energy flux of the K-weighted signal)
  const fh=Math.round(fs*.01),F=Math.floor(N/fh),en=new Float32Array(F);
  for(let f=0;f<F;f++){let e=0;for(let c=0;c<nc;c++){const a=kw[c];for(let i=f*fh,z=i+fh;i<z;i++)e+=a[i]*a[i]}en[f]=Math.log10(1e-9+e)}
  const flux=new Float32Array(F);for(let f=1;f<F;f++)flux[f]=Math.max(0,en[f]-en[f-1]);
  let bestF=Math.round(pkStart*100),bv=-1;for(let f=Math.max(1,bestF-60);f<=Math.min(F-1,bestF+60);f++)if(flux[f]>bv){bv=flux[f];bestF=f}
  pkStart=+(bestF/100).toFixed(2);
  // loudest second inside the peak section
  let loud=pkStart,lv=-Infinity;for(let s=Math.round(pkStart*10);s+10<=Math.round(fullB*10)&&s<L1.length;s++)if(L1[s]>lv){lv=L1[s];loud=s*.1}
  // tempo from the onset envelope (same estimator as the live one)
  let tempo=null;try{const env=[];for(let f=0;f<F;f++)env.push([f/100,flux[f]*100]);const r=estimateTempo(env);if(r&&r.conf>1.15)tempo={bpm:+r.bpm.toFixed(1),phase:+r.phase.toFixed(2),conf:+r.conf.toFixed(2)}}catch(e){}
  const gain=+Math.min(1,Math.pow(10,(target-I)/20)).toFixed(2);
  return{dur:+dur.toFixed(3),integratedLufs:+I.toFixed(1),samplePeakDbfs:+dB(samplePeak).toFixed(2),truePeakDbtp:+dB(tp).toFixed(2),
    maxShortTerm:+Math.max(...L3).toFixed(1),perSec,gain,afterGainLufs:+(I+dB(gain)).toFixed(1),
    sections:{full:[+fullA.toFixed(2),+fullB.toFixed(2)],peak:[pkStart,+fullB.toFixed(2)]},peakLift:+best.toFixed(1),loudest:+loud.toFixed(2),tempo};
}
/* Seconds until the next beat of the song, or null when no tempo is known. */
function songNextBeat(minSec=0){
  const el=SONG.el;if(!SONG.playing||!SONG.bpm||!el)return null;
  const P=60/SONG.bpm,pos=el.currentTime+minSec,k=Math.ceil((pos-SONG.phase)/P);
  return Math.max(0,SONG.phase+k*P-el.currentTime);
}

/* ==========================================================================
   AMBIENT SFX BEDS (low level, under the music, through AUDIO.sfxGain)
   ========================================================================== */
const BED={cur:null,level:.6};
function bedStop(fade=.8){
  const b=BED.cur;BED.cur=null;if(!b)return;
  b.timers.forEach(clearInterval);
  const ctx=AUDIO.ctx;if(!ctx)return;
  try{b.g.gain.setTargetAtTime(.0001,ctx.currentTime,Math.max(.05,fade/3))}catch(e){}
  setTimeout(()=>{b.nodes.forEach(n=>{try{n.stop()}catch(e){}});try{b.g.disconnect()}catch(e){}},fade*1000+400);
}
function bed(name){
  if(BED.cur&&BED.cur.name===name)return;
  bedStop(.9);
  const ctx=AUDIO.ctx;if(!ctx||!AUDIO.unlocked||!AUDIO.noiseBuffer||!name)return;
  const g=ctx.createGain();g.gain.value=.0001;g.connect(AUDIO.sfxGain);
  const b={name,g,nodes:[],timers:[]};BED.cur=b;
  const nz=(f,q,type,lvl,lfoHz,lfoAmt)=>{
    const s=ctx.createBufferSource();s.buffer=AUDIO.noiseBuffer;s.loop=true;
    const fl=ctx.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q||1;
    const v=ctx.createGain();v.gain.value=lvl;s.connect(fl);fl.connect(v);v.connect(g);s.start(0,Math.random());b.nodes.push(s);
    if(lfoHz){const o=ctx.createOscillator(),og=ctx.createGain();o.frequency.value=lfoHz;og.gain.value=lfoAmt;o.connect(og);og.connect(v.gain);o.start();b.nodes.push(o)}
    return v;
  };
  const hum=(f,lvl,type='sine')=>{const o=ctx.createOscillator(),v=ctx.createGain();o.type=type;o.frequency.value=f;v.gain.value=lvl;o.connect(v);v.connect(g);o.start();b.nodes.push(o)};
  const ev=(ms,fn)=>b.timers.push(setInterval(()=>{if(!MV.paused&&ctx.state==='running'&&BED.cur===b)fn()},ms));
  const blip=(f,d,lvl,type='sine',f2)=>{const t=ctx.currentTime,o=ctx.createOscillator(),v=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(lvl,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(g);o.start(t);o.stop(t+d+.03)};
  const burst=(f,d,lvl,q=2,type='bandpass')=>{const t=ctx.currentTime,s=ctx.createBufferSource();s.buffer=AUDIO.noiseBuffer;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const v=ctx.createGain();v.gain.setValueAtTime(lvl,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(v);v.connect(g);s.start(t,Math.random());s.stop(t+d+.03)};
  const chirp=()=>{const f=2300+Math.random()*1900;blip(f,.08,.03,'sine',f*1.35);setTimeout(()=>blip(f*1.08,.07,.025,'sine',f*.85),120)};
  switch(name){
    case 'night':nz(4300,9,'bandpass',.035,6.5,.03);ev(1000,()=>blip(2500,.02,.04,'square'));break;      // crickets + wall clock
    case 'house':nz(220,.7,'lowpass',.075,.08,.015);hum(98,.014);hum(147,.009);nz(5200,.8,'bandpass',.004);ev(1000,()=>blip(2500,.02,.05,'square'));break; // warm room tone (night before): low air, soft lamp hum, clock
    case 'birds':nz(900,.6,'lowpass',.012);ev(650,()=>{if(Math.random()<.5)chirp()});break;
    case 'station':nz(520,.8,'bandpass',.06,.3,.02);nz(1500,1.2,'bandpass',.018,1.7,.012);ev(2300,()=>{if(Math.random()<.3)blip(900+Math.random()*400,.15,.012,'triangle')});break;
    case 'train':{nz(170,.7,'lowpass',.09,.5,.015);let k=0;ev(190,()=>{const st=k++%8;if(st===0||st===1||st===4||st===5)burst(st%4===0?850:1900,.06,.11,2.4)});break}
    case 'train-soft':{nz(150,.7,'lowpass',.06);let k=0;ev(230,()=>{const st=k++%8;if(st===0||st===4)burst(800,.07,.05,2)});break}
    case 'plane':nz(230,.7,'lowpass',.13);nz(1100,.5,'bandpass',.015);hum(118,.012,'sawtooth');break;
    case 'road':nz(260,.7,'lowpass',.1,.35,.03);nz(1800,.6,'bandpass',.01,.2,.006);break;
    case 'dhaba':nz(900,1.3,'bandpass',.035,.6,.02);ev(900,()=>{if(Math.random()<.35)blip(1700+Math.random()*700,.05,.02,'sine')});nz(240,.7,'lowpass',.03);break;
    case 'waves':nz(420,.6,'bandpass',.1,.13,.09);nz(2600,.5,'highpass',.012,.13,.01);ev(900,()=>{if(Math.random()<.15)blip(1500,.25,.015,'sine',1100)});break;
    case 'market':{const v=nz(950,1.5,'bandpass',.045);ev(140,()=>{try{v.gain.setTargetAtTime(.02+Math.random()*.06,ctx.currentTime,.05)}catch(e){}});ev(1700,()=>{if(Math.random()<.3)blip(650+Math.random()*350,.12,.02,'triangle')});break}
    case 'temple':nz(300,.6,'lowpass',.02);ev(2400,()=>{if(Math.random()<.65){const f=[660,880,990][Math.random()*3|0];[1,2.76,5.4].forEach((m,i)=>blip(f*m,2.4/(i+1),.035/(i+1)))}});break;
    case 'wind':nz(620,1.6,'bandpass',.06,.09,.045);break;
    case 'room':nz(140,.7,'lowpass',.035);break;
    default:break;
  }
  g.gain.setTargetAtTime(BED.level,ctx.currentTime,.5);
}
/* ==========================================================================
   MOVIE SFX BUS: synthesised one-shots (no audio files) for the packing-list shot.
   SFX bus → obeys the SFX slider and mute (M). It ducks under dialogue like the music.
   Calm mode keeps the app's other SFX off; here the paper/pen/ticks play quietly (ticks softer) and the zip is skipped.
   ========================================================================== */
const MSFX={duck:null,calm:null,log:[]};
function msfxBus(){
  const ctx=AUDIO.ctx;if(!ctx||!AUDIO.sfxGain)return null;
  if(!MSFX.duck){
    MSFX.duck=ctx.createGain();MSFX.duck.connect(AUDIO.sfxGain);
    MSFX.calm=ctx.createGain();MSFX.calm.gain.value=0;MSFX.duck.connect(MSFX.calm);MSFX.calm.connect(AUDIO.masterGain);
  }
  const t=ctx.currentTime;
  try{MSFX.duck.gain.setTargetAtTime(AUDIO.ducked?(AUDIO.duckLevel||.3):1,t,.08);
      MSFX.calm.gain.setTargetAtTime(!AUDIO.muted&&AUDIO.calmAudio?AUDIO.sfxVol*.35:0,t,.02)}catch(e){}
  return MSFX.duck;
}
function msfxDuck(){if(MSFX.duck&&AUDIO.ctx)try{MSFX.duck.gain.setTargetAtTime(AUDIO.ducked?(AUDIO.duckLevel||.3):1,AUDIO.ctx.currentTime,.12)}catch(e){}}
function packSfx(kind,o={}){
  if(!MV.active||MV.ended||AUDIO.muted||!AUDIO.unlocked)return;
  const ctx=AUDIO.ctx;if(!ctx||!AUDIO.noiseBuffer||ctx.state!=='running')return;
  if(kind==='zip'&&AUDIO.calmAudio){slog('sfx-skip',{kind,why:'calm'});return}
  const bus=msfxBus();if(!bus)return;
  const t0=ctx.currentTime+.005,R=Math.random;
  const nz=(t,d,f,q,type,lvl,f2,att=.004)=>{const s=ctx.createBufferSource();s.buffer=AUDIO.noiseBuffer;
    const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q;
    const v=ctx.createGain();v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(lvl,t+att);v.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(fl);fl.connect(v);v.connect(bus);s.start(t,R()*1.2);s.stop(t+d+.02);return v};
  const tn=(t,d,f,type,lvl,f2)=>{const o=ctx.createOscillator(),v=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    v.gain.setValueAtTime(lvl,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(bus);o.start(t);o.stop(t+d+.02)};
  if(kind==='rustle'){ // ~0.4 s: a soft sweep with a few crinkles on top
    nz(t0,.42,2200,.7,'bandpass',.07,900,.05);
    for(let i=0;i<6;i++)nz(t0+.03+i*.055+R()*.03,.05+R()*.04,2600+R()*2600,1.6,'bandpass',.035+R()*.03);
  }else if(kind==='scribble'){ // pen bursts with slight random pitch and rhythm, for as long as the line is written
    const D=Math.max(.08,o.dur||.4);let t=0,n=0;
    while(t<D-.03){const d=.03+R()*.045;nz(t0+t,d,2600+R()*1700,2.5+R()*2,'bandpass',.028+R()*.025,null,.003);t+=d+.012+R()*.035;n++}
    o.bursts=n;
  }else if(kind==='tick'){ // click + tiny swish (softer in Calm)
    const k=AUDIO.calmAudio?.5:1;
    nz(t0,.012,3800,1.2,'highpass',.09*k,null,.001);tn(t0,.025,2300,'triangle',.035*k);
    nz(t0+.015,.13,5200,1.4,'bandpass',.022*k,2400,.02);
  }else if(kind==='zip'){ // ~0.8 s rising filtered sweep with zipper teeth
    const D=PACK.zipLen,v=nz(t0,D,700,3.2,'bandpass',.075,3600,.06);
    const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.type='square';lfo.frequency.setValueAtTime(26,t0);lfo.frequency.linearRampToValueAtTime(58,t0+D);
    lg.gain.value=.03;lfo.connect(lg);lg.connect(v.gain);lfo.start(t0);lfo.stop(t0+D+.02);
    tn(t0+D-.03,.05,1500,'square',.02);
  }
  const at=+((performance.now()-MV.t0)/1000).toFixed(3);
  const e={kind,at,shotT:+((MV.clock-MV.shotSince)/1000).toFixed(3)};if(o.dur)e.dur=+o.dur.toFixed(2);if(o.i!=null)e.line=o.i;
  MSFX.log.push(e);slog('sfx',e);
}
/* Bind the packing-list SFX to the shot's own animation events. */
function packSfxAttach(el){
  packSfx('rustle');
  el.addEventListener('animationstart',e=>{
    const t=e.target;if(!t.classList)return;
    if(t.classList.contains('mv-write')){const an=t.getAnimations?t.getAnimations()[0]:null;
      const dur=an&&an.effect?an.effect.getComputedTiming().duration/1000/Math.max(.1,an.playbackRate||1):PACK.write;
      if(dur>.05)packSfx('scribble',{dur,i:+t.dataset.i})}
    else if(t.classList.contains('mv-tick'))packSfx('tick',{i:+t.dataset.i});
  });
}
const bedForType=t=>({beach:'waves',boat:'waves',market:'market',food:'market',temple:'temple',snow:'wind',park:'birds',fort:'wind',monument:'birds'}[t]||'birds');

/* ==========================================================================
   ENGINE CORE: pausable movie clock, waits, camera, shots, transitions, overlays
   ========================================================================== */
const MV={
  active:false,paused:false,ended:false,abort:false,clock:0,last:0,raf:0,t0:0,speed:1,
  waiters:[],anims:[],cam:{x:640,y:360,s:1},camAnim:null,follow:null,handheld:true,
  shot:null,shotName:'',shotSince:0,fps:{},chapter:'',jumpTo:null,
  listeners:{beat:[],shot:[],chapter:[]},beatIdx:-1,beats:0,cuts:0,
  ctrlTimer:0,k:1,inset:null,album:0,songStarted:false,fallback:false,d:null,shotLog:[]
};
function mvEmit(type,detail){(MV.listeners[type]||[]).slice().forEach(fn=>{try{fn(detail)}catch(e){}})}
function wait(ms){
  if(MV.abort||MV.ended)return Promise.reject(SKIP);
  return new Promise((res,rej)=>MV.waiters.push({t:MV.clock+Math.max(0,ms),res,rej}));
}
function animate(ms,fn,ease){
  if(MV.abort||MV.ended)return Promise.reject(SKIP);
  return new Promise((res,rej)=>{const a={t0:MV.clock,ms:Math.max(1,ms),fn,ease:ease||(x=>x),res,rej};MV.anims.push(a);try{fn(a.ease(0))}catch(e){}});
}
const easeIO=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const easeIOs=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
const CUT=2400; // fallback cut interval (ms) when no tempo is known
/* Hold a shot for ~ms, then land the cut on the next beat of the song (if its tempo is known). */
async function hold(ms){
  const P=SONG.playing&&SONG.bpm?60/SONG.bpm:0;
  if(!P){await wait(ms);MV.cuts++;return}
  await wait(Math.max(0,ms-P*500));
  const d=songNextBeat(0);
  if(d!=null)await wait(d*1000*MV.speed);
  MV.cuts++;
}
function rejectAll(){
  const w=MV.waiters.splice(0),a=MV.anims.splice(0);
  w.forEach(x=>x.rej(SKIP));a.forEach(x=>x.rej(SKIP));
  SONG.posWaiters.splice(0).forEach(x=>x.rej(SKIP));
}
function camSet(x,y,s){MV.camAnim=null;MV.cam={x,y,s:s||1}}
function camTo(x,y,s,ms,ease){
  if(RM||!ms){camSet(x,y,s);return}
  MV.camAnim={from:{...MV.cam},to:{x,y,s:s||1},t0:MV.clock,ms,ease:ease||easeIO};
}
function camApply(){
  const cam=mvId('mv-cam');if(!cam)return;
  const c=MV.cam,T=MV.clock,hh=MV.handheld&&!RM;
  const dx=hh?2.4*Math.sin(T*.00043)+1.3*Math.sin(T*.00117+1.3):0;
  const dy=hh?1.9*Math.sin(T*.00037+.7)+1.1*Math.sin(T*.00093+2.1):0;
  const rot=hh?.13*Math.sin(T*.00031):0;
  const s=c.s*(hh?1.014:1);
  cam.style.transform=`translate3d(640px,360px,0) scale(${s.toFixed(4)}) rotate(${rot.toFixed(3)}deg) translate3d(${(-c.x+dx).toFixed(2)}px,${(-c.y+dy).toFixed(2)}px,0)`;
}
function mvTick(now){
  MV.raf=requestAnimationFrame(mvTick);
  const dt=Math.min(100,now-(MV.last||now));MV.last=now;
  if(MV.paused||!MV.active)return;
  MV.clock+=dt*MV.speed;
  // per-shot frame rate
  if(MV.shotName&&MV.clock-MV.shotSince>300){const f=MV.fps[MV.shotName]||(MV.fps[MV.shotName]={n:0,ms:0,worst:0});f.n++;f.ms+=dt;if(dt>f.worst)f.worst=dt}
  if(MV.waiters.length){const due=MV.waiters.filter(w=>w.t<=MV.clock);if(due.length){MV.waiters=MV.waiters.filter(w=>w.t>MV.clock);due.forEach(w=>w.res())}}
  if(MV.anims.length){
    MV.anims.slice().forEach(a=>{const p=Math.min(1,(MV.clock-a.t0)/a.ms);try{a.fn(a.ease(p))}catch(e){}if(p>=1){MV.anims=MV.anims.filter(x=>x!==a);a.res()}});
  }
  if(MV.camAnim){
    const A=MV.camAnim,p=Math.min(1,(MV.clock-A.t0)/A.ms),e=A.ease(p);
    MV.cam={x:A.from.x+(A.to.x-A.from.x)*e,y:A.from.y+(A.to.y-A.from.y)*e,s:A.from.s*Math.pow(A.to.s/A.from.s,e)};
    if(p>=1)MV.camAnim=null;
  }else if(MV.follow){
    const f=MV.follow();if(f){const k=RM?1:Math.min(1,dt/180);MV.cam={x:MV.cam.x+(f.x-MV.cam.x)*k,y:MV.cam.y+(f.y-MV.cam.y)*k,s:MV.cam.s+((f.s||MV.cam.s)-MV.cam.s)*k}}
  }
  camApply();
  // beat events from the song's tempo
  if(SONG.playing&&SONG.bpm&&SONG.el){
    const P=60/SONG.bpm,bi=Math.floor((SONG.el.currentTime-SONG.phase)/P);
    if(bi!==MV.beatIdx){MV.beatIdx=bi;MV.beats++;mvEmit('beat',{i:bi,bpm:SONG.bpm})}
  }
  // inset map progress
  if(MV.inset&&MV.inset.dur){const p=Math.max(0,Math.min(1,(MV.clock-MV.inset.t0)/MV.inset.dur));insetDot(MV.inset.rev?1-p:p)}
}

/* ---------- DOM ---------- */
function mvBuildDom(){
  if(mvId('movie'))return;
  const m=document.createElement('div');
  m.id='movie';m.setAttribute('aria-hidden','true');m.setAttribute('role','region');m.setAttribute('aria-label','Cinematic trip sequence');
  m.innerHTML=`
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <filter id="mv-f-sil" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .05  0 0 0 0 .06  0 0 0 0 .1  0 0 0 1 0"/></filter>
    <linearGradient id="mv-sky-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a8c"/><stop offset=".45" stop-color="#d98a8a"/><stop offset=".78" stop-color="#fbbf7a"/><stop offset="1" stop-color="#fde7b0"/></linearGradient>
    <linearGradient id="mv-sky-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b9de0"/><stop offset=".6" stop-color="#9fd4f5"/><stop offset="1" stop-color="#e9f6fb"/></linearGradient>
    <linearGradient id="mv-sky-golden" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b7fc4"/><stop offset=".5" stop-color="#f2b26b"/><stop offset="1" stop-color="#ffe2a3"/></linearGradient>
    <linearGradient id="mv-sky-sunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f2a63"/><stop offset=".42" stop-color="#c2546b"/><stop offset=".75" stop-color="#f59e57"/><stop offset="1" stop-color="#fcd581"/></linearGradient>
    <linearGradient id="mv-sky-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a3d"/><stop offset=".55" stop-color="#4a3b74"/><stop offset="1" stop-color="#c0717a"/></linearGradient>
    <linearGradient id="mv-sky-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a1f"/><stop offset="1" stop-color="#1b2a52"/></linearGradient>
    <radialGradient id="mv-g-flare" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe6" stop-opacity="1"/><stop offset=".25" stop-color="#fde68a" stop-opacity=".75"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>
    <radialGradient id="mv-g-lamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd98a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <radialGradient id="mv-g-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#93c5fd" stop-opacity=".55"/><stop offset="1" stop-color="#93c5fd" stop-opacity="0"/></radialGradient>
    <linearGradient id="mv-g-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#0369a1"/></linearGradient>
  </defs></svg>
  <div id="mv-frame"><div id="mv-grade" class="tod-night"><div id="mv-world"><div id="mv-cam"></div></div></div>
    <div id="mv-bloom"></div><div id="mv-vig"></div><div id="mv-grain"></div><div id="mv-flash"></div><div id="mv-black"></div></div>
  <div id="mv-band" style="position:absolute;z-index:16;pointer-events:none">
    <div id="mv-title" aria-live="polite"></div>
    <div id="mv-lower" class="mv-type"><b></b><span></span></div>
    <div id="mv-sub" aria-live="polite"></div>
    <div id="mv-day" class="mv-type"></div>
    <div id="mv-inset" aria-hidden="true"></div>
    <div id="mv-album" aria-hidden="true">📸 0</div>
    <div id="mv-pola" aria-hidden="true"><i></i><span></span></div>
  </div>
  <div class="mv-bar" id="mv-bar-t"></div><div class="mv-bar" id="mv-bar-b"></div>
  <div id="mv-ctrl"><button type="button" id="mv-pause" title="Pause / play (Space)" aria-label="Pause">⏸</button><button type="button" id="mv-skip" title="Skip to the next part (→). Esc ends the movie">Skip ⏭</button></div>
  <div id="mv-paused">❚❚ PAUSED</div>`;
  document.body.appendChild(m);
  // film grain tile (generated once, animated by translate steps)
  try{
    const c=document.createElement('canvas');c.width=c.height=220;const x=c.getContext('2d'),im=x.createImageData(220,220);
    for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}
    x.putImageData(im,0,0);mvId('mv-grain').style.backgroundImage=`url(${c.toDataURL('image/png')})`;
  }catch(e){}
  mvId('mv-pause').onclick=()=>moviePause(!MV.paused);
  mvId('mv-skip').onclick=()=>movieSkip();
  const poke=()=>{if(!MV.active)return;m.classList.add('show-ctrl');clearTimeout(MV.ctrlTimer);MV.ctrlTimer=setTimeout(()=>{if(!m.contains(document.activeElement)||document.activeElement===document.body)m.classList.remove('show-ctrl')},2600)};
  m.addEventListener('mousemove',poke);m.addEventListener('touchstart',poke,{passive:true});m.addEventListener('focusin',poke);
  addEventListener('resize',mvLayout);
}
function mvLayout(){
  const m=mvId('movie');if(!m)return;
  const vw=innerWidth,vh=innerHeight;let fw,fh;
  if(vw>=vh){fw=vw;fh=vw/2.39;if(fh>vh){fh=vh;fw=Math.min(vw,vh*2.39)}}
  else{fw=vw;fh=vw*9/16}
  const bar=Math.max(0,(vh-fh)/2),k=Math.max(fw/1280,fh/720);MV.k=k;
  m.classList.toggle('portrait',vw<vh&&(vh-fh)/2>70);
  const fr=mvId('mv-frame');fr.style.width=vw+'px';fr.style.height=vh+'px';
  mvId('mv-world').style.transform=`translate(${((vw-1280*k)/2).toFixed(1)}px,${((vh-720*k)/2).toFixed(1)}px) scale(${k.toFixed(4)})`;
  const band=mvId('mv-band');Object.assign(band.style,{left:((vw-fw)/2)+'px',top:bar+'px',width:fw+'px',height:fh+'px'});
  mvId('mv-bar-t').style.height=mvId('mv-bar-b').style.height=Math.ceil(bar+1)+'px';
  const grain=mvId('mv-grain');
  if(!RM&&grain&&!grain._anim&&grain.animate)grain._anim=grain.animate([{transform:'translate(0,0)'},{transform:'translate(-50px,30px)'},{transform:'translate(20px,-40px)'},{transform:'translate(-30px,-10px)'},{transform:'translate(40px,20px)'},{transform:'translate(0,0)'}],{duration:620,iterations:Infinity,easing:'steps(5,end)'});
}

/* ---------- Shots & transitions (cut on beat, fade through black, whip-pan, match cut, cross-fade) ---------- */
function mkShot(html,o={}){
  const el=document.createElement('div');el.className='mv-shot'+(o.cls?' '+o.cls:'');
  if(o.w){el.style.width=o.w+'px';el.style.height=o.h+'px'}
  el.innerHTML=html;return el;
}
function setTod(t){const g=mvId('mv-grade');if(g)g.className='tod-'+t}
function whoosh(){if(typeof noise==='function'){noise(.32,900,.05,.8,'bandpass');noise(.22,2600,.03,.8,'bandpass')}}
async function show(el,o={}){
  const cam=mvId('mv-cam'),old=MV.shot;let tr=o.tr||'cut';
  if(RM&&(tr==='whip'||tr==='match'||tr==='cut'&&o.soft))tr='xfade';
  if(tr==='black'){
    const b=mvId('mv-black');b.style.transition='opacity .45s ease';b.style.opacity='1';
    await wait(470);
  }else if(tr==='whip'&&old){
    whoosh();old.classList.add('mv-whip-out');await wait(300);
  }
  if(o.cam)camSet(o.cam.x,o.cam.y,o.cam.s);else camSet((o.w||1280)/2,(o.h||720)/2,1);
  MV.follow=null;
  if(o.tod)setTod(o.tod);
  el.classList.remove('mv-whip-out','mv-whip-in','mv-xfade-in');
  if(old)old.classList.remove('mv-xfade-in','mv-whip-in');
  if(tr==='xfade'&&old&&old!==el){el.classList.add('mv-xfade-in');cam.appendChild(el);setTimeout(()=>{if(old!==MV.shot)old.remove()},950)}
  else{if(old&&old!==el)old.remove();if(tr==='whip')el.classList.add('mv-whip-in');cam.appendChild(el)}
  MV.shot=el;MV.shotName=o.name||'shot';MV.shotSince=MV.clock;
  MV.shotLog.push({name:MV.shotName,t:+((performance.now()-MV.t0)/1000).toFixed(2),clock:Math.round(MV.clock),tr});
  mvEmit('shot',{name:MV.shotName});
  if(o.bed!==undefined)bed(o.bed);
  if(tr==='black'||o.fromBlack){const b=mvId('mv-black');b.style.transition=`opacity ${o.fadeIn||.55}s ease`;requestAnimationFrame(()=>{b.style.opacity='0'})}
  else mvId('mv-black').style.opacity='0';
  camApply();
  return el;
}
async function fadeToBlack(ms=600){const b=mvId('mv-black');b.style.transition=`opacity ${ms/1000}s ease`;b.style.opacity='1';await wait(ms)}

/* ---------- Overlays ---------- */
function mvTitle(small,bigHtml,sub,o={}){
  const t=mvId('mv-title');
  t.innerHTML=(small?`<div class="t-small mv-type">${esc(small)}</div>`:'')+`<div class="t-big mv-type${o.spread?' spread':''}">${bigHtml}</div>`+(sub?`<div class="t-sub mv-type">${esc(sub)}</div>`:'');
  t.classList.remove('on');void t.offsetWidth;t.classList.add('on');
}
function mvTitleOff(){mvId('mv-title').classList.remove('on')}
function mvLower(name,fact){const l=mvId('mv-lower');l.querySelector('b').textContent=name;l.querySelector('span').textContent=fact||'';l.classList.remove('on');void l.offsetWidth;l.classList.add('on')}
function mvLowerOff(){mvId('mv-lower').classList.remove('on')}
function mvDay(txt){const d=mvId('mv-day');d.textContent=txt||'';d.classList.toggle('on',!!txt)}
let duckN=0,subTimer=0;
function mvDuck(on,why){
  if(on){if(++duckN===1){setMusicDuck(true);msfxDuck();slog('duck',{why,level:AUDIO.duckLevel})}}
  else{duckN=Math.max(0,duckN-1);if(!duckN){setMusicDuck(false);msfxDuck();slog('unduck',{why})}}
}
/* A spoken line: subtitle (+ en-IN voice if enabled); the music ducks to ~25 % underneath. */
function mvSay(who,text,ms=3000,pitch=1.2){
  const s=mvId('mv-sub');
  s.innerHTML=`<i>${esc(who)}:</i> ${esc(text)}`;s.classList.add('on');
  mvDuck(true,'dialogue');
  if(typeof speakAs==='function')speakAs(who,'',text);   // each character's voice profile (js/audio.js)
  clearTimeout(subTimer);
  subTimer=setTimeout(()=>{s.classList.remove('on');mvDuck(false,'dialogue-end')},ms/MV.speed);
}
function mvSayClear(){if(typeof voiceStop==='function')voiceStop();if(mvId('mv-sub').classList.contains('on')){clearTimeout(subTimer);mvId('mv-sub').classList.remove('on');mvDuck(false,'dialogue-cut')}}
function mvFlash(){const f=mvId('mv-flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
function mvSnap(sp,ph){
  const p=mvId('mv-pola'),i=p.querySelector('i');
  if(ph&&ph.url){i.style.backgroundImage=`url("${String(ph.url).replace(/"/g,'%22')}")`;i.textContent=''}
  else{i.style.backgroundImage='';i.textContent=TYPE_ICONS[sp.type]||'📸';i.style.cssText+=';display:grid;place-items:center;font-size:2.4em'}
  p.querySelector('span').textContent=sp.name;
  if(typeof shutterSfx==='function')shutterSfx();
  mvFlash();p.classList.remove('snap');void p.offsetWidth;p.classList.add('snap');
  if(!APP.memories.some(m=>m.id===sp.id))APP.memories.push({id:sp.id,name:sp.name,type:sp.type,photo:ph||null,outfits:{...CHAR_OUTFITS}});
  MV.album=APP.memories.length;
  const a=mvId('mv-album');a.textContent='📸 '+MV.album;a.classList.add('on','bump');setTimeout(()=>a.classList.remove('bump'),300);
}

/* ---------- Inset India map with the progress dot along the real route ---------- */
const INDIA_OUTLINE=[[68.2,23.7],[68.8,22.4],[70.1,20.8],[72.6,21.2],[72.8,19.0],[73.3,16.8],[73.9,15.1],[74.6,13.2],[75.6,11.4],[76.3,9.6],[77.5,8.1],[78.2,8.9],[79.2,9.4],[79.8,10.6],[79.9,12.0],[80.3,13.2],[80.1,15.4],[81.2,16.3],[82.3,16.9],[83.4,17.7],[84.9,19.2],[86.4,20.0],[87.0,21.4],[88.2,21.6],[88.9,21.7],[89.0,22.8],[88.6,24.2],[88.1,24.6],[88.7,25.4],[89.8,25.3],[92.1,24.9],[92.5,22.9],[93.4,23.9],[94.2,23.5],[94.7,25.0],[95.3,26.6],[96.8,27.4],[97.3,28.2],[96.3,29.2],[94.8,29.2],[92.0,27.8],[89.9,26.8],[88.9,27.3],[88.1,27.9],[86.0,27.9],[84.1,27.5],[83.0,27.4],[81.1,28.5],[80.1,28.8],[80.3,30.4],[79.2,31.0],[78.8,31.9],[78.4,32.6],[79.4,32.5],[79.5,33.2],[78.9,34.3],[78.0,35.5],[76.4,35.7],[75.1,35.6],[74.3,34.9],[73.8,34.4],[74.1,33.4],[74.6,32.8],[75.3,32.3],[74.6,31.9],[74.6,31.1],[73.9,30.4],[73.4,29.9],[72.4,28.9],[71.2,27.9],[70.4,28.0],[69.6,27.2],[70.0,26.4],[70.2,25.6],[71.0,24.6],[69.4,24.3],[68.8,24.0]];
const insetXY=(lat,lon)=>[4+(lon-68)/(97.6-68)*92,4+(37.4-lat)/(37.4-6.4)*104];
function insetShow(from,to,rev,durMs){
  const el=mvId('mv-inset');
  const inIndia=p=>p&&p.lat>6&&p.lat<37.5&&p.lon>68&&p.lon<97.6;
  if(!inIndia(from)||!inIndia(to)){el.classList.remove('on');MV.inset=null;return}
  const [x1,y1]=insetXY(from.lat,from.lon),[x2,y2]=insetXY(to.lat,to.lon);
  const mx=(x1+x2)/2-(y2-y1)*.18,my=(y1+y2)/2+(x2-x1)*.18-6;
  const path=INDIA_OUTLINE.map(([lo,la],i)=>{const[x,y]=insetXY(la,lo);return(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}).join('')+'Z';
  el.innerHTML=`<svg viewBox="0 0 100 112"><path d="${path}" fill="rgba(255,248,230,.16)" stroke="rgba(255,248,230,.75)" stroke-width=".7" stroke-linejoin="round"/>
    <path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" fill="none" stroke="rgba(251,191,36,.9)" stroke-width="1" stroke-dasharray="2 1.6"/>
    <circle cx="${x1}" cy="${y1}" r="1.7" fill="#fff"/><circle cx="${x2}" cy="${y2}" r="1.7" fill="#fff"/>
    <circle id="mv-inset-dot" r="2.6" fill="#f43f5e" stroke="#fff" stroke-width=".8"/>
    <text x="${x1+(x1>70?-2.5:2.5)}" y="${y1-2.5}" font-size="4.2" fill="#fff" text-anchor="${x1>70?'end':'start'}" font-family="Inter,sans-serif" font-weight="700">${esc(from.name)}</text>
    <text x="${x2+(x2>70?-2.5:2.5)}" y="${y2+5.5}" font-size="4.2" fill="#fff" text-anchor="${x2>70?'end':'start'}" font-family="Inter,sans-serif" font-weight="700">${esc(to.name)}</text></svg>`;
  MV.inset={x1,y1,mx,my,x2,y2,t0:MV.clock,dur:durMs,rev:false};
  insetDot(0);el.classList.add('on');
}
function insetDot(p){
  const I=MV.inset,d=mvId('mv-inset-dot');if(!I||!d)return;
  const u=1-p,x=u*u*I.x1+2*u*p*I.mx+p*p*I.x2,y=u*u*I.y1+2*u*p*I.my+p*p*I.y2;
  d.setAttribute('cx',x.toFixed(2));d.setAttribute('cy',y.toFixed(2));
}
function insetHide(){mvId('mv-inset').classList.remove('on');MV.inset=null}
