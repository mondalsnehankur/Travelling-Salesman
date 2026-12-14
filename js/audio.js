/* js/audio.js: AudioManager (graph, gains, ducking), procedural Indian music engine and themes, speech, SFX layer.
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === AUDIO MANAGER, PROCEDURAL INDIAN MUSIC ENGINE & VOICE ===
// ============================================================================
let muteSfx=false,voiceOn=false;
const AUD_STORE_KEY='fv_audio_v1';
const loadAudioPrefs=()=>{try{return JSON.parse(localStorage.getItem(AUD_STORE_KEY)||'{}')}catch(e){return{}}};
const savedAud=loadAudioPrefs();

const AUDIO={
  ctx:null,unlocked:false,
  masterGain:null,musicGain:null,sfxGain:null,duckGain:null,
  muted:!!savedAud.muted,
  musicVol:savedAud.musicVol!=null?+savedAud.musicVol:0.6,
  sfxVol:savedAud.sfxVol!=null?+savedAud.sfxVol:0.7,
  explainMusic:!!savedAud.explainMusic, // defaults to OFF
  calmAudio:!!savedAud.calmAudio,       // lowers overall vol & turns off SFX
  ducked:false,duckLevel:0.3, // the movie lowers this to ~25 % under dialogue
  currentTheme:null,previousTheme:null,
  themeLog:[],
  activeTrack:null,fadeOutTracks:[],
  stingerTimer:0,prevTravelTheme:null,
  activeVoices:0,maxVoices:12,
  ksBuffers:new Map(),
  noiseBuffer:null,
  userTracks:Array.isArray(window.USER_TRACKS)?[...window.USER_TRACKS]:[],
  themes:{}
};
muteSfx=AUDIO.muted||AUDIO.calmAudio;

// Attempt loading assets/music/tracks.json when served over HTTP(S)
if(/^https?:/.test(location.protocol)&&!window.TSP_SINGLE){
  fetch('assets/music/tracks.json').then(r=>r.ok?r.json():[]).then(arr=>{
    if(Array.isArray(arr)&&arr.length)AUDIO.userTracks=arr;
  }).catch(()=>{});
}

function saveAudioPrefs(){
  try{
    localStorage.setItem(AUD_STORE_KEY,JSON.stringify({
      muted:AUDIO.muted,musicVol:AUDIO.musicVol,sfxVol:AUDIO.sfxVol,
      explainMusic:AUDIO.explainMusic,calmAudio:AUDIO.calmAudio
    }));
  }catch(e){}
}

// Music Theme Catalog (Procedural Indian-flavoured scales, tempo & instrumentation)
const SC={
  bhupali:[261.63,293.66,329.63,392.00,440.00,523.25,587.33,659.25],     // C D E G A
  yaman:[261.63,293.66,329.63,369.99,392.00,440.00,493.88,523.25],       // C D E F# G A B
  bhimpalasi:[261.63,311.13,349.23,392.00,466.16,523.25,622.25,698.46],  // C Eb F G Bb
  desh:[261.63,293.66,349.23,392.00,493.88,523.25,587.33,659.25],        // C D F G B
  shiv:[261.63,293.66,311.13,392.00,440.00,523.25,587.33,622.25],        // C D Eb G A
  durga:[261.63,293.66,349.23,392.00,440.00,523.25,587.33,698.46]        // C D F G A
};
const THEME_SPECS={
  home_afternoon:{name:'Home Afternoon',bpm:96,scale:SC.bhupali,inst:'sitar',perc:'soft_tabla',drone:true,amb:'none',gain:0.32,
    pat:[0,2,4,5,4,2,1,2, 0,4,5,7,5,4,2,-1]},
  time_passes:{name:'Evening Sunset Pad',bpm:68,scale:SC.yaman,inst:'flute_pad',perc:'none',drone:true,amb:'none',gain:0.28,
    pat:[4,5,3,2,4,-1,6,5, 4,2,1,0,2,-1,-1,-1]},
  dad_dinner:{name:'Homely Dinner',bpm:80,scale:SC.bhupali,inst:'sitar_pad',perc:'soft_tabla',drone:true,amb:'none',gain:0.24,
    pat:[2,4,2,1,0,-1,2,4, 5,4,2,1,0,-1,1,-1]},
  planning:{name:'Thoughtful Planning',bpm:76,scale:SC.shiv,inst:'marimba',perc:'none',drone:true,amb:'none',gain:0.16,
    pat:[0,-1,3,4,3,-1,2,0, 1,-1,3,4,5,-1,4,-1]},
  travel_train:{name:'Train Chug Express',bpm:118,scale:SC.bhupali,inst:'flute',perc:'train_chug',drone:false,amb:'none',gain:0.34,
    pat:[0,2,4,4,5,4,2,0, 4,5,7,5,4,2,1,2]},
  travel_flight:{name:'Airy Cloud Flight',bpm:84,scale:SC.yaman,inst:'airy_pad',perc:'none',drone:true,amb:'wind_soft',gain:0.30,
    pat:[4,-1,6,7,5,-1,3,4, 2,-1,4,5,7,-1,6,-1]},
  travel_car:{name:'Road Trip Groove',bpm:116,scale:SC.durga,inst:'sitar',perc:'dholak',drone:false,amb:'none',gain:0.34,
    pat:[0,0,2,4,3,4,5,-1, 4,3,2,0,1,2,0,-1]},
  dest_beach:{name:'Goa Coastal Breeze',bpm:108,scale:SC.durga,inst:'sitar',perc:'dholak',drone:false,amb:'waves',gain:0.34,
    pat:[2,4,5,7,5,4,2,3, 4,5,4,2,0,2,3,-1]},
  dest_rajasthan:{name:'Royal Desert Sitar',bpm:112,scale:SC.desh,inst:'sitar',perc:'dholak',drone:true,amb:'wind',gain:0.35,
    pat:[0,1,3,4,6,4,3,1, 3,4,7,6,4,3,1,0]},
  dest_kerala:{name:'Backwaters Flute',bpm:78,scale:SC.bhimpalasi,inst:'flute_pad',perc:'soft_tabla',drone:true,amb:'ripples',gain:0.32,
    pat:[0,1,3,4,5,-1,4,3, 1,0,3,4,6,-1,4,1]},
  dest_hills:{name:'Himalayan Bells',bpm:82,scale:SC.shiv,inst:'bells_pad',perc:'none',drone:true,amb:'wind',gain:0.32,
    pat:[0,3,4,7,5,-1,4,3, 2,4,3,1,0,-1,3,-1]},
  dest_temple:{name:'Sacred Temple Drone',bpm:72,scale:SC.shiv,inst:'bells_sitar',perc:'soft_tabla',drone:true,amb:'bells',gain:0.32,
    pat:[0,-1,4,5,4,-1,3,2, 0,-1,2,3,4,-1,0,-1]},
  dest_monument:{name:'Regal Heritage',bpm:74,scale:SC.yaman,inst:'sitar_pad',perc:'soft_tabla',drone:true,amb:'none',gain:0.32,
    pat:[2,3,4,6,7,-1,6,4, 3,2,1,0,1,2,4,-1]},
  dest_city:{name:'Vibrant Urban Groove',bpm:120,scale:SC.bhupali,inst:'marimba',perc:'dholak',drone:false,amb:'urban',gain:0.34,
    pat:[0,2,4,2,5,4,7,5, 4,2,0,4,5,4,2,0]},
  dest_fallback:{name:'Happy Family Travel',bpm:108,scale:SC.bhupali,inst:'sitar',perc:'dholak',drone:false,amb:'none',gain:0.32,
    pat:[0,2,4,5,4,2,0,4, 5,7,5,4,2,1,0,-1]},
  night_lullaby:{name:'Goodnight Lullaby',bpm:64,scale:SC.bhupali,inst:'lullaby',perc:'none',drone:true,amb:'none',gain:0.24,
    pat:[4,2,0,-1,5,4,2,-1, 1,2,4,2,0,-1,-1,-1]}
};

function ensureAudioGraph(){
  if(AUDIO.ctx){if(AUDIO.ctx.state==='suspended'&&!document.hidden)AUDIO.ctx.resume().catch(()=>{});return AUDIO.ctx}
  const Ctx=window.AudioContext||window.webkitAudioContext;
  if(!Ctx)return null;
  const ctx=new Ctx();
  AUDIO.ctx=ctx;
  AUDIO.masterGain=ctx.createGain();
  AUDIO.musicGain=ctx.createGain();
  AUDIO.duckGain=ctx.createGain();
  AUDIO.sfxGain=ctx.createGain();
  AUDIO.musicGain.connect(AUDIO.duckGain);
  AUDIO.duckGain.connect(AUDIO.masterGain);
  AUDIO.sfxGain.connect(AUDIO.masterGain);
  AUDIO.masterGain.connect(ctx.destination);
  // Shared 1.5s white-noise buffer for tabla/waves/wind/scratch SFX
  const nLen=Math.floor(ctx.sampleRate*1.5),nb=ctx.createBuffer(1,nLen,ctx.sampleRate),ch=nb.getChannelData(0);
  for(let i=0;i<nLen;i++)ch[i]=Math.random()*2-1;
  AUDIO.noiseBuffer=nb;
  syncAudioGains(true);
  if(ctx.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{});
  return ctx;
}
function ac(){return ensureAudioGraph()}

function unlockAudio(){
  const ctx=ensureAudioGraph();
  AUDIO.unlocked=true;
  const h=$('#sound-hint');if(h)h.hidden=true;
  if(ctx&&ctx.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{});
  syncAudioGains(false);
  if(AUDIO.currentTheme&&!AUDIO.activeTrack&&!(window.MOVIE&&MOVIE.blocksTheme(AUDIO.currentTheme)))startThemeTrack(AUDIO.currentTheme);
}

function syncAudioGains(immediate){
  muteSfx=AUDIO.muted||AUDIO.calmAudio;
  if(AUDIO.muted&&typeof voiceStop==='function')voiceStop();
  const bMute=$('#btn-mute');
  if(bMute){bMute.textContent=AUDIO.muted?'🔇 Muted':'🔊 Audio';bMute.classList.toggle('muted',AUDIO.muted)}
  if($('#rng-mus'))$('#rng-mus').value=AUDIO.musicVol;
  if($('#rng-sfx'))$('#rng-sfx').value=AUDIO.sfxVol;
  if($('#chk-calm-aud'))$('#chk-calm-aud').checked=AUDIO.calmAudio;
  if($('#chk-xp-mus'))$('#chk-xp-mus').checked=AUDIO.explainMusic;
  if(!AUDIO.ctx)return;
  const now=AUDIO.ctx.currentTime;
  const calmScale=AUDIO.calmAudio?0.45:1;
  const mTarget=AUDIO.muted?0:(AUDIO.musicVol*calmScale);
  const sTarget=(AUDIO.muted||AUDIO.calmAudio)?0:(AUDIO.sfxVol);
  const dTarget=AUDIO.ducked?(AUDIO.duckLevel||0.3):1.0;
  const ramp=immediate?0.01:0.18;
  try{
    AUDIO.musicGain.gain.setTargetAtTime(mTarget,now,ramp);
    AUDIO.sfxGain.gain.setTargetAtTime(sTarget,now,ramp);
    AUDIO.duckGain.gain.setTargetAtTime(dTarget,now,0.12);
  }catch(e){}
}

function setMusicDuck(on){
  AUDIO.ducked=!!on;
  if(!AUDIO.ctx)return;
  try{AUDIO.duckGain.gain.setTargetAtTime(AUDIO.ducked?(AUDIO.duckLevel||0.3):1.0,AUDIO.ctx.currentTime,0.12)}catch(e){}
}

// Cached Karplus-Strong plucked-string buffer (sitar/veena timbre)
function getKsBuffer(freq){
  const key=Math.round(freq*10);
  if(AUDIO.ksBuffers.has(key))return AUDIO.ksBuffers.get(key);
  const ctx=AUDIO.ctx,sr=ctx.sampleRate,dur=1.4,len=Math.floor(sr*dur);
  const buf=ctx.createBuffer(1,len,sr),out=buf.getChannelData(0);
  const N=Math.max(12,Math.round(sr/freq)),dl=new Float32Array(N);
  for(let i=0;i<N;i++)dl[i]=Math.random()*2-1;
  let ptr=0;
  for(let i=0;i<len;i++){
    const next=(ptr+1)%N;
    const avg=0.992*0.5*(dl[ptr]+dl[next]); // warm metallic sitar decay
    out[i]=dl[ptr];
    dl[ptr]=avg;
    ptr=next;
  }
  AUDIO.ksBuffers.set(key,buf);
  return buf;
}

function voiceSlot(dur){
  if(AUDIO.activeVoices>=AUDIO.maxVoices)return false;
  AUDIO.activeVoices++;
  setTimeout(()=>{AUDIO.activeVoices=Math.max(0,AUDIO.activeVoices-1)},Math.max(50,dur*1000+40));
  return true;
}

function playTrackNote(track,freq,t,dur,inst,vol=0.22){
  const ctx=AUDIO.ctx;if(!ctx||!track||track.stopped||!voiceSlot(dur))return;
  const dst=track.gain;
  try{
    if(inst==='sitar'||inst==='sitar_pad'||inst==='bells_sitar'){
      const src=ctx.createBufferSource();src.buffer=getKsBuffer(freq);
      const flt=ctx.createBiquadFilter();flt.type='bandpass';flt.frequency.setValueAtTime(freq*2.4,t);flt.Q.value=0.9;
      const g=ctx.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+Math.min(1.3,dur*1.6));
      src.connect(flt);flt.connect(g);g.connect(dst);src.start(t);src.stop(t+1.35);
      if(inst==='sitar_pad'&&Math.random()<0.45){
        const p=ctx.createOscillator(),pg=ctx.createGain();p.type='triangle';p.frequency.setValueAtTime(freq*0.5,t);
        pg.gain.setValueAtTime(0.001,t);pg.gain.linearRampToValueAtTime(vol*0.28,t+0.12);pg.gain.exponentialRampToValueAtTime(0.001,t+dur*2.2);
        p.connect(pg);pg.connect(dst);p.start(t);p.stop(t+dur*2.25);
      }
      if(inst==='bells_sitar'){
        const b=ctx.createOscillator(),bg=ctx.createGain();b.type='sine';b.frequency.setValueAtTime(freq*2,t);
        bg.gain.setValueAtTime(vol*0.35,t);bg.gain.exponentialRampToValueAtTime(0.001,t+dur*2);
        b.connect(bg);bg.connect(dst);b.start(t);b.stop(t+dur*2.05);
      }
    }else if(inst==='flute'||inst==='flute_pad'){
      const o=ctx.createOscillator(),lfo=ctx.createOscillator(),lg=ctx.createGain(),g=ctx.createGain();
      o.type='sine';o.frequency.setValueAtTime(freq,t);
      lfo.frequency.setValueAtTime(5.2,t);lg.gain.setValueAtTime(freq*0.012,t);
      lfo.connect(lg);lg.connect(o.frequency);
      g.gain.setValueAtTime(0.001,t);g.gain.linearRampToValueAtTime(vol*0.75,t+0.07);g.gain.exponentialRampToValueAtTime(0.001,t+dur*1.3);
      o.connect(g);g.connect(dst);o.start(t);lfo.start(t);o.stop(t+dur*1.35);lfo.stop(t+dur*1.35);
    }else if(inst==='bells_pad'||inst==='lullaby'){
      const o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.setValueAtTime(freq,t);
      o2.type='triangle';o2.frequency.setValueAtTime(freq*2,t);
      g.gain.setValueAtTime(0.001,t);g.gain.linearRampToValueAtTime(vol*(inst==='lullaby'?0.5:0.7),t+0.02);
      g.gain.exponentialRampToValueAtTime(0.001,t+dur*2.4);
      o.connect(g);o2.connect(g);g.connect(dst);o.start(t);o2.start(t);o.stop(t+dur*2.5);o2.stop(t+dur*2.5);
    }else if(inst==='airy_pad'){
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='triangle';o.frequency.setValueAtTime(freq,t);
      g.gain.setValueAtTime(0.001,t);g.gain.linearRampToValueAtTime(vol*0.55,t+0.2);g.gain.exponentialRampToValueAtTime(0.001,t+dur*2.5);
      o.connect(g);g.connect(dst);o.start(t);o.stop(t+dur*2.55);
    }else{ // marimba
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.setValueAtTime(freq,t);
      g.gain.setValueAtTime(vol*0.7,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur*0.9);
      o.connect(g);g.connect(dst);o.start(t);o.stop(t+dur*0.95);
    }
  }catch(e){}
}

function playTrackPerc(track,step,t,style){
  const ctx=AUDIO.ctx;if(!ctx||!track||track.stopped||style==='none'||!voiceSlot(0.2))return;
  const dst=track.gain;
  try{
    if(style==='train_chug'){
      // Classic clickety-clack: chicka-chicka-CHUG!
      const acc=(step%4===0)?0.22:(step%2===0)?0.11:0.06;
      const n=ctx.createBufferSource();n.buffer=AUDIO.noiseBuffer;
      const flt=ctx.createBiquadFilter();flt.type='bandpass';flt.frequency.value=step%4===0?950:2200;flt.Q.value=2.4;
      const g=ctx.createGain();g.gain.setValueAtTime(acc,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.07);
      n.connect(flt);flt.connect(g);g.connect(dst);n.start(t);n.stop(t+0.08);
    }else{ // soft_tabla or dholak
      const isStrong=(style==='dholak');
      const down=(step%4===0),mid=(step%4===2);
      if(down){
        const o=ctx.createOscillator(),g=ctx.createGain();
        o.type='sine';o.frequency.setValueAtTime(118,t);o.frequency.exponentialRampToValueAtTime(64,t+0.12);
        g.gain.setValueAtTime(isStrong?0.26:0.15,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.16);
        o.connect(g);g.connect(dst);o.start(t);o.stop(t+0.17);
      }else if(mid||step%4===3){
        const o=ctx.createOscillator(),g=ctx.createGain();
        o.type='triangle';o.frequency.setValueAtTime(mid?290:360,t);o.frequency.exponentialRampToValueAtTime(210,t+0.06);
        g.gain.setValueAtTime(isStrong?0.13:0.08,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.08);
        o.connect(g);g.connect(dst);o.start(t);o.stop(t+0.09);
      }
    }
  }catch(e){}
}

function attachAmbience(track,spec){
  const ctx=AUDIO.ctx,nodes=[];
  if(spec.drone){
    // Tanpura drone (Sa 130.8Hz + Pa 196.0Hz)
    [130.81,196.00].forEach((f,i)=>{
      const o=ctx.createOscillator(),flt=ctx.createBiquadFilter(),g=ctx.createGain();
      o.type='sawtooth';o.frequency.value=f*(i?1.001:0.999);
      flt.type='lowpass';flt.frequency.value=420;
      g.gain.value=0.055;
      o.connect(flt);flt.connect(g);g.connect(track.gain);o.start();
      nodes.push(o);
    });
  }
  if(spec.amb==='waves'||spec.amb==='wind'||spec.amb==='wind_soft'||spec.amb==='ripples'){
    const src=ctx.createBufferSource();src.buffer=AUDIO.noiseBuffer;src.loop=true;
    const flt=ctx.createBiquadFilter();flt.type='bandpass';
    flt.frequency.value=spec.amb==='waves'?380:spec.amb==='ripples'?720:540;
    flt.Q.value=spec.amb==='wind'?1.8:0.7;
    const lfo=ctx.createOscillator(),lg=ctx.createGain(),g=ctx.createGain();
    lfo.frequency.value=spec.amb==='waves'?0.18:0.12;
    lg.gain.value=spec.amb==='waves'?0.09:0.04;
    g.gain.value=spec.amb==='waves'?0.11:0.055;
    lfo.connect(lg);lg.connect(g.gain);
    src.connect(flt);flt.connect(g);g.connect(track.gain);
    src.start();lfo.start();nodes.push(src,lfo);
  }
  track.nodes=nodes;
}

function createProceduralTrack(themeId){
  const spec=THEME_SPECS[themeId]||THEME_SPECS.dest_fallback;
  const ctx=AUDIO.ctx;
  const gain=ctx.createGain();
  gain.gain.setValueAtTime(0.0001,ctx.currentTime);
  gain.connect(AUDIO.musicGain);
  const track={id:themeId,spec,gain,nodes:[],timer:0,step:0,nextTime:ctx.currentTime+0.05,stopped:false,audioEl:null};
  attachAmbience(track,spec);

  // Lookahead scheduler (25ms interval + 0.14s Web Audio lookahead -> rock-solid timing)
  const scheduleAhead=0.14;
  track.timer=setInterval(()=>{
    if(track.stopped||!AUDIO.ctx||AUDIO.ctx.state!=='running')return;
    const tod=(typeof AMBIENT!=='undefined'&&themeId==='time_passes')?AMBIENT.timeOfDay:0;
    const stepDur=(60/spec.bpm)/2; // eighth notes
    while(track.nextTime<AUDIO.ctx.currentTime+scheduleAhead){
      const si=track.step%spec.pat.length;
      const deg=spec.pat[si];
      if(deg>=0){
        // Calm density reduction late in S3 time_passes
        const skipLate=(themeId==='time_passes'&&tod>0.55&&(si%2===1));
        if(!skipLate){
          const f=spec.scale[deg%spec.scale.length];
          const vol=themeId==='time_passes'?(0.2-tod*0.07):0.22;
          playTrackNote(track,f,track.nextTime,stepDur*1.4,spec.inst,vol);
        }
      }
      if(track.step%4===0&&spec.drone===false){
        // Gentle root bass pulse
        playTrackNote(track,spec.scale[0]*0.5,track.nextTime,stepDur*1.8,'airy_pad',0.14);
      }
      playTrackPerc(track,track.step,track.nextTime,spec.perc);
      // Occasional ambience spice (seagull at beach, bell at temple, horn in urban city)
      if(si===8&&spec.amb==='waves'&&Math.random()<0.45){
        playTrackNote(track,1180,track.nextTime,0.22,'flute',0.06);
      }else if(si===0&&spec.amb==='urban'&&Math.random()<0.35){
        playTrackNote(track,520,track.nextTime,0.14,'airy_pad',0.04);
      }
      track.nextTime+=stepDur;
      track.step++;
    }
  },25);
  return track;
}

function createUserTrack(u){
  const ctx=AUDIO.ctx,gain=ctx.createGain();
  gain.gain.setValueAtTime(0.0001,ctx.currentTime);
  gain.connect(AUDIO.musicGain);
  const el=new Audio(u.file);el.loop=true;el.crossOrigin='anonymous';
  const src=ctx.createMediaElementSource(el);
  src.connect(gain);
  el.play().catch(()=>{});
  return{id:u.id,spec:{gain:0.85},gain,nodes:[],timer:0,stopped:false,audioEl:el};
}

function stopTrack(tr,fadeSec=1.5){
  if(!tr||tr.stopped)return;
  tr.stopped=true;
  if(tr.timer){clearInterval(tr.timer);tr.timer=0}
  if(AUDIO.ctx){
    const now=AUDIO.ctx.currentTime;
    try{tr.gain.gain.setTargetAtTime(0.0001,now,Math.max(0.08,fadeSec/4))}catch(e){}
  }
  setTimeout(()=>{
    tr.nodes.forEach(n=>{try{n.stop()}catch(e){}});
    if(tr.audioEl){try{tr.audioEl.pause();tr.audioEl.src=''}catch(e){}}
    try{tr.gain.disconnect()}catch(e){}
  },Math.round(fadeSec*1000+150));
}

function startThemeTrack(themeId,fadeOutTotalSec=0,fadeInSec=1.5,level=1){
  if(!AUDIO.ctx)return;
  if(AUDIO.activeTrack)stopTrack(AUDIO.activeTrack,1.6);
  const u=AUDIO.userTracks.find(t=>t.id===themeId&&t.file);
  const tr=u?createUserTrack(u):createProceduralTrack(themeId);
  AUDIO.activeTrack=tr;
  const now=AUDIO.ctx.currentTime,targetGain=((tr.spec&&tr.spec.gain)||0.32)*(level>0?level:1);
  try{
    tr.gain.gain.setValueAtTime(0.0001,now);
    tr.gain.gain.linearRampToValueAtTime(targetGain,now+Math.max(.05,fadeInSec));
    if(fadeOutTotalSec>0){
      tr.gain.gain.setValueAtTime(targetGain,now+Math.max(2,fadeOutTotalSec-3));
      tr.gain.gain.linearRampToValueAtTime(0.0001,now+fadeOutTotalSec);
    }
  }catch(e){}
}

function setMusicTheme(themeId,opts={}){
  if(window.MOVIE&&MOVIE.blocksTheme(themeId))return; // a travel-song cue is playing: the theme waits for the cue's end (only one music source at a time)
  if(AUDIO.stingerTimer){clearTimeout(AUDIO.stingerTimer);AUDIO.stingerTimer=0}
  if(themeId&&AUDIO.currentTheme!==themeId){
    AUDIO.previousTheme=AUDIO.currentTheme;
    AUDIO.currentTheme=themeId;
    AUDIO.themeLog.push(themeId);
  }
  if(AUDIO.unlocked&&AUDIO.ctx&&themeId)startThemeTrack(themeId,opts.fadeOutSec||0,opts.fadeIn||1.5,opts.level||1);
  else if(AUDIO.unlocked&&AUDIO.ctx&&!themeId&&AUDIO.activeTrack){stopTrack(AUDIO.activeTrack,0.6);AUDIO.activeTrack=null}
}

function stopMusic(fadeSec=0.8){
  if(AUDIO.stingerTimer){clearTimeout(AUDIO.stingerTimer);AUDIO.stingerTimer=0}
  if(AUDIO.activeTrack){stopTrack(AUDIO.activeTrack,fadeSec);AUDIO.activeTrack=null}
}

function themeForPlace(placeName,spotType){
  const pn=String(placeName||'').toLowerCase();
  if(/goa/.test(pn)||spotType==='beach')return'dest_beach';
  if(/jaipur|udaipur/.test(pn))return'dest_rajasthan';
  if(/kerala|alleppey|kochi|munnar/.test(pn))return'dest_kerala';
  if(/manali|kashmir|gulmarg|shimla|ladakh|leh/.test(pn)||spotType==='snow')return'dest_hills';
  if(/varanasi|banaras|kashi|haridwar|rishikesh/.test(pn)||spotType==='temple')return'dest_temple';
  if(/agra|taj/.test(pn)||spotType==='monument')return'dest_monument';
  if(/mumbai|delhi|bengaluru|kolkata|chennai|pune|hyderabad/.test(pn)||spotType==='market'||spotType==='food')return'dest_city';
  return'dest_fallback';
}

function playDestinationStinger(placeName,spotType,resumeTheme){
  if(window.MOVIE&&MOVIE.active())return; // no destination stingers during the movie
  const destTh=themeForPlace(placeName,spotType);
  setMusicTheme(destTh);
  if(resumeTheme){
    AUDIO.stingerTimer=setTimeout(()=>{AUDIO.stingerTimer=0;if(APP.scene===8)setMusicTheme(resumeTheme)},7500);
  }
}

function updateExplainMusic(){
  if(APP.scene===75||APP.scene===70){
    if(AUDIO.explainMusic)setMusicTheme('planning');
    else stopMusic(0.5);
  }
}

// === SFX LAYER (routed cleanly through AUDIO.sfxGain) ===
function tone(f,d,ty='sine',g=.1,t0=0,f2){
  if(AUDIO.muted||AUDIO.calmAudio||!AUDIO.unlocked)return;
  const a=AUDIO.ctx;if(!a)return;
  try{
    const o=a.createOscillator(),v=a.createGain(),t=a.currentTime+t0;
    o.type=ty;o.frequency.setValueAtTime(f,t);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(v);v.connect(AUDIO.sfxGain||a.destination);o.start(t);o.stop(t+d);
  }catch(e){}
}
function noise(d,f,g=.08,q=1,ty='bandpass'){
  if(AUDIO.muted||AUDIO.calmAudio||!AUDIO.unlocked)return;
  const a=AUDIO.ctx;if(!a)return;
  try{
    const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);
    for(let i=0;i<n;i++)x[i]=Math.random()*2-1;
    const s=a.createBufferSource(),fl=a.createBiquadFilter(),v=a.createGain(),t=a.currentTime;
    s.buffer=b;fl.type=ty;fl.frequency.value=f;fl.Q.value=q;
    v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);
    s.connect(fl);fl.connect(v);v.connect(AUDIO.sfxGain||a.destination);s.start(t);
  }catch(e){}
}
const ka=()=>{tone(880,.11,'triangle',.12);tone(1320,.22,'triangle',.12,.1)};
const fanfare=()=>{[523,659,784,1047].forEach((f,k)=>tone(f,.36,'triangle',.12,k*.14));[523,659,784].forEach(f=>tone(f,.75,'triangle',.08,.6))};
function keyLockSfx(){noise(.05,2800,.14,6,'bandpass');tone(1680,.04,'square',.06,.06);noise(.06,1400,.12,4,'bandpass');tone(620,.07,'triangle',.08,.18)}
function dogBarkSfx(){tone(420,.09,'sawtooth',.09,0,260);tone(480,.11,'sawtooth',.09,.16,280)}
function catPounceSfx(){tone(680,.11,'sine',.07,0,340);noise(.06,360,.08,1.5,'lowpass')}
function footstepsSfx(snow=false){for(let i=0;i<3;i++)setTimeout(()=>noise(.045,snow?2600:480,.08,1.4,'bandpass'),i*190)}
function plateClinksSfx(){tone(2250,.06,'sine',.05,0);tone(2840,.08,'sine',.04,.22);tone(1980,.06,'sine',.045,.48)}
function penScratchSfx(){noise(.07,3200,.045,3,'bandpass')}
function trainWhistleSfx(){tone(440,.45,'triangle',.11,0,432);tone(554,.45,'triangle',.09,0,545);tone(440,.55,'triangle',.11,.55)}
function cabinChimeSfx(){tone(784,.28,'sine',.11,0);tone(659,.45,'sine',.1,.28)}
function carHornSfx(){tone(415,.11,'sawtooth',.08,0);tone(523,.11,'sawtooth',.08,0);tone(415,.14,'sawtooth',.08,.16);tone(523,.14,'sawtooth',.08,.16)}
function shutterSfx(){noise(.035,3400,.16,2,'highpass');tone(1900,.03,'square',.05,.05);noise(.07,1100,.12,2,'bandpass')}

// ============================================================================
// === CHARACTER VOICES (Web Speech API, offline system voices) ===
// ============================================================================
/* One profile per speaker. Picks prefer localService voices (they work offline):
   the named voice (Rishi / Veena) → en-IN of the right gender → en-GB/en-US of the right gender → the default voice.
   Each profile keeps its own pitch and rate, so the four still sound different on any fallback.
   Settings ⚙ → Voices can override voice/pitch/rate per character (saved in localStorage). */
