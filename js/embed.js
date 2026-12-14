/* js/embed.js: EMBED loader for the single-file build (node tools/build-single.mjs → dist/index.html).
   The build puts window.TSP_SINGLE / EMBED_IDS before this script; in the multi-file source nothing is embedded. */
window.EMBED=window.EMBED||(function(){
  /* Embedded blocks are script elements of type application/octet-stream (id, data-mime, base64 text),
     decoded lazily: base64 → Blob → object URL on first use only (never on page load), cached, never revoked. */
  var ids=new Set(window.EMBED_IDS||[]),blobs=new Map(),urls=new Map();
  function node(id){var e=document.getElementById(id);return e&&e.type==='application/octet-stream'?e:null}
  function blob(id){
    if(blobs.has(id))return blobs.get(id);
    var e=node(id);if(!e)return null;
    var bin=atob(e.textContent.replace(/\s+/g,'')),u8=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
    var b=new Blob([u8],{type:e.getAttribute('data-mime')||'application/octet-stream'});
    blobs.set(id,b);e.textContent='';   // the base64 text is no longer needed
    return b;
  }
  return{
    has:function(id){return ids.has(id)||!!node(id)},
    blob:blob,
    url:function(id){if(urls.has(id))return urls.get(id);var b=blob(id);if(!b)return null;var u=URL.createObjectURL(b);urls.set(id,u);return u},
    list:function(){return Array.from(ids)}
  };
})();
