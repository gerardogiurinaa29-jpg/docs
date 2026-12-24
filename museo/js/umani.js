// Persone vere: corpi, volti e abiti da fotografie, movimenti registrati dal vivo.
// Modelli: Microsoft Rocketbox Avatar Library, licenza MIT (vedi umani/LICENZA.txt).
const UMANI = { tipi: [], pronti: false };
{
// tutti = computer; la prima metà basta per il telefono
UMANI.cast = PERSONE; // in avatar.js
UMANI.NT = 9; UMANI.SEN = 'Male_Adult_03';
const leggi = b => { const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), T = { uint16: Uint16Array, int16: Int16Array, uint8: Uint8Array, int8: Int8Array, float32: Float32Array }, o = { h }; for (const k in h.a) { const [t, da, l] = h.a[k]; o[k] = new T[t](b.slice(4 + n + da, 4 + n + da + l * T[t].BYTES_PER_ELEMENT)); } return o; };
const prendi = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return leggi(await r.arrayBuffer()); };
const M4 = THREE.Matrix4, V3 = THREE.Vector3, Q4 = THREE.Quaternion, UNO = new V3(1, 1, 1);
// per ogni fotogramma, le matrici delle 25 ossa: tre righe per osso in una piccola tabella che la scheda grafica legge da sola
const ossa = (C, A) => { const s = C.h.s, q = A['q' + s], p = A['p' + s], nb = C.h.par.length, nf = p.length / 3, d = new Float32Array(nb * 3 * nf * 4), W = Array.from({ length: nb }, () => new M4()), I = W.map((_, i) => { const e = C.inv.subarray(i * 12, i * 12 + 12); return new M4().set(...e, 0, 0, 0, 1); }), loc = new M4(), o = new V3(), r = new Q4(), T = new M4(), clip = C.h.clip = A.h[s], k = C.h.bacino / p[(clip[1][0]) * 3 + 1], piedi = [20, 24], base = piedi.map(b => I[b].clone().invert().elements[13]);
  const mondo = f => { for (let b = 0; b < nb; b++) { const j = (f * nb + b) * 4; r.set(q[j], q[j + 1], q[j + 2], q[j + 3]).normalize(); const a = C.h.par[b]; if (a < 0) W[b].compose(o.set(p[f * 3] * k, p[f * 3 + 1] * k, p[f * 3 + 2] * k), r, UNO); else W[b].multiplyMatrices(W[a], loc.compose(o.set(C.off[b * 3], C.off[b * 3 + 1], C.off[b * 3 + 2]), r, UNO)); } };
  for (const [da, n] of clip) { let giu = 1e9; for (let f = da; f < da + n; f++) { mondo(f); piedi.forEach((b, i) => { giu = Math.min(giu, W[b].elements[13] - base[i]); }); } for (let f = da; f < da + n; f++) { mondo(f); for (let b = 0; b < nb; b++) { const e = T.multiplyMatrices(W[b], I[b]).elements, j = (f * nb + b) * 12; for (let i = 0; i < 3; i++) for (let c = 0; c < 4; c++) d[j + i * 4 + c] = e[c * 4 + i] - (i === 1 && c === 3 ? giu : 0); } } }
  const t = new THREE.DataTexture(d, nb * 3, nf, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };

const VERT = `uniform highp sampler2D uOssa; uniform float t; uniform vec3 uK[4]; uniform vec3 uLo,uHi,uCollo;
attribute vec4 bi,bw,st; attribute vec3 cV,cP; varying vec3 vTi,vSt; varying float vAlt,vOr;
mat4 riga(float b,float f){ int x=int(b+.5)*3,y=int(f+.5); return mat4(texelFetch(uOssa,ivec2(x,y),0),texelFetch(uOssa,ivec2(x+1,y),0),texelFetch(uOssa,ivec2(x+2,y),0),vec4(0.,0.,0.,1.)); }
mat4 quadroF(float f){
#if PESI==1
 return riga(bi.x,f);
#elif PESI==2
 return (riga(bi.x,f)*bw.x+riga(bi.y,f)*bw.y)/max(.001,bw.x+bw.y);
#else
 return riga(bi.x,f)*bw.x+riga(bi.y,f)*bw.y+riga(bi.z,f)*bw.z+riga(bi.w,f)*bw.w;
#endif
}
mat4 brano(vec3 k,float x){ x=mod(x,k.y); float a=floor(x);
#if PESI==1
 return quadroF(k.x+a);
#else
 return quadroF(k.x+a)*(1.-x+a)+quadroF(k.x+mod(a+1.,k.y))*(x-a);
#endif
}
mat4 gOs; float gT;
vec3 suGiu(vec3 p,float a){ float c=cos(a),s=sin(a); p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c); return p; }
void muoviOssa(){ float k=clamp(st.y,0.,1.),q=st.w,T=t+q*61.; gT=0.; for(int i=0;i<PESI;i++){ if(bi[i]>4.5&&bi[i]<8.5) gT+=bw[i]; }
 vec3 c=q>.86?uK[3]:q>.45?uK[2]:uK[1]; if(st.z>.5&&q<.86) c=uK[1];
 mat4 A,B; if(k<.99) A=brano(c,(cP.y>.5?1.:T*c.z*(.85+.3*fract(q*17.)))); if(k>.01) B=brano(uK[0],st.x*.1591549*uK[0].y); gOs=k<=.01?A:k>=.99?B:A*(1.-k)+B*k; }`;
const patch = (m, C, U, pesi, ombra) => { m.defines = Object.assign(m.defines || {}, { PESI: pesi }); m.customProgramCacheKey = () => 'umano' + pesi + !!ombra + !!m.normalMap;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, C.u); s.uniforms.t = U.t;
    s.vertexShader = VERT + '\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vTi=cV; vSt=vec3(cP.x,st.w,gT); vOr=cP.y;').replace('#include <beginnormal_vertex>', 'muoviOssa(); vSt.z=gT; vec3 objectNormal=(vec4(normal.xyz,0.)*gOs).xyz; float su=st.z*(1.-clamp(st.y,0.,1.))*(.13+.06*sin(t*.31+st.w*17.))*gT; objectNormal=suGiu(objectNormal,-su);').replace('#include <begin_vertex>', `vec3 pR=mix(uLo,uHi,position); vAlt=pR.y;
 vec3 transformed=(vec4(pR,1.)*gOs).xyz;
#if PESI==4
 { float f=abs(fract(t*(.19+.05*st.w)+st.w*7.)-.5),b=1.-smoothstep(.006,.02,f),lp=0.; for(int i=0;i<4;i++) if(bi[i]>6.5&&bi[i]<8.5) lp+=bw[i]; transformed.y-=lp*b*.011; transformed.z+=lp*b*.002; }
#endif
 transformed-=uCollo; transformed=suGiu(transformed,-su)+uCollo;`);
    s.fragmentShader = 'uniform sampler2D uViso,uAbito; uniform vec2 uHd; uniform float uLm,uVe,uVi; varying vec3 vTi,vSt; varying float vAlt,vOr; float gPe=0.,gCa=0.,gOc=0.,gGr=0.; float pH(vec2 p){ p=fract(p*vec2(123.34,456.21)+.137); p+=dot(p,p+45.32); return fract(p.x*p.y); } float pN(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(pH(i),pH(i+vec2(1,0)),f.x),mix(pH(i+vec2(0,1)),pH(i+vec2(1,1)),f.x),f.y); }\n' + s.fragmentShader.replace('#include <map_fragment>', `vec4 tx=texture2D(map,vMapUv); float zo=vMapUv.x;
#if PESI==4
 if(zo>.4&&zo<.8&&uHd.x>0.) tx.rgb=mix(tx.rgb,texture2D(uViso,vec2((zo-.4)*2.5,vMapUv.y)).rgb,uHd.x); else if(zo<.4&&uHd.y>0.) tx=mix(tx,texture2D(uAbito,vec2(zo*2.5,vMapUv.y)),uHd.y);
#endif
 if(zo>.8){ if(tx.a<.38) discard; tx.a=1.; } else if(zo<.4){ gPe=clamp(tx.a*2.-1.,0.,1.); float ab=(1.-gPe)*vSt.x*mix(smoothstep(uVi,uVi+.03,vAlt),1.,uVe); float lu=dot(tx.rgb,vec3(.3,.59,.11))/uLm; tx.rgb=mix(tx.rgb,vTi*clamp(lu,0.,2.4),ab); } else gPe=1.; if(vOr>.5) tx.rgb=vec3(1.,.66,.24)*(.55+.9*sqrt(dot(tx.rgb,vec3(.333)))); 
 // da vicino: capelli opachi a ciocche, pelle con grana, occhi umidi, trama nei tessuti
 gCa=zo>.8?1.:zo>.4?smoothstep(.055,.018,dot(tx.rgb,vec3(.3,.59,.11)))*step(vMapUv.y,.62):0.; gOc=step(.474,zo)*step(zo,.546)*step(.84,vMapUv.y); gPe*=1.-gCa;
#if PESI==4
 if(vOr<.5){ vec2 qu=vec2(vMapUv.x*2.5,vMapUv.y); float px=max(length(dFdx(qu)),length(dFdy(qu))), pel=gPe*(1.-gOc);
  tx.rgb=mix(tx.rgb,vec3(dot(tx.rgb,vec3(.3,.59,.11))),.15*pel);
  float vt=(1.-smoothstep(.0004,.0012,px))*(1.-gPe)*(1.-gCa); if(vt>.01){ vec2 w=qu*760.; float tr=sin((w.x+w.y)*6.2832*.5)*.5+sin(w.y*6.2832)*.25+sin(w.x*6.2832)*.25; tx.rgb*=1.+.12*tr*vt; }
  float vp=(1.-smoothstep(.0006,.0022,px))*pel; if(vp>.01){ float g=pN(qu*760.)*.6+pN(qu*330.)*.4; tx.rgb*=1.+(g-.5)*.17*vp; gGr=(g-.5)*vp; }
  float vc=(1.-smoothstep(.0007,.0028,px))*gCa; if(vc>.01){ float c=pN(vec2(qu.x*620.,qu.y*24.)); tx.rgb=tx.rgb*(1.+(c-.45)*.9*vc)+vec3(.030,.024,.019)*c*c*vc; } }
#endif
 diffuseColor.rgb*=tx.rgb; diffuseColor.a=1.;`).replace('#include <alphatest_fragment>', '').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vOr>.5?.34:gOc>.5?.1:mix(mix(.87,.54+gGr*.5,gPe),.74,gCa);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vOr*.92;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 { float bo=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.); reflectedLight.directDiffuse+=diffuseColor.rgb*mix(vec3(.12)*(1.-gCa),vec3(.22,.10,.06),gPe)*bo*(.35+.65*float(NUM_DIR_LIGHTS>0)); }`); }; return m; };

UMANI.immagine = (C, url, srgb) => new Promise(ok => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.premultiplyAlpha = false; t.anisotropy = Math.min(8, K.AN || 4); t.needsUpdate = true; ok(t); }; im.onerror = () => ok(null); im.src = url; });
UMANI.vuoto = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); UMANI.vuoto.needsUpdate = true;
UMANI.astc = (url, srgb) => MATERIA.astc(url, srgb).then(t => { t.anisotropy = Math.min(4, K.AN || 4); return t; }, () => null);
// Il volto (e sul computer anche l'abito) di chi è vicino arriva alla definizione piena; chi si allontana lo restituisce.
UMANI.definisci = async (T, si) => { if (T.hd === si) return; T.hd = si; const u = T.u, giro = T.giro = (T.giro || 0) + 1; if (!si) { u.uHd.value.set(0, 0); for (const k of ['uViso', 'uAbito']) { if (u[k].value !== UMANI.vuoto) u[k].value.dispose(); u[k].value = UMANI.vuoto; } return; }
  const n = 'umani/' + T.nome, w = K.HD > 1; for (const [k, f, a] of w ? [['uViso', '-viso', 'x'], ['uAbito', '-abito', 'y']] : [['uViso', '-viso', 'x']]) { const t = await (w ? UMANI.immagine(T, n + f + '.webp' + MATERIA.V, true) : UMANI.astc(n + f + '.astc', true)); if (!t) continue; if (T.giro !== giro) { t.dispose(); return; } u[k].value = t; u.uHd.value[a] = .02; } };
UMANI.vicini = L => { const w = K.HD > 1; if (!w && !K.ALTO) return; const D = w ? 12 : 8, N = w ? 7 : 5; L = L.filter(g => g.T.visto && g.vd < (g.T.hd ? D * 1.5 : D) ** 2).sort((a, b) => a.vd - b.vd).slice(0, N); for (const T of UMANI.tipi) if (T.hd && !L.some(g => g.T === T)) UMANI.definisci(T, false); const g = L.find(g => !g.T.hd); if (g) UMANI.definisci(g.T, true); };
UMANI.sfuma = dt => { for (const T of UMANI.tipi || []) { const h = T.u.uHd.value; if (h.x > 0 && h.x < 1) h.x = Math.min(1, h.x + dt * 2); if (h.y > 0 && h.y < 1) h.y = Math.min(1, h.y + dt * 2); } };
UMANI.carica = async (U, HD, base = 'umani/') => { const v = MATERIA.V, AL = !HD && K.ALTO, L = HD || AL ? UMANI.cast.slice() : UMANI.cast.slice(0, LEGGERA.livello ? 4 : UMANI.NT); const senecio = UMANI.cast.find(c => c[0] === UMANI.SEN); if (!L.includes(senecio)) L.push(senecio);
  const [A, ...R] = await Promise.all([prendi(base + 'moti.bin' + v), ...L.map(c => prendi(base + c[0] + '.bin' + v))]);
  UMANI.tipi = R.map((C, i) => { const g = {}; const at = (n, a, d, norm) => { g[n] = new THREE.BufferAttribute(a, d, norm); }; at('position', C.q, 4, true); at('normal', C.n, 4, true); at('uv', C.uv, 2, true); at('bi', C.bi, 4); at('bw', C.bw, 4, true); const b = C.inv.subarray(5 * 12, 6 * 12), M = new M4().set(...b, 0, 0, 0, 1).invert().elements;
    const T = { nome: L[i][0], titolo: L[i][1], donna: C.h.s === 'f', tinta: L[i][0] === 'Female_Adult_09' || L[i][0] === 'Business_Male_02' ? 0 : C.h.tinta, g, C, u: {}, mats: [], visto: false }; T.u = { uOssa: { value: ossa(C, A) }, uViso: { value: UMANI.vuoto }, uAbito: { value: UMANI.vuoto }, uHd: { value: new THREE.Vector2() }, uK: { value: C.h.clip.slice(0, 4).map(c => new V3(...c)) }, uLo: { value: new V3(...C.h.lo) }, uHi: { value: new V3(...C.h.hi) }, uCollo: { value: new V3(M[12], M[13], M[14]) }, uLm: { value: Math.max(.012, C.h.lm) }, uVe: { value: L[i][0] === 'Business_Male_02' ? 1 : C.h.gonna }, uVi: { value: L[i][0] === 'Male_Adult_08' ? .87 : .93 } };
    // l'abito e il volto arrivano mentre la città è già aperta: prima di allora la persona non si vede
    const metti = t => { const v = T.map; for (const m of T.mats) { m.map = t; if (!v) m.needsUpdate = true; } T.map = t; T.visto = true; if (v) v.dispose(); }, rilievo = n => { if (n) for (const m of T.mats) if (m.defines.PESI > 1) { m.normalMap = n; m.normalScale = new THREE.Vector2(.8, -.8); m.needsUpdate = true; } T.nor = n; };
    // sul telefono prima la foto piccola, che arriva subito; quella definita la sostituisce dopo, una persona alla volta, e se non arriva resta la prima
    const prima = UMANI.immagine(T, base + T.nome + (HD ? '' : '-t') + '.webp' + v, true).then(async t => { if (t) metti(t); if (HD) rilievo(await UMANI.immagine(T, base + T.nome + '-n.jpg' + v)); });
    if (AL) UMANI.coda = (UMANI.coda || Promise.resolve()).then(() => prima).then(() => UMANI.astc(base + T.nome + '.astc', true)).then(async t => { if (t) { metti(t); rilievo(await UMANI.astc(base + T.nome + '-n.astc')); } }).catch(() => { }); return T; });
  UMANI.U = U; UMANI.pronti = true; };
// solo la sagoma in movimento, per le ombre a terra
UMANI.sagoma = (T, pesi) => T.sagoma = T.sagoma || new THREE.ShaderMaterial({ defines: { PESI: pesi }, side: THREE.DoubleSide, colorWrite: false, uniforms: Object.assign({ t: UMANI.U.t }, T.u), vertexShader: VERT + 'void main(){ muoviOssa(); vec3 p=(vec4(mix(uLo,uHi,position),1.)*gOs).xyz-uCollo; p=suGiu(p,-st.z*(1.-clamp(st.y,0.,1.))*(.13+.06*sin(t*.31+st.w*17.))*gT)+uCollo; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' });
// una rete: persona, livello di dettaglio (0 pieno … 4 lontanissimo), quante copie
UMANI.rete = (T, liv, pesi, cap) => { const g = new THREE.BufferGeometry(); for (const k in T.g) g.setAttribute(k, T.g[k]); let da = 0; for (let i = 0; i < liv; i++) da += T.C.h.lod[i]; g.setIndex(new THREE.BufferAttribute(T.C.i.subarray(da, da + T.C.h.lod[liv]), 1)); g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2);
  if (liv < 2 && !T.leggera) T.leggera = new THREE.BufferAttribute(T.C.i.subarray(T.C.h.lod[0] + T.C.h.lod[1], T.C.h.lod[0] + T.C.h.lod[1] + T.C.h.lod[2]), 1);
  const A = (n, d) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * d), d); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }, mat = patch(new THREE.MeshStandardMaterial({ map: T.map || UMANI.vuoto, side: THREE.DoubleSide }), T, UMANI.U, pesi); T.mats.push(mat);
  const m = { cap, n: 0, T, ombra: liv < 2 ? T.leggera : null, st: A('st', 4), a: A('cV', 3), b: A('cP', 3), c: { array: new Float32Array(cap * 3) }, im: new THREE.InstancedMesh(g, mat, cap) }; m.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.im.frustumCulled = false; m.im.receiveShadow = pesi > 1; m.im.userData.sempre = true; m.im.count = 0; return m; };
// cappelli, piume e aureole: seguono la testa di chi li porta, calcolata dagli stessi fotogrammi
UMANI.cappelli = scene => { const tipi = { falda: [0, '#4a3a2e'], cilindro: [5], piume: [6], fiori: [8, '#f1dfc2'], aureola: [9] }, L = {}, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide }), CAP = 40, c = new THREE.Color(), M = new M4(), N = new M4(), H = new M4(), q = new Q4(), su = new V3(0, 1, 0), v = new V3(), sc = new V3();
  for (const n in tipi) { const [k, tin] = tipi[n], g = K.figura(k, K.HD > 1 ? 1.4 : .8), P = g.attributes.position, T = g.attributes.tinta, G = g.attributes.parte, C = g.attributes.color, I = []; c.set(tin || '#fff'); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { let ok = true; for (let j = 0; j < 3; j++) { const a = ix[i + j]; if (G.getX(a) !== 1 || T.getX(a) > 1.5 || P.getY(a) < 1.7) ok = false; } if (ok) I.push(ix[i], ix[i + 1], ix[i + 2]); }
    const o = new Map(), p = [], nn = [], cc = [], ii = I.map(a => { if (!o.has(a)) { o.set(a, p.length / 3); p.push(P.getX(a), P.getY(a) - 1.79, P.getZ(a)); nn.push(g.attributes.normal.getX(a), g.attributes.normal.getY(a), g.attributes.normal.getZ(a)); const t = T.getX(a) > .5 ? c : { r: 1, g: 1, b: 1 }; cc.push(C.getX(a) * t.r, C.getY(a) * t.g, C.getZ(a) * t.b); } return o.get(a); }), b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); b.setIndex(ii); const im = new THREE.InstancedMesh(b, mat, CAP); im.frustumCulled = false; im.userData.sempre = true; im.count = 0; scene.add(im); L[n] = { im, n: 0 }; }
  // cima e centro della testa nella posa di base
  const cima = T => { if (T.cima) return T.cima; const C = T.C, a = C.q, lo = C.h.lo, hi = C.h.hi; let y = 0, z0 = 9, z1 = -9; const Y = i => lo[1] + a[i * 4 + 1] / 65535 * (hi[1] - lo[1]), Z = i => lo[2] + a[i * 4 + 2] / 65535 * (hi[2] - lo[2]); const n = a.length / 4; for (let i = 0; i < n; i++) y = Math.max(y, Y(i)); for (let i = 0; i < n; i++) if (Y(i) > y - .11) { z0 = Math.min(z0, Z(i)); z1 = Math.max(z1, Z(i)); } return T.cima = [0, y, (z0 + z1) / 2]; };
  return { zero: () => { for (const n in L) L[n].n = 0; }, vedi: s => { for (const n in L) L[n].im.visible = s; }, fine: () => { for (const n in L) { L[n].im.count = L[n].n; if (L[n].n) L[n].im.instanceMatrix.needsUpdate = true; } },
    metti: (n, T, p, giro, s, t) => { const l = L[n]; if (l.n >= CAP) return; const d = T.u.uOssa.value.image.data, nb = T.C.h.par.length, K3 = T.u.uK.value, Q = p.sem, fr = x => x - Math.floor(x), k = Math.max(0, Math.min(1, p.passo)), osso = f => { const j = (f * nb + 5) * 12; return d.subarray(j, j + 12); }; H.elements.fill(0); const e = H.elements; e[15] = 1; const piu = (c, x, w) => { x = ((x % c.y) + c.y) % c.y; const a = Math.floor(x), u = x - a; for (const [f, g] of [[c.x + a, 1 - u], [c.x + (a + 1) % c.y, u]]) { const m = osso(f); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) e[j * 4 + i] += m[i * 4 + j] * g * w; } };
      let c = Q > .86 ? K3[3] : Q > .45 ? K3[2] : K3[1]; if (p.inc > .5 && Q < .86) c = K3[1]; if (k < .99) piu(c, p.c[4] > .5 ? 1 : (t + Q * 61) * c.z * (.85 + .3 * fr(Q * 17)), k > .01 ? 1 - k : 1); if (k > .01) piu(K3[0], p.fase * .1591549 * K3[0].y, k < .99 ? k : 1);
      const a = -p.inc * (1 - k) * (.13 + .06 * Math.sin(t * .31 + Q * 17)), co = T.u.uCollo.value; N.makeRotationX(a); N.setPosition(0, co.y - co.y * Math.cos(a) + co.z * Math.sin(a), co.z - co.y * Math.sin(a) - co.z * Math.cos(a)); H.premultiply(N); M.compose(v.set(p.x, .06 + (p.y || 0), p.z), q.setFromAxisAngle(su, giro), sc.setScalar(s)).multiply(H); const h = cima(T); N.makeTranslation(h[0], h[1], h[2] + .012); M.multiply(N); l.im.setMatrixAt(l.n++, M); } }; };
}
