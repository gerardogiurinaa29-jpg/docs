// I quadri in cui si entra. Nel giardino ci sono le grandi cornici; oltre la tela si cammina nel dipinto, ricostruito in tre dimensioni
// con i colori, le pennellate e le figure ritagliate dal quadro vero. Se ne tiene in memoria uno solo alla volta.
const QUADRI = { lista: [], fa: {}, qui: false, V: '?q=1' };
{
const V3 = THREE.Vector3, TAU = Math.PI * 2, POSTI = [4, 8, 10, 14, 20, 22, 26, 28, 32, 34, 38, 44, 46, 52, 56, 58, 62, 64, 70, 76, 82, 86, 80, 16, 68, 74], RG = 174.5;
QUADRI.aggiungi = q => { const a = POSTI[QUADRI.lista.length] / 96 * TAU; QUADRI.lista.push(Object.assign(q, { a, n: QUADRI.lista.length + 1, c: new V3(Math.sin(a) * RG, 0, Math.cos(a) * RG), passo: new V3(Math.sin(a) * (RG - 3.4), 0, Math.cos(a) * (RG - 3.4)) })); };
// niente alberi davanti alle cornici
QUADRI.sgombro = (x, z) => QUADRI.lista.some(q => { const s = x * Math.sin(q.a) + z * Math.cos(q.a), l = Math.abs(x * Math.cos(q.a) - z * Math.sin(q.a)); return s > 150 && s < 180 && l < 5.5; });
const carica = (f, srgb = true) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = K.AN || 4; t.needsUpdate = true; ok(t); }; im.onerror = () => no(new Error(f)); im.src = 'quadri/' + f + QUADRI.V; });

QUADRI.crea = scene => { const { kit } = PONTI.att; for (const q of QUADRI.lista) { const M = new THREE.Matrix4().makeRotationY(q.a + Math.PI).setPosition(q.c), k = kit(M), W = q.w, H = q.h, y = .55 + H / 2;
    k.box('pietra', 0, .16, -.1, W + 1.6, .32, 1.7, '#efe2c8'); k.box('pietra', 0, .4, -.1, W + .9, .2, 1.1, '#f7ecd6'); for (const s of [-1, 1]) { k.box('oro', s * (W / 2 + .16), y, 0, .34, H + .66, .26, '#ffffff'); k.box('oro', 0, y + s * (H / 2 + .16), 0, W + .66, .34, .26, '#ffffff'); k.box('oro', s * (W / 2 + .02), y, .1, .06, H, .16, '#ffe9b0'); k.box('oro', 0, y + s * (H / 2 + .02), .1, W, .06, .16, '#ffe9b0'); } k.box('pietra', 0, y, -.12, W + .3, H + .3, .08, '#6b4a30');
    const m = q.tela = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: '#d8ccb4' })); m.applyMatrix4(M.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, .03))); m.matrixAutoUpdate = false; m.visible = false; scene.add(m); PONTI.pezzi.push({ m, c: q.c, r: 3, d: 150 }); } };
// la tela si carica quando ci si avvicina
const tela = q => { if (q.vista) return; q.vista = true; carica(q.img).then(t => { q.tela.material.map = t; q.tela.material.color.set('#ffffff'); q.tela.material.toneMapped = false; q.tela.material.needsUpdate = true; }).catch(() => { q.vista = false; }); };

