// Persone vere: corpi, volti e abiti da fotografie, movimenti registrati dal vivo.
// Modelli: Microsoft Rocketbox Avatar Library, licenza MIT (vedi umani/LICENZA.txt).
const UMANI = { tipi: [], pronti: false };
// quanto sono chiari i capelli di ogni corpo: serve a cambiarne il colore senza perdere le ciocche
const CHIOME = { Business_Female_03: .0007, Business_Male_02: .0008, Female_Adult_02: .0024, Female_Adult_05: .0018, Female_Adult_06: .18, Female_Adult_08: .0035, Female_Adult_09: .0073, Female_Adult_11: .0008, Female_Adult_13: .052, Female_Adult_14: .0122, Female_Party_02: .0019, Male_Adult_02: .0018, Male_Adult_03: .0238, Male_Adult_04: .0016, Male_Adult_07: .0009, Male_Adult_08: .0044 };
// ognuno ha i suoi capelli e la sua carnagione: stesso corpo, persone diverse
UMANI.varia = (p, T) => { if (T.anni || /Anzian/.test(T.nome) || T.nome === UMANI.SEN || !p.c) return; const n = T.nome, r = Math.random, ricci = /Party_02|Male_Adult_0[47]$/.test(n), scuri = /Male_Adult_(04|12|15)$/.test(n), u = r(), kc = !CHIOME[n] || n === 'Female_Adult_13' ? 0 : /Female_Adult_08|Male_Adult_04/.test(n) ? (u < .5 ? 0 : 1) : u < .3 ? 0 : ricci ? (u < .7 ? 1 : 2) : [1, 2, 2, 6, 3, 4, 5, 6][r() * 8 | 0], q = r(), kp = scuri ? (q < .55 ? 0 : 3) : kc === 4 || kc === 3 ? 0 : q < .45 ? 0 : q < .72 ? 1 : q < .9 ? 2 : 4; p.c[4] = (kc + 7 * kp) / 100; };
{
// tutti = computer; la prima metà basta per il telefono
UMANI.cast = PERSONE; // in avatar.js
UMANI.NT = 9; UMANI.SEN = 'Male_Adult_03';
const leggi = b => { const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), T = { uint16: Uint16Array, int16: Int16Array, uint8: Uint8Array, int8: Int8Array, float32: Float32Array }, o = { h }; for (const k in h.a) { const [t, da, l] = h.a[k]; o[k] = new T[t](b.slice(4 + n + da, 4 + n + da + l * T[t].BYTES_PER_ELEMENT)); } return o; };
UMANI.leggi = leggi;
const prendi = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return leggi(await r.arrayBuffer()); };
const M4 = THREE.Matrix4, V3 = THREE.Vector3, Q4 = THREE.Quaternion, UNO = new V3(1, 1, 1);
// per ogni fotogramma, le matrici delle 25 ossa: tre righe per osso in una piccola tabella che la scheda grafica legge da sola
const ossa = (C, A) => { const s = C.h.s, q = A['q' + s], p = A['p' + s], nb = C.h.par.length, nf = p.length / 3, d = new Float32Array(nb * 3 * nf * 4), W = Array.from({ length: nb }, () => new M4()), I = W.map((_, i) => { const e = C.inv.subarray(i * 12, i * 12 + 12); return new M4().set(...e, 0, 0, 0, 1); }), loc = new M4(), o = new V3(), r = new Q4(), T = new M4(), clip = C.h.clip = A.h[s], k = C.h.bacino / p[(clip[1][0]) * 3 + 1], piedi = [20, 24], base = piedi.map(b => I[b].clone().invert().elements[13]);
  const mondo = f => { for (let b = 0; b < nb; b++) { const j = (f * nb + b) * 4; r.set(q[j], q[j + 1], q[j + 2], q[j + 3]).normalize(); const a = C.h.par[b]; if (a < 0) W[b].compose(o.set(p[f * 3] * k, p[f * 3 + 1] * k, p[f * 3 + 2] * k), r, UNO); else W[b].multiplyMatrices(W[a], loc.compose(o.set(C.off[b * 3], C.off[b * 3 + 1], C.off[b * 3 + 2]), r, UNO)); } };
  for (const [da, n] of clip) { let giu = 1e9; for (let f = da; f < da + n; f++) { mondo(f); piedi.forEach((b, i) => { giu = Math.min(giu, W[b].elements[13] - base[i]); }); } for (let f = da; f < da + n; f++) { mondo(f); for (let b = 0; b < nb; b++) { const e = T.multiplyMatrices(W[b], I[b]).elements, j = (f * nb + b) * 12; for (let i = 0; i < 3; i++) for (let c = 0; c < 4; c++) d[j + i * 4 + c] = e[c * 4 + i] - (i === 1 && c === 3 ? giu : 0); } } }
  const t = new THREE.DataTexture(d, nb * 3, nf, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };

const VERT = `uniform highp sampler2D uOssa,uVivi; uniform float t; uniform mat4 uBr[3]; uniform vec3 uK[4]; uniform vec3 uLo,uHi,uCollo;
attribute vec4 bi,bw,st; attribute vec3 cV,cP; varying vec3 vTi,vSt; varying float vAlt,vOr;
mat4 riga0(float b,float f){ int x=int(b+.5)*3,y=int(f+.5); return mat4(texelFetch(uOssa,ivec2(x,y),0),texelFetch(uOssa,ivec2(x+1,y),0),texelFetch(uOssa,ivec2(x+2,y),0),vec4(0.,0.,0.,1.)); }
// cP.z = -1: regge l'ombrello, il braccio destro segue il petto
mat4 riga(float b,float f){ if(cP.z<-.5&&b>13.5&&b<16.5) return uBr[int(b+.5)-14]*riga0(3.,f); return riga0(b,f); }
mat4 quadroF(float f){
#if PESI==1
 return riga(bi.x,f);
#elif PESI==2
 return (riga(bi.x,f)*bw.x+riga(bi.y,f)*bw.y)/max(.001,bw.x+bw.y);
#else
 return riga(bi.x,f)*bw.x+riga(bi.y,f)*bw.y+riga(bi.z,f)*bw.z+riga(bi.w,f)*bw.w;
#endif
}
// chi è vicino (cP.z = posto + 1) legge le sue ossa, calcolate per lui a ogni fotogramma (vivi.js)
vec4 vivo(int x){ return texelFetch(uVivi,ivec2(x,int(cP.z+.5)-1),0); }
mat4 rigaV(float b){ int x=int(b+.5)*3; return mat4(vivo(x),vivo(x+1),vivo(x+2),vec4(0.,0.,0.,1.)); }
mat4 brano(vec3 k,float x){ x=mod(x,k.y); float a=floor(x);
#if PESI==1
 return quadroF(k.x+a);
#else
 return quadroF(k.x+a)*(1.-x+a)+quadroF(k.x+mod(a+1.,k.y))*(x-a);
#endif
}
mat4 gOs; float gT;
vec3 suGiu(vec3 p,float a){ float c=cos(a),s=sin(a); p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c); return p; }
void muoviOssa(){
 if(cP.z>.5){ gT=0.;
#if PESI==1
  gOs=rigaV(bi.x);
#elif PESI==2
  gOs=(rigaV(bi.x)*bw.x+rigaV(bi.y)*bw.y)/max(.001,bw.x+bw.y);
#else
  gOs=rigaV(bi.x)*bw.x+rigaV(bi.y)*bw.y+rigaV(bi.z)*bw.z+rigaV(bi.w)*bw.w;
#endif
  return; }
 float k=clamp(st.y,0.,1.),q=st.w,T=t+q*61.; gT=0.; for(int i=0;i<PESI;i++){ if(bi[i]>4.5&&bi[i]<8.5) gT+=bw[i]; }
 vec3 c=q>.86?uK[3]:q>.45?uK[2]:uK[1]; if(st.z>.5&&q<.86) c=uK[1];
 mat4 A,B; if(k<.99) A=brano(c,(cP.y>.5?1.:T*c.z*(.85+.3*fract(q*17.)))); if(k>.01) B=brano(uK[0],st.x*.1591549*uK[0].y); gOs=k<=.01?A:k>=.99?B:A*(1.-k)+B*k; }`;
const VOLTO = `uniform highp sampler2D uForme; uniform float uFq[8]; uniform float uFp; uniform vec3 uOcA,uOcB;
float gOcc; mat3 occhioR(){ vec4 g=vivo(77); float c=cos(g.x),s=sin(g.x),d=cos(g.y),e=sin(g.y); return mat3(c,0.,-s, 0.,1.,0., s,0.,c)*mat3(1.,0.,0., 0.,d,e, 0.,-e,d); }
void leggiOcchio(){ gOcc=0.; if(cP.z>.5&&uFp>.5){ int v=gl_VertexID; gOcc=floor(texelFetch(uForme,ivec2((v&127)*8+2,v>>7),0).a*2.55+.5); } }
vec3 volto(vec3 p){ if(cP.z<.5||uFp<.5) return p; int v=gl_VertexID; ivec2 q=ivec2((v&127)*8,v>>7); if(gOcc>2.5){ float w=p.x>0.?vivo(77).z:vivo(77).w; vec3 a=texelFetch(uForme,q,0).rgb-.50196,b=texelFetch(uForme,q+ivec2(1,0),0).rgb-.50196; return p+(w<1.?a*w:mix(a,b,w-1.))*.24095; }
 if(gOcc>.5){ vec3 o=gOcc<1.5?uOcA:uOcB; return occhioR()*(p-o)+o; }
 vec4 a=vivo(75),b=vivo(76); vec4 f[8]; vec3 d=vec3(0.); for(int i=0;i<8;i++){ f[i]=texelFetch(uForme,q+ivec2(i,0),0); float w=i<4?a[i]:b[i-4]; d+=(f[i].rgb-.50196)*uFq[i]*w; if(i==0) d.z+=length(f[0].rgb-.50196)*uFq[0]*w*(1.-w)*.9; }
 float h=f[0].a,s=f[1].a; return p+d+vivo(78).xyz*h+vivo(79).xyz*s; }`;
const patch = (m, C, U, pesi, ombra) => { m.defines = Object.assign(m.defines || {}, { PESI: pesi }); m.customProgramCacheKey = () => 'umano' + pesi + !!ombra + !!m.normalMap;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, C.u); s.uniforms.t = U.t;
    s.vertexShader = VOLTI.vPars + VERT + '\n' + (pesi === 4 ? VOLTO : '') + '\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vTi=cV; vSt=vec3(cP.x,st.w,gT); vOr=cP.y;' + VOLTI.vMain).replace('#include <beginnormal_vertex>', 'muoviOssa(); vSt.z=gT; vec3 nR=normal.xyz;\n#if PESI==4\n leggiOcchio(); if(gOcc>.5&&gOcc<2.5) nR=occhioR()*nR;\n#endif\n vec3 objectNormal=(vec4(nR,0.)*gOs).xyz; float su=st.z*(1.-clamp(st.y,0.,1.))*(.13+.06*sin(t*.31+st.w*17.))*gT; objectNormal=suGiu(objectNormal,-su);').replace('#include <begin_vertex>', `vec3 pR=mix(uLo,uHi,position); vAlt=pR.y;
#if PESI==4
 pR=volto(pR);
#endif
 vec3 transformed=(vec4(pR,1.)*gOs).xyz;
#if PESI==4
 if(cP.z<.5){ float f=abs(fract(t*(.19+.05*st.w)+st.w*7.)-.5),b=1.-smoothstep(.006,.02,f),lp=0.; for(int i=0;i<4;i++) if(bi[i]>6.5&&bi[i]<8.5) lp+=bw[i]; transformed.y-=lp*b*.011; transformed.z+=lp*b*.002; }
#endif
 transformed-=uCollo; transformed=suGiu(transformed,-su)+uCollo;`);
    s.fragmentShader = 'uniform sampler2D uViso,uAbito; uniform vec2 uHd; uniform float uLm,uVe,uVi,uCh; varying vec3 vTi,vSt; varying float vAlt,vOr; ' + VOLTI.pars + '' + s.fragmentShader.replace('#include <map_fragment>', `vec4 tx=texture2D(map,vMapUv); float zo=vMapUv.x;
#if PESI==4
 if(zo>.4&&zo<.8&&uHd.x>0.) tx.rgb=mix(tx.rgb,texture2D(uViso,vec2((zo-.4)*2.5,vMapUv.y)).rgb,uHd.x); else if(zo<.4&&uHd.y>0.) tx=mix(tx,texture2D(uAbito,vec2(zo*2.5,vMapUv.y)),uHd.y);
#endif
 ${VOLTI.taglio()} if(zo>.8) tx.a=1.; else if(zo<.4){ gPe=clamp(tx.a*2.-1.,0.,1.); float ab=(1.-gPe)*vSt.x*mix(smoothstep(uVi-.006,uVi+.006,vAlt),1.,uVe); float lu=dot(tx.rgb,vec3(.3,.59,.11))/uLm; tx.rgb=mix(tx.rgb,vTi*clamp(lu,0.,2.4),ab); } else gPe=1.; if(vOr>.5) tx.rgb=vec3(1.,.66,.24)*(zo>.8?.80:.55+.9*sqrt(dot(tx.rgb,vec3(.333)))); 
#if PESI==4
 if(vOr<.5&&zo<.4){ vec2 qu=vec2(vMapUv.x*2.5,vMapUv.y); float px=max(length(dFdx(qu)),length(dFdy(qu))), vt=0.; if(vt>.01){ vec2 w=qu*760.; float tr=sin((w.x+w.y)*3.1416)*.5+sin(w.y*6.2832)*.25+sin(w.x*6.2832)*.25; tx.rgb*=1.+.12*tr*vt; } }
 if(vOr<.5) ${VOLTI.colore(q => `LUM(texture2D(uViso,${q}).rgb)`).replace('if(vi>.01)','if(vi>.01&&uHd.x>0.)')}
#else
 gCa=zo>.8?1.:0.; gPe*=1.-gCa;
#endif
 /* capelli e carnagione cambiano da persona a persona: il codice viaggia nella parte bassa di vOr */
 if(vOr>.005&&vOr<.5){ int kv=int(vOr*100.+.5), kc=kv%7, kp=kv/7; if(kc>0&&uCh>0.){ vec3 H=kc==1?vec3(.007,.006,.006):kc==2?vec3(.015,.0068,.0034):kc==3?vec3(.029,.0088,.0036):kc==4?vec3(.062,.036,.016):kc==5?vec3(.040,.034,.029):vec3(.024,.0135,.0072); tx.rgb=mix(tx.rgb,H*clamp(dot(tx.rgb,vec3(.3,.59,.11))/uCh,.3,1.7),gCa*.94); }
  if(kp>0){ float mx=max(tx.r,max(tx.g,tx.b)), sa=(mx-min(tx.r,min(tx.g,tx.b)))/max(mx,.001); vec3 P=kp==1?vec3(.82,.77,.71):kp==2?vec3(.60,.50,.42):kp==3?vec3(1.32,1.24,1.16):vec3(.42,.33,.27); tx.rgb*=mix(vec3(1.),P,gPe*(1.-gCa)*smoothstep(.10,.28,sa)); } }
 diffuseColor.rgb*=tx.rgb; diffuseColor.a=1.;`).replace('#include <alphatest_fragment>', '').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vOr>.5?.34:' + VOLTI.ruvido + ';').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=step(.5,vOr)*.92;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n#if PESI==4\n' + VOLTI.normaleFolla + '\n#endif\n if(vOr>.5&&vMapUv.x>.8) normal=normalize(vNormal); /* statua d\'oro: capelli dello stesso metallo */\n').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if PESI==4
