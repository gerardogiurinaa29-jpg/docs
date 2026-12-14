/* Re d'Italia Art · Stampa e Invia per i documenti delle app.
   RdiAct.print(src,title)  src = url di PDF/immagine, oppure array di url di immagini
   RdiAct.send(url,title)
   RdiAct.decorate(selector) aggiunge i tasti Stampa e Invia sotto ogni link a PDF/immagine.
   Dopo ogni Stampa o Scarica compare «Chiudi documento», che riporta nell'app.
   RdiAct.leave() chiude una pagina-documento (body[data-rdi-doc="url dell'app"]). */
(function(){
if(window.RdiAct)return;
const BASE=(document.currentScript&&document.currentScript.src)?document.currentScript.src.replace(/[^/]*$/,""):"/docs/js/";
const PDFJS=BASE+"pdfjs/pdf.min.mjs",WORKER=BASE+"pdfjs/pdf.worker.min.mjs";
const css=`
.rdi-acts{display:flex;gap:8px;margin:8px 0 0;flex-wrap:wrap}
.rdi-acts button,.rdi-acts a.rdi-dl{flex:1;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;box-sizing:border-box;min-width:88px;min-height:40px;padding:0 12px;border-radius:999px;border:1px solid #e8bf62;background:transparent;color:#e8bf62;font:700 14px/1 Manrope,system-ui,sans-serif;cursor:pointer}
.rdi-acts button.s{background:#e8bf62;color:#1f0a0e}
.rdi-acts button:focus-visible{outline:3px solid #f6dc98;outline-offset:2px}
.rdi-dw{display:flex;flex-direction:column;min-width:0}
.rdi-dw>a{flex:1}
dialog.rdi-sh{border:1px solid #e8bf62;border-radius:18px;background:#141210;color:#f3ead8;padding:20px 18px 16px;width:min(420px,calc(100vw - 28px));font:16px/1.45 Manrope,system-ui,sans-serif}
dialog.rdi-sh::backdrop{background:rgba(0,0,0,.7)}
.rdi-sh h3{margin:0 0 4px;font:600 24px/1.15 "Cormorant Garamond",Georgia,serif;color:#f6dc98}
.rdi-sh p{margin:0 0 12px;color:#cdb9a0;font-size:14px}
.rdi-sh .o{display:grid;gap:9px}
.rdi-sh .o button,.rdi-sh .o a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;border-radius:14px;border:1px solid rgba(232,191,98,.45);background:#1d1a16;color:#f3ead8;font:700 16px Manrope,system-ui,sans-serif;text-decoration:none;cursor:pointer}
.rdi-sh .o .s{background:#e8bf62;color:#1f0a0e;border-color:#e8bf62}
.rdi-sh .o button:disabled{opacity:.45;cursor:default}
.rdi-sh .rg{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px;font-size:15px}
.rdi-sh .rg input{width:84px;min-height:40px;border-radius:10px;border:1px solid rgba(232,191,98,.45);background:#0d0c0b;color:#f3ead8;font:16px Manrope,sans-serif;padding:0 8px}
.rdi-sh .x{margin-top:12px;width:100%;min-height:42px;border-radius:12px;border:0;background:transparent;color:#cdb9a0;font:600 15px Manrope,sans-serif;cursor:pointer}
.rdi-sh .bar{height:6px;border-radius:3px;background:#2a2620;overflow:hidden;margin:0 0 12px}.rdi-sh .bar i{display:block;height:100%;width:0;background:#e8bf62;transition:width .2s}
.rdi-vw{position:fixed;inset:0;z-index:2147483000;background:#0d0c0b;display:flex;flex-direction:column;color:#f3ead8;font:15px Manrope,system-ui,sans-serif}
.rdi-vw header{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 8px) 10px 8px;background:#141210;border-bottom:1px solid rgba(232,191,98,.35);flex-wrap:wrap}
.rdi-vw header .t{flex:1 1 140px;min-width:0;font-weight:700;color:#f6dc98;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rdi-vw header button,.rdi-vw header a{min-height:40px;padding:0 13px;border-radius:999px;border:1px solid #e8bf62;background:transparent;color:#e8bf62;font:700 14px Manrope,sans-serif;display:inline-flex;align-items:center;text-decoration:none;cursor:pointer}
.rdi-vw header .bk{background:#e8bf62;color:#1f0a0e}
.rdi-vw main{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 10px calc(env(safe-area-inset-bottom) + 20px);display:flex;flex-direction:column;align-items:center;gap:12px}
.rdi-vw main img{display:block;width:100%;max-width:1000px;height:auto;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.5)}
.rdi-vw .ld{color:#cdb9a0;padding:30px 0}
.rdi-vw header .bk{font-size:15px;padding:0 16px}
.rdi-vw .endx{min-height:50px;padding:0 26px;margin:8px 0 10px;border-radius:999px;border:0;background:#e8bf62;color:#1f0a0e;font:800 16px Manrope,system-ui,sans-serif;cursor:pointer}
.rdi-vw iframe{flex:1;width:100%;max-width:1000px;min-height:70vh;border:0;background:#fff}
.rdi-sh .ok{font-size:34px;line-height:1;margin:0 0 6px;color:#e8bf62}
.rdi-back{position:fixed;left:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);z-index:2147482000;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #e8bf62;background:#141210ee;color:#e8bf62;font:700 15px Manrope,system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.5);cursor:pointer}
@media print{.rdi-vw,.rdi-back,dialog.rdi-sh{display:none!important}}
#rdiPrint{display:none}
@media print{
 html.rdi-printing body>*:not(#rdiPrint){display:none!important}
 html.rdi-printing #rdiPrint{display:block!important}
 #rdiPrint img{display:block;width:100%;height:auto;max-height:100vh;object-fit:contain;page-break-after:always;break-after:page;margin:0 auto}
 #rdiPrint img:last-child{page-break-after:auto;break-after:auto}
 @page{margin:8mm}
}`;
const st=document.createElement("style");st.textContent=css;document.head.append(st);
const abs=u=>new URL(u,location.href).href;
const standalone=()=>navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const isPdf=u=>/\.pdf(\?|#|$)/i.test(u);
const isDrive=u=>/^https:\/\/drive\.google\.com\/file\/d\//.test(u);
const T={it:{close:"✕ Chiudi documento",closeApp:"✕ Chiudi documento e torna all'app",stay:"Resta sul documento",dl:"⬇ Scarica",pr:"🖨 Stampa",se:"📤 Invia",
  dlDone:"Documento scaricato",dlTxt:"Lo trovi nei Download (su iPhone e iPad: app File).",prDone:"Stampa inviata",prTxt:"Quando hai finito, chiudi il documento e torni all'app.",
  opening:"Apro il documento…",noshow:"Non riesco a mostrare il documento qui. Usa «Scarica» o «Invia».",back:"← Indietro",saving:"Preparo il file…",driveTxt:"Si apre Google Drive: scarica o stampa da lì, poi torna qui."},
 es:{close:"✕ Cerrar documento",closeApp:"✕ Cerrar documento y volver a la app",stay:"Seguir en el documento",dl:"⬇ Descargar",pr:"🖨 Imprimir",se:"📤 Enviar",
  dlDone:"Documento descargado",dlTxt:"Está en Descargas (en iPhone y iPad: app Archivos).",prDone:"Impresión enviada",prTxt:"Cuando termine, cierre el documento y vuelva a la app.",
  opening:"Abriendo el documento…",noshow:"No se puede mostrar el documento aquí. Use «Descargar» o «Enviar».",back:"← Volver",saving:"Preparando el archivo…",driveTxt:"Se abre Google Drive: descargue o imprima desde allí y luego vuelva aquí."}};
const lang=el=>{const x=(el&&el.closest&&el.closest("[lang]"))||document.documentElement;return /^es/i.test(x.getAttribute("lang")||"")?"es":"it"};
const ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const fname=u=>decodeURIComponent(abs(u).split("/").pop().split(/[?#]/)[0]);
function sheet(html,o){
  const d=document.createElement("dialog");d.className="rdi-sh";d.innerHTML=html+(o&&o.hideX?'':'<button class="x" type="button" data-x>Chiudi</button>');
  document.body.append(d);d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))d.close()});
  d.addEventListener("close",()=>d.remove());
  try{d.showModal()}catch(e){d.setAttribute("open","")}
  return d;
}
let pdfjs=null;
async function lib(){if(!pdfjs){pdfjs=await import(PDFJS);pdfjs.GlobalWorkerOptions.workerSrc=WORKER}return pdfjs}
function holder(){let h=document.getElementById("rdiPrint");if(!h){h=document.createElement("div");h.id="rdiPrint";document.body.append(h)}h.innerHTML="";return h}
const loaded=img=>img.complete&&img.naturalWidth?Promise.resolve():new Promise(r=>{img.onload=img.onerror=()=>r()});

/* ---------- STAMPA ---------- */
async function print(src,title){
  title=title||document.title;
  const d=sheet(`<h3>Stampa</h3><p>${esc(title)}</p><div class="bar"><i></i></div><p class="m" aria-live="polite">Preparo il documento…</p><div class="o"><button class="s" type="button" data-go disabled>🖨 Stampa · scegli la stampante</button></div>`);
  const bar=d.querySelector(".bar i"),m=d.querySelector(".m"),go=d.querySelector("[data-go]");
  const h=holder();
  try{
    let urls=Array.isArray(src)?src:null;
    if(urls||!isPdf(src)){
      urls=urls||[src];let n=0;
      for(const u of urls){const im=new Image();im.decoding="sync";im.src=abs(u);h.append(im);await loaded(im);n++;bar.style.width=Math.round(n/urls.length*100)+"%";m.textContent=`Preparo il documento… ${n}/${urls.length}`}
    }else{
      const L=await lib();const doc=await L.getDocument(abs(src)).promise;const N=doc.numPages;
      for(let i=1;i<=N;i++){
        const p=await doc.getPage(i),v=p.getViewport({scale:1}),sc=Math.min(2.2,1500/Math.max(v.width,v.height)),vp=p.getViewport({scale:sc});
        const c=document.createElement("canvas");c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);
        await p.render({canvasContext:x,viewport:vp}).promise;
        const im=new Image();im.src=c.toDataURL("image/jpeg",.9);h.append(im);await loaded(im);
        bar.style.width=Math.round(i/N*100)+"%";m.textContent=`Preparo il documento… pagina ${i} di ${N}`;
      }
    }
    m.textContent="Pronto. Tocca il tasto: si apre la finestra di stampa dove scegli la stampante.";go.disabled=false;go.focus();
    go.onclick=()=>{d.close();setTimeout(()=>printNow(),60)};
  }catch(e){
    m.textContent="Non riesco a preparare la stampa qui. Apro il documento: usa il tasto Stampa del visualizzatore.";
    go.disabled=false;go.textContent="Apri il documento";go.onclick=()=>{d.close();view(abs(Array.isArray(src)?src[0]:src),title)};
  }
}

function printNow(){
  const H=document.documentElement;H.classList.add("rdi-printing");let shown=false;
  const clean=()=>{removeEventListener("afterprint",clean);setTimeout(()=>H.classList.remove("rdi-printing"),400)};
  const after=()=>{if(shown)return;shown=true;const d=done("print");if(d)d.addEventListener("close",clean)};
  addEventListener("afterprint",clean);addEventListener("afterprint",after,{once:true});window.print();setTimeout(after,ios()?1500:300);
}

/* ---------- CHIUDI DOCUMENTO (dopo Stampa o Scarica) ---------- */
const docPage=()=>document.body&&document.body.hasAttribute("data-rdi-doc");
let doneOpen=null;
function done(kind,lg){
  const L=T[lg||lang(vw)];if(doneOpen)doneOpen.close();
  const inDoc=!!vw||docPage();
  const d=sheet(`<div class="ok">✓</div><h3>${kind==="print"?L.prDone:L.dlDone}</h3><p>${kind==="print"?L.prTxt:L.dlTxt}</p><div class="o"><button class="s" type="button" data-cl>${inDoc?L.closeApp:L.close}</button>${inDoc?`<button type="button" data-x>${L.stay}</button>`:""}</div>`,{hideX:true});
  doneOpen=d;d.addEventListener("close",()=>{if(doneOpen===d)doneOpen=null});
  d.querySelector("[data-cl]").onclick=()=>{d.close();closeDoc()};
  d.querySelector("[data-cl]").focus();
  return d;
}
function closeDoc(){if(vw)closeView(false);else if(docPage())leave()}
function leave(){
  const home=new URL(document.body.getAttribute("data-rdi-doc")||"/docs/",location.href).href;
  let r=null;try{r=document.referrer&&new URL(document.referrer)}catch(e){}
  if(r&&r.origin===location.origin&&r.href.split("#")[0]!==location.href.split("#")[0]&&history.length>1){history.back();return}
  if(window.opener){try{window.close()}catch(e){}}
  setTimeout(()=>{location.href=home},window.opener?300:0);
}

/* ---------- SCARICA ---------- */
async function download(url,title,name){
  const u=abs(url);name=name||fname(u);const lg=lang(vw);
  if(ios()&&standalone()&&navigator.canShare&&window.File){
    const d=sheet(`<h3>${T[lg].dl.slice(2)}</h3><p>${esc(title||name)}</p><p class="m" aria-live="polite">${T[lg].saving}</p><div class="o"><button class="s" type="button" data-f disabled>${T[lg].dl} · ${lg==="es"?"Guardar en Archivos":"Salva in File"}</button></div>`);
    const m=d.querySelector(".m"),fb=d.querySelector("[data-f]");
    try{const r=await fetch(u);if(!r.ok)throw 0;if((+r.headers.get("content-length")||0)>60*1048576){d.close();return rawDl(u,name,lg)}const b=await r.blob();const f=new File([b],name,{type:b.type||(isPdf(u)?"application/pdf":"image/jpeg")});
      if(!navigator.canShare({files:[f]}))throw 0;m.textContent="";fb.disabled=false;
      fb.onclick=async()=>{try{await navigator.share({files:[f],title:title||name});d.close();done("dl",lg)}catch(x){if(x&&x.name==="AbortError")d.close()}};
    }catch(e){d.close();send(u,title)}
    return;
  }
  rawDl(u,name,lg);
}
function rawDl(u,name,lg){
  const a=document.createElement("a");a.href=u;a.download=name;a.dataset.rdiRaw=1;a.style.display="none";document.body.append(a);a.click();a.remove();
  setTimeout(()=>done("dl",lg),700);
}
function saveBlob(blob,name,title){
  const lg=lang();
  if(ios()&&standalone()&&navigator.canShare&&window.File){const f=new File([blob],name,{type:blob.type||"application/pdf"});
    if(navigator.canShare({files:[f]})){return navigator.share({files:[f],title:title||name}).then(()=>done("dl",lg)).catch(()=>{})}}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.dataset.rdiRaw=1;document.body.append(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);setTimeout(()=>done("dl",lg),700);return Promise.resolve();
}

/* ---------- INVIA ---------- */
async function send(url,title,opt){
  opt=opt||{};title=title||document.title;const u=abs(url),name=opt.name||decodeURIComponent(u.split("/").pop().split(/[?#]/)[0]);
  const text=title+" · Re d'Italia Art";
  const canFiles=!!(navigator.canShare&&window.File)&&!opt.linkOnly;
  const d=sheet(`<h3>Invia</h3><p>${esc(title)}</p>${canFiles?'<p class="m" aria-live="polite">Preparo il file…</p>':''}<div class="o">
   ${canFiles?'<button class="s" type="button" data-f disabled>📎 Invia il file · WhatsApp, Mail, altro</button>':''}
   <a href="https://wa.me/?text=${encodeURIComponent(text+" "+u)}" target="_blank" rel="noopener">💬 WhatsApp (link)</a>
   <a href="mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text+"\n"+u)}">✉️ Email (link)</a>
   ${navigator.share?'<button type="button" data-l>📤 Altre app (link)</button>':''}
   <button type="button" data-c>🔗 Copia il link</button></div>`);
  const m=d.querySelector(".m"),fb=d.querySelector("[data-f]");
  d.querySelector("[data-c]").onclick=async e=>{try{await navigator.clipboard.writeText(u);e.target.textContent="✓ Link copiato"}catch(x){prompt("Copia il link:",u)}};
  const lb=d.querySelector("[data-l]");if(lb)lb.onclick=async()=>{try{await navigator.share({title,text,url:u});d.close()}catch(x){}};
  if(canFiles){
    try{
      const r=await fetch(u);if(!r.ok)throw 0;const tot=+r.headers.get("content-length")||0;
      if(tot>60*1048576){m.textContent="Il file è molto grande: invia il link.";fb.remove();return}
      const b=await r.blob();const f=new File([b],name,{type:b.type||(isPdf(u)?"application/pdf":"image/jpeg")});
      if(!navigator.canShare({files:[f]})){m.textContent="Questo dispositivo non invia file da qui: usa il link.";fb.remove();return}
      m.textContent="File pronto.";fb.disabled=false;
      fb.onclick=async()=>{try{await navigator.share({files:[f],title});d.close()}catch(x){if(x&&x.name!=="AbortError")m.textContent="Invio non riuscito: prova con WhatsApp o Email."}};
    }catch(e){m.textContent="File non disponibile: invia il link.";fb.remove()}
  }
}


/* ---------- STAMPA DI PAGINE (cataloghi) ---------- */
function printRange(N,cur,urlOf,title){
  cur=Math.max(1,Math.min(N,cur|0||1));
  const d=sheet(`<h3>Stampa</h3><p>${esc(title)} · ${N} pagine</p>
   <div class="rg"><label>Da pagina <input type="number" min="1" max="${N}" value="${cur}" data-a></label><label>a <input type="number" min="1" max="${N}" value="${cur}" data-b></label></div>
   <div class="o"><button class="s" type="button" data-go>Prepara la stampa</button><button type="button" data-one>Solo la pagina ${cur}</button></div>`);
  const A=d.querySelector("[data-a]"),B=d.querySelector("[data-b]");
  const run=(a,b)=>{a=Math.max(1,Math.min(N,a|0));b=Math.max(a,Math.min(N,b|0));
    if(b-a>59&&!confirm(`Stai per stampare ${b-a+1} pagine. Continuo?`))return;
    d.close();const L=[];for(let i=a;i<=b;i++)L.push(urlOf(i));print(L,title+(a===b?` · pagina ${a}`:` · pagine ${a}-${b}`))};
  d.querySelector("[data-go]").onclick=()=>run(+A.value,+B.value);
  d.querySelector("[data-one]").onclick=()=>run(cur,cur);
}


/* ---------- VISUALIZZATORE INTERNO (si torna sempre indietro) ---------- */
let vw=null;
function closeView(fromPop){if(!vw)return;vw.remove();vw=null;document.documentElement.style.overflow="";if(!fromPop&&history.state&&history.state.rdiView)history.back()}
addEventListener("popstate",()=>{if(vw)closeView(true)});
async function view(url,title,lg){
  title=title||fname(url);
  if(vw)closeView(true);
  vw=document.createElement("div");vw.className="rdi-vw";vw.setAttribute("role","dialog");vw.setAttribute("aria-label",title);
  lg=lg||lang();vw.setAttribute("lang",lg);const L=T[lg],drive=isDrive(url);
  const did=drive?url.match(/\/file\/d\/([^/?#]+)/)[1]:"";
  vw.innerHTML=`<header><button class="bk" type="button" data-x>${L.close}</button><span class="t">${esc(title)}</span>${drive
    ?`<a data-dd target="_blank" rel="noopener" href="https://drive.google.com/uc?export=download&id=${did}">${L.dl}</a><a data-dp target="_blank" rel="noopener" href="https://drive.google.com/file/d/${did}/view">${L.pr}</a><button type="button" data-s>${L.se}</button>`
    :`<button type="button" data-d>${L.dl}</button><button type="button" data-p>${L.pr}</button><button type="button" data-s>${L.se}</button>`}</header><main><p class="ld">${L.opening}</p></main>`;
  vw.querySelector("[data-x]").onclick=()=>closeView(false);
  if(drive){
    /* Google Drive: Scarica e Stampa si aprono su Drive; al ritorno compare «Chiudi documento» */
    let pend=null;const back=()=>{if(pend&&document.visibilityState==="visible"){const k=pend;pend=null;setTimeout(()=>done(k,lg),250)}};
    vw.querySelector("[data-dd]").onclick=()=>{pend="dl";setTimeout(back,2500)};
    vw.querySelector("[data-dp]").onclick=()=>{pend="print"};
    addEventListener("visibilitychange",back);addEventListener("focus",back);
    vw.querySelector("[data-s]").onclick=()=>send(`https://drive.google.com/file/d/${did}/view`,title,{linkOnly:true});
  }else{
    vw.querySelector("[data-d]").onclick=()=>download(url,title);
    vw.querySelector("[data-p]").onclick=()=>print(url,title);
    vw.querySelector("[data-s]").onclick=()=>send(url,title);
  }
  document.body.append(vw);document.documentElement.style.overflow="hidden";
  try{history.pushState({rdiView:1},"")}catch(e){}
  const m=vw.querySelector("main"),me=vw;
  const endBtn=()=>{const b=document.createElement("button");b.type="button";b.className="endx";b.textContent=L.close;b.onclick=()=>closeView(false);m.append(b)};
  try{
    if(drive){m.innerHTML="";const f=document.createElement("iframe");f.src=`https://drive.google.com/file/d/${did}/preview`;f.title=title;f.allow="autoplay";m.append(f);endBtn();return}
    if(!isPdf(url)){m.innerHTML="";const im=new Image();im.alt=title;im.src=abs(url);m.append(im);endBtn();return}
    const Lb=await lib();const doc=await Lb.getDocument(abs(url)).promise;if(vw!==me)return;
    m.innerHTML="";const W=Math.min(1600,Math.round(Math.min(innerWidth,1000)*(devicePixelRatio||1)));
    for(let i=1;i<=doc.numPages;i++){
      if(vw!==me)return;
      const pg=await doc.getPage(i),v=pg.getViewport({scale:1}),vp=pg.getViewport({scale:W/v.width});
      const c=document.createElement("canvas");c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
      c.style.cssText="display:block;width:100%;max-width:1000px;height:auto;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.5)";
      m.append(c);await pg.render({canvasContext:c.getContext("2d"),viewport:vp}).promise;
    }
    endBtn();
  }catch(e){m.innerHTML=`<p class="ld">${L.noshow}</p>`;endBtn()}
}
document.addEventListener("click",e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey)return;
  const a=e.target.closest&&e.target.closest("a[href]");if(!a||a.closest(".rdi-vw"))return;
  let u;try{u=new URL(a.getAttribute("href"),location.href)}catch(x){return}
  if(isDrive(u.href)&&!a.closest("[data-rdi-ext]")){e.preventDefault();view(u.href,a.dataset.title||titleOf(a),lang(a));return}
  if(u.origin!==location.origin||!/\.(pdf|jpe?g|png)$/i.test(u.pathname))return;
  if(a.dataset.rdiRaw)return;
  if(a.hasAttribute("download")){e.preventDefault();download(u.href,a.dataset.title||titleOf(a),a.getAttribute("download")||undefined);return}
  e.preventDefault();view(u.href,a.dataset.title||titleOf(a),lang(a));
},true);
/* tasto Indietro nelle pagine aperte dentro l'app installata */
addEventListener("DOMContentLoaded",()=>{
  try{
    if(docPage()){if(!document.body.hasAttribute("data-rdi-nofab")){const b=document.createElement("button");b.className="rdi-back";b.type="button";b.textContent=T[lang()].close;b.onclick=leave;document.body.append(b)}return}
    const r=document.referrer&&new URL(document.referrer);
    if(standalone()&&r&&r.origin===location.origin&&r.href.split("#")[0]!==location.href.split("#")[0]&&!document.querySelector("[data-no-back]")){
      const b=document.createElement("button");b.className="rdi-back";b.type="button";b.textContent=T[lang()].back;
      b.onclick=()=>{location.href=document.referrer};document.body.append(b)}}catch(x){}
});

/* ---------- TASTI AUTOMATICI ---------- */
function bar(url,title){
  const w=document.createElement("div");w.className="rdi-acts";
  const L=T[lang()];
  w.innerHTML=`<a class="rdi-dl" download>${L.dl}</a><button type="button" data-p>${L.pr}</button><button class="s" type="button" data-s>${L.se}</button>`;
  const dl=w.querySelector(".rdi-dl");dl.href=url;dl.setAttribute("download",fname(url));dl.dataset.title=title;
  w.querySelector("[data-p]").onclick=e=>{e.preventDefault();print(url,title)};
  w.querySelector("[data-s]").onclick=e=>{e.preventDefault();send(url,title)};
  return w;
}
function titleOf(a){const b=a.querySelector("b");return (a.dataset.title||(b&&b.textContent)||a.textContent||"Documento").trim().replace(/\s+/g," ")}
function decorate(sel){
  document.querySelectorAll(sel).forEach(a=>{
    if(a.dataset.rdiDone)return;const href=a.getAttribute("href")||"";if(!/\.(pdf|jpe?g|png)(\?|#|$)/i.test(href))return;
    a.dataset.rdiDone=1;const w=document.createElement("div");w.className="rdi-dw";
    if(a.style.gridColumn){w.style.gridColumn=a.style.gridColumn;a.style.gridColumn=""}
    a.replaceWith(w);w.append(a,bar(href,titleOf(a)));
  });
}
window.RdiAct={print,send,decorate,bar,printRange,view,download,saveBlob,done,leave,closeDoc};
})();
