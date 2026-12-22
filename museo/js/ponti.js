// L'anello dei ponti: nove ponti d'autore che uniscono le isole una all'altra. Si attraversano a piedi.
// Ogni ponte ha un sistema locale: z lungo il cammino, x di traverso, origine a metà. La quota del piano è y(z).
const PONTI = { lista: [], varchi: {}, pezzi: [], folla: 0, conta: 0 };
{
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, LUNGA = 520, RAGGIO = 148;
const DA = [
  ['porta', 'gallerie', 'cornici', 'Ponte delle Cornici', 'Nove cornici d’oro, una dentro l’altra. Le attraversi e per un momento il quadro sei tu.', 7, 1.7],
  ['gallerie', 'vetro', 'vetro', 'Ponte di Vetro', 'Un piano trasparente sull’acqua. Sotto i piedi hai il mare, ai lati due lame di luce.', 7, 1.6],
  ['vetro', 'mosaico', 'onda', 'Ponte della Doppia Elica', 'Due nastri bianchi si avvolgono intorno a chi cammina, come il disegno della vita. Unisce la scienza e il mondo classico.', 7.4, 5],
  ['mosaico', 'legno', 'legno', 'Ponte dei Carpentieri', 'Quaranta capriate di legno e un tetto di listelli: la luce passa e disegna righe a terra.', 7.4, 4],
  ['legno', 'luce', 'colore', 'Ponte del Colore', 'Lastre di vetro dal rosso al viola. Camminando attraversi tutto lo spettro, una tinta alla volta.', 7, 4.4],
  ['luce', 'seta', 'glicine', 'Ponte dei Glicini', 'Archi di ferro battuto e grappoli viola che pendono sopra la testa. È sempre primavera.', 7.4, 4],
  ['seta', 'collezionisti', 'rosso', 'Ponte Rosso', 'Due torri, due funi e sessanta tiranti: un ponte sospeso, dipinto di un solo colore.', 8, 6],
  ['collezionisti', 'giovani', 'neon', 'Ponte Elettrico', 'Portali di luce che cambiano colore uno dopo l’altro e ti corrono incontro.', 7.4, 4.4],
  ['giovani', 'porta', 'vele', 'Ponte delle Vele', 'Il più lungo, duecento metri. Due alberi inclinati reggono il cammino con ventagli di corde, come una nave ferma davanti alla Porta d’Oro.', 8.4, 7]
];
const NOMI = { porta: 'La Porta d’Oro', gallerie: 'Isola delle Gallerie' };
const centro = id => { if (id === 'porta') return [V(0, 0, 304), 19, 3]; const o = id === 'gallerie' ? ISOLA : SORELLE.find(s => s.id === id), a = o.i * TAU / 16, r = id === 'gallerie' ? ISOLA.r : LUNGA; return [V(Math.sin(a) * r, 0, Math.cos(a) * r), id === 'gallerie' ? ISOLA.R : RAGGIO, 9]; };
const giro = a => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };

// prima delle isole: dove il parapetto si apre e dove non vanno piantati alberi
PONTI.prepara = () => {
  PONTI.lista = DA.map(([da, a, stile, nome, txt, w, H]) => {
    const [A, RA, mA] = centro(da), [Bc, RB, mB] = centro(a), D = Bc.clone().sub(A), tot = D.length(); D.normalize(); const s0 = RA - mA, s1 = tot - RB + mB, L = s1 - s0, C = A.clone().addScaledVector(D, (s0 + s1) / 2), th = Math.atan2(D.x, D.z), za = -L / 2 + mA - .5, zb = L / 2 - mB + .5;
    const N = id => NOMI[id] || SORELLE.find(s => s.id === id).nome; (PONTI.varchi[da] = PONTI.varchi[da] || []).push([th, (w / 2 + .35) / RA]); (PONTI.varchi[a] = PONTI.varchi[a] || []).push([th + Math.PI, (w / 2 + .35) / RB]);
    const y = z => { const u = (z - za) / (zb - za); return u <= 0 || u >= 1 ? .07 : .07 + H * Math.sin(Math.PI * u) ** 2; };
    return { id: 'ponte-' + stile, stile, nome, txt, chi: 'Ponte fra ' + N(da) + ' e ' + N(a), da, a: th, verso: [N(da), N(a)], c: C, d: D, L, w, H, za, zb, y, A, RA, B: Bc, RB, h: H + 9, raggio: 15, cx: D.z, cz: -D.x, post: [], M: new THREE.Matrix4().makeRotationY(th).setPosition(C) };
  });
  for (const p of PONTI.lista) { const q = r => { const z = -p.L / 2 + r; return [p.c.x + p.d.x * z, p.c.z + p.d.z * z]; }, [x, z] = q(2.4), [X, Z] = q(p.L / 2 + 3); p.arriva = [x, z, Math.atan2(x - X, z - Z), .05]; }
};
// pezzi di parapetto fra due angoli (nel mondo), tolto lo spazio dei ponti
PONTI.tratti = (id, t0, t1) => { let L = [[t0, t1]]; for (const [th, m] of PONTI.varchi[id] || []) L = L.flatMap(([u, v]) => { const k = giro(th - (u + v) / 2) + (u + v) / 2, a = k - m, b = k + m; if (b <= u || a >= v) return [[u, v]]; const r = []; if (a > u + .002) r.push([u, a]); if (b < v - .002) r.push([b, v]); return r; }); return L; };
const loc = (p, x, z) => { const dx = x - p.c.x, dz = z - p.c.z; return [dx * p.cx + dz * p.cz, dx * p.d.x + dz * p.d.z]; };
PONTI.sgombro = (x, z, m) => PONTI.lista.some(p => { const [X, Z] = loc(p, x, z); return Math.abs(X) < p.w / 2 + m && Math.abs(Z) < p.L / 2 + 6; });
// il ponte che ho sotto i piedi
PONTI.sopra = (x, z) => { if (MONDO.interno) return null; for (const p of PONTI.lista) { const dx = x - p.c.x, dz = z - p.c.z, Z = dx * p.d.x + dz * p.d.z; if (Z < -p.L / 2 || Z > p.L / 2) continue; if (Math.abs(dx * p.cx + dz * p.cz) < p.w / 2 + .15) return p; } return null; };
PONTI.quota = (x, z) => { const p = PONTI.sopra(x, z); return p ? p.y(loc(p, x, z)[1]) : 0; };
PONTI.blocca = (x, z, m) => { const p = PONTI.sopra(x, z); if (!p) return undefined; const [X, Z] = loc(p, x, z); for (const [a, b, r] of p.post) if ((X - a) ** 2 + (Z - b) ** 2 < (r + m * .4) ** 2) return true; if (Z < p.za || Z > p.zb) return false; return Math.abs(X) > p.w / 2 - .3 - Math.min(m, .5) * .6; };