const VOICES={
  papa: {label:'Papa', gender:'male',  prefer:'Rishi',pitch:0.8, rate:0.92,test:"Hi, I'm Papa!"},
  mom:  {label:'Mom',  gender:'female',prefer:'Veena',pitch:1.05,rate:0.98,test:"Hi, I'm Mom!"},
  aarav:{label:'Aarav',gender:'male',  prefer:'Rishi',pitch:1.55,rate:1.1, test:"Hi, I'm Aarav!"},
  diya: {label:'Diya', gender:'female',prefer:'Veena',pitch:1.8, rate:1.12,test:"Hi, I'm Diya!"}
};
const VOICE_STORE_KEY='fv_voices_v1';
const VOICE_PREFS=(()=>{try{return JSON.parse(localStorage.getItem(VOICE_STORE_KEY)||'{}')||{}}catch(e){return{}}})(); // {papa:{uri,pitch,rate},…}
const VOICE_STATE={list:[],ready:false,readyP:null,picks:{},last:null,log:[]};
let voiceReq=0,voiceSeq=0;
// System voices carry no gender field: known names (macOS, Windows, Android, Chrome) + "Male"/"Female" in the name.
const VOICE_FEMALE_RE=/\bfemale\b|\b(veena|isha|lekha|heera|neerja|kalpana|swara|aditi|raveena|samantha|martha|kathy|nicky|karen|moira|tessa|serena|kate|fiona|victoria|allison|ava|susan|zoe|flo|shelley|sandy|grandma|catherine|zira|hazel|aria|jenny|libby|sonia|michelle|emma|joanna|salli|kimberly|ivy|amy)\b/i;
const VOICE_MALE_RE=/\bmale\b|\b(rishi|ravi|prabhat|hemant|daniel|arthur|aaron|fred|tom|alex|oliver|gordon|lee|ralph|reed|eddy|rocko|grandpa|junior|thomas|david|mark|guy|ryan|george|eric|roger|christopher|william|james|brian|matthew|joey|justin)\b/i;
const VOICE_NOVELTY_RE=/^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|pipe organ)\b/i;
// en-GB/en-US fallback order (user examples first: Daniel / Samantha)
const VOICE_FALLBACK={male:['daniel','arthur','aaron','fred','tom','alex','oliver','reed','eddy','rocko','ralph','grandpa','junior'],
  female:['samantha','martha','kathy','nicky','serena','kate','victoria','allison','ava','susan','zoe','flo','shelley','sandy','grandma']};