${VOLTI.luceFolla()}
#else
 reflectedLight.indirectDiffuse*=vAo; reflectedLight.indirectSpecular*=vAo*vAo; reflectedLight.directDiffuse*=mix(1.,vAo,.35);
#endif
 { float bo=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.); reflectedLight.directDiffuse+=diffuseColor.rgb*mix(vec3(.10)*(1.-gCa),vec3(.12,.05,.03),gPe)*bo*vAo*(.35+.65*float(NUM_DIR_LIGHTS>0)); }`); VOLTI.fine(s); if (pesi === 4) OMBRE.riceve(s, VOLTI.mondo, '.0015'); }; if (pesi === 4 && VOLTI.punte()) m.alphaToCoverage = true; return m; };

UMANI.immagine = (C, url, srgb) => new Promise(ok => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.premultiplyAlpha = false; t.anisotropy = Math.min(8, K.AN || 4); t.needsUpdate = true; ok(t); }; im.onerror = () => ok(null); im.src = url; });
UMANI.vuoto = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); UMANI.vuoto.needsUpdate = true;
UMANI.astc = (url, srgb) => MATERIA.astc(url, srgb).then(t => { t.anisotropy = Math.min(4, K.AN || 4); return t; }, () => null);
// Il volto (e sul computer anche l'abito) di chi è vicino arriva alla definizione piena; chi si allontana lo restituisce.
// altezza dell'orlo di ogni giacca, misurata sul modello: la tinta si ferma lì e non a metà stoffa
const ORLO = { Business_Male_04: .915, Female_Adult_02: .945, Female_Adult_08: .91, Female_Adult_09: .735, Female_Adult_13: .94, Female_Adult_14: .905, Female_Party_02: .87, Male_Adult_02: .93, Male_Adult_03: .81, Male_Adult_07: .86, Male_Adult_08: .87, Male_Adult_13: .875 };
UMANI.definisci = async (T, si) => { if (T.hd === si) return; T.hd = si; const u = T.u, giro = T.giro = (T.giro || 0) + 1; if (!si) { u.uHd.value.set(0, 0); for (const k of ['uViso', 'uAbito']) { if (u[k].value !== UMANI.vuoto) u[k].value.dispose(); u[k].value = UMANI.vuoto; } return; }
  const n = 'umani/' + (T.foto || T.nome), w = K.HD > 1; for (const [k, f, a] of w ? [['uViso', '-viso', 'x'], ['uAbito', '-abito', 'y']] : [['uViso', '-viso', 'x']]) { const t = await (w ? UMANI.immagine(T, n + f + '.webp' + MATERIA.V, true) : UMANI.astc(n + f + '.astc', true)); if (!t) continue; if (T.giro !== giro) { t.dispose(); return; } u[k].value = t; u.uHd.value[a] = .02; } };
UMANI.vicini = L => { const w = K.HD > 1; if (!w && !K.ALTO) return; const D = w ? 12 : 8, N = w ? 7 : 5; L = L.filter(g => g.T.visto && g.vd < (g.T.hd ? D * 1.5 : D) ** 2).sort((a, b) => a.vd - b.vd).slice(0, N); for (const T of UMANI.tipi) if (T.hd && !L.some(g => g.T === T)) UMANI.definisci(T, false); const g = L.find(g => !g.T.hd); if (g) UMANI.definisci(g.T, true); };
UMANI.sfuma = dt => { for (const T of UMANI.tipi || []) { const h = T.u.uHd.value; if (h.x > 0 && h.x < 1) h.x = Math.min(1, h.x + dt * 2); if (h.y > 0 && h.y < 1) h.y = Math.min(1, h.y + dt * 2); } };
UMANI.carica = async (U, HD, base = 'umani/') => { const v = MATERIA.V, AL = !HD && K.ALTO, L = HD || AL && !LEGGERA.livello ? UMANI.cast.slice() : UMANI.cast.slice(0, LEGGERA.livello ? 4 : UMANI.NT); const senecio = UMANI.cast.find(c => c[0] === UMANI.SEN); if (!L.includes(senecio)) L.push(senecio);
  // chi va in giro in compagnia: bambini, piccoli e nonni. Non sono fra gli avatar da scegliere
  const CO = [['Bimba_01', 'Bambina'], ['Bimbo_01', 'Bambino'], ['Piccolo_01', 'Piccolo'], ['Anziana_01', 'Nonna'], ['Bimbo_02', 'Bambino'], ['Piccola_01', 'Piccola'], ['Anziano_01', 'Nonno'], ['Bimba_02', 'Bambina con il velo']], nCo = HD || AL ? 8 : LEGGERA.livello ? 3 : 5, da = L.length; L.push(...CO.slice(0, nCo));
  const [A, ...R] = await Promise.all([prendi(base + 'moti.bin' + v), ...L.map(c => prendi(base + c[0] + '.bin' + v))]), famiglia = {};
  const CA = await Promise.all(R.map((C, i) => C.ao || VOLTI.cavo(L[i][0], false, C.q.length / 4)));
  UMANI.tipi = R.map((C, i) => { VOLTI.chioma(C); const g = {}; const at = (n, a, d, norm) => { g[n] = new THREE.BufferAttribute(a, d, norm); }; at('position', C.q, 4, true); at('normal', C.n, 4, true); at('uv', C.uv, 2, true); at('bi', C.bi, 4); at('bw', C.bw, 4, true); at('ao', CA[i], 1, true); const b = C.inv.subarray(5 * 12, 6 * 12), M = new M4().set(...b, 0, 0, 0, 1).invert().elements;
    const T = { nome: L[i][0], titolo: L[i][1], donna: C.h.s === 'f', comp: i >= da, foto: C.h.foto || L[i][0], anni: C.h.anni || 0, dita: C.h.anni || C.h.anziano ? .6 : 0, tinta: L[i][0] === 'Female_Adult_09' || L[i][0] === 'Business_Male_02' ? 0 : C.h.tinta, g, C, u: {}, mats: [], visto: false }; T.u = { uCh: { value: CHIOME[L[i][0]] || 0 }, uVivi: VIVI.u.uVivi, uForme: { value: UMANI.vuoto }, uFq: { value: new Array(8).fill(0) }, uFp: { value: 0 }, uOcA: { value: new V3() }, uOcB: { value: new V3() }, uOssa: { value: ossa(C, A) }, uBr: { value: [new M4(), new M4(), new M4()] }, uViso: { value: UMANI.vuoto }, uAbito: { value: UMANI.vuoto }, uHd: { value: new THREE.Vector2() }, uK: { value: C.h.clip.slice(0, 4).map(c => new V3(...c)) }, uLo: { value: new V3(...C.h.lo) }, uHi: { value: new V3(...C.h.hi) }, uCollo: { value: new V3(M[12], M[13], M[14]) }, uLm: { value: Math.max(.012, C.h.lm) }, uVe: { value: L[i][0] === 'Business_Male_02' ? 1 : C.h.gonna }, uVi: { value: C.h.orlo || ORLO[L[i][0]] || .92 } };
    // l'abito e il volto arrivano mentre la città è già aperta: prima di allora la persona non si vede
    const metti = t => { const v = T.map; for (const m of T.mats) { m.map = t; if (!v) m.needsUpdate = true; } T.map = t; T.visto = true; for (const q of T.piccoli || []) q.riceve(t); if (v) v.dispose(); }, rilievo = n => { for (const q of T.piccoli || []) q.rilievo(n); if (n) for (const m of T.mats) if (m.defines.PESI > 1) { m.normalMap = n; m.normalScale = new THREE.Vector2(.8, -.8); m.needsUpdate = true; } T.nor = n; };
    // la sorella piccola porta le stesse foto della grande: una sola copia sulla scheda grafica
    if (famiglia[T.foto]) { const F = famiglia[T.foto]; T.fratello = F; F.piccoli.push(T); if (F.map) { T.map = F.map; T.visto = true; } T.nor = F.nor; T.riceve = t => { const v = T.map; for (const m of T.mats) { m.map = t; if (!v) m.needsUpdate = true; } T.map = t; T.visto = true; }; T.rilievo = rilievo; return T; } famiglia[T.foto] = T; T.piccoli = [];
    // sul telefono prima la foto piccola, che arriva subito; quella definita la sostituisce dopo, una persona alla volta, e se non arriva resta la prima
    const prima = UMANI.immagine(T, base + T.foto + (HD ? '' : '-t') + '.webp' + v, true).then(async t => { if (t) metti(t); if (HD) rilievo(await UMANI.immagine(T, base + T.foto + '-n.jpg' + v)); });
    if (AL) UMANI.coda = (UMANI.coda || Promise.resolve()).then(() => prima).then(() => UMANI.astc(base + T.foto + '.astc', true)).then(async t => { if (t) { metti(t); rilievo(await UMANI.astc(base + T.foto + '-n.astc')); } }).catch(() => { }); return T; });
  UMANI.U = U; UMANI.pronti = true; };
// solo la sagoma in movimento, per le ombre a terra
UMANI.sagoma = (T, pesi) => T.sagoma = T.sagoma || new THREE.ShaderMaterial({ defines: { PESI: pesi }, side: THREE.DoubleSide, colorWrite: false, uniforms: Object.assign({ t: UMANI.U.t }, T.u), vertexShader: VERT + 'void main(){ muoviOssa(); vec3 p=(vec4(mix(uLo,uHi,position),1.)*gOs).xyz-uCollo; p=suGiu(p,-st.z*(1.-clamp(st.y,0.,1.))*(.13+.06*sin(t*.31+st.w*17.))*gT)+uCollo; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' });
// una rete: persona, livello di dettaglio (0 pieno … 4 lontanissimo), quante copie
UMANI.rete = (T, liv, pesi, cap) => { const g = new THREE.BufferGeometry(); for (const k in T.g) g.setAttribute(k, T.g[k]); let da = 0; for (let i = 0; i < liv; i++) da += T.C.h.lod[i]; g.setIndex(new THREE.BufferAttribute(T.C.i.subarray(da, da + T.C.h.lod[liv]), 1)); g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2);
  if (liv < 2 && !T.leggera) T.leggera = new THREE.BufferAttribute(T.C.i.subarray(T.C.h.lod[0] + T.C.h.lod[1], T.C.h.lod[0] + T.C.h.lod[1] + T.C.h.lod[2]), 1);
  const A = (n, d) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * d), d); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }, mat = patch(new THREE.MeshStandardMaterial({ map: T.map || UMANI.vuoto, side: THREE.DoubleSide }), T, UMANI.U, pesi); T.mats.push(mat);
  const m = { cap, n: 0, T, ombra: liv < 2 ? T.leggera : null, st: A('st', 4), a: A('cV', 3), b: A('cP', 3), c: { array: new Float32Array(cap * 3) }, im: new THREE.InstancedMesh(g, mat, cap) }; m.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.im.frustumCulled = false; m.im.receiveShadow = pesi > 1; m.im.userData.sempre = true; m.im.count = 0; return m; };
// dove si trova un osso di chi è lontano, letto dagli stessi fotogrammi che usa la scheda grafica
UMANI.osso = (T, p, t, b, e) => { const d = T.u.uOssa.value.image.data, nb = T.C.h.par.length, K3 = T.u.uK.value, q = p.sem, k = Math.max(0, Math.min(1, p.passo)), piu = (c, x, w) => { x = ((x % c.y) + c.y) % c.y; const a = Math.floor(x), u = x - a; for (const [f, g] of [[c.x + a, 1 - u], [c.x + (a + 1) % c.y, u]]) { const j = (f * nb + b) * 12; for (let i = 0; i < 3; i++) for (let n = 0; n < 4; n++) e[n * 4 + i] += d[j + i * 4 + n] * g * w; } }; e.fill(0); e[15] = 1; let c = q > .86 ? K3[3] : q > .45 ? K3[2] : K3[1]; if (p.inc > .5 && q < .86) c = K3[1]; if (k < .99) piu(c, p.c[4] > .5 ? 1 : (t + q * 61) * c.z * (.85 + .3 * (q * 17 % 1)), k > .01 ? 1 - k : 1); if (k > .01) piu(K3[0], p.fase * .1591549 * K3[0].y, k < .99 ? k : 1); };
// cappelli, piume e aureole: seguono la testa di chi li porta, calcolata dagli stessi fotogrammi
UMANI.cappelli = scene => { const tipi = { falda: [0, '#4a3a2e'], cilindro: [5], piume: [6], fiori: [8, '#f1dfc2'], aureola: [9] }, L = {}, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide }), CAP = 40, c = new THREE.Color(), M = new M4(), N = new M4(), H = new M4(), q = new Q4(), su = new V3(0, 1, 0), v = new V3(), sc = new V3();
  for (const n in tipi) { const [k, tin] = tipi[n], g = K.figura(k, K.HD > 1 ? 1.4 : .8), P = g.attributes.position, T = g.attributes.tinta, G = g.attributes.parte, C = g.attributes.color, I = []; c.set(tin || '#fff'); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { let ok = true; for (let j = 0; j < 3; j++) { const a = ix[i + j]; if (G.getX(a) !== 1 || T.getX(a) > 1.5 || P.getY(a) < 1.7) ok = false; } if (ok) I.push(ix[i], ix[i + 1], ix[i + 2]); }
    const o = new Map(), p = [], nn = [], cc = [], ii = I.map(a => { if (!o.has(a)) { o.set(a, p.length / 3); p.push(P.getX(a), P.getY(a) - 1.79, P.getZ(a)); nn.push(g.attributes.normal.getX(a), g.attributes.normal.getY(a), g.attributes.normal.getZ(a)); const t = T.getX(a) > .5 ? c : { r: 1, g: 1, b: 1 }; cc.push(C.getX(a) * t.r, C.getY(a) * t.g, C.getZ(a) * t.b); } return o.get(a); }), b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); b.setIndex(ii); const im = new THREE.InstancedMesh(b, mat, CAP); im.frustumCulled = false; im.userData.sempre = true; im.count = 0; scene.add(im); L[n] = { im, n: 0 }; }
  FESTE.cappelli(L, mat, CAP, scene);
  // cima e centro della testa nella posa di base
  const cima = T => { if (T.cima) return T.cima; const C = T.C, a = C.q, lo = C.h.lo, hi = C.h.hi; let y = 0, z0 = 9, z1 = -9; const Y = i => lo[1] + a[i * 4 + 1] / 65535 * (hi[1] - lo[1]), Z = i => lo[2] + a[i * 4 + 2] / 65535 * (hi[2] - lo[2]); const n = a.length / 4; for (let i = 0; i < n; i++) y = Math.max(y, Y(i)); for (let i = 0; i < n; i++) if (Y(i) > y - .11) { z0 = Math.min(z0, Z(i)); z1 = Math.max(z1, Z(i)); } return T.cima = [0, y, (z0 + z1) / 2]; };
  return { zero: () => { for (const n in L) L[n].n = 0; }, vedi: s => { for (const n in L) L[n].im.visible = s; }, fine: () => { for (const n in L) { L[n].im.count = L[n].n; if (L[n].n) L[n].im.instanceMatrix.needsUpdate = true; } },
    metti: (n, T, p, giro, s, t) => { const l = L[n]; if (!l || !T || l.n >= CAP) return; const d = T.u.uOssa.value.image.data, nb = T.C.h.par.length, K3 = T.u.uK.value, Q = p.sem, fr = x => x - Math.floor(x), k = Math.max(0, Math.min(1, p.passo)), osso = f => { const j = (f * nb + 5) * 12; return d.subarray(j, j + 12); }; H.elements.fill(0); const e = H.elements; e[15] = 1; const viva = VIVI.testa(p, e); const piu = (c, x, w) => { x = ((x % c.y) + c.y) % c.y; const a = Math.floor(x), u = x - a; for (const [f, g] of [[c.x + a, 1 - u], [c.x + (a + 1) % c.y, u]]) { const m = osso(f); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) e[j * 4 + i] += m[i * 4 + j] * g * w; } };
      let c = Q > .86 ? K3[3] : Q > .45 ? K3[2] : K3[1]; if (p.inc > .5 && Q < .86) c = K3[1]; if (!viva) { if (k < .99) piu(c, p.c[4] > .5 ? 1 : (t + Q * 61) * c.z * (.85 + .3 * fr(Q * 17)), k > .01 ? 1 - k : 1); if (k > .01) piu(K3[0], p.fase * .1591549 * K3[0].y, k < .99 ? k : 1); }
      const a = viva ? 0 : -p.inc * (1 - k) * (.13 + .06 * Math.sin(t * .31 + Q * 17)), co = T.u.uCollo.value; N.makeRotationX(a); N.setPosition(0, co.y - co.y * Math.cos(a) + co.z * Math.sin(a), co.z - co.y * Math.sin(a) - co.z * Math.cos(a)); H.premultiply(N); M.compose(v.set(p.x, .06 + (p.y || 0), p.z), q.setFromAxisAngle(su, giro), sc.setScalar(s)).multiply(H); const h = l.posto ? l.posto(T, cima(T), M) : cima(T); N.makeTranslation(h[0], h[1], h[2] + .012); M.multiply(N); l.im.setMatrixAt(l.n++, M); } }; };
}
