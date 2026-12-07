/* Re d'Italia: documento di valutazione (PDF, condivisione, WhatsApp, email). Comune ad Art Values e Artist Values. */
(function(){
const RED=[110,13,24],GOLD=[169,128,44],CREAM=[246,231,199],INK=[25,21,20],MUTE=[98,87,79];
const CP=/[^\x20-\x7E\xA0-\xFF€‘’“”–—…•]/g;
const clean=t=>String(t==null?"":t).replace(/−/g,"-").replace(/[≈]/g,"~").replace(/→/g,"->").replace(CP,"").replace(/\s+/g," ").trim();
let lib=null;
const T=t=>window.RDI_T?window.RDI_T(t):t,TX=t=>window.RDI_TX?window.RDI_TX(t):t,isES=()=>window.RDI_LANG==="es";
const trD=D=>{if(!isES())return D;const o={...D};o.title=TX(D.title);o.subtitle=T(D.subtitle);o.file=T(D.file);o.headline=(D.headline||[]).map(h=>h.map(T));o.sections=(D.sections||[]).map(x=>[T(x[0]),x[1].map(r=>[T(r[0]),/^(Note|Titolo|Cliente)$/.test(r[0])?r[1]:T(r[1])])]);o.disclaimer=T(D.disclaimer);o.summary=T(D.summary);o.short=T(D.short);return o};
function loadLib(){if(window.jspdf)return Promise.resolve(window.jspdf);if(lib)return lib;
lib=new Promise((ok,ko)=>{const s=document.createElement("script");s.src="jspdf.umd.min.js";s.onload=()=>ok(window.jspdf);s.onerror=()=>{lib=null;ko(new Error("jsPDF"))};document.head.append(s)});return lib}
const today=()=>new Date().toLocaleDateString(isES()?"es-ES":"it-IT",{day:"2-digit",month:"long",year:"numeric"});
const docNo=()=>{const d=new Date();return d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+"-"+String(d.getHours()).padStart(2,"0")+String(d.getMinutes()).padStart(2,"0")};
async function build(D,dealer){const {jsPDF}=await loadLib();const doc=new jsPDF({unit:"mm",format:"a4"});
const W=210,H=297,M=18;let y=0;const no=docNo();
const header=()=>{doc.setFillColor(...RED);doc.rect(0,0,W,34,"F");doc.setDrawColor(...GOLD);doc.setLineWidth(.6);doc.line(0,34,W,34);doc.line(0,35.2,W,35.2);
doc.setTextColor(...GOLD);doc.setFont("times","bold");doc.setFontSize(9);doc.text("M&M  RE D'ITALIA ART",M,11,{charSpace:1.2});doc.setFont("times","italic");doc.setFontSize(9);doc.setTextColor(...CREAM);doc.text(T("l'arte di comunicare l'arte"),M,29);
doc.setTextColor(...CREAM);doc.setFont("times","normal");doc.setFontSize(21);doc.text(clean(D.app),M,22);
doc.setFontSize(10.5);doc.setFont("times","italic");doc.text(T("Documento di simulazione · non è una perizia"),W-M,14,{align:"right"});
doc.setFont("times","normal");doc.setFontSize(9);doc.text((isES()?"N.º ":"N. ")+no+"  ·  "+today(),W-M,21,{align:"right"});y=46};
const need=h=>{if(y+h>H-22){doc.addPage();header()}};
header();
doc.setTextColor(...INK);doc.setFont("times","bold");doc.setFontSize(17);
const tl=doc.splitTextToSize(clean(D.title||T("Opera")),W-2*M);doc.text(tl,M,y);y+=tl.length*7;
if(D.subtitle){doc.setFont("times","italic");doc.setFontSize(11.5);doc.setTextColor(...MUTE);const sl=doc.splitTextToSize(clean(D.subtitle),W-2*M);doc.text(sl,M,y);y+=sl.length*5+1}
y+=3;
const hl=D.headline||[];if(hl.length){const n=hl.length,g=4,bw=(W-2*M-g*(n-1))/n,bh=26;need(bh+4);
hl.forEach((h,i)=>{const x=M+i*(bw+g);const main=i===n-1;doc.setDrawColor(...GOLD);doc.setLineWidth(.4);
if(main){doc.setFillColor(...RED);doc.rect(x,y,bw,bh,"FD")}else{doc.setFillColor(255,253,250);doc.rect(x,y,bw,bh,"FD")}
doc.setFont("times","bold");doc.setFontSize(8.5);doc.setTextColor(...(main?CREAM:GOLD));doc.text(clean(h[0]).toUpperCase(),x+4,y+7,{charSpace:.5});
doc.setFontSize(clean(h[1]).length>12?17:21);doc.setTextColor(...(main?CREAM:RED));doc.text(clean(h[1]),x+4,y+18);
if(h[2]){doc.setFont("times","italic");doc.setFontSize(8.5);doc.setTextColor(...(main?CREAM:MUTE));doc.text(doc.splitTextToSize(clean(h[2]),bw-8)[0],x+4,y+23.5)}});y+=bh+8}
(D.sections||[]).forEach(sec=>{need(14);doc.setFont("times","bold");doc.setFontSize(11);doc.setTextColor(...RED);doc.text(clean(sec[0]).toUpperCase(),M,y,{charSpace:.6});
doc.setDrawColor(...GOLD);doc.setLineWidth(.3);doc.line(M,y+1.8,W-M,y+1.8);y+=7;
sec[1].forEach(r=>{const k=clean(r[0]),v=clean(r[1]);doc.setFontSize(10.5);
const vl=doc.splitTextToSize(v,(W-2*M)*.5);const h=Math.max(1,vl.length)*4.6+1.6;need(h);
doc.setFont("times","italic");doc.setTextColor(...MUTE);doc.text(doc.splitTextToSize(k,(W-2*M)*.46),M,y);
doc.setFont("times","normal");doc.setTextColor(...INK);doc.text(vl,W-M,y,{align:"right"});
doc.setDrawColor(220,210,200);doc.setLineWidth(.15);doc.line(M,y+h-3.4,W-M,y+h-3.4);y+=h});y+=5});
/* firma */
need(22);y+=2;doc.setFont("times","normal");doc.setFontSize(10);doc.setTextColor(...INK);
doc.text(T("Redatto da:")+" "+(clean(dealer)||"______________________________"),M,y);doc.text(T("Firma:")+" ______________________",W-M,y,{align:"right"});y+=10;
/* nota */
doc.setFontSize(8.6);doc.setFont("times","italic");const dl=clean(D.disclaimer).split(/ (?=\d\) )/).flatMap(par=>doc.splitTextToSize(par,W-2*M-12));const dh=dl.length*3.5+13;need(dh);
doc.setDrawColor(...GOLD);doc.setLineWidth(.4);doc.setFillColor(250,245,236);doc.rect(M,y,W-2*M,dh,"FD");
doc.setFont("times","bold");doc.setTextColor(...RED);doc.setFontSize(9);doc.text(T("AVVERTENZA LEGALE"),M+5,y+6,{charSpace:.5});
doc.setFont("times","italic");doc.setFontSize(8.6);doc.setTextColor(...INK);doc.text(dl,M+5,y+11,{lineHeightFactor:1.15});
const pages=doc.getNumberOfPages();for(let i=1;i<=pages;i++){doc.setPage(i);doc.setFont("times","normal");doc.setFontSize(8);doc.setTextColor(...MUTE);
doc.setDrawColor(...GOLD);doc.setLineWidth(.2);doc.line(M,H-14,W-M,H-14);
doc.text(T("Re d'Italia Art · l'arte di comunicare l'arte")+"  ·  "+clean(D.app)+"  ·  "+T("Documento n.")+" "+no,M,H-9);doc.text(isES()?"Página "+i+" de "+pages:"Pagina "+i+" di "+pages,W-M,H-9,{align:"right"})}
const fname=(clean(D.file||T("Valutazione")).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"")||T("Valutazione"))+"-"+no+".pdf";
return{doc,fname,blob:doc.output("blob")}}
let dlg=null;
function ui(){if(dlg)return dlg;const st=document.createElement("style");st.textContent=`.rdd{max-width:min(520px,94vw);border:1px solid #a9802c;outline:1px solid #a9802c;outline-offset:-6px;padding:22px 24px;background:light-dark(#fffdfa,#1d1617);color:light-dark(#191514,#efe8e2);font:17px/1.5 "EB Garamond",Georgia,serif}
.rdd::backdrop{background:rgba(20,10,12,.55)}.rdd h2{font:600 27px/1.1 "Cormorant Garamond",Georgia,serif;color:light-dark(#6e0d18,#d98a86);margin:0 0 6px}
.rdd p{margin:0 0 10px}.rdd label{display:block;font-size:15px;color:light-dark(#62574f,#b9aca6);margin:6px 0 3px}.rdd input{width:100%;font:inherit;font-size:16px;min-height:44px;padding:8px 10px;border:1px solid light-dark(#dcd2c8,#3d3233);border-radius:6px;background:light-dark(#fff,#161011);color:inherit}
.rdd .g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}.rdd button{font:inherit;font-size:16px;min-height:46px;padding:0 12px;border-radius:6px;border:1px solid #6e0d18;background:light-dark(#fff,#161011);color:light-dark(#6e0d18,#efe8e2);cursor:pointer}
.rdd button.p{background:#6e0d18;color:#f6e7c7}.rdd .x{margin-top:10px;width:100%;border-color:light-dark(#dcd2c8,#3d3233)}.rdd .m{font-size:14px;color:light-dark(#62574f,#b9aca6);min-height:1.4em;margin-top:8px}
.rdd .nt{font-size:14px;font-style:italic;color:light-dark(#62574f,#b9aca6);border-left:3px solid #a9802c;padding-left:10px}`;document.head.append(st);
dlg=document.createElement("dialog");dlg.className="rdd";dlg.innerHTML=`<h2>Documento di simulazione</h2><p id="rddS" translate="no"></p>
<label for="rddD">Redatto da (Art Dealer)</label><input id="rddD" autocomplete="name">
<div class="g"><button class="p" data-a="pdf" type="button">⬇ Scarica PDF</button><button data-a="share" type="button">📤 Condividi PDF</button><button data-a="wa" type="button">💬 WhatsApp</button><button data-a="mail" type="button">✉️ Email</button></div>
<button data-a="open" type="button" class="x">🖨 Apri e stampa</button><p class="m" id="rddM" aria-live="polite"></p>
<p class="nt">Il documento è una simulazione informativa e riporta in fondo l'avvertenza legale: non è stima di vendita, valore di mercato né perizia. L'Art Dealer lo redige come professionista della comunicazione, non come perito.</p>
<button data-a="close" type="button" class="x">Chiudi</button>`;document.body.append(dlg);
const dd=dlg.querySelector("#rddD");try{dd.value=localStorage.getItem("rdi-dealer")||""}catch(e){}dd.oninput=()=>{try{localStorage.setItem("rdi-dealer",dd.value)}catch(e){}};
return dlg}
let cur=null;
async function act(a){const m=dlg.querySelector("#rddM"),D=cur(),dealer=dlg.querySelector("#rddD").value;
if(a==="close")return dlg.close();
const sum=D.summary+(dealer?"\n"+T("Redatto da:")+" "+dealer:"")+"\n\n"+D.short;
if(a==="wa"&&!(navigator.canShare)){location.href="https://wa.me/?text="+encodeURIComponent(sum);return}
if(a==="mail"){location.href="mailto:?subject="+encodeURIComponent(T("Documento di simulazione")+" · "+(D.title||D.app))+"&body="+encodeURIComponent(sum+"\n\n"+T("In allegato il documento di simulazione in PDF."));m.textContent="Si apre la mail: allega il PDF scaricato con “Scarica PDF”.";return}
m.textContent="Preparo il PDF…";let r;try{r=await build(D,dealer)}catch(e){m.textContent="Non riesco a creare il PDF senza connessione: ti mostro la versione da stampare.";printFallback(D,dealer);return}
if(a==="pdf"){r.doc.save(r.fname);m.textContent="PDF scaricato: "+r.fname;return}
if(a==="open"){const u=URL.createObjectURL(r.blob);window.open(u,"_blank");m.textContent="PDF aperto in una nuova scheda: da lì puoi stampare o salvare.";return}
if(a==="share"||a==="wa"){const f=new File([r.blob],r.fname,{type:"application/pdf"});
if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:T("Documento di simulazione"),text:sum});m.textContent="Condiviso.";}catch(e){m.textContent=""}return}
if(a==="wa"){r.doc.save(r.fname);location.href="https://wa.me/?text="+encodeURIComponent(sum);m.textContent="PDF scaricato: allegalo nella chat WhatsApp.";return}
r.doc.save(r.fname);m.textContent="Questo browser non condivide file: il PDF è stato scaricato, allegalo dove vuoi."}}
function printFallback(D,dealer){const w=window.open("","_blank");if(!w)return;const e=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
w.document.write(`<!DOCTYPE html><html lang="${isES()?"es":"it"}"><meta charset="utf-8"><title>${T("Documento di simulazione")}</title><style>body{font:15px/1.5 Georgia,serif;margin:0;color:#191514}header{background:#6e0d18;color:#f6e7c7;padding:18px 28px;border-bottom:3px double #a9802c}header small{color:#a9802c;letter-spacing:.15em}h1{margin:4px 0 0;font-size:26px}main{padding:20px 28px}.h{display:flex;gap:10px;margin:12px 0}.h div{flex:1;border:1px solid #a9802c;padding:8px 12px}.h b{display:block;font-size:24px;color:#6e0d18}h3{color:#6e0d18;border-bottom:1px solid #a9802c;margin:16px 0 6px;font-size:14px;letter-spacing:.06em;text-transform:uppercase}table{width:100%;border-collapse:collapse}td{padding:3px 0;border-bottom:1px solid #e5dcd2}td:last-child{text-align:right}.n{border:1px solid #a9802c;background:#faf5ec;padding:10px 14px;font-style:italic;font-size:13px;margin-top:18px}</style>
<header><small>M&amp;M RE D'ITALIA ART</small><h1>${e(D.app)}</h1>${T("Documento di simulazione")} · ${today()}</header><main><h2>${e(D.title||"")}</h2><p>${e(D.subtitle||"")}</p><div class="h">${(D.headline||[]).map(h=>`<div>${e(h[0])}<b>${e(h[1])}</b>${e(h[2]||"")}</div>`).join("")}</div>
${(D.sections||[]).map(s=>`<h3>${e(s[0])}</h3><table>${s[1].map(r=>`<tr><td><i>${e(r[0])}</i></td><td>${e(r[1])}</td></tr>`).join("")}</table>`).join("")}
<p>${T("Redatto da:")} ${e(dealer||"____________________")} &nbsp;&nbsp; ${T("Firma:")} ____________________</p><div class="n"><b>${T("Avvertenza legale.")}</b> ${e(D.disclaimer)}</div></main><script>print()<\/script></html>`);w.document.close()}
window.RdiDoc={open(getData){const g0=getData;cur=()=>trD(g0());getData=cur;ui();const D=getData();dlg.querySelector("#rddS").textContent=(D.title?D.title+" · ":"")+D.headline.map(h=>h[0]+": "+h[1]).join(" · ");dlg.querySelector("#rddM").textContent="";
dlg.querySelectorAll("button[data-a]").forEach(b=>b.onclick=()=>act(b.dataset.a));dlg.showModal();loadLib().catch(()=>{})},build};
})();