const voiceLang=v=>String(v.lang||'').replace('_','-').toLowerCase();
const voiceGender=v=>VOICE_FEMALE_RE.test(v.name)?'female':VOICE_MALE_RE.test(v.name)?'male':'';
function voicesLoad(){
  const vs=('speechSynthesis' in window&&speechSynthesis.getVoices())||[];
  if(vs.length&&(vs.length!==VOICE_STATE.list.length||!VOICE_STATE.ready)){VOICE_STATE.list=vs;VOICE_STATE.ready=true;VOICE_STATE.picks={}}
  return vs.length;
}
/* Resolves once the voice list is known (Chrome fills it after 'voiceschanged'); never waits more than 2 s. */
function voicesInit(){
  if(VOICE_STATE.readyP)return VOICE_STATE.readyP;
  if(!('speechSynthesis' in window))return VOICE_STATE.readyP=Promise.resolve([]);
  speechSynthesis.addEventListener('voiceschanged',()=>{voicesLoad();if(typeof voiceSettingsRender==='function')voiceSettingsRender()});
  VOICE_STATE.readyP=new Promise(res=>{
    if(voicesLoad())return res(VOICE_STATE.list);
    const t=setTimeout(()=>{voicesLoad();res(VOICE_STATE.list)},2000);
    speechSynthesis.addEventListener('voiceschanged',()=>{if(voicesLoad()){clearTimeout(t);res(VOICE_STATE.list)}});
  });
  return VOICE_STATE.readyP;
}
function voiceProfile(key){
  const d=VOICES[key]||VOICES.mom,s=VOICE_PREFS[key]||{};
  return{pitch:s.pitch!=null?+s.pitch:d.pitch,rate:s.rate!=null?+s.rate:d.rate,uri:s.uri||''};
}
/* Automatic pick for one profile: lower rank wins; offline (localService) voices always before online ones. */
function voiceAuto(key){
  const p=VOICES[key]||VOICES.mom,vs=VOICE_STATE.list;let best=null,bestR=Infinity,tier='';
  for(const v of vs){
    if(VOICE_NOVELTY_RE.test(v.name))continue;
    const lang=voiceLang(v),g=voiceGender(v),n=v.name.toLowerCase(),off=v.localService===false?100:0;
    let r=Infinity,t='';
    if(n.split(/[\s(]/)[0]===p.prefer.toLowerCase()&&/^en/.test(lang)){r=0;t='named'}
    else if(lang==='en-in'&&g===p.gender){r=10;t='en-IN '+p.gender}
    else if((lang==='en-gb'||lang==='en-us')&&g===p.gender){const i=VOICE_FALLBACK[p.gender].indexOf(n.split(/[\s(]/)[0]);r=20+(i<0?50:i)*.5;t='en-'+lang.slice(3).toUpperCase()+' '+p.gender}
    if(r+off<bestR){bestR=r+off;best=v;tier=t+(off?' (online)':'')}
  }
  if(!best){best=vs.find(v=>v.default)||vs.find(v=>/^en/.test(voiceLang(v)))||vs[0]||null;tier='default voice'}
  return{voice:best,tier};
}
function voicePick(key){
  if(!VOICE_STATE.ready)voicesLoad();
  const pr=voiceProfile(key);
  const cacheKey=key+'|'+pr.uri;
  if(VOICE_STATE.picks[cacheKey])return VOICE_STATE.picks[cacheKey];
  let pick=null;
  if(pr.uri){const v=VOICE_STATE.list.find(x=>x.voiceURI===pr.uri||x.name===pr.uri);if(v)pick={voice:v,tier:'chosen in Settings'}}
  if(!pick)pick=voiceAuto(key);
  return VOICE_STATE.picks[cacheKey]=pick;
}
/* Speaker label / bubble class → voice profile. A line without a speaker is narrated in Mom's voice. */
function voiceKeyFor(who,roleCls){
  const c=String(roleCls||''),w=String(who||'').toLowerCase();
  if(/spk-dad|\bdad\b/.test(c))return'papa';if(/spk-mom|\bmom\b/.test(c))return'mom';
  if(/spk-boy|\bboy\b/.test(c))return'aarav';if(/spk-girl|\bgirl\b/.test(c))return'diya';
  if(/papa|\bdad|father/.test(w))return'papa';if(/aarav|\bboy/.test(w))return'aarav';
  if(/diya|\bgirl/.test(w))return'diya';
  return'mom';
}
function voiceUtterance(key,text){
  const pr=voiceProfile(key),pk=voicePick(key),u=new SpeechSynthesisUtterance(text);
  if(pk.voice){u.voice=pk.voice;u.lang=pk.voice.lang}else u.lang='en-IN';
  u.pitch=Math.max(0,Math.min(2,pr.pitch));u.rate=Math.max(.5,Math.min(2,pr.rate));
  u.volume=AUDIO.calmAudio?.7:1;               // Calm mode: quieter voices
  return u;
}
/* Speak [[profileKey,text],…] in order, replacing whatever was being said. Music ducks underneath.
   o.test: the Settings ▶ button (plays even when Voice is off). Mute always silences voices. */
function speakLines(lines,o={}){
  if(!('speechSynthesis' in window)||AUDIO.muted)return false;
  if(!o.test&&!voiceOn)return false;
  const L=(lines||[]).filter(l=>l&&l[1]!=null&&String(l[1]).trim()).map(([k,t])=>[VOICES[k]?k:'mom',String(t).replace(/<[^>]*>/g,'')]);
  if(!L.length)return false;
  const req=++voiceReq;
  setMusicDuck(true);
  const run=()=>{
    if(req!==voiceReq)return;
    try{
      speechSynthesis.cancel();
      const my=++voiceSeq;
      L.forEach(([key,text],i)=>{
        const u=voiceUtterance(key,text);
        if(i===L.length-1)u.onend=u.onerror=()=>{
          if(my!==voiceSeq)return;
          if(typeof duckN!=='undefined'&&duckN>0)return;   // the movie keeps its own duck until the subtitle ends
          if(!$('#speech-wrap').innerHTML)setMusicDuck(false);
        };
        speechSynthesis.speak(u);
      });
      VOICE_STATE.last=L.map(([key,text])=>{const pk=voicePick(key),pr=voiceProfile(key);return{key,voice:pk.voice?pk.voice.name:null,lang:pk.voice?pk.voice.lang:null,pitch:pr.pitch,rate:pr.rate,text:text.slice(0,80)}});
      VOICE_STATE.log.push(...VOICE_STATE.last);if(VOICE_STATE.log.length>200)VOICE_STATE.log.splice(0,VOICE_STATE.log.length-200);
    }catch(e){}
  };
  if(VOICE_STATE.ready)run();else voicesInit().then(run);
  return true;
}
function speakAs(who,roleCls,text){return speakLines([[voiceKeyFor(who,roleCls),text]])}
function speak(txt){return speakLines([['mom',txt]])}   // older call sites: narrator (Mom)
/* Stop speaking now (Skip / Esc / scene change / mute / Voice off). Pending ends are ignored. */
function voiceStop(){
  voiceReq++;voiceSeq++;
  if('speechSynthesis' in window)try{speechSynthesis.cancel()}catch(e){}
}
function voicePause(on){if('speechSynthesis' in window)try{on?speechSynthesis.pause():speechSynthesis.resume()}catch(e){}}
function voiceSavePrefs(){try{localStorage.setItem(VOICE_STORE_KEY,JSON.stringify(VOICE_PREFS))}catch(e){}}

/* ---------- Settings ⚙ → Voices (mounted by the settings dialog) ---------- */
const VOICE_UI={el:null};
function voiceSettingsMount(el){VOICE_UI.el=el;voiceSettingsRender();voicesInit().then(voiceSettingsRender)}
function voiceSettingsRender(){
  const el=VOICE_UI.el;if(!el)return;
  const vs=VOICE_STATE.list.filter(v=>/^en/.test(voiceLang(v)));
  const rank=v=>{const l=voiceLang(v);return(VOICE_NOVELTY_RE.test(v.name)?30:0)+(l==='en-in'?0:l==='en-gb'||l==='en-us'?10:20)+(v.localService===false?5:0)};
  const sorted=vs.slice().sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name));
  const opt=v=>`<option value="${esc(v.voiceURI||v.name)}">${esc(v.name)} · ${esc(v.lang)}${v.localService===false?' · online':''}</option>`;
  const fmt=x=>(+x).toFixed(2);
  el.innerHTML=`<h3>🗣 Voices</h3>
   <p class="set-note" style="margin:0 0 8px">Each character speaks with their own system voice (offline Web Speech API) when <b>🔊 Voice</b> is on. A line without a speaker is read by Mom.</p>
   <div class="vc-list">${Object.keys(VOICES).map(k=>{const d=VOICES[k],pr=voiceProfile(k),pk=voicePick(k);
     return`<div class="vc-row" data-v="${k}">
       <b class="vc-name">${esc(d.label)}</b>
       <select class="vc-sel" aria-label="${esc(d.label)}’s voice"><option value="">Auto: ${pk.voice?esc(pk.voice.name)+' · '+esc(pk.voice.lang):'browser default'}</option>${sorted.map(opt).join('')}</select>
       <label class="vc-sl">Pitch <input type="range" class="vc-pitch" min="0.5" max="2" step="0.05" value="${pr.pitch}" aria-label="${esc(d.label)}’s pitch"><output>${fmt(pr.pitch)}</output></label>
       <label class="vc-sl">Rate <input type="range" class="vc-rate" min="0.6" max="1.6" step="0.02" value="${pr.rate}" aria-label="${esc(d.label)}’s rate"><output>${fmt(pr.rate)}</output></label>
       <button type="button" class="pill vc-test" aria-label="Test ${esc(d.label)}’s voice" title="${esc(d.test)}">▶</button>
     </div>`}).join('')}</div>
   <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px"><button type="button" class="pill" id="vc-reset">↺ Reset voices</button><span class="set-note" id="vc-note">${VOICE_STATE.ready?'':'Loading the system voices …'}${AUDIO.muted?' Audio is muted (M): voices are silent.':''}</span></div>`;
  el.querySelectorAll('.vc-row').forEach(row=>{
    const k=row.dataset.v,sel=row.querySelector('.vc-sel'),pi=row.querySelector('.vc-pitch'),ra=row.querySelector('.vc-rate');
    sel.value=voiceProfile(k).uri;if(sel.value!==voiceProfile(k).uri)sel.value='';
    const set=(f,v)=>{VOICE_PREFS[k]=Object.assign({},VOICE_PREFS[k],{[f]:v});voiceSavePrefs()};
    sel.onchange=()=>{set('uri',sel.value);voiceSettingsRender()};
    pi.oninput=()=>{pi.nextElementSibling.textContent=fmt(pi.value);set('pitch',+pi.value)};
    ra.oninput=()=>{ra.nextElementSibling.textContent=fmt(ra.value);set('rate',+ra.value)};
    row.querySelector('.vc-test').onclick=()=>{unlockAudio();speakLines([[k,VOICES[k].test]],{test:true})};
  });
  el.querySelector('#vc-reset').onclick=()=>{Object.keys(VOICE_PREFS).forEach(k=>delete VOICE_PREFS[k]);try{localStorage.removeItem(VOICE_STORE_KEY)}catch(e){}VOICE_STATE.picks={};voiceSettingsRender()};
}
voicesInit();
window.__voices={
  ready:()=>voicesInit().then(()=>VOICE_STATE.list.length),
  picks:()=>Object.fromEntries(Object.keys(VOICES).map(k=>{const p=voicePick(k),pr=voiceProfile(k);return[k,{voice:p.voice?p.voice.name:null,lang:p.voice?p.voice.lang:null,local:p.voice?p.voice.localService!==false:null,tier:p.tier,pitch:pr.pitch,rate:pr.rate}]})),
  keyFor:voiceKeyFor,say:(who,text)=>speakAs(who,'',text),last:()=>VOICE_STATE.last,log:()=>VOICE_STATE.log.slice(),stop:voiceStop
};

document.addEventListener('visibilitychange',()=>{
  if(AUDIO.ctx){
    if(document.hidden)AUDIO.ctx.suspend().catch(()=>{});
    else if(AUDIO.unlocked)AUDIO.ctx.resume().catch(()=>{});
  }
});

