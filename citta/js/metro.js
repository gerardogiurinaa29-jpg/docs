// La metropolitana d'arte. Qui ci sono solo gli ingressi in superficie e l'elenco delle fermate:
// stazioni, treno e gallerie stanno in metro-linea.js e nella cartella metro/, e arrivano quando si scende.
const METRO = { fermate: [], qui: null, linea: null };
{
const V3 = THREE.Vector3, TAU = Math.PI * 2; let A = null, scende = null;
// id della stazione, nome della stazione, dove si esce, testo, punto in superficie: x, z e direzione in cui guarda chi esce (0 = verso +z)
METRO.aggiungi = f => METRO.fermate.push(f);
METRO.aggiungi({ id: 'newyork', nome: 'New York', luogo: 'Piazza del Tempietto', txt: 'Volte di piastrelle color crema, lucernari di vetro piombato e lampadari di ottone, come alla City Hall del 1904.', x: 25.5, z: 32.5, yaw: Math.atan2(-25.5, -32.5) });
METRO.aggiungi({ id: 'napoli', nome: 'Napoli', luogo: 'Capolinea del tram', txt: 'Una grotta di mosaico blu che sale fino a un pozzo di luce, come a Toledo.', x: 181, z: 93, yaw: -2.35, viale: 15 });
METRO.aggiungi({ id: 'milano', nome: 'Milano', luogo: 'Museo Re d’ItalIA', txt: 'La linea rossa del 1964: pannelli di graniglia, gomma nera e il corrimano che non finisce mai.', x: 9.8, z: -135.3, yaw: -2.88 });
METRO.aggiungi({ id: 'madrid', nome: 'Madrid', luogo: 'Città catalana', txt: 'Piastrelle bianche smussate, cobalto e bronzo, come nelle stazioni del 1919. Alle pareti, le opere degli artisti.', x: -598.7, z: 431.6, yaw: .35 });
METRO.aggiungi({ id: 'galleria', nome: 'Galleria Sotterranea', luogo: 'Isola delle Gallerie', txt: 'Una cisterna di colonne e volte sotto la città, con vasche d’acqua ferma e le opere illuminate nel buio.', x: 123.2, z: 311.5, yaw: 3.14, viale: 13 });
METRO.aggiungi({ id: 'londra', nome: 'Londra', luogo: 'Borgo dei Mulini', txt: 'Mattoni gialli e grandi nicchie ad arco, come a Baker Street nel 1863.', x: -416.6, z: -496.8, yaw: -2.88, viale: 12 });
METRO.aggiungi({ id: 'stoccolma', nome: 'Stoccolma', luogo: 'Abissi', txt: 'Una grotta scavata nella roccia e dipinta, dove il soffitto diventa cielo.', x: -173, z: 70, yaw: 1.91 });
METRO.aggiungi({ id: 'mosca', nome: 'Mosca', luogo: 'Marina delle Colline', txt: 'Un palazzo sotto terra: stucchi bianchi su giallo, mosaici d’oro e lampadari.', x: 775, z: 639, y: 2.24, yaw: -2.23 });
// attorno all'ingresso, e lungo il vialetto se è in mezzo al prato, non cresce niente
METRO.sgombro = (x, z, m = 0) => METRO.fermate.some(f => { const X = x - f.x, Z = z - f.z, s = Math.sin(f.yaw), c = Math.cos(f.yaw), l = X * c - Z * s, a = X * s + Z * c; return Math.hypot(X, Z) < 5 + m || a > 0 && a < (f.viale || 0) + m && Math.abs(l) < 3.4 + m; });
{ const altri = QUADRI.sgombro; QUADRI.sgombro = (x, z) => altri(x, z) || METRO.sgombro(x, z); }
{ const L = GAL.aiuole; L.push = q => METRO.sgombro(q[0], q[1], q[2]) ? L.length : Array.prototype.push.call(L, q); }

// la scala che scende: un solo piano a terra, la profondità la calcola lo schermo raggio per raggio
const scala = () => new THREE.ShaderMaterial({ uniforms: { L: { value: new THREE.Vector2(1.25, 2.6) }, luce: { value: 1 } }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  vertexShader: 'varying vec3 p,o; void main(){ p=position; o=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 p,o; uniform vec2 L; uniform float luce;
float r(vec2 q){ return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5); }
vec3 tile(vec2 u){ vec2 b=vec2(u.x/.15+.5*mod(floor(u.y/.075),2.),u.y/.075),f=fract(b),w=fwidth(vec2(u.x/.15,u.y/.075)); float k=clamp(1.-max(w.x,w.y)*1.3,0.,1.),g=mix(.9,smoothstep(.02,.02+max(w.x,.05),f.x)*smoothstep(.04,.04+max(w.y,.08),f.y),k); return mix(vec3(.45,.42,.36),vec3(.93,.9,.82)*(.94+.1*k*r(floor(b))),g); }
void main(){ vec3 d=normalize(p-o); vec3 c=vec3(.3,.22,.14); float best=14.; float tx=d.x>0.?(L.x-p.x)/d.x:(-L.x-p.x)/d.x;
 // volta che scende parallela ai gradini oltre il bordo di fondo
 { float t=(-L.y-p.z)/d.z; vec3 q=p+d*t; if(d.z<0.&&t>0.&&q.y>-.55){ best=t; c=tile(q.xy); if(q.y<-.4) c=vec3(.05,.22,.13); c*=.8; } else { t=(-.55+(p.z+L.y)*.567-p.y)/(d.y-.567*d.z); q=p+d*t; if(t>0.&&t<best&&q.z<-L.y){ best=t; c=tile(q.xz)*.62; } } }
 if(tx>0.&&tx<best){ vec3 q=p+d*tx; best=tx; c=tile(q.zy); float h=q.y-(q.z-L.y)*.567; if(h>.62&&h<.74) c=vec3(.05,.22,.13); if(h>.9&&h<.96) c=vec3(.75,.58,.28); }
 // gradini: alzate da 17 cm su pedate da 30, dal lato aperto (+z) verso il fondo
 for(int i=0;i<26;i++){ float fi=float(i),y=-.17*(fi+1.),z0=L.y-.3*fi,z1=z0-.3; if(d.z<0.){ float t=(z0-p.z)/d.z; vec3 q=p+d*t; if(t>0.&&t<best&&q.y<y+.17&&q.y>y){ best=t; c=vec3(.42,.39,.34)*(.9+.2*r(vec2(fi,2.))); if(q.y>y+.145) c=vec3(.75,.6,.3); } }
  if(d.y<0.){ float t=(y-p.y)/d.y; vec3 q=p+d*t; if(t>0.&&t<best&&q.z<z0&&q.z>z1){ best=t; c=vec3(.62,.58,.51)*(.75+.25*smoothstep(0.,.3,z0-q.z)); if(z0-q.z<.045) c=vec3(.75,.6,.3); } } }
 vec3 q=p+d*best; c=pow(c,vec3(2.2)); float cielo=exp(min(0.,q.y)*.55)*smoothstep(-6.,-1.5,q.z+.4), lam=0.; for(int i=0;i<3;i++){ vec3 e=q-vec3(0.,-1.1-float(i)*1.7,-3.2-float(i)*3.); lam+=1.5/(1.+dot(e,e)*.9); } c*=luce*cielo*1.05+vec3(1.,.74,.44)*lam+.03; gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
let buco = null, insegna = null;
const scritta = () => { if (insegna) return insegna; const [c, x] = K.canvas(1024, 256); x.fillStyle = '#7a1f2b'; x.fillRect(0, 0, 1024, 256); x.strokeStyle = '#f0d69a'; x.lineWidth = 8; x.strokeRect(16, 16, 992, 224); x.fillStyle = '#f7ead0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '500 128px Oswald, sans-serif'; x.fillText('METROPOLITANA', 512, 138, 900); const t = K.tex(c, true, false); insegna = new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .45, roughness: .4 }); return insegna; };
// l'ingresso di ferro e vetro: parapetto su tre lati, due lampioni a calice, la pensilina
METRO.crea = scene => { buco = scala(); for (const f of METRO.fermate) ingresso(scene, f); };
// ogni ingresso ha le sue reti, così da lontano si spegne per intero
const attrezzi = M => { const { TR, mat } = GAL.c, T = {}, m = new THREE.Matrix4(), g = (b, geo, t, c) => (T[b] = T[b] || new K.Batch(MIEI[b] || mat[b])).geo(geo, m.multiplyMatrices(M, t), c); return { add: g, box: (b, x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => g(b, new THREE.BoxGeometry(w, h, d), TR(x, y, z, rx, ry, rz), c), cyl: (b, x, y, z, r0, r1, h, c, n = 20, rx = 0, ry = 0, rz = 0) => g(b, new THREE.CylinderGeometry(r1, r0, h, n), TR(x, y, z, rx, ry, rz), c), sph: (b, x, y, z, r, c, sy = 1, n = 24) => g(b, new THREE.SphereGeometry(r, n, n >> 1), TR(x, y, z, 0, 0, 0, 1, sy, 1), c), ostacolo: (x, z, r) => { const p = new V3(x, 0, z).applyMatrix4(M); CITTA.cerchi.push([p.x, p.z, r]); }, reti: G => { for (const n in T) { const r = T[n].build(G); if (r) { r.matrixAutoUpdate = false; if (n === 'vetro') r.renderOrder = 3; } } } }; };
let MIEI = null;
const ingresso = (scene, f) => { MIEI = MIEI || { ferro: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .35 }), vetro: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .08, metalness: .1, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide }) }; const M = new THREE.Matrix4().makeRotationY(f.yaw).setPosition(f.x, f.y || 0, f.z), k = attrezzi(M), G = new THREE.Group(), FE = '#2f5a48', w = 1.42, l = 2.75;
  k.box('pietra', 0, .1, -l - .02, 2 * w + .5, .22, .34, '#d9cdb6'); for (const s of [-1, 1]) k.box('pietra', s * (w + .02), .1, 0, .34, .22, 2 * l + .2, '#d9cdb6');
  const ringhiera = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .16); for (const y of [.36, 1.02, 1.1]) { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); k.box('ferro', (x0 + x1) / 2, y, (z0 + z1) / 2, .05, y > 1.05 ? .05 : .03, L, FE, a); } for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; k.cyl('ferro', x, .66, z, .011, .011, .72, FE, 6); if (i % 4 === 2) k.sph('oro', x, .7, z, .045, '#f0c46c', 1.6, 8); } };
  for (const s of [-1, 1]) ringhiera(s * w, -l, s * w, l); ringhiera(-w, -l, w, -l);
  for (const s of [-1, 1]) { const x = s * (w + .02), z = l - .05; k.cyl('ferro', x, .3, z, .13, .09, .5, FE, 14); k.cyl('ferro', x, 1.7, z, .06, .04, 2.6, FE, 12); k.sph('ferro', x, 3, z, .1, FE, 1, 14); k.cyl('ferro', x - s * .1, 3.2, z, .03, .03, .4, FE, 8, 0, 0, s * .5); k.sph('luce', x - s * .19, 3.52, z, .14, '#ffdca8', 1.35, 16); k.cyl('ferro', x, 1.25, -l, .06, .045, 2.3, FE, 10); }
  // pensilina: due falde di vetro su nervature
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) k.box('ferro', s * .82, 2.72, -l + .2 + i * .72, 1.75, .045, .045, FE, 0, 0, -s * .24); k.box('vetro', s * .82, 2.76, -.95, 1.75, .02, 3.9, '#a9cfc0', 0, 0, -s * .24); k.box('ferro', s * 1.67, 2.5, -.95, .06, .1, 3.95, FE); for (let i = 0; i < 2; i++) k.cyl('ferro', s * (w + .02), 1.35, -l + 1.8 + i * 1.9, .035, .035, 2.4, FE, 8); }
  { const t = new THREE.Mesh(new THREE.PlaneGeometry(2.5, .62), scritta()); t.applyMatrix4(M.clone().multiply(GAL.c.TR(0, 3.02, l - .02))); t.matrixAutoUpdate = false; t.userData.metro = f; G.add(t); k.box('ferro', 0, 3.02, l - .08, 2.62, .74, .08, FE); const g = new THREE.PlaneGeometry(2.5, 5.3); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, buco); m.applyMatrix4(M.clone().multiply(GAL.c.TR(0, .1, .02))); m.matrixAutoUpdate = false; m.renderOrder = 2; G.add(m); }
  for (let z = -l; z <= l; z += .55) for (const s of [-1, 1]) k.ostacolo(s * w, z, .16); for (let x = -.9; x <= .9; x += .6) k.ostacolo(x, -l, .2); k.ostacolo(0, -l + .9, .9);
  if (f.viale) { const g = new THREE.PlaneGeometry(4.8, f.viale + 3.8), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * .7, u.getY(i) * (f.viale + 3.8) / 7); const q = GAL.c.TR(0, .045, (f.viale - 3.8) / 2, -Math.PI / 2); k.add('selciato', g, q, '#f4e6cc'); }
  k.reti(G); scene.add(G); f.G = G; f.M = M; f.c = new V3(f.x, 0, f.z); const e = new V3(0, 0, l + 1.6).applyMatrix4(M); f.fuori = { x: e.x, z: e.z, yaw: f.yaw + Math.PI, y: f.y || 0 }; };

