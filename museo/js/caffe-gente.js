// La gente della Belle Époque: clienti che bevono e chiacchierano, camerieri con il vassoio, coppie a passeggio. Serve alla piazzetta, al caffè e al cabaret.
const EPOCA = {};
{
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, O = CORPO.O, S_ = Math.sin, C_ = Math.cos, PC = () => K.HD > 1, lim = (a, m, M) => Math.max(m, Math.min(M, a)), liscia = u => u * u * (3 - 2 * u);
const giro = a => Math.atan2(S_(a), C_(a));
// ombra morbida sotto i piedi
let ombraT = null; EPOCA.ombra = () => { if (!ombraT) { const [c, x] = K.canvas(64, 64), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(20,10,4,.6)'); g.addColorStop(.5, 'rgba(20,10,4,.3)'); g.addColorStop(1, 'rgba(20,10,4,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); ombraT = { g: new THREE.PlaneGeometry(1.1, 1.1).rotateX(-PI / 2), m: new THREE.MeshBasicMaterial({ map: K.tex(c, true, false), transparent: true, depthWrite: false }) }; } return ombraT; };

// ---------- pose ----------
// sedersi: bacino sulla seduta, piedi a terra, mani sul tavolo
const seduto = EPOCA.seduto = (P, t, o = {}) => { const y = o.y || .57, k = o.k || 0; P.ossa[0].position.set(0, y, o.z || 0); P.ossa[0].updateMatrix(); P.giraOsso(0, 0, 0, 0); P.giraOsso(O.S1, .07 + .008 * S_(t * 1.2 + k), 0, 0); P.giraOsso(O.S2, .03, (o.gira || 0) * .3, 0); P.piede(false, V(.13, .1, (o.z || 0) + .44), V(.25, .5, 1)); P.piede(true, V(-.13, .1, (o.z || 0) + .4), V(-.25, .5, 1)); P.pianta(false, .15); P.pianta(true, -.15); const m = o.mani || [[.2, .8, .36], [-.2, .8, .36]]; m.forEach((q, i) => q && P.mano(!!i, V(...q), V(i ? -.7 : .7, -.8, -.3))); };
const testa = EPOCA.testa = (P, g, su = 0) => { P.giraOsso(O.COLLO, su * .4, g * .35, 0); P.giraOsso(O.TESTA, su * .6, g * .55, 0); };
// un oggetto tenuto in mano, sempre dritto (o inclinato di «su»)
const reggi = EPOCA.reggi = (P, o, dx, giu, su = 0) => { const e = P.mondo[dx ? O.MDX : O.MSX].elements; o.position.set(e[12] + e[0] * .075, e[13] + e[1] * .075 - giu, e[14] + e[2] * .075); o.rotation.set(su, 0, 0); };
const tornio = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 18);
let cose = null; const attrezzi = () => { if (cose) return cose; const M = (c, r, m = 0, x) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: 2, ...x }), { cal, bott } = PARIGI.arredi; return cose = { cal: tornio(cal), vino: tornio([[0, .078], [.019, .078], [.0275, .1], [.0285, .112], [0, .112]]), bott: tornio(bott), disco: new THREE.CylinderGeometry(.19, .18, .014, 28), vetro: M('#eef6f4', .05, 0, { transparent: true, opacity: .32 }), ottone: M('#d9ab52', .28, .85), verde: M('#1f3a28', .12), tinte: {}, M }; };
const calice = EPOCA.calice = col => { const c = attrezzi(), g = new THREE.Group(); c.tinte[col] = c.tinte[col] || c.M(col, .15); g.add(new THREE.Mesh(c.cal, c.vetro), new THREE.Mesh(c.vino, c.tinte[col])); return g; };
const vassoio = () => { const c = attrezzi(), g = new THREE.Group(); g.add(new THREE.Mesh(c.disco, c.ottone)); const b = new THREE.Mesh(c.bott, c.verde); b.position.set(.03, .01, -.06); g.add(b); [['#7c1022', -.08, .05], ['#c9a23c', .06, .08], ['#7c1022', -.1, -.06]].forEach(([k, x, z]) => { const q = calice(k); q.position.set(x, .008, z); g.add(q); }); return g; };