// ---------- materiali e attrezzi comuni a ponti e installazioni ----------
const ATT = PONTI.att = {};
ATT.prepara = c => {
  const S = o => new THREE.MeshStandardMaterial(o), leg = K.noiseTex('#ffffff', '#8a6a48', 9000); leg.repeat.set(.4, 3); Object.assign(ATT, c, { U: c.U, io: { value: V(1e5, 0, 1e5) } });
  ATT.m = { bianco: S({ color: '#fbf8f1', roughness: .38 }), rosso: S({ color: '#c62a1c', roughness: .42 }), ferro: S({ color: '#26302c', roughness: .45, metalness: .55 }), legno: S({ color: '#c08a52', roughness: .75, map: leg }), oro: S({ color: '#f2b64a', metalness: 1, roughness: .24 }), acciaio: S({ color: '#f4f5f6', metalness: 1, roughness: .09 }), marmo: S({ color: '#fbf6ec', roughness: .5, map: c.mat.pietra.map }), vetro: S({ color: '#ffffff', transparent: true, opacity: .46, roughness: .06, metalness: .05, depthWrite: false, side: THREE.DoubleSide }), led: new THREE.MeshBasicMaterial({ color: '#ffffff' }) };
};
const colora = new THREE.Color();
// copie di una forma: si disegnano solo se chi guarda è abbastanza vicino
ATT.copie = (g, m, L, o = {}) => { const im = new THREE.InstancedMesh(g, m, L.length); L.forEach((x, i) => { im.setMatrixAt(i, o.M ? new THREE.Matrix4().multiplyMatrices(o.M, x) : x); if (o.col) im.setColorAt(i, colora.set(o.col[i % o.col.length])); }); im.castShadow = o.ombra !== false && !K.leggero; im.receiveShadow = o.ombra !== false; if (o.att) for (const k in o.att) g.setAttribute(k, new THREE.InstancedBufferAttribute(o.att[k][0], o.att[k][1])); im.computeBoundingSphere(); if (o.gonfia) im.boundingSphere.radius += o.gonfia; if (o.ordine) im.renderOrder = o.ordine; ATT.scene.add(im); PONTI.pezzi.push({ m: im, c: im.boundingSphere.center, r: im.boundingSphere.radius, d: o.d || 420 }); return im; };
ATT.unisci = L => { const b = new K.Batch(new THREE.MeshStandardMaterial({ vertexColors: true })); L.forEach(([g, t, c]) => b.geo(g, t || new THREE.Matrix4(), c || '#fff')); const g = b.build(new THREE.Group()).geometry; return g; };
// movimento nel vertex shader: corpo = GLSL che cambia "transformed" (e può leggere pos, il posto della copia nel mondo)
ATT.muovi = (m, testa, corpo, normale) => { m.onBeforeCompile = s => { s.uniforms.t = ATT.U.t; s.uniforms.uIo = ATT.io; s.vertexShader = 'uniform float t; uniform vec3 uIo;\n' + testa + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 pos=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;\n#else\nvec3 pos=vec3(0.);\n#endif\n' + corpo); if (normale) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n#ifdef USE_INSTANCING\nvec3 posn=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;\n' + normale + '\n#endif\n'); }; m.customProgramCacheKey = () => testa + corpo + normale; return m; };
PONTI.sfoltisci = (p, k) => { for (const q of PONTI.pezzi) q.m.visible = p.distanceTo(q.c) - q.r < q.d * k; };

// targhe: una sola tavola disegnata per tutti i nomi
const targhe = () => { const q = K.HD > 1 ? 1 : .5, [c, x] = K.canvas(2048 * q, 1536 * q), t = K.tex(c, true, false); let n = 0; x.scale(q, q); x.fillStyle = '#17120e'; x.fillRect(0, 0, 2048, 1536); const m = new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .4, roughness: .45 });
  ATT.targa = (a, b, M, w = 2.4) => { const i = n++, X = i % 4 * 512, Y = (i >> 2) * 192; x.textAlign = 'left'; x.textBaseline = 'middle'; let s = 62; x.fillStyle = '#f3dcae'; do { x.font = `400 ${s}px Oswald, "Arial Narrow", sans-serif`; s -= 2; } while (x.measureText(a).width > 450); x.fillText(a, X + 30, Y + 72); s = 36; x.fillStyle = '#e9e0d0'; do { x.font = `400 ${s}px Figtree, sans-serif`; s -= 1; } while (x.measureText(b).width > 450); x.fillText(b, X + 31, Y + 134); t.needsUpdate = true;
    const g = new THREE.PlaneGeometry(w, w * .375), u = g.attributes.uv; for (let j = 0; j < 4; j++) u.setXY(j, (X + 4 + u.getX(j) * 504) / 2048, 1 - (Y + 4 + (1 - u.getY(j)) * 184) / 1536); const me = new THREE.Mesh(g, m); me.applyMatrix4(M); ATT.scene.add(me); PONTI.pezzi.push({ m: me, c: V(0, 0, 0).applyMatrix4(M), r: 2, d: 90 }); }; };