METRO.monta = app => { A = METRO.regia = app; };
const pezzo = n => new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/' + n + '.js' + (window.V_FILE || ''); s.onload = ok; s.onerror = () => { s.remove(); no(new Error(n)); }; document.body.append(s); });
METRO.scendi = f => scende = scende || (async () => { A.suggerisci('Scendi nella stazione ' + f.nome + '…'); try { if (!METRO.linea) await pezzo('metro-linea'); await METRO.linea.scendi(f, A); } catch (e) { console.error(e); A.suggerisci('La stazione non si è aperta. Controlla la connessione e riprova.'); } scende = null; })();
METRO.vai = f => A.velo(() => { VITA.fuori(); A.chiudi(); A.setModo('cammina'); const p = new V3(0, 0, 7.5).applyMatrix4(f.M); Object.assign(A.io, { x: p.x, z: p.z, y: f.y || 0, yaw: f.yaw, pitch: .04, vai: null }); });
METRO.vicino = () => { if (!A || A.modo() !== 'cammina') return null; if (METRO.qui) return METRO.linea.vicino(); if (MONDO.interno || A.io.y > 3) return null; const f = METRO.fermate.find(f => f.fuori && Math.hypot(A.io.x - f.fuori.x, A.io.z - f.fuori.z) < 3.4); return f ? ['Scendi in metropolitana', () => METRO.scendi(f)] : null; };
let armato = null, giro = 0, attesa = null;
METRO.anima = (t, dt, cam) => { if (!A) return; if (METRO.linea) METRO.linea.anima(t, dt, cam); if (MONDO.interno || giro++ % 6) return; if (buco) buco.uniforms.luce.value = 1 - .86 * CITTA.U.notte.value; for (const f of METRO.fermate) if (f.G) f.G.visible = cam.position.distanceTo(f.c) < 260;
  if (A.modo() !== 'cammina' || A.io.y > 3) return;
  // si esce in un quartiere che si sta ancora componendo: finché non è pronto non si può camminare, meglio dirlo
  { const f = METRO.fermate.find(f => Math.hypot(A.io.x - f.x, A.io.z - f.z) < 12), q = f && QUARTI.lista.find(q => q.stato !== 3 && Math.hypot(f.x - q.c.x, f.z - q.c.z) < q.R); if (q && attesa !== q) A.suggerisci(q.nome + ' si sta componendo intorno a te. Un momento e si cammina.'); else if (!q && attesa) A.suggerisci(attesa.nome + ': tutto pronto, buona passeggiata.'); attesa = q || null; }
  // chi cammina sui gradini scende davvero
  for (const f of METRO.fermate) { const p = new V3(A.io.x, 0, A.io.z).applyMatrix4(f.inv = f.inv || f.M.clone().invert()), sotto = Math.abs(p.x) < 1.2 && p.z < 1.9 && p.z > -2.6; if (Math.hypot(p.x, p.z) > 4.5) { if (armato === f) armato = null; } else if (!sotto) armato = f; else if (armato === f && !scende) { armato = null; METRO.scendi(f); } } };
}
