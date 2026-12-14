/* js/photos.js: Real photos: local file → live Wikipedia/Commons API → SVG vignette, credits.
   Classic script (no modules, so file:// works), loaded in order by index.html; it shares globals with the other js/ files. */
// ============================================================================
// === REAL PHOTOS (LOCAL FILE → LIVE WIKIPEDIA / COMMONS API → SVG VIGNETTE) ===
// ============================================================================
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^(https:\/\/|assets\/|blob:)/.test(String(u||''))?String(u):'#'; // blob: = an embedded photo (single-file build)
const PHOTO_DIR='assets/photos/';
const PHOTO_LOCAL=(window.PHOTO_CREDITS&&typeof window.PHOTO_CREDITS==='object')?window.PHOTO_CREDITS:{};
const photoCache=new Map(); // spot id -> Promise<photo|null>
const photoDone=new Map();  // spot id -> photo|null once settled
// Artist fields from Commons contain HTML: parse in an inert document (no scripts, no image loads)
const plainText=s=>{try{return(new DOMParser().parseFromString(String(s||''),'text/html').body.textContent||'').replace(/\s+/g,' ').trim()}catch(e){return''}};
/* Built-in destination photo: embedded copy (single-file build, lazy blob: URL) > assets/photos/<file> > none (→ live API). */
const embedPhotoId=c=>'ph:'+String(c.file||'').replace(/\.[a-z0-9]+$/i,'').replace('/',':');
function localPhoto(sp){
  const c=sp&&PHOTO_LOCAL[sp.id];
  if(!c||!c.file)return null;
  const meta={artist:c.artist,license:c.license,source:c.source,title:c.title,local:true};
  if(window.EMBED&&EMBED.has(embedPhotoId(c))){const u=EMBED.url(embedPhotoId(c));if(u)return{url:u,...meta,embedded:true}}
  if(window.TSP_SINGLE)return null; // a single file has no assets/ folder next to it
  return{url:PHOTO_DIR+c.file,...meta};
}
function probeImg(url,ms=8000){
  return new Promise(res=>{
    const im=new Image();let done=false;
    const fin=v=>{if(!done){done=true;clearTimeout(t);res(v)}};
    const t=setTimeout(()=>fin(false),ms);
    im.onload=()=>fin(im.naturalWidth>0);im.onerror=()=>fin(false);
    im.decoding='async';im.src=url;
  });
}
async function fetchJson(url,ms=7000){
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),ms);
  try{const r=await fetch(url,{signal:ctl.signal,headers:{'Accept':'application/json'}});return r.ok?await r.json():null}
  catch(e){return null}finally{clearTimeout(t)}
}
const COMMONS_API='https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&origin=*';
const COMMONS_II='&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1280';
function commonsPick(pg){
  const ii=pg&&pg.imageinfo&&pg.imageinfo[0];if(!ii)return null;
  if(!/^image\/(jpeg|png|webp)$/.test(ii.mime||''))return null;
  const em=ii.extmetadata||{};
  if(em.NonFree&&String(em.NonFree.value).toLowerCase()==='true')return null;
  return{
    url:ii.thumburl||ii.url,
    artist:plainText(em.Artist&&em.Artist.value).slice(0,80)||'Unknown author',
    license:plainText(em.LicenseShortName&&em.LicenseShortName.value)||'see source',
    source:ii.descriptionurl||('https://commons.wikimedia.org/wiki/'+encodeURIComponent(String(pg.title).replace(/ /g,'_'))),
    title:pg.title,local:false
  };
}
async function commonsFile(f){
  const j=await fetchJson(`${COMMONS_API}&action=query${COMMONS_II}&titles=${encodeURIComponent('File:'+f)}`);
  const pg=j&&j.query&&j.query.pages&&j.query.pages[0];
  return pg&&!pg.missing?commonsPick(pg):null; // not on Commons (e.g. a non-free local file) → rejected
}
async function commonsSearchPhoto(q){
  const j=await fetchJson(`${COMMONS_API}&action=query&generator=search&gsrnamespace=6&gsrlimit=6&gsrsearch=${encodeURIComponent(q+' filetype:bitmap')}${COMMONS_II}`);
  const pages=((j&&j.query&&j.query.pages)||[]).slice().sort((a,b)=>(a.index||0)-(b.index||0));
  for(const p of pages){const r=commonsPick(p);if(r)return r}
  return null;
}
const commonsFileFromUrl=u=>{const m=String(u).match(/\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/);return m?decodeURIComponent(m[1]):null};
function parseWikiTag(w){const m=String(w||'').match(/^([a-z]{2,3}(?:-[a-z]+)?):(.+)$/);return m?[m[1],m[2]]:['en',String(w||'')]}
async function livePhoto(sp){
  if(navigator.onLine===false)return null;
  const tries=[];
  if(sp.photo)tries.push(()=>commonsFile(sp.photo));
  if(sp.wiki)tries.push(async()=>{
    const[lang,title]=parseWikiTag(sp.wiki);if(!title)return null;
    const j=await fetchJson(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g,'_'))}`);
    const src=j&&((j.originalimage&&j.originalimage.source)||(j.thumbnail&&j.thumbnail.source));
    const f=src&&commonsFileFromUrl(src);
    return f?commonsFile(f):null;
  });
  if(sp.wikidata&&/^Q\d+$/.test(sp.wikidata))tries.push(async()=>{
    const j=await fetchJson(`https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&origin=*&property=P18&entity=${sp.wikidata}`);
    const c=j&&j.claims&&j.claims.P18&&j.claims.P18[0];
    const f=c&&c.mainsnak&&c.mainsnak.datavalue&&c.mainsnak.datavalue.value;
    return f?commonsFile(f):null;
  });
  tries.push(()=>commonsSearchPhoto(`${sp.name} ${APP.place?APP.place.name:''}`.trim()));
  for(const t of tries){try{const r=await t();if(r&&await probeImg(r.url))return r}catch(e){}}
  return null;
}
/* One photo per attraction: local file first, then the live API, else null (caller draws the SVG vignette). */
function getPhoto(sp){
  if(!sp||!sp.id||sp.isHome)return Promise.resolve(null);
  if(photoCache.has(sp.id))return photoCache.get(sp.id);
  const p=(async()=>{
    const loc=localPhoto(sp);
    if(loc&&await probeImg(loc.url,6000))return loc;
    return await livePhoto(sp);
  })().then(r=>{photoDone.set(sp.id,r||null);return r||null},()=>{photoDone.set(sp.id,null);return null});
  photoCache.set(sp.id,p);
  return p;
}
/* Synchronous best guess for rendering right away: settled result, else the local file (still loading). */
function photoNow(sp){if(!sp)return null;if(photoDone.has(sp.id))return photoDone.get(sp.id);return localPhoto(sp)}
const creditText=ph=>ph?`Photo: ${ph.artist||'Unknown author'}, ${ph.license||'see source'}, via Wikimedia Commons`:'';
const creditLink=ph=>ph?`<a href="${esc(safeUrl(ph.source))}" target="_blank" rel="noopener" title="${esc(creditText(ph))}">${esc(creditText(ph))}</a>`:'';

function spotTipHtml(sp,sel){
  const ph=photoNow(sp),pending=!ph&&!photoDone.has(sp.id);
  const phHtml=ph
    ?`<div class="tip-ph"><img src="${esc(safeUrl(ph.url))}" alt="" loading="lazy" onload="this.parentNode.classList.add('ok')" onerror="this.parentNode.remove()"><span class="tip-cr">${esc(creditText(ph))}</span></div>`
    :pending?'<div class="tip-ph"></div>':'';
  return `${phHtml}<b>${TYPE_ICONS[sp.type]||'📍'} ${esc(sp.name)}</b><br>${esc(sp.desc)}<br>⏱ ${sp.hours} h · 🎟 ₹${sp.adult}/₹${sp.child} · <i>Click to ${sel?'remove':'select'}</i>`;
}

/* S9: polaroid collage with handwritten captions & family stop outfit icons */
function renderMemCollage(visited){
  const memMap=new Map((APP.memories||[]).map(m=>[m.id,m]));
  const grid=$('#mem-grid');grid.className='pola-grid';
  grid.innerHTML=visited.map((s,i)=>{
    const ph=photoNow(s),rot=(((i*47)%7)-3)*1.3,mem=memMap.get(s.id);
    const ok=outfitForPlace(APP.place.name,s);
    const outObj=(mem&&mem.outfits)||({dad:ok,boy:ok,girl:ok,mom:ok});
    const famRow=`<div class="pola-fam" title="Outfits: ${(OUTFITS.dad[outObj.dad]&&OUTFITS.dad[outObj.dad].label)||outObj.dad}">${['dad','boy','girl','mom'].map(r=>miniCharIcon(r,outObj[r])).join('')}</div>`;
    return `<figure class="pola" style="--r:${rot.toFixed(1)}deg" data-mpid="${esc(s.id)}">
      <span class="tape" aria-hidden="true"></span>${mem?'<span class="snap" title="Clicked during the trip">📸</span>':''}
      <div class="pola-ph${ph?'':' nophoto'}">${ph?`<img src="${esc(safeUrl(ph.url))}" alt="${esc(s.name)}" loading="lazy" onerror="this.parentNode.classList.add('nophoto');this.remove()">`:''}<span class="pola-ic" aria-hidden="true">${TYPE_ICONS[s.type]||'📍'}</span></div>
      ${famRow}
      <figcaption>${esc(s.name)}</figcaption><small class="pola-cr">${ph?creditLink(ph):'&nbsp;'}</small></figure>`;
  }).join('');
  visited.forEach(s=>{
    if(photoDone.has(s.id))return;
    getPhoto(s).then(ph=>{
      const fig=grid.querySelector(`[data-mpid="${CSS.escape(s.id)}"]`);if(!fig)return;
      const box=fig.querySelector('.pola-ph');
      if(!ph){box.classList.add('nophoto');const im=box.querySelector('img');if(im)im.remove();return}
      const im=box.querySelector('img');
      if(im&&im.getAttribute('src')===ph.url)return;
      box.classList.remove('nophoto');box.innerHTML=`<img src="${esc(safeUrl(ph.url))}" alt="${esc(s.name)}"><span class="pola-ic" aria-hidden="true">${TYPE_ICONS[s.type]||'📍'}</span>`;
      fig.querySelector('.pola-cr').innerHTML=creditLink(ph);
    });
  });
}

