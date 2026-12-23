// Il pennello: prati, acque, chiome e cieli fatti di tocchi di colore veri, uno per uno, sospesi nello spazio.
// I colori vengono dalla tavolozza ricavata dal quadro: ogni riga è una zona del dipinto, dal tono più scuro al più chiaro.
const PENNELLO = {};
{
const TAU = Math.PI * 2, V3 = THREE.Vector3, FINE = '\n#include <colorspace_fragment>\n';
const ricco = () => K.HD > 1 ? 1 : K.ALTO ? .62 : .42;
PENNELLO.ricco = ricco;
// uniformi comuni: tavolozza, altezza in punti dello schermo, posizione dell’occhio nel quadro
PENNELLO.banco = (s, tav, righe) => { tav.magFilter = tav.minFilter = THREE.NearestFilter; tav.generateMipmaps = false; tav.flipY = false; tav.needsUpdate = true;
  const U = { t: CITTA.U.t, tav: { value: tav }, nr: { value: righe }, alto: { value: 800 }, occhio: { value: new V3() }, corpo: { value: new V3(0, 0, 99) } }; const v2 = new THREE.Vector2();
  s.anima.push((t, dt, cam, x, z) => { const r = QUADRI.regia.renderer; r.getDrawingBufferSize(v2); U.alto.value = v2.y / 2 * cam.projectionMatrix.elements[5]; U.occhio.value.set(cam.position.x - s.O.x, cam.position.y, cam.position.z - s.O.z); U.corpo.value.set(x, 0, z); });
  // se il telefono fatica, i tocchi si diradano: quelli che restano sono sparsi ovunque
  let lento = 0, peso = 1; s.anima.push((t, dt) => { lento += ((dt || .016) - lento) * .03; if (lento > .036 && peso > .4 && s.dentro > 60) { peso *= .75; lento = .02; U.punti.forEach(g => g.setDrawRange(0, g.attributes.position.count * peso | 0)); } s.dentro = (+s.dentro || 0) + 1; });
  Object.defineProperty(U, 'punti', { value: [] }); return U; };
const mescola = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, a = L[i]; L[i] = L[j]; L[j] = a; } return L; };
const GL = `uniform sampler2D tav; uniform float nr,alto,t; uniform vec3 occhio,corpo;
vec3 colore(float riga,float k){ return texture2D(tav,vec2(clamp(k,.004,.996),(riga+.5)/nr)).rgb; }`;
// macchia: divide una superficie in piccoli tocchi irregolari e dà a ognuno un numero a caso
const MACCHIA = `
float macchia(vec2 q){ vec2 i=floor(q),f=q-i; float m=9.,h=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)),c=i+g; float a=qh(c),b=qh(c+17.7); vec2 d=g+vec2(a,b)-f; float e=dot(d,d); if(e<m){ m=e; h=fract(a*7.3+b*3.1); } } return h; }`;
const FRAG = o => `varying vec3 vC; varying vec2 vD; varying float vA;
void main(){ vec2 p=gl_PointCoord*2.-1.; p.y=-p.y; p=vec2(dot(p,vD),dot(p,vec2(-vD.y,vD.x))); p.y*=vA; float r=dot(p,p); if(r>1.) discard; ${o || ''} gl_FragColor=vec4(vC,1.);${FINE}}`;
// tocco: grandezza sullo schermo e direzione proiettata
const TOCCO = `
varying vec3 vC; varying vec2 vD; varying float vA;
void tocco(vec3 p,vec3 dir,float mis,float lung){ vec4 a=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.); gl_Position=a; vec4 b=projectionMatrix*viewMatrix*modelMatrix*vec4(p+dir*.05,1.); vec2 d=b.xy/max(b.w,.01)-a.xy/max(a.w,.01); d.x*=projectionMatrix[1][1]/projectionMatrix[0][0]; float l=length(d); vD=l>1e-6?d/l:vec2(1.,0.); vA=lung; gl_PointSize=mis*lung; if(a.w<.12) gl_Position=vec4(2.,2.,2.,1.); }`;