// ---------- costruzione ----------
PONTI.crea = c => {
  ATT.prepara(c); targhe(); const { kit, TR, B, col, up, surf } = c, m = ATT.m;
  for (const p of PONTI.lista) {
    const k = kit(p.M), P = (x, y, z) => V(x, y, z).applyMatrix4(p.M), n = Math.ceil(p.L / 2.6), y = p.y, giu = V(0, -1, 0);
    p.k = k; p.TR = TR; p.surf = surf;
    // piano: striscia curva, con bordi e sottofondo
    p.piano = (b, colore, uv, { bordo = '#f4ecda', bb = 'pietra', sp = .7, w = p.w, sotto = true } = {}) => { for (let i = 0; i < n; i++) { const z0 = -p.L / 2 + p.L * i / n, z1 = -p.L / 2 + p.L * (i + 1) / n, a = y(z0), e = y(z1), h = w / 2, cc = typeof colore === 'function' ? colore(i / n, i) : colore; B[b].quad(P(-h, a, z0), P(h, a, z0), P(h, e, z1), P(-h, e, z1), [0, z0 / uv, w / uv, z1 / uv], cc, up); if (z1 < p.za || z0 > p.zb) continue; for (const s of [-1, 1]) { B[bb].quad(P(s * h, a, z0), P(s * h, e, z1), P(s * h, e - sp, z1), P(s * h, a - sp, z0), null, bordo, V(s, 0, 0).transformDirection(p.M)); } if (sotto) B[bb].quad(P(-h, a - sp, z0), P(h, a - sp, z0), P(h, e - sp, z1), P(-h, e - sp, z1), null, bordo, giu); } };
    const tubo = p.tubo = (b, f, seg, r, colore, lati = 7) => { const pts = []; for (let i = 0; i <= seg; i++) pts.push(V(...f(i / seg))); k.add(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg * 2, r, lati), TR(), colore); };
    p.lungo = (b, x, h, r, colore) => tubo(b, u => { const z = K.lerp(p.za, p.zb, u); return [x, y(z) + h, z]; }, Math.ceil((p.zb - p.za) / 5), r, colore);
    p.passi = (d, f) => { const N = Math.max(2, Math.round((p.zb - p.za) / d)), r = []; for (let i = 0; i <= N; i++) { const z = K.lerp(p.za, p.zb, i / N); r.push(f(z, y(z), i, N)); } return r.flat(); };
    // pilastri nell'acqua
    p.pile = (d, w = 1.4, colore = '#e6d9bf') => { const N = Math.max(1, Math.round((p.zb - p.za) / d)); for (let i = 1; i < N; i++) { const z = K.lerp(p.za, p.zb, i / N), h = y(z) - .6 + 9; k.cyl('pietra', 0, h / 2 - 9, z, w * 1.25, w, h, colore, 28); k.add('pietra', new THREE.CylinderGeometry(p.w * .46, w, 1.5, 28), TR(0, y(z) - 1.4, z, 0, 0, 0, 1, 1, .42), colore); k.cyl('pietra', 0, -6.2, z, w * 2, w * 1.7, 1.2, '#d3bf9d', 28); } };
    p.copie = (g, mt, L, o) => ATT.copie(g, mt, L, { M: p.M, ...o });
    p.ringhiera = (h = 1.05, passo = 1.5, mt = m.ferro, colore = '#26302c') => { const g = new THREE.CylinderGeometry(.028, .028, h, 6); g.translate(0, h / 2, 0); const x = p.w / 2 - .16; p.copie(g, mt, p.passi(passo, (z, y) => [-1, 1].map(s => TR(s * x, y, z))), { d: 150 }); for (const s of [-1, 1]) { p.lungo('lucido', s * x, h, .045, colore); p.lungo('lucido', s * x, h * .5, .018, colore); p.lungo('lucido', s * x, .12, .018, colore); } };
    p.luci = (x, h = .05, colore = '#ffcf7a') => { for (let i = 0; i < n; i++) { const z0 = K.lerp(p.za, p.zb, i / n), z1 = K.lerp(p.za, p.zb, (i + 1) / n); for (const s of [-1, 1]) B.luce.quad(P(s * x - .05, y(z0) + h, z0), P(s * x + .05, y(z0) + h, z0), P(s * x + .05, y(z1) + h, z1), P(s * x - .05, y(z1) + h, z1), null, colore, up); } };
    STILE[p.stile](p, k, m);
    // targhe ai due ingressi
    for (const s of [-1, 1]) { const x = -s * (p.w / 2 + 1), z = s * (p.L / 2 - .6); k.box('pietra', x, .95, z, 1.5, 1.9, .28, '#efe3cc'); k.box('oro', x, 1.94, z, 1.6, .08, .36); ATT.targa(p.nome, 'verso ' + p.verso[s < 0 ? 1 : 0], p.M.clone().multiply(TR(x, 1.45, z + s * .15, 0, s > 0 ? 0 : Math.PI)), 1.4); const q = P(x, 0, z); CITTA.cerchi.push([q.x, q.z, .7]); }
  }
  // passeggiate che portano dalle strade delle isole ai ponti
  for (const id in PONTI.varchi) { if (id === 'porta') continue; const [C, R] = centro(id); for (const [th] of PONTI.varchi[id]) { const f = (r, t, y = .05) => V(C.x + Math.sin(t) * r, y, C.z + Math.cos(t) * r); if (id === 'gallerie') { for (let r = 36; r < R - 9; r += 4) { const h = r => 2.1 / r, r1 = Math.min(r + 4, R - 8.5), k = r => th + (Math.abs(giro(th - ISOLA.i * TAU / 16)) < 1.2 ? .13 * Math.max(0, (R - 9 - r) / (R - 45)) : 0); B.selciato.quad(f(r, k(r) - h(r)), f(r, k(r) + h(r)), f(r1, k(r1) + h(r1)), f(r1, k(r1) - h(r1)), [0, r / 7, .6, r1 / 7], '#f4ecdf', up); } continue; }
    const N = 22, A = Math.PI / 8 + .03; for (let j = 0; j < N; j++) { const t = th - A + 2 * A * j / N, e = th - A + 2 * A * (j + 1) / N, u = t * 136 / 7, v = e * 136 / 7; B.selciato.quad(f(132.4, t), f(132.4, e), f(139.6, e), f(139.6, t), [u, 0, v, 1], '#f1e4cc', up); } } }
};

