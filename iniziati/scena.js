// La chiave della Lounge VIP: una chiave d'oro in 3D davanti a un portale di lacca nera.
// Si gira col dito o inclinando il telefono; quando si apre, entra nella serratura, gira, e il portale si spalanca sulla città d'oro.
// Il modello (chiave.bin) nasce dalla stessa chiave delle immagini: posizioni, normali e ombra propria per ogni vertice.
'use strict';
(() => {
const T3 = THREE, V = (x, y, z) => new T3.Vector3(x, y, z), rad = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const dolce = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); }, tratto = (t, a, b) => clamp((t - a) / (b - a));
const PORTA = -13;           // distanza del portale
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

async function crea(tela) {
  const rend = new T3.WebGLRenderer({ canvas: tela, antialias: false, powerPreference: 'high-performance' });
  if (!rend.capabilities.isWebGL2) throw new Error('serve WebGL2');
  rend.autoClear = false;
  const scena = new T3.Scene(), cam = new T3.PerspectiveCamera(32, 1, .5, 160);
  scena.background = new T3.Color(0x000000);

  // --- studio fotografico: strisce di luce calda nel buio, è quello che l'oro riflette
  {
    const st = new T3.Scene(), pan = (x, y, z, w, h, c, f) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(f), side: T3.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); };
    st.add(new T3.Mesh(new T3.SphereGeometry(40, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float y=p.y*.5+.5;gl_FragColor=vec4(mix(vec3(.05,.04,.03),vec3(.26,.24,.21),y*y),1.);}' })));
    pan(-9, 3, 7, 1.6, 15, 0xfff0d8, 13); pan(10, 1, 5, 2.4, 14, 0xffe6c0, 8); pan(2.5, 12, 6, 12, 2, 0xfff8ec, 12);
    pan(-5, -11, 5, 9, 1.2, 0xffc88a, 4); pan(3, 7, 13, 7, 4.5, 0xfff6e6, 1.7); pan(-4, -3, 14, 3, 7, 0xffeacc, .9); pan(-12, 0, -6, 1.2, 14, 0xffeccc, 9); pan(12, 5, -7, 1.2, 12, 0xffeccc, 9);
    pan(1, -9.5, 8, 11, 5, 0xfff0d6, 2.1); pan(-5, -7, 10, 1.2, 7, 0xfff6e6, 6);
    const pm = new T3.PMREMGenerator(rend); scena.environment = pm.fromScene(st, .012).texture; pm.dispose();
  }

  // --- materiali: oro, smalto nero, cristallo. L'ombra propria sta nell'attributo "om".
  const onda = { value: -1 };   // l'onda di luce che corre sugli intarsi del portale
  const conOmbra = (m, graffi) => {
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float om;varying float vOm;varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOm=om;vP=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vOm;varying vec3 vP;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+${graffi.toFixed(3)}*(n3(vP*vec3(2.,38.,38.))+n3(vP*2.3)-1.),.03,1.);`)
        .replace('#include <aomap_fragment>', `#include <aomap_fragment>
float o_=vOm*vOm;reflectedLight.indirectDiffuse*=o_;reflectedLight.indirectSpecular*=mix(.06,1.,o_);reflectedLight.directSpecular*=mix(.15,1.,vOm);reflectedLight.directDiffuse*=mix(.3,1.,vOm);`);
    };
    m.customProgramCacheKey = () => 'om' + graffi; return m;
  };
  const F = (c, met, ro, x = {}, g = 0) => conOmbra(new T3.MeshPhysicalMaterial({ color: c, metalness: met, roughness: ro, ...x }), g);
  const ORO = 0xffcb6b;
  const M = {
    oro: F(ORO, 1, .23, {}, .11), lucido: F(0xffd27a, 1, .1, {}, .05), retro: F(0xffd27a, 1, .16),
    nero: F(0x050403, 0, .3, { clearcoat: 1, clearcoatRoughness: .05 }), cristallo: new T3.MeshPhysicalMaterial({ color: 0, roughness: 0, metalness: 0, ior: 1.7, transparent: true, blending: T3.AdditiveBlending, depthWrite: false }),
    c_oro: F(0xffd27a, 1, .16), c_case: F(0xffc868, 1, .4), c_tetti: F(0xd99a3c, 1, .34), c_tetti2: F(0xffd88c, 1, .28), c_tetti3: F(0x3a2508, 1, .3), c_vetri: F(0x050403, 0, .1), c_nero: F(0x060504, 0, .22), c_pietra: F(0xffcf78, 1, .3), c_verde: F(0x6d5220, 1, .5),
    c_luci: F(0x000000, 0, .5, { emissive: 0xffb04a, emissiveIntensity: 4 }),
  };
  const buf = await (await fetch('chiave.bin')).arrayBuffer(), n = new DataView(buf).getUint32(0, true), testa = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n;
  const oggetto = new T3.Group(), mini = new T3.Group(), grande = new T3.Group();
  for (const [k, [a, nv, b, ni, w]] of Object.entries(testa)) {
    const g = new T3.BufferGeometry(), p = new T3.InterleavedBuffer(new Int16Array(buf, base + a, nv * 6), 6), q = new T3.InterleavedBuffer(new Int8Array(buf, base + a, nv * 12), 12), o = new T3.InterleavedBuffer(new Uint8Array(buf, base + a, nv * 12), 12);
    const pos = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] = p.array[i * 6 + j] / 3000;
    g.setAttribute('position', new T3.BufferAttribute(pos, 3)); g.setAttribute('normal', new T3.InterleavedBufferAttribute(q, 3, 8, true)); g.setAttribute('om', new T3.InterleavedBufferAttribute(o, 1, 11, true));
    g.setIndex(new T3.BufferAttribute(w === 2 ? new Uint16Array(buf, base + b, ni) : new Uint32Array(buf, base + b, ni), 1));
    const m = new T3.Mesh(g, M[k]); if (k === 'cristallo') m.renderOrder = 5;
    if (k.startsWith('c_')) { mini.add(m); grande.add(new T3.Mesh(g, M[k])); } else oggetto.add(m);
  }
  oggetto.add(mini);

  // la chiave: "asse" la fa girare su se stessa, "chiave" la porta in giro
  const chiave = new T3.Group(), asse = new T3.Group(); oggetto.rotation.z = -90 * rad; oggetto.position.set(0, 3.05, -.3); asse.add(oggetto); chiave.add(asse); scena.add(chiave);

  // --- luci che si muovono
  const l1 = new T3.PointLight(0xffe9c8, 60, 0, 2), l2 = new T3.PointLight(0xffb866, 30, 0, 2), l3 = new T3.PointLight(0xffc46a, 0, 0, 1.6); scena.add(l1, l2, l3); l3.position.set(0, 0, PORTA - 5);

  // --- il portale: due ante di lacca nera con un sole d'oro intarsiato attorno alla serratura
  const lacca = new T3.MeshPhysicalMaterial({ color: 0x040302, roughness: .5, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .35 });
  const intarsio = new T3.MeshPhysicalMaterial({ color: ORO, metalness: 1, roughness: .3, envMapIntensity: .2 });
  intarsio.onBeforeCompile = s => {
    s.uniforms.onda = onda;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=vec2(position.x+LATO,position.y);'.replace('LATO', '0.'));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;uniform float onda;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float d_=length(vR),q_=onda-d_;totalEmissiveRadiance+=vec3(1.,.58,.2)*(step(0.,q_)*(.6+4.*exp(-q_*.55)));`);
  };
  // Le ante sono disegnate con l'origine nella serratura; la cerniera le sposta sul loro bordo.
  const LARGA = 28, ALTA = 40, ante = [-1, 1].map(s => {
    const cern = new T3.Group(), a = new T3.Group(); cern.position.set(s * LARGA, 0, PORTA); a.position.x = -s * LARGA; cern.add(a); scena.add(cern);
    const pan = new T3.Mesh(new T3.BoxGeometry(LARGA, ALTA, .8), lacca); pan.position.set(s * LARGA / 2, 0, -.4); a.add(pan);
    const geo = [], barra = (r0, r1, ang, w, h) => { const g = new T3.BoxGeometry(r1 - r0, w, h); g.translate((r0 + r1) / 2, 0, h / 2); g.rotateZ(ang); geo.push(g); };
    const anello = (r0, r1, h) => { const sh = new T3.Shape(); sh.absarc(0, 0, r1, -Math.PI / 2, Math.PI / 2, false); sh.absarc(0, 0, r0, Math.PI / 2, -Math.PI / 2, true); const g = new T3.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 48 }); if (s < 0) g.rotateZ(Math.PI); geo.push(g); };
    for (let i = 0; i < 24; i++) { const g = (-90 + (i + .5) * 7.5) * rad, lungo = i % 2 ? 27 : 13.4; barra(3.6, lungo, s > 0 ? g : Math.PI - g, i % 2 ? .1 : .055, .07); }
    anello(3.3, 3.42, .1); anello(2.95, 3.05, .08); anello(13.5, 13.62, .08); anello(8.2, 8.26, .06);
    for (const g of geo) a.add(new T3.Mesh(g, intarsio));
    const filo = new T3.Mesh(new T3.BoxGeometry(.09, ALTA, .06), intarsio); filo.position.set(s * .16, 0, .03); a.add(filo);
    // mezza piastra della serratura
    const sh = new T3.Shape(); sh.absarc(0, 0, 2.7, -Math.PI / 2, Math.PI / 2, false); const pg = new T3.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 64 }); if (s < 0) pg.rotateZ(Math.PI);
    a.add(new T3.Mesh(pg, new T3.MeshPhysicalMaterial({ color: ORO, metalness: 1, roughness: .24, envMapIntensity: .3 })));
    cern.userData = { a, s }; return cern;
  });
  // la toppa e la fessura: luce che filtra da dietro
  const luceM = new T3.MeshBasicMaterial({ color: 0xffb24a, transparent: true, blending: T3.AdditiveBlending, depthWrite: false });
  const toppa = new T3.Group(); { const n0 = new T3.MeshBasicMaterial({ color: 0 }), c = new T3.Mesh(new T3.CircleGeometry(.82, 48), n0), r = new T3.Mesh(new T3.PlaneGeometry(.75, 1.7), n0); r.position.y = -.85; toppa.add(c, r); toppa.position.set(0, .3, PORTA + .24); scena.add(toppa); }
  const alone = (w, h, f) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.ShaderMaterial({ transparent: true, blending: T3.AdditiveBlending, depthWrite: false, uniforms: { f: { value: 0 }, c: { value: new T3.Color(1, .56, .2) } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float f;uniform vec3 c;void main(){${f}gl_FragColor=vec4(c*a*f,1.);}` })); scena.add(m); return m; };
  const fessura = alone(7, ALTA, 'float x=abs(u.x),a=(exp(-x*70.)*3.+exp(-x*9.)*.35)*smoothstep(1.,.1,abs(u.y));'); fessura.position.z = PORTA + .3;
  const sole = alone(46, 46, 'float r=length(u),a=pow(max(0.,1.-r),3.);'); sole.position.z = PORTA + 1.2;
  const raggi = alone(90, 90, 'float r=length(u),g=atan(u.y,u.x),k=.5+.5*sin(g*13.+2.)*sin(g*7.-1.)*sin(g*29.),a=pow(max(0.,1.-r),2.2)*(.3+k);'); raggi.position.z = PORTA + 2;

  // --- dietro il portale: la città d'oro, di notte
  const mondo = new T3.Group(); grande.rotation.x = -90 * rad; grande.scale.setScalar(8); grande.position.set(0, -8, PORTA - 26); mondo.add(grande); scena.add(mondo);
  const suolo = new T3.Mesh(new T3.CircleGeometry(80, 64), new T3.MeshPhysicalMaterial({ color: 0x030201, roughness: .5, envMapIntensity: .06 })); suolo.rotation.x = -90 * rad; suolo.position.set(0, -6.5, PORTA - 26); mondo.add(suolo);
  const cielo = new T3.Mesh(new T3.PlaneGeometry(160, 90), new T3.ShaderMaterial({ depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float y=u.y+.235;float a=exp(-abs(y)*(y<0.?40.:11.))*exp(-u.x*u.x*5.);gl_FragColor=vec4(vec3(1.,.5,.14)*a*.34+vec3(.004,.003,.002),1.);}' })); cielo.position.set(0, 4, PORTA - 70); mondo.add(cielo);
  mondo.visible = false;

  // --- polvere d'oro
  const NP = 620, pp = new Float32Array(NP * 3), ps = new Float32Array(NP * 2); let seme = 7; const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < NP; i++) { pp.set([(caso() - .5) * 30, (caso() - .5) * 34, mix(PORTA + 1, 16, caso())], i * 3); ps.set([caso(), caso()], i * 2); }
  const pg = new T3.BufferGeometry(); pg.setAttribute('position', new T3.BufferAttribute(pp, 3)); pg.setAttribute('s', new T3.BufferAttribute(ps, 2));
  const polvere = new T3.Points(pg, new T3.ShaderMaterial({ transparent: true, blending: T3.AdditiveBlending, depthWrite: false, uniforms: { t: { value: 0 }, h: { value: 800 }, vento: { value: 0 }, f: { value: 1 } },
    vertexShader: `attribute vec2 s;uniform float t,h,vento;varying float b;void main(){vec3 p=position;p.y=mod(p.y+t*(.12+.3*s.x)+17.,34.)-17.;p.x+=sin(t*.3+s.y*40.)*.7;p.z+=vento*(.5+s.x);p.xy*=1.+vento*.03;
      vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;float d=-q.z;gl_PointSize=clamp(h*(.035+.07*s.y*s.y)/d,1.,h*.045);float l=pow(.5+.5*sin(t*(1.+3.*s.x)+s.y*90.),6.);float sf=abs(d-19.)/19.;b=(.12+2.6*l)*smoothstep(.5,3.,d)/(1.+10.*sf*sf);}`,
    fragmentShader: 'uniform float f;varying float b;void main(){vec2 u=gl_PointCoord*2.-1.;float r=dot(u,u);if(r>1.)discard;float a=(1.-r)*(1.-r);gl_FragColor=vec4(vec3(1.,.66,.26)*a*b*f,1.);}' })); polvere.frustumCulled = false; scena.add(polvere);

  // --- bagliore: la scena si disegna in HDR, le parti più luminose si allargano, poi sviluppo tipo pellicola
  const qs = new T3.Scene(), qc = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), qm = new T3.Mesh(new T3.PlaneGeometry(2, 2)); qm.frustumCulled = false; qs.add(qm);
  const passa = (fs, u, extra) => new T3.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D a;uniform vec2 px;' + fs, ...extra });
  const giu = passa(`uniform float so;void main(){vec3 c=texture2D(a,u).rgb*.5;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(a,u+d*px).rgb,vec3(30.))*.125;}
    c=min(c,vec3(30.));if(so>0.){float l=max(c.r,max(c.g,c.b));c*=max(0.,l-so)/(l+1e-4);}gl_FragColor=vec4(c,1.);}`, { a: { value: null }, px: { value: new T3.Vector2() }, so: { value: 0 } });
  const su = passa('void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(a,u+vec2(x,y)*px).rgb*w;}gl_FragColor=vec4(c/16.*.85,1.);}', { a: { value: null }, px: { value: new T3.Vector2() } }, { transparent: true, blending: T3.AdditiveBlending });
  const fine = passa(`uniform sampler2D b;uniform float t,espo,bianco,larg;
    vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 q=u-.5;vec2 k=q*dot(q,q)*.004;vec3 c=vec3(texture2D(a,u+k).r,texture2D(a,u).g,texture2D(a,u-k).b);c+=texture2D(b,u).rgb*.16;c*=espo;
    c*=1.-smoothstep(.35,1.05,length(q*vec2(mix(.9,1.1,larg),1.)*1.25))*.75;c=film(c*.8);c=min(c+vec3(1.,.82,.52)*bianco*1.3,vec3(1.,.95,.84)*bianco+(1.-bianco));c=pow(c,vec3(1./2.2));
    c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;gl_FragColor=vec4(c,1.);}`, { a: { value: null }, b: { value: null }, t: { value: 0 }, espo: { value: 0 }, bianco: { value: 0 }, larg: { value: 0 }, px: { value: new T3.Vector2() } });
  let RT, lev = [], larga = false, densita = Math.min(devicePixelRatio || 1, 2);
  const misura = () => {
    const w = tela.clientWidth, h = tela.clientHeight; larga = w > h; fascia = window.CHIAVE.fascia ? window.CHIAVE.fascia() : null; rend.setPixelRatio(densita); rend.setSize(w, h, false); cam.aspect = w / h; cam.fov = larga ? 30 : 34; cam.updateProjectionMatrix();
    RT && RT.dispose(); lev.forEach(l => l.dispose()); const W = Math.round(w * densita), H = Math.round(h * densita), o = { type: T3.HalfFloatType, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false };
    RT = new T3.WebGLRenderTarget(W, H, { ...o, depthBuffer: true, samples: 4 }); lev = []; for (let i = 1; i < 7; i++) lev.push(new T3.WebGLRenderTarget(Math.max(2, W >> i), Math.max(2, H >> i), o));
    polvere.material.uniforms.h.value = H; fine.uniforms.larg.value = +larga;
  };
  // In verticale la chiave sta sempre tra il titolo e le frasi (window.CHIAVE.fascia dice dove), in orizzontale a sinistra del testo.
  let fascia = null;
  const sposta = k => {
    const w = tela.clientWidth, h = tela.clientHeight; let dx = 0, dy = 0, z = 1;
    if (larga) dx = w * .21; else if (fascia) { const [su, giu] = fascia; z = Math.min((giu - su) * .98 / (h * .589), w * .8 / (h * .302)); dy = h * (.5 - .072 * z) - (su + giu) / 2; }
    cam.zoom = mix(1, z, k); if (k > .001) cam.setViewOffset(w, h, dx * k, dy * k, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix();
  };
  const disegna = (m, da, a) => { qm.material = m; if (m.uniforms.a) { m.uniforms.a.value = da.texture; m.uniforms.px.value.set(1 / da.width, 1 / da.height); } rend.setRenderTarget(a); rend.render(qs, qc); };
  const scatta = () => {
    rend.setRenderTarget(RT); rend.clear(); rend.render(scena, cam);
    lev.forEach((l, i) => { giu.uniforms.so.value = i ? 0 : 1.1; disegna(giu, i ? lev[i - 1] : RT, l); });
    for (let i = lev.length - 1; i > 0; i--) disegna(su, lev[i], lev[i - 1]);
    fine.uniforms.b.value = lev[0].texture; disegna(fine, RT, null);
  };

  // --- movimento
  let t = 0, giro = quieto ? .35 : -5.2, vel = 0, tocco = null, fermo = 0, volta = 0, ix = 0, iy = 0, mx = 0, my = 0, apre = -1, partenza = null, finito = null, suoni = [];
  const qA = new T3.Quaternion(), qB = new T3.Quaternion(), eu = new T3.Euler();
  const posa = () => larga ? { p: V(-.3, -.1, 0), e: [-.24, 0, .3], c: V(0, 0, 25) } : { p: V(-.15, .62, 0), e: [.46, 0, .11], c: V(0, 0, 27.5) };
  const passo = dt => {
    dt = Math.min(dt, apre < 0 ? .05 : .12); t += dt; mx += (ix - mx) * Math.min(1, dt * 5); my += (iy - my) * Math.min(1, dt * 5);
    const P = posa(), entra = quieto ? 1 : dolce(t / 2.6);
    polvere.material.uniforms.t.value = fine.uniforms.t.value = t;
    if (apre < 0) {
      // sta ferma mostrando un lato, ondeggia, poi si volta e mostra l'altro
      if (!tocco) {
        if (Math.abs(vel) > .02) { giro += vel * dt; vel *= Math.exp(-dt * 2.1); fermo = 0; }
        else { fermo += dt; if (!quieto && t > 2.6 && fermo > (volta % 2 ? 3.6 : 5.2)) { volta++; fermo = -1.9; } }
        const vicino = Math.round(giro / Math.PI) * Math.PI, meta = fermo < 0 ? vicinoVolta : (vicinoVolta = null, vicino);
        if (fermo < 0 && vicinoVolta === null) { vicinoVolta = vicino + Math.PI; }
        const arrivo = fermo < 0 ? vicinoVolta : vicino;
        if (Math.abs(vel) <= .4) giro += (arrivo + (quieto ? 0 : Math.sin(t * .75) * .30) - giro) * (1 - Math.exp(-dt * (fermo < 0 ? 2.6 : 1.7)));
      }
      { const n = Math.round(giro / (20 * rad)); if (n !== passoTic) { passoTic = n; if (alTic && (tocco || Math.abs(vel) > .5)) alTic(); } }
      asse.rotation.y = giro + mx * .8; eu.set(P.e[0] + my * .42 + (quieto ? 0 : Math.sin(t * .6) * .035), P.e[1], P.e[2] + mx * .06); chiave.quaternion.setFromEuler(eu);
      chiave.position.copy(P.p); chiave.position.y += quieto ? 0 : Math.sin(t * .9) * .12; chiave.position.z = (1 - entra) * -9;
      cam.position.set(P.c.x - mx * 1.6, P.c.y + my * 1.3, P.c.z); cam.lookAt(0, 0, PORTA * .4);
      l1.position.set(Math.sin(t * .8) * 7 + mx * 6, 5 + Math.cos(t * .55) * 4, 8); l2.position.set(-Math.sin(t * .5) * 8, -6, 5);
      fine.uniforms.espo.value = entra; fessura.material.uniforms.f.value = .13 + .05 * Math.sin(t * 1.3); sole.material.uniforms.f.value = .04 * entra; sposta(1); raggi.material.uniforms.f.value = .014 * entra;
    } else if (!finito) {
      // tempo vero e tempo dell'azione: avvicinamento lento, un attimo sospeso con la chiave nella toppa, poi tutto si apre
      const vero = apre += dt, a = vero < 3.2 ? vero * 1.72 / 3.2 : vero < 3.45 ? 1.72 + (vero - 3.2) * .84 : vero < 4.2 ? 1.93 + (vero - 3.45) * .02667 : vero - 2.25;
      const va = dolce(tratto(a, 0, 1.25)), dentro = tratto(a, 1.2, 1.75), spinta = dentro * dentro * (3 - 2 * dentro), gira = dolce(tratto(a, 1.95, 2.75)), ap = dolce(tratto(a, 2.95, 5.6)), vola = dolce(tratto(a, 2.8, 7.2)), prima = tratto(a, 2.65, 3.3);
      // la punta della chiave verso la serratura: il suo "giù" diventa il fondo della scena
      const s = ante[1]; if (partenza.lib && a > 2.9) { partenza.lib = false; s.userData.a.attach(chiave); }
      if (partenza.lib) {
        qB.setFromEuler(eu.set(90 * rad, 0, 0)); chiave.quaternion.slerpQuaternions(partenza.q, qB, va);
        const zf = PORTA + mix(8.4, 1.05, spinta) ; chiave.position.set(mix(partenza.p.x, 0, va), mix(partenza.p.y, 0, va), mix(partenza.p.z, zf, va));
        asse.rotation.y = mix(partenza.g, partenza.fine, va) + gira * Math.PI / 2;
      }
      const urto = Math.exp(-Math.max(0, a - 1.72) * 9) * (a > 1.72 ? .16 : 0) + Math.exp(-Math.max(0, a - 2.72) * 7) * (a > 2.72 ? .22 : 0);
      const c0 = larga ? V(5.5, 3.6, 6) : V(3.2, 5, 9), c1 = V(0, 1.2, PORTA + 13), c2 = V(0, 3.6, PORTA - 9);
      const k1 = dolce(tratto(a, 0, 1.7)), k2 = dolce(tratto(a, 1.9, 3.2));
      cam.position.copy(partenza.c).lerp(c0, k1).lerp(c1, k2).lerp(c2, vola * vola); cam.position.x += Math.sin(a * 71) * urto; cam.position.y += Math.sin(a * 57) * urto;
      cam.lookAt(V(0, 0, mix(PORTA * .4, PORTA, k1)).lerp(V(0, -4.6, PORTA - 26), dolce(tratto(a, 3.2, 6.2)))); cam.fov = mix(larga ? 30 : 34, larga ? 42 : 54, k2); cam.updateProjectionMatrix(); sposta(1 - k1);
      onda.value = a > 2.68 ? (a - 2.68) * 26 : -1;
      ante.forEach(c => { c.rotation.y = c.userData.s * ap * 1.75; }); toppa.visible = a < 2.9;
      mondo.visible = a > 2.6; l3.intensity = 700 * prima; l3.position.set(0, 6, PORTA - 14); l1.position.lerp(V(3, 5, PORTA + 8), va * .1); l2.position.lerp(V(-5, -3, PORTA + 6), va * .1);
      fessura.material.uniforms.f.value = mix(.13, 6, prima) * (1 - tratto(a, 3.05, 3.7)); sole.material.uniforms.f.value = (.04 + .75 * prima) * (1 - tratto(a, 3.3, 5)); raggi.material.uniforms.f.value = (.014 + .42 * prima) * (1 - tratto(a, 3.6, 5.6)); raggi.rotation.z = a * .05;
      polvere.material.uniforms.vento.value = Math.max(0, a - 2.9) * 3.2; polvere.material.uniforms.f.value = 1 + prima;
      fine.uniforms.espo.value = 1 - .5 * dolce(tratto(vero, .6, 3.6)) * (1 - tratto(a, 2.68, 2.85)); if (vero < 4.2) fessura.material.uniforms.f.value += .5 * Math.max(...[.3, 1.15, 1.9, 2.5, 3.5, 3.85].map(b => vero < b ? 0 : Math.exp((b - vero) * 6))); fine.uniforms.bianco.value = dolce(tratto(a, 6.3, 7.1));
      while (suoni.length && vero >= suoni[0][0]) suoni.shift()[1]();
      if (a > 7.15) { const f = partenza.poi; finito = true; f(); }
    }
    scatta();
  };
  let vicinoVolta = null;

  // dito, mouse, inclinazione
  tela.addEventListener('pointerdown', e => { if (apre >= 0) return; tocco = { x: e.clientX, y: e.clientY, u: e.clientX, q: performance.now() }; vel = 0; vicinoVolta = null; tela.setPointerCapture(e.pointerId); });
  tela.addEventListener('pointermove', e => {
    if (tocco) { const d = (e.clientX - tocco.u) * .011, ora = performance.now(); giro += d; vel = mix(vel, d / Math.max(.008, (ora - tocco.q) / 1000), .4); tocco.u = e.clientX; tocco.q = ora; iy = clamp((e.clientY - tocco.y) / 260, -1, 1); }
    else if (e.pointerType === 'mouse') { ix = e.clientX / innerWidth * 2 - 1; iy = e.clientY / innerHeight * 2 - 1; }
  });
  let alTic = null, passoTic = 0;   // una tacca ogni 20 gradi, solo se è la mano a farla girare
  const lascia = () => { if (!tocco) return; if (performance.now() - tocco.q > 90) vel = 0; vel = clamp(vel, -14, 14); tocco = null; fermo = 0; if (!matchMedia('(hover:hover)').matches) iy = 0; };
  tela.addEventListener('pointerup', lascia); tela.addEventListener('pointercancel', lascia);
  // L'inclinazione si misura rispetto a come si tiene il telefono, in piedi o sdraiato: la chiave resta ferma nello spazio e se ne vedono i lati.
  let zero = null, arrivano = null; const qT = new T3.Quaternion(), qR = new T3.Quaternion(), eT = new T3.Euler();
  const inclina = e => {
    if (e.beta == null || e.gamma == null) return; if (arrivano) { arrivano(); arrivano = null; }
    qT.setFromEuler(eT.set(e.beta * rad, e.gamma * rad, (e.alpha || 0) * rad, 'ZXY')); if (!zero) zero = qT.clone(); if (tocco) return;
    qR.copy(zero).invert().multiply(qT); if (qR.w < 0) qR.set(-qR.x, -qR.y, -qR.z, -qR.w); ix = clamp(-2 * qR.y / .42, -1, 1); iy = clamp(-2 * qR.x / .42, -1, 1); zero.slerp(qT, .0015);
  };

  misura(); addEventListener('resize', misura);
  // avvio, con meno pixel se il dispositivo fatica
  let prec = 0, lenti = 0, conta = 0; const ciclo = ora => {
    if (finito) return; requestAnimationFrame(ciclo); if (document.hidden) { prec = 0; return; }
    const dt = prec ? (ora - prec) / 1000 : .016; prec = ora; conta++; if (conta > 20 && dt > .03) lenti++; else if (lenti > 0) lenti -= .5;
    if (lenti > 24 && densita > 1) { densita = Math.max(1, densita * .75); lenti = 0; conta = 0; misura(); }
    passo(dt);
  };
  rend.compile(scena, cam); if (!window.CHIAVE_FERMA) requestAnimationFrame(ciclo);

  return {
    passo, tacca: f => { alTic = f; }, segui: f => { arrivano = f; addEventListener('deviceorientation', inclina); },
    mostra: (g, e = 3) => { t = e; giro = g; fermo = 0; vicinoVolta = null; },
    apri(poi, note = []) {
      if (apre >= 0) { poi(); return; }
      suoni = note; apre = 0; tocco = null;
      const g = asse.rotation.y; partenza = { q: chiave.quaternion.clone(), p: chiave.position.clone(), c: cam.position.clone(), g, fine: Math.round((g - Math.PI) / (2 * Math.PI)) * 2 * Math.PI + Math.PI, lib: true, poi };
    },
  };
}
window.CHIAVE = { crea, quieto };
})();