// ---------- che cosa fa ciascuno ----------
const FA = {
  // al tavolo: beve, ascolta, racconta con le mani
  siede: (p, B, q) => { const k = p.k, c = (q * .085 + k * .37) % 1, u = c > .8 ? S_((c - .8) / .2 * PI) : 0, beve = u * u * (3 - 2 * u), e = B.E.y - .43, parla = Math.max(0, S_(q * .33 + k * 2.4)) * (1 - beve), an = S_(q * 2.6 + k) * parla, sin = B.donna ? .3 : .37;
    seduto(B, q, { k, gira: p.g, mani: [[.19 + .07 * parla + .03 * an, .8 + .16 * parla + .05 * an, .36 - .02 * parla], [-.17 + .1 * beve, .815 + (e - .815) * beve, .37 - .11 * beve]] }); testa(B, p.g, .05 * S_(q * 1.9 + k) * (1 - beve) + .02 - .1 * beve); if (p.oggetto) reggi(B, p.oggetto, true, .05, -.75 * beve); },
  guarda: (p, B, q) => { const k = p.k, u = Math.max(0, S_(q * .27 + k * 1.7) - .82) / .18, beve = liscia(lim(u * 1.5, 0, 1)), e = B.E.y - .43, bat = p.batte ? .5 + .5 * S_(q * 11 + k) : 0; if (bat && !beve) { seduto(B, q, { k, gira: p.g, mani: [[.05 + .09 * bat, 1.0, .33], [-.05 - .09 * bat, .98, .33]] }); testa(B, p.g, -.06 + .04 * bat); } else { seduto(B, q, { k, gira: p.g, mani: [[.2, .8, .36], [-.17 + .1 * beve, .815 + (e - .815) * beve, .37 - .11 * beve]] }); testa(B, p.g, -.06 - .08 * beve); } if (p.oggetto) { p.oggetto.visible = !bat; reggi(B, p.oggetto, true, .05, -.75 * beve); } },
  piedi: (p, B, q) => { if (p.id === 'cameriere') { B.mano(false, V(.1, 1.06, .24), V(.8, -.6, -.4)); B.mano(true, V(-.16 + .05 * S_(q * 1.3 + p.k), 1.04, .25), V(-.8, -.6, -.4)); } testa(B, p.g, 0); },
  cammina: (p, B, q) => { if (p.vassoio) { B.mano(false, V(.3, B.E.y - .2, .2), V(.9, -.9, -.1)); reggi(B, p.oggetto, false, -.055); } else if (p.braccio) { const s = p.braccio; B.mano(s < 0, V(s * (p.donna ? .3 : .22), p.donna ? 1.05 : 1.02, p.donna ? .14 : .2), V(s, -.9, -.4)); } testa(B, p.g, 0); }
};
// ---------- un gruppo di persone, in coordinate del posto in cui stanno ----------
EPOCA.gruppo = (G, o = {}) => {
  const L = [], basi = {}, N = { L, pronti: false }; let vivo = true, conta = 0;
  const cammino = p => { p.curva = new THREE.CatmullRomCurve3(p.strada.map(q => V(q[0], 0, q[1])), true, 'centripetal'); p.lung = p.curva.getLength(); p.u = p.u || 0; };
  N.aggiungi = async L1 => { for (const d of L1) { const p = { g: 0, passo: 0, fase: 0, k: L.length * 1.37, y: 0, a: 0, ...d }; if (!vivo) return; try { const b = basi[p.id], C = await CORPO.crea(p.id, PC(), b && { C: b.dati, map: b.mat.map, nor: b.mat.normalMap }, PC() ? 0 : o.W || 800); if (!vivo) return C.via(); if (!b) basi[p.id] = C; p.C = C; p.primo = !b; C.donna = C.h.s === 'f'; C.rete.frustumCulled = true; C.rete.boundingSphere = new THREE.Sphere(V(0, .9, 0), 1.35); if (p.tinta) C.mat.color.set(p.tinta); C.mat.emissiveMap = C.mat.map; C.mat.emissive.set('#ffb66e'); C.mat.emissiveIntensity = N.luce || 0; if (p.strada) { cammino(p); C.rete.castShadow = !!o.vive; }
    if (p.bic) C.g.add(p.oggetto = calice(p.bic)); if (p.vassoio) C.g.add(p.oggetto = vassoio()); const T = EPOCA.ombra(); C.g.add(p.sotto = new THREE.Mesh(T.g, T.m)); p.sotto.position.y = .014; p.sotto.scale.setScalar(p.posa === 'siede' || p.posa === 'guarda' ? 1.15 : .95); C.g.position.set(p.x || 0, p.y, p.z || 0); C.g.rotation.y = p.a; C.g.scale.setScalar(p.s || 1); G.add(C.g); o.veste && o.veste(p); L.push(p); muovi(p, CITTA.U.t.value, 0, null); C.g.updateMatrixWorld(true); o.nuovo && o.nuovo(p); } catch (e) { console.warn('epoca', p.id, e); } await new Promise(r => setTimeout(r, PC() ? 15 : 110)); } N.pronti = true; };
  const muovi = (p, t, dt, io) => { const C = p.C, g = C.g; let v = 0;
    if (p.con) { const q = p.con(), a = q.C.g.rotation.y; g.position.set(q.C.g.position.x + C_(a) * p.fianco, p.y, q.C.g.position.z - S_(a) * p.fianco); g.rotation.y = a; p.passo = q.passo; p.fase = q.fase + .3; }
    else if (p.strada) { const q = g.position; let stai = false; if (p.pausa > 0) { p.pausa -= dt; stai = true; } if (io) { const x = io.x - q.x, z = io.z - q.z, d = Math.hypot(x, z); if (d < 1.5 && x * S_(g.rotation.y) + z * C_(g.rotation.y) > -.2) stai = true; } p.passo += ((stai ? 0 : 1) - p.passo) * Math.min(1, dt * 5); v = p.v * p.passo; const u0 = p.u; p.u = (p.u + v * dt / p.lung) % 1; for (const [f, s] of p.ferme || []) if (u0 < f && p.u >= f) p.pausa = s; p.curva.getPointAt(p.u, q); q.y = p.y; const T = p.curva.getTangentAt(p.u), a = Math.atan2(T.x, T.z); g.rotation.y += giro(a - g.rotation.y) * (dt ? Math.min(1, dt * 6) : 1); p.fase += v * dt * 4.5; }
    // lo sguardo: verso chi arriva vicino, altrimenti verso la compagnia
    let gz = p.sguardo || 0, vicino = 0; if (io && p.posa !== 'guarda') { const x = io.x - g.position.x, z = io.z - g.position.z; if (Math.hypot(x, z) < 2.8) { const a = giro(Math.atan2(x, z) - g.rotation.y); if (Math.abs(a) < 1.7) { gz = lim(a, -1, 1); vicino = 1; } } } if (!vicino) gz += .28 * S_(t * .31 + p.k * 2.1) * S_(t * .13 + p.k); p.g += (gz - p.g) * .06;
    C.anima(t + p.k * 3, { fase: p.fase, passo: p.passo, inc: 0 }, (B, q) => (o.fa && o.fa[p.posa] || FA[p.posa])(p, B, q, t)); };
  const w = V(0, 0, 0); N.anima = (t, dt, cam, io) => { conta++; const max = PC() ? 60 : 34; L.forEach((p, i) => { const g = p.C.g; w.copy(g.position); const d = Math.hypot(cam.x - w.x, cam.z - w.z), si = d < max; if (g.visible !== si) g.visible = si; if (!si && !p.strada) return; p.dt = (p.dt || 0) + dt; const ogni = o.sempre ? 1 : PC() ? d < 14 ? 1 : 2 : p.strada ? d < 8 ? 1 : d < 18 ? 2 : 3 : d < 5 ? 2 : d < 12 ? 4 : 8; if ((conta + i) % ogni) return; muovi(p, t, Math.min(.25, p.dt), io); p.dt = 0; }); };
  N.illumina = x => { N.luce = x; for (const p of L) p.C.mat.emissiveIntensity = x; };
  N.via = () => { vivo = false; for (const p of [...L].sort((a, b) => a.primo - b.primo)) p.C.via(); L.length = 0; };
  return N;
};
}