// ---------- i nove disegni ----------
const STILE = {
  cornici: (p, k, m) => {
    p.piano('selciato', '#f6ead2', 7); p.ringhiera(.95, 1.5, m.oro, '#c9973d'); p.luci(p.w / 2 - .45); p.pile(18, 1.2);
    const prof = [[0, 0], [.1, .12], [.16, .34], [.32, .22], [.46, .42], [.62, .36], [.7, 0]], N = 9;
    for (let i = 0; i < N; i++) { const f = i / (N - 1), z = K.lerp(p.za + 1, p.zb - 1, f), s = 1 + .42 * Math.sin(f * Math.PI), w = 7.6 * s, h = 6.4 * s, y0 = p.y(z) + h / 2 - .6, rz = (i % 2 ? 1 : -1) * .05; const lato = (L, x, y, r) => { const g = K.surf((u, v) => { const j = v * (prof.length - 1), a = Math.min(prof.length - 2, j | 0), t = j - a, d = K.lerp(prof[a][0], prof[a + 1][0], t), e = K.lerp(prof[a][1], prof[a + 1][1], t), l = (u - .5) * (L + 2 * d); return [l, d, e + .03 * Math.sin(l * 7) * Math.sin(v * 9.4) ** 2]; }, Math.round(L * 3), 12); for (const q of [1, -1]) k.add('oro', g, p.TR(0, y0, z, 0, 0, rz).multiply(p.TR(x, y, 0, 0, 0, r)).multiply(new THREE.Matrix4().makeScale(1, 1, q))); };
      lato(w, 0, h / 2, 0); lato(w, 0, -h / 2, Math.PI); lato(h, w / 2, 0, -Math.PI / 2); lato(h, -w / 2, 0, Math.PI / 2); }
  },
  vetro: (p, k, m) => {
    const g = new THREE.BoxGeometry(p.w - .7, .08, 1.36); p.piano('piazza', '#dfe9ec', 4, { w: .5, sotto: false, sp: .3 }); p.copie(g, m.vetroP || (m.vetroP = new THREE.MeshStandardMaterial({ color: '#bfe6ee', transparent: true, opacity: .42, roughness: .05, metalness: .2, depthWrite: false })), p.passi(1.45, (z, y) => [p.TR(0, y - .04, z, Math.atan2(p.y(z - .5) - p.y(z + .5), 1))]), { ordine: 2, ombra: false });
    p.copie(new THREE.BoxGeometry(p.w, .3, .12), m.bianco, p.passi(1.45, (z, y) => [p.TR(0, y - .26, z + .72)])); for (const s of [-1, 1]) { const X = s * (p.w / 2 - .2); p.lungo('acciaio', X, -.12, .16, '#ffffff'); p.tubo('acciaio', u => { const z = K.lerp(p.za, p.zb, u); return [X * (1 + .16 * Math.sin(u * Math.PI)), p.y(z) - .2 - 2.4 * Math.sin(u * Math.PI), z]; }, 14, .16, '#ffffff'); k.add('luce', p.surf((u, v) => { const z = K.lerp(p.za, p.zb, u); return [X, p.y(z) + .98 + v * .07, z]; }, 40, 1), p.TR(), '#bfefff'); }
    p.copie(new THREE.BoxGeometry(.03, 1, 1.4), m.vetro, p.passi(1.45, (z, y) => [-1, 1].map(s => p.TR(s * (p.w / 2 - .2), y + .5, z))), { ordine: 3, ombra: false, col: ['#d6f4fa'] }); p.luci(p.w / 2 - .38, .02, '#9fe6ff');
  },
  onda: (p, k, m) => {
    p.piano('piazza', (f, i) => i % 6 === 0 ? '#d9b45f' : '#fbf6ec', 5, { bordo: '#ffffff' }); p.pile(38, 1.5, '#fdfbf6'); p.luci(p.w / 2 - .4); p.ringhiera(1.02, 1.6, m.bianco, '#ffffff'); const G = 4.2, R = 5.4, f = (o, u) => { const z = K.lerp(p.za + 1, p.zb - 1, u), a = u * TAU * G + o, r = R * (.86 + .22 * Math.sin(u * Math.PI)); return [Math.cos(a) * r, p.y(z) + 2.2 + Math.sin(a) * r, z]; };
    for (const o of [0, Math.PI]) { k.add('pietra', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 81 }, (_, i) => V(...f(o, i / 80)))), K.leggero ? 160 : 300, .3, 10), p.TR(), '#ffffff'); }
    const g = new THREE.CylinderGeometry(.055, .055, 1, 8), L = [], N = 74, q = new THREE.Quaternion(), s = V(1, 1, 1); for (let i = 1; i < N; i++) { const a = V(...f(0, i / N)), b = V(...f(Math.PI, i / N)), y0 = p.y(a.z); for (const [e, h] of [[a, b], [b, a]]) { const d = h.clone().sub(e), l = d.length(), w = e.clone().addScaledVector(d, .15); if (e.y < y0 - .2 || w.y < y0 + 2.9 && Math.abs(w.x) < 3.4) continue; q.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); L.push(new THREE.Matrix4().compose(w, q, V(1, l * .3, 1))); } } p.copie(g, m.oro, L);
  },
  legno: (p, k, m) => {
    const c = ['#b98352', '#a8743f', '#c99561', '#9c6a3a']; p.copie(new THREE.BoxGeometry(p.w, .1, .34), m.legno, p.passi(.37, (z, y) => [p.TR(0, y - .03, z, Math.atan2(p.y(z - .5) - p.y(z + .5), 1))]), { col: ['#d9a870', '#c89358', '#e2b680', '#b98450'], d: 300 }); p.piano('lucido', '#8a5f38', 4, { bb: 'lucido', bordo: '#8a5f38', w: p.w - .5 }); p.pile(24, 1.1, '#e0cfa9');
    const X = p.w / 2 - .2, tr = ATT.unisci([[new THREE.BoxGeometry(.3, 4.2, .3), p.TR(-X, 2.1, 0), c[0]], [new THREE.BoxGeometry(.3, 4.2, .3), p.TR(X, 2.1, 0), c[0]], [new THREE.BoxGeometry(p.w + 1.6, .32, .24), p.TR(0, 4.2, 0), c[1]], ...[-1, 1].flatMap(s => [[new THREE.BoxGeometry(5.1, .26, .22), p.TR(s * 2.35, 5.35, 0, 0, 0, -s * .5), c[2]], [new THREE.BoxGeometry(1.7, .18, .18), p.TR(s * (X - .55), 3.6, 0, 0, 0, -s * .85), c[3]], [new THREE.BoxGeometry(1.9, .16, .16), p.TR(s * .8, 5, 0, 0, 0, s * .75), c[3]]]), [new THREE.BoxGeometry(.24, 2.3, .24), p.TR(0, 5.3, 0), c[1]], ...[-1, 1].map(s => [new THREE.SphereGeometry(.14, 10, 8), p.TR(s * (X - .3), 3, 0), '#ffe2a6'])]), ml = m.legnoV || (m.legnoV = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, map: m.legno.map }));
    p.copie(tr, ml, p.passi(2.75, (z, y) => [p.TR(0, y, z)])); p.copie(new THREE.BoxGeometry(.22, .06, 2.78), m.legno, p.passi(2.75, (z, y, i, N) => i === N ? [] : [-1, 1].flatMap(s => Array.from({ length: 9 }, (_, j) => p.TR(s * (.35 + j * .52), (y + p.y(z + 2.75)) / 2 + 6.62 - j * .284, z + 1.375, Math.atan2(y - p.y(z + 2.75), 2.75), 0, 0)))), { col: ['#cf9d66', '#b98352', '#dcb07a'], d: 260 }); for (const s of [-1, 1]) { p.lungo('lucido', s * X, 1.02, .08, '#a8743f'); p.lungo('lucido', s * X, .55, .05, '#a8743f'); } p.luci(X - .3);
  },
  colore: (p, k, m) => {
    p.piano('piazza', '#fbf8f0', 5, { bordo: '#ffffff' }); p.pile(26, 1.2, '#fdfbf6'); const N = 3.05, tinta = f => '#' + new THREE.Color().setHSL(f * .8, .82, .52).getHexString(), W = p.w / 2 - .22, sp = ATT.unisci([[new THREE.BoxGeometry(.14, 4.3, .14), p.TR(-W, 2.15, 0)], [new THREE.BoxGeometry(.14, 4.3, .14), p.TR(W, 2.15, 0)], [new THREE.BoxGeometry(2 * W + .14, .14, .14), p.TR(0, 4.3, 0)]]); p.copie(sp, m.bianco, p.passi(N, (z, y) => [p.TR(0, y, z)]));
    const L = [], c = [], n = Math.round((p.zb - p.za) / N), l = (p.zb - p.za) / n; for (let i = 0; i < n; i++) { const z = K.lerp(p.za, p.zb, (i + .5) / n), y = p.y(z), rx = Math.atan2(p.y(z - 1) - p.y(z + 1), 2), t = tinta(i / n); for (const s of [-1, 1]) { L.push(p.TR(s * W, y + 2.2, z, 0, Math.PI / 2, 0, l - .16, 4, 1)); c.push(t); } L.push(p.TR(0, y + 4.3, z, -Math.PI / 2 + rx, 0, 0, 2 * W - .1, l - .16, 1)); c.push(tinta((i + 1.5) / n)); }
    p.copie(new THREE.PlaneGeometry(1, 1), m.vetroC || (m.vetroC = new THREE.MeshStandardMaterial({ transparent: true, opacity: .62, roughness: .08, metalness: 0, depthWrite: false, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: .0 })), L, { col: c, ordine: 3, ombra: false });
    // la luce colorata che cade sul pavimento
    for (let i = 0; i < n; i++) { const z0 = K.lerp(p.za, p.zb, i / n) + .1, z1 = K.lerp(p.za, p.zb, (i + 1) / n) - .1, q = (x, z) => V(x, p.y(z) + .012, z).applyMatrix4(p.M), a = new THREE.Color(tinta(i / n)).lerp(new THREE.Color('#ffffff'), .5); ATT.B.piazza.quad(q(-W + .3, z0), q(W - 1.1, z0), q(W - 1.1, z1), q(-W + .3, z1), [0, 0, 1, 1], a, V(0, 1, 0)); } p.luci(W - .2, .03, '#fff0cf');
  },
  glicine: (p, k, m) => {
    p.piano('selciato', '#efe2cf', 7); p.pile(24, 1.2); p.ringhiera(1.05, .42); p.luci(p.w / 2 - .5); const W = p.w / 2 - .15, pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; pts.push(V(-Math.cos(a) * W, 2.5 + Math.sin(a) * 2.5, 0)); } const arco = new THREE.CatmullRomCurve3([V(-W, 0, 0), V(-W, 1.3, 0), ...pts, V(W, 1.3, 0), V(W, 0, 0)]), ric = s => { const q = []; for (let i = 0; i < 26; i++) { const a = i * .42, r = .5 * Math.exp(-i * .075); q.push(V(s * (W - .62 + Math.cos(a) * r), 2.5 + Math.sin(a) * r, 0)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 44, .028, 5); }, g = ATT.unisci([[new THREE.TubeGeometry(arco, 60, .075, 8)], [ric(1)], [ric(-1)]]); p.copie(g, m.ferro, p.passi(3.3, (z, y) => [p.TR(0, y, z)]));
    for (let j = 0; j < 7; j++) { const a = Math.PI * (j + .5) / 7; p.lungo('lucido', -Math.cos(a) * W, 2.5 + Math.sin(a) * 2.5, .03, '#26302c'); }
    // chiome e grappoli
    const r = K.rng(515), ch = [], gr = [], gc = [], F = (p.zb - p.za), qn = K.leggero ? 150 : 420, qg = K.leggero ? 420 : 1700; for (let i = 0; i < qn; i++) { const z = p.za + r() * F, a = .25 + r() * 2.64, s = .5 + r() * .55; ch.push(p.TR(-Math.cos(a) * W, p.y(z) + 2.62 + Math.sin(a) * 2.6, z, 0, r() * 6, 0, s, s * .6, s)); } const lun = z => .55 + .45 * Math.sin(z * .33) ** 2; for (let i = 0; i < qg; i++) { const z = p.za + r() * F, a = .32 + r() * 2.5, s = (.7 + r() * .7) * lun(z); gr.push(p.TR(-Math.cos(a) * W * .97, p.y(z) + 2.5 + Math.sin(a) * 2.45, z, 0, r() * 6, 0, .8 + r() * .5, s, .8 + r() * .5)); gc.push(['#b58be0', '#9d6fd6', '#cbaaf0', '#8b5cc7', '#e2cdf7'][r() * 5 | 0]); }
    p.copie(NATURA.cespo(K.leggero ? 12 : 22, .42, 0, -1, 77), NATURA.lm, ch, { col: ['#d8e8b0', '#c6db98', '#e6efc4'], d: 260 }); const gg = []; for (let j = 0; j < (K.leggero ? 5 : 9); j++) { const n = K.leggero ? 5 : 9, y = -j / n; gg.push([new THREE.IcosahedronGeometry(.105 * (1 - .8 * j / n), K.leggero ? 0 : 1), p.TR(Math.sin(j * 2.4) * .03, y * .95 - .06, Math.cos(j * 2.4) * .03, j, j * 2, 0, 1, .8, 1), j > n * .6 ? '#e9dcff' : '#ffffff']); }
    p.copie(ATT.unisci(gg), m.fiore || (m.fiore = ATT.muovi(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), '', 'float v=-transformed.y; transformed.x+=v*v*.16*sin(t*1.3+pos.x*.7+pos.z*.5); transformed.z+=v*v*.12*cos(t*1.1+pos.z*.8);')), gr, { col: gc, d: 230 });
  },
  rosso: (p, k, m) => {
    const c = '#c62a1c'; p.piano('selciato', '#e9dccb', 7, { bb: 'lucido', bordo: c, sp: 1 }); p.ringhiera(1.1, 1.5, m.rosso, c); p.luci(p.w / 2 - .5); const l = p.zb - p.za, T = [p.za + l * .24, p.zb - l * .24], X = p.w / 2 + .55, top = 25;
    for (const z of T) { const y0 = p.y(z); k.box('pietra', 0, -5.4, z, p.w + 7, 7, 6, '#d9c7a4'); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const h = (top + 6) / 4, w = 1.7 - j * .22; k.box('lucido', s * X, -4 + h * (j + .5), z, w * .72, h, w, c); k.box('lucido', s * X, -4 + h * (j + 1), z, w * .9, .3, w * 1.2, '#a92216'); } for (const y of [y0 - 1.3, y0 + 6.2, y0 + 12, top + .8]) { k.box('lucido', 0, y, z, 2 * X, .9, .9, c); for (let j = 0; j < 9; j++) k.box('lucido', K.lerp(-X, X, (j + .5) / 9), y, z, .12, 1.1, 1, '#a92216'); } for (const s of [-1, 1]) { k.box('lucido', 0, y0 + 9.1, z, Math.hypot(2 * X, 5), .34, .34, c, 0, 0, s * Math.atan2(5, 2 * X)); k.sph('luce', s * X, top + 2.6, z, .3, '#ffd79a'); } p.post.push([X, z, 1], [-X, z, 1]); }
    const cavo = z => { const [a, b] = T, u = (z - a) / (b - a); if (u >= 0 && u <= 1) return p.y(0) + 2 + (top + 1.6 - p.y(0) - 2) * (2 * u - 1) ** 2; const f = z < a ? (a - z) / (a - p.za + 3) : (z - b) / (p.zb + 3 - b); return K.lerp(top + 1.6, .8, f) - 3 * Math.sin(f * Math.PI); };
    for (const s of [-1, 1]) for (const [a, b] of [[p.za - 3, T[0]], [T[0], T[1]], [T[1], p.zb + 3]]) p.tubo('lucido', u => { const z = K.lerp(a, b, u); return [s * X, cavo(z), z]; }, 20, .17, c, 8);
    const g = new THREE.CylinderGeometry(.035, .035, 1, 6); g.translate(0, .5, 0); p.copie(g, m.rosso, p.passi(2.7, (z, y) => { const h = cavo(z) - y + .3; return h < 1.2 || T.some(q => Math.abs(q - z) < 1) ? [] : [-1, 1].map(s => p.TR(s * X, y - .3, z, 0, 0, 0, 1, h, 1)); })); p.copie(new THREE.BoxGeometry(2 * X + .3, .35, .35), m.rosso, p.passi(5.4, (z, y) => [p.TR(0, y - 1.05, z)]));
    k.box('pietra', 0, -.9, p.za - 3, p.w + 3, 1.6, 3, '#d9c7a4'); k.box('pietra', 0, -.9, p.zb + 3, p.w + 3, 1.6, 3, '#d9c7a4');
  },
  neon: (p, k, m) => {
    p.piano('lucido', '#23252c', 5, { bb: 'lucido', bordo: '#15161a' }); p.pile(26, 1.1, '#c9c6c0'); p.ringhiera(1.02, 1.6); const W = p.w / 2 + .1, q = (w, h, s) => ATT.unisci([[new THREE.BoxGeometry(s, h, s), p.TR(-w, h / 2, 0)], [new THREE.BoxGeometry(s, h, s), p.TR(w, h / 2, 0)], [new THREE.BoxGeometry(2 * w + s, s, s), p.TR(0, h, 0)], [new THREE.BoxGeometry(2 * w + s, s, s), p.TR(0, .02, 0)]]);
    const luce = m.neon || (m.neon = new THREE.ShaderMaterial({ uniforms: { t: ATT.U.t, n: ATT.U.notte }, vertexShader: 'varying float z; varying vec3 q; void main(){ z=float(gl_InstanceID); q=position; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'uniform float t,n; varying float z; varying vec3 q; void main(){ float k=z*.21-t*.9; vec3 c=.5+.5*cos(vec3(0.,2.1,4.2)+k); c=pow(c,vec3(1.6)); float on=.65+.6*pow(.5+.5*sin(z*.5-t*2.2),6.); gl_FragColor=vec4((c*1.35+.08)*on*mix(1.15,1.7,n),1.); }' })); const L = p.passi(3.2, (z, y) => [p.TR(0, y, z)]); p.copie(q(W, 4.8, .11), luce, L, { ombra: false }); p.copie(q(W + .16, 4.98, .2), m.ferro, L.map(x => x.clone().multiply(p.TR(0, 0, .1)))); 
  },
  vele: (p, k, m) => {
    p.piano('piazza', (f, i) => i % 8 === 0 ? '#c9a45a' : '#f7f1e4', 6, { bordo: '#ffffff', sp: 1.1 }); p.ringhiera(1.05, 1.8, m.bianco, '#ffffff'); p.luci(p.w / 2 - .45); const l = p.zb - p.za, X = p.w / 2 + .35; p.pile(l / 6, 1.5, '#fdfbf6');
    const corde = []; for (const e of [-1, 1]) { const z0 = e * l * .2, y0 = p.y(z0), cima = V(0, 50, z0 + e * 15); for (const s of [-1, 1]) { const A = V(s * (X + 1.6), -8, z0), M = V(s * (X + .7), y0 + 6, z0 + e * 2.6); k.add('pietra', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A, M, V(s * 1.6, 30, z0 + e * 9), cima]), K.leggero ? 26 : 50, .72, 12), p.TR(), '#ffffff'); const q = V(s * (X + 1.1), 0, z0); p.post.push([q.x, q.z, 1]); } k.cyl('oro', 0, 53, z0 + e * 15.6, .5, .04, 6.5, '#fff', 14, e * .16); k.cyl('pietra', 0, -6.4, z0, 7, 6, 2, '#e6d9bf', 40);
      for (let i = 0; i < 17; i++) { const f = (i + 1) / 17, zt = z0 - e * (5 + f * l * .2), u = .35 + .62 * f, a = V(0, K.lerp(30, 50, (u - .35) / .62), z0 + e * K.lerp(9, 15, (u - .35) / .62)); for (const s of [-1, 1]) corde.push([a.clone().setX(s * K.lerp(1.6, .2, f)), V(s * X, p.y(zt) + .1, zt)]); const zr = z0 + e * (8 + f * (l * .3 - 10)); for (const s of [-1, 1]) corde.push([a.clone().setX(s * K.lerp(1.6, .2, f)), V(s * X, p.y(zr) + .1, zr)]); }
      // la vela di tela fra le corde
      for (const s of [-1, 1]) k.add('stoffa', p.surf((u, v) => { const h = K.lerp(16, 46, v), z = z0 + e * K.lerp(6, 14.2, v) + e * u * (1 - v) * 24, x = s * (.9 + (1 - v) * 3.4 + Math.sin(u * 3.14) * 1.5 * (1 - v * .6)); return [x, h - u * (1 - v) * 4, z]; }, 18, 14), p.TR(), s > 0 ? '#fff6e6' : '#f1d9a8'); }
    const g = new THREE.CylinderGeometry(.045, .045, 1, 5), q = new THREE.Quaternion(); p.copie(g, m.bianco, corde.map(([a, b]) => { const d = b.clone().sub(a), L = d.length(); q.setFromUnitVectors(V(0, 1, 0), d.normalize()); return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), q, V(1, L, 1)); }), { d: 700 });
  }
};
}