let attivo = null, entrando = false, A = null, armato = null;
QUADRI.monta = a => { A = QUADRI.regia = a; };
const butta = s => { for (const k in STANZE.fatte) if (STANZE.fatte[k] === s) delete STANZE.fatte[k]; const i = GAL.zone.indexOf(s.zona); if (i >= 0) GAL.zone.splice(i, 1); s.G.removeFromParent(); s.G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) for (const m of [].concat(o.material)) m.dispose(); }); s.tex.forEach(t => t.dispose()); };
QUADRI.entra = async q => { if (entrando) return; entrando = true; A.suggerisci(q.dice || 'Stai entrando nel quadro…'); try {
    const file = typeof q.file === 'function' ? q.file() : q.file, tex = await Promise.all(file.map(f => carica(f[0], f[1] !== false))); if (q.dato) q.dati = await (await fetch('quadri/' + q.dato + QUADRI.V)).json();
    const G = new THREE.Group(), O = new V3(-9000, 0, -9000 - 600 * q.n), zona = { attiva: false, x: O.x, z: O.z, r: 400 }, s = { id: 'quadro:' + q.n, tipo: 'quadro', n: q.nome, G, zona, q, tex, chi: [], opere: [], anima: [], punto: { x: 1e9, z: 1e9, t: '', f: '' } }; G.position.copy(O); G.visible = false;
    const c = q.fa(G, tex, s, q.dati); G.traverse(o => { o.frustumCulled = o.frustumCulled && !o.userData.largo; });
    zona.blocca = (x, z, m) => c.blocca(x - O.x, z - O.z, m); zona.suolo = (x, z) => c.suolo ? c.suolo(x - O.x, z - O.z) : 0; s.entra = s.libera = { x: O.x + c.entra[0], z: O.z + c.entra[1] }; s.porta = { x: O.x + c.porta[0], z: O.z + c.porta[1] };
    A.scene.add(G); GAL.zone.push(zona); STANZE.fatte['quadro:' + q.n] = s; attivo = s; s.O = O; await VITA.entraStanza({ tipo: 'quadro', seme: q.n, nome: `Dentro «${q.titolo}», ${q.autore}` });
  } catch (e) { console.error(e); A.suggerisci('Il quadro non si è caricato. Controlla la connessione e riprova.'); } entrando = false; };
QUADRI.anima = (t, dt, cam) => { const dentro = QUADRI.qui = !!(attivo && MONDO.interno && MONDO.interno.g === attivo.G); QUADRI.quale = dentro ? attivo.q.id : null; if (dentro) { if (!attivo.visto) { attivo.visto = true; A.io.yaw = attivo.q.yaw || 0; A.io.pitch = .02; GENTE.io.a = A.io.yaw + Math.PI; } for (const f of attivo.anima) f(t, dt, cam, A.io.x - attivo.O.x, A.io.z - attivo.O.z); return; }
  if (attivo && attivo.visto) { butta(attivo); attivo = null; } if (MONDO.interno || !A) return; const io = A.io, piedi = A.modo() === 'cammina';
  for (const q of QUADRI.lista) { const p = piedi ? io : cam.position, d = Math.hypot(p.x - q.c.x, p.z - q.c.z); if (d < 130) tela(q); if (!piedi) continue; if (d > 5) { if (armato === q) armato = null; } else if (d > 2.6) armato = q; else if (d < 1.75 && armato === q && !entrando) { armato = null; QUADRI.entra(q); } } };
QUADRI.vicino = () => { if (!A || MONDO.interno) return null; const q = QUADRI.lista.find(q => Math.hypot(A.io.x - q.c.x, A.io.z - q.c.z) < 9); return q ? ['Entra nel quadro: ' + q.titolo, () => QUADRI.entra(q)] : null; };
QUADRI.vai = q => A.velo(() => { VITA.fuori(); A.chiudi(); A.setModo('cammina'); const R = RG - 9; Object.assign(A.io, { x: Math.sin(q.a) * R, z: Math.cos(q.a) * R, y: 0, yaw: q.a + Math.PI, pitch: .06, vai: null }); tela(q); });

// ---------- attrezzi comuni ----------
// rumore e puntini ancorati al mondo: la grana cambia con la distanza, così il puntino resta della stessa misura sulla tela
QUADRI.glsl = `
float qh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float qn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(qh(i),qh(i+vec2(1,0)),f.x),mix(qh(i+vec2(0,1)),qh(i+vec2(1,1)),f.x),f.y); }
vec3 qlin(vec3 c){ return pow(max(c,vec3(0.)),vec3(2.2)); }`;
QUADRI.materia = (un, vs, fs, extra) => new THREE.ShaderMaterial(Object.assign({ uniforms: Object.assign({ t: CITTA.U.t }, un), vertexShader: vs, fragmentShader: QUADRI.glsl + fs, toneMapped: false }, extra));
QUADRI.FINE = '\n#include <colorspace_fragment>\n';
}