// Terreno: una stesura di fondo e, sopra, anelli di tocchi sempre più larghi con la distanza, ancorati al suolo.
// zona(p, h): riga della tavolozza, tono, quota, vivo.  verso(p, h, riga): direzione del tocco.  lungo: quanto è allungato (in GLSL)
PENNELLO.suolo = (G, U, o) => { const un = Object.assign({}, U, o.un || {}), Z = QUADRI.glsl + GL + (o.glsl || '') + `
vec4 zona(vec2 p,float h){ ${o.zona} }`, R = o.raggio || 260;
  const g = new THREE.PlaneGeometry(R * 2, R * 2, o.maglie || 1, o.maglie || 1).rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: un, toneMapped: false, vertexShader: Z + `varying vec3 vP; void main(){ vec3 p=position; p.y=zona(p.xz,.5).z; vP=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: Z + MACCHIA + `varying vec3 vP; void main(){ float d=distance(vP,occhio), l=log2(max(d,.5)), k=exp2(floor(l))*${((o.misura || .0044) * 1.7).toFixed(5)}; float b=macchia(vP.xz/k), b2=macchia(vP.xz/(k*2.)); b=fract(l)>.55+.4*qh(floor(vP.xz/k*.5))?b2:b; vec4 z=zona(vP.xz,b); vec3 c=colore(z.x,z.y+(fract(b*7.7)-.5)*${(o.varia || .95).toFixed(2)}); gl_FragColor=vec4(mix(c,colore(z.x,z.y),smoothstep(20.,110.,d)*.7),1.);${FINE}}` }));
  m.userData.largo = true; m.frustumCulled = false; G.add(m);
  const liv = o.livelli || 7, n0 = Math.round((o.fitto || 235) * Math.sqrt(ricco())), Q = []; for (let l = 0; l < liv; l++) { const n = Math.round(n0 * (1 - l * .075)); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) Q.push([(i + Math.random()) / n, (j + Math.random()) / n, Math.random(), l]); } mescola(Q); const P = new Float32Array(Q.length * 3), L = new Float32Array(Q.length); Q.forEach((q, i) => { P[i * 3] = q[0]; P[i * 3 + 1] = q[1]; P[i * 3 + 2] = q[2]; L[i] = q[3]; });
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(P, 3)); b.setAttribute('liv', new THREE.BufferAttribute(L, 1)); U.punti.push(b);
  const pt = new THREE.Points(b, new THREE.ShaderMaterial({ uniforms: un, toneMapped: false, vertexShader: Z + TOCCO + `attribute float liv;
    vec3 verso(vec2 p,float h,float riga){ ${o.verso || 'return riga>1.5&&riga<3.5?vec3(1.,0.,0.):vec3(cos(h*40.),.4*sin(h*91.),sin(h*40.));'} }
    void main(){ float S=${(o.passo || 5).toFixed(1)}*exp2(liv); vec2 k=floor(occhio.xz/S-position.xy+.5), p=(position.xy+k)*S; float h=fract(position.z+qh(k+liv*3.1)), r=length(p-occhio.xz)/S; vec4 z=zona(p,h); float su=${(o.misura || .0046).toFixed(4)}*alto*(.65+.8*fract(h*17.3));
      bool via=z.w<.5||r>.5||(liv>.5&&r<.25*(.86+.2*h)); float lu=${o.lungo || 'z.x>1.5&&z.x<3.5?2.3:1.5'}; vC=colore(z.x,z.y+(fract(h*7.7)-.5)*${(o.varia || .95).toFixed(2)}); vec3 P=vec3(p.x,z.z+.004*S*h,p.y); su*=mix(1.5,1.,smoothstep(.6,3.,length(P-occhio)))*smoothstep(.5,.44,r); tocco(P,verso(p,h,z.x),su,lu); if(via||su<.6) gl_Position=vec4(2.,2.,2.,1.); }`, fragmentShader: FRAG() }));
  pt.frustumCulled = false; pt.userData.largo = true; G.add(pt); return un; };

// Tocchi fermi nell’aria: chiome, tronchi, cielo, rive.  t: [x,y,z, riga, tono, misura, dx,dy,dz, lungo, mosso]
PENNELLO.tocchi = (G, U, T, o = {}) => { mescola(T); const n = T.length, p = new Float32Array(n * 3), d = new Float32Array(n * 3), a = new Float32Array(n * 4), e = new Float32Array(n * 2); T.forEach((q, i) => { p.set([q[0], q[1], q[2]], i * 3); a.set([q[3], q[4], q[5] || .1, Math.random()], i * 4); d.set([q[6] || 0, q[7] || 0, q[8] || 0], i * 3); e.set([q[9] || 1.5, q[10] || 0], i * 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('dir', new THREE.BufferAttribute(d, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); g.setAttribute('e', new THREE.BufferAttribute(e, 2));
  U.punti.push(g); const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: Object.assign({}, U, o.un || {}), toneMapped: false, vertexShader: QUADRI.glsl + GL + TOCCO + (o.glsl || '') + `attribute vec4 a; attribute vec3 dir; attribute vec2 e;
    void main(){ vec3 p=position; float h=a.w, k=a.y+(fract(h*7.7)-.5)*${(o.varia || .5).toFixed(2)}; vec3 v=length(dir)<.01?vec3(cos(h*44.),sin(h*44.),.3):dir; p.x+=e.y*sin(t*.8+p.y*.5+p.z*.3+h); p.y+=e.y*.4*cos(t*1.1+p.x*.5+h); ${o.muovi || ''} float mis=a.z; vC=colore(a.x,k); ${o.tinta || ''} float D=distance(p,occhio); tocco(p,v,max(mis*alto/max(D,.3),${(o.minimo || .0034).toFixed(4)}*alto),e.x); if(D<.5) gl_Position=vec4(2.,2.,2.,1.); }`, fragmentShader: FRAG(o.dentro) }));
  m.frustumCulled = false; m.userData.largo = true; G.add(m); return m; };

// Masse piene sotto i tocchi (chiome, tronchi, muri): colore della tavolozza e grana a tocchi.  pezzi: [{g, riga, tono}]
PENNELLO.masse = (G, U, pezzi, o = {}) => { const P = [], N = [], A = []; for (const q of pezzi) { const g = q.g.index ? q.g.toNonIndexed() : q.g; if (q.m) g.applyMatrix4(q.m); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); A.push(q.riga, q.tono); } g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 2)); const S = o.sole || [-.6, .7, .2];
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: Object.assign({}, U), toneMapped: false, side: THREE.DoubleSide, vertexShader: `attribute vec2 a; varying vec3 vP,vN; varying vec2 vA; void main(){ vP=position; vN=normal; vA=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: QUADRI.glsl + GL + MACCHIA + `varying vec3 vP,vN; varying vec2 vA; void main(){ float d=distance(vP,occhio), k=exp2(floor(log2(max(d,.7))))*${(o.misura || .0078).toFixed(5)}; vec3 q=vP/k, w=abs(normalize(vN)); float g=macchia(w.y>.6?q.xz:w.x>w.z?q.zy*vec2(1.,${(o.stira || .6).toFixed(2)}):q.xy*vec2(1.,${(o.stira || .6).toFixed(2)})), l=dot(normalize(vN),normalize(vec3(${S.map(v => v.toFixed(2))}))); gl_FragColor=vec4(colore(vA.x,clamp(vA.y+l*${(o.luce || .22).toFixed(2)}+(g-.5)*${(o.varia || .7).toFixed(2)},0.,1.)),1.);${FINE}}` }));
  m.frustumCulled = false; m.userData.largo = true; G.add(m); return m; };

// Volta del cielo.  volta(n, h) in GLSL: riga, tono, luce
PENNELLO.cielo = (G, U, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(o.raggio || 330, 32, 20), new THREE.ShaderMaterial({ uniforms: Object.assign({}, U, o.un || {}), side: THREE.BackSide, toneMapped: false, vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: QUADRI.glsl + GL + MACCHIA + o.glsl + `varying vec3 vP; void main(){ vec3 n=normalize(vP); float a=atan(n.z,n.x), f=asin(clamp(n.y,-1.,1.)), giri=floor(${(o.grana || 1000).toFixed(1)}*max(cos(floor(f*9.)/9.),.12)); vec2 q=vec2(a/6.28318*giri,f*${((o.grana || 1000) / 6.28318).toFixed(1)}); float h=macchia(q); vec4 v=volta(n,h); gl_FragColor=vec4(colore(v.x,v.y+(fract(h*7.7)-.5)*${(o.varia || .3).toFixed(2)})*v.z,1.);${FINE}}` })); m.frustumCulled = false; m.userData.largo = true; G.add(m); return m; };

// Tronco che segue una linea di punti [x,y,z,raggio], con i suoi tocchi lungo la corteccia
PENNELLO.tronco = (masse, T, pts, riga, tono, fitto = 1, rigaOmbra, o = {}) => { const lati = 9, c = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], p[2]))), N = Math.max(6, pts.length * 5), pos = [], idx = [], rag = u => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, f | 0); return pts[i][3] + (pts[i + 1][3] - pts[i][3]) * (f - i); };
  for (let i = 0; i <= N; i++) { const p = c.getPoint(i / N), r = rag(i / N); for (let j = 0; j <= lati; j++) { const a = j / lati * TAU; pos.push(p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r); if (i < N && j < lati) { const k = i * (lati + 1) + j; idx.push(k, k + lati + 1, k + 1, k + 1, k + lati + 1, k + lati + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); masse.push({ g, riga, tono }); const L = c.getLength(), n = Math.round(L * 700 * fitto * ricco()); for (let i = 0; i < n; i++) { const u = Math.random(), p = c.getPoint(u), t = c.getTangent(u), r = rag(u) * (1.02 + (o.frange || 0) * Math.random() ** 2), a = Math.random() * TAU, l = Math.cos(a - 3.4); T.push([p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r, l < -.2 && rigaOmbra != null ? rigaOmbra : riga, tono + l * .22, o.mis ? o.mis * (.7 + Math.random() * .6) : .011 + r * .02, t.x, t.y, t.z, o.lungo || 2.4, o.mosso ? o.mosso * u : 0]); } };

// Chioma: una nuvola schiacciata, piena dentro e coperta di tocchi
PENNELLO.chioma = (masse, T, c, r, rs, n, scuro, chiaro, o = {}) => { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, f1 = Math.random() * 9, gob = (x, y, z) => 1 + .13 * Math.sin(x * 4.1 + f1) * Math.sin(y * 5.3 + f1 * 2) + .1 * Math.sin(z * 6.1 + f1 * 3 + x * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = gob(x, y, z) * .93; p.setXYZ(i, c[0] + x * r[0] * k, c[1] + y * r[1] * k, c[2] + z * r[2] * k); } masse.push({ g, riga: scuro, tono: o.fondo ?? .28 });
  const m = Math.round(n * ricco() * (K.HD > 1 ? 1 : .68)), S = o.sole || [-.62, .72, .2]; for (let i = 0; i < m; i++) { const u = Math.random() * 2 - 1, a = Math.random() * TAU, q = Math.sqrt(1 - u * u), x = q * Math.cos(a), y = u, z = q * Math.sin(a), k = gob(x, y, z) * (.94 + Math.random() * .16), l = x * S[0] + y * S[1] + z * S[2], su = l + (Math.random() - .5) * .7; T.push([c[0] + x * r[0] * k, c[1] + y * r[1] * k, c[2] + z * r[2] * k, su > (o.soglia ?? .35) ? chiaro : scuro, .42 + l * .28, rs * (.7 + Math.random() * .6), o.giro ? -y - z * .6 : 0, o.giro ? x : 0, o.giro ? x * .6 : 0, o.lungo || 1.5, .02]); } };

// Figure ritagliate dal dipinto: stanno in piedi come sagome, si voltano verso chi guarda e non perdono mai il loro verso
// F: [{n, x, z, w, h, y, gira, muovi}]  J: posizioni nell’atlante
PENNELLO.figure = (G, U, tex, J, F, o = {}) => { const P = [], C = [], D = [], UV = [], M = [], I = []; F.forEach((f, i) => { const b = J[f.n], v = i * 4; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(f.x, f.y || 0, f.z); C.push(x * f.w / 2 + (f.cx || 0), y * f.h, f.gira === false ? 0 : 1); UV.push(x < 0 ? b[0] : b[2], 1 - (y ? b[1] : b[3])); const m = f.muovi || [0, 0, 0, 0]; M.push(...m); D.push(Math.random(), f.ond ?? .006); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('c', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('mv', new THREE.Float32BufferAttribute(M, 4)); g.setAttribute('d', new THREE.Float32BufferAttribute(D, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: Object.assign({ map: { value: tex } }, U), toneMapped: false, side: THREE.DoubleSide, vertexShader: `uniform float t; uniform vec3 occhio; attribute vec3 c; attribute vec4 mv; attribute vec2 d; varying vec2 vU; varying float vY;
    void main(){ vec3 p=position; float f=t*mv.z+mv.w; p.x+=mv.x*sin(f); p.z+=mv.y*cos(f); float verso=mv.x!=0.&&cos(f)*mv.x>0.?-1.:1.; vec2 v=occhio.xz-p.xz; float l=max(length(v),.01); v/=l; vec2 dx=vec2(v.y,-v.x); float fr=dx.x; if(c.z>.5){ float s=fr<0.?-1.:1.; dx*=s*mix(.42,1.,smoothstep(0.,.55,abs(fr)))*verso; } else dx=vec2(1.,0.);
      float o=sin(t*1.3+d.x*6.3)*d.y*c.y; p+=vec3(dx.x*(c.x+o),c.y,dx.y*(c.x+o)); if(mv.x!=0.&&d.y>.01) p.y+=abs(sin(t*5.))*.06; if(d.y<0.) p.y+=sin(t*.9+d.x*6.)*.03; vU=uv; vY=c.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vU; varying float vY; void main(){ vec4 c=texture2D(map,vU); if(c.a<.45) discard; gl_FragColor=vec4(c.rgb,1.);${FINE}}` }));
  m.frustumCulled = false; m.userData.largo = true; G.add(m); return m; };

// La cornice da cui si torna in città
PENNELLO.uscita = (G, tex, x, z, a, w = 2.6, h = 2.9) => { const M = new THREE.Group(); M.position.set(x, 0, z); M.rotation.y = a; const oro = new THREE.MeshBasicMaterial({ color: '#c99a3e', toneMapped: false }), luce = new THREE.MeshBasicMaterial({ color: '#f0cf7c', toneMapped: false }), b = (m, X, Y, Z, W, H, D) => { const q = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), m); q.position.set(X, Y, Z); M.add(q); };
  for (const s of [-1, 1]) { b(oro, s * (w / 2 + .15), h / 2 + .15, 0, .3, h + .6, .2); b(oro, 0, h / 2 + .15 + s * (h / 2 + .15), 0, w + .6, .3, .2); b(luce, s * (w / 2 + .02), h / 2 + .15, .08, .05, h, .12); b(luce, 0, h / 2 + .15 + s * (h / 2 + .02), .08, w, .05, .12); }
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); q.position.set(0, h / 2 + .15, .02); M.add(q); const r = new THREE.Mesh(new THREE.PlaneGeometry(w + .5, h + .5), oro); r.position.set(0, h / 2 + .15, -.11); r.rotation.y = Math.PI; M.add(r); G.add(M); return M; };
}
