// Attrezzi: numeri casuali ripetibili, geometrie accorpate, texture disegnate su canvas.
const K = {};
K.rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
K.R = K.rng(1492);
K.pick = (a, r = K.R) => a[Math.floor(r() * a.length)];
K.V = (x, y, z) => new THREE.Vector3(x, y, z);
K.lerp = (a, b, t) => a + (b - a) * t;
const colCache = {};
K.col = c => c && c.isColor ? c : colCache[c] || (colCache[c] = new THREE.Color(c));

// Un Batch raccoglie migliaia di pezzi in un'unica mesh: poche chiamate di disegno, fluido anche su telefono.
// I numeri stanno in blocchi compatti: con gli elenchi normali la città chiedeva più di un gigabyte e molti telefoni la chiudevano.
const BL = 6144; class Pila {
  constructor(T, f) { this.T = T; this.f = f; this.b = []; this.length = 0; this.i = BL; }
  push(...a) { for (const v of a) { if (this.i === BL) { this.b.push(this.u = new this.T(BL)); this.i = 0; } this.u[this.i++] = this.f ? this.f(v) : v; } this.length += a.length; }
  get(i) { return this.b[i / BL | 0][i % BL]; }
}
const mezzo = v => THREE.DataUtils.toHalfFloat(v > 60000 ? 60000 : v), n8 = v => Math.round(v * 127), n16 = v => Math.round(v * 32767);
// dopo l'invio alla scheda grafica la copia in memoria non serve più
const libera = function () { this.array = null; };
// banco di lavoro unico, riusato per ogni riquadro
let banco = null; const scorta = n => { if (!banco || banco.n < n) { let m = 1024; while (m < n * 1.6) m *= 2; const P = new Float32Array(n * 3); banco = { n, m: m - 1, P, Q: new Int32Array(P.buffer), N: new Int16Array(n * 4), T: new Float32Array(n * 2), C: new Uint16Array(n * 4), ix: new Uint32Array(n), H: new Int32Array(m) }; } return banco; };
K.finito = () => { banco = null; };
class Batch {
  constructor(mat, opt = {}) { this.mat = mat; this.opt = opt; this.fino = mat.metalness > .8 && mat.roughness < .2; this.vuota(); }
  vuota() { this.p = new Pila(Float32Array); this.n = this.fino ? new Pila(Int16Array, n16) : new Pila(Int8Array, n8); this.t = new Pila(Float32Array); this.c = new Pila(Uint16Array, mezzo); }
  rete(quali) { // geometria con tutti i triangoli, o solo quelli elencati; i vertici identici si scrivono una volta sola: metà memoria, stessa forma
    const n = (quali ? quali.length : this.p.length / 9) * 3, w = this.fino ? 32767 : 127, S = scorta(n), { P, Q, N, T, C, ix, H, m } = S; let k = 0; H.fill(-1, 0, m + 1);
    for (let i = 0; i < n; i++) { const v = quali ? quali[i / 3 | 0] * 3 + i % 3 : i, a = k * 3, b = k * 4, c = k * 2; for (let j = 0; j < 3; j++) { P[a + j] = this.p.get(v * 3 + j); N[b + j] = this.n.get(v * 3 + j); C[b + j] = this.c.get(v * 3 + j); } T[c] = this.t.get(v * 2); T[c + 1] = this.t.get(v * 2 + 1);
      let h = Math.imul(Q[a], 73856093) ^ Math.imul(Q[a + 1], 19349663) ^ Math.imul(Q[a + 2], 83492791) ^ Math.imul(N[b] + N[b + 1] * 257 + N[b + 2] * 65537, 2654435761) ^ C[b] * 31; h = (h ^ h >>> 15) & m;
      for (;;) { const o = H[h]; if (o < 0) { H[h] = k; ix[i] = k++; break; } const d = o * 3, e = o * 4, f = o * 2; if (P[d] === P[a] && P[d + 1] === P[a + 1] && P[d + 2] === P[a + 2] && T[f] === T[c] && T[f + 1] === T[c + 1] && N[e] === N[b] && N[e + 1] === N[b + 1] && N[e + 2] === N[b + 2] && C[e] === C[b] && C[e + 1] === C[b + 1] && C[e + 2] === C[b + 2]) { ix[i] = o; break; } h = h + 1 & m; } }
    for (let i = 0; i < k; i++) { N[i * 4 + 3] = 0; C[i * 4 + 3] = 15360; } const g = new THREE.BufferGeometry(), A = (nome, a) => { a.onUpload(libera); nome ? g.setAttribute(nome, a) : g.setIndex(a); };
    A('position', new THREE.BufferAttribute(P.slice(0, k * 3), 3)); A('normal', new THREE.BufferAttribute(w > 127 ? Int16Array.from(N.subarray(0, k * 4)) : Int8Array.from(N.subarray(0, k * 4)), 4, true)); A('uv', new THREE.BufferAttribute(T.slice(0, k * 2), 2)); A('color', new THREE.Float16BufferAttribute(C.slice(0, k * 4), 4)); A('', new THREE.BufferAttribute(k > 65535 ? ix.slice(0, n) : Uint16Array.from(ix.subarray(0, n)), 1)); return g;
  }
  tri(a, b, c, ua, ub, uc, col, out) {
    const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if (out && n.dot(out) < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; n.negate(); }
    for (const v of [a, b, c]) { this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(col.r, col.g, col.b); }
    this.t.push(...ua, ...ub, ...uc);
  }
  // quattro vertici in giro; uv = [u0,v0,u1,v1]
  quad(a, b, c, d, uv, col, out) {
    const [u0, v0, u1, v1] = uv || [0, 0, 1, 1]; col = K.col(col || '#fff');
    this.tri(a, b, c, [u0, v0], [u1, v0], [u1, v1], col, out);
    this.tri(a, c, d, [u0, v0], [u1, v1], [u0, v1], col, out);
  }
  geo(g, m, col, uvScale) {
    if (g.index) g = g.toNonIndexed();
    const P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv, c = K.col(col || '#fff'), v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      const s = uvScale || 1; this.t.push(T ? T.getX(i) * s : 0, T ? T.getY(i) * s : 0); this.c.push(c.r, c.g, c.b);
    }
  }
  build(scene) {
    if (!this.p.length) return null;
    const g = this.rete(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, this.mat); m.castShadow = this.opt.cast !== false; m.receiveShadow = true; scene.add(m);
    this.tris = this.p.length / 9; this.vuota(); return m;
  }
  // come build, ma a riquadri: ciò che è dietro o troppo lontano non si disegna
  griglia(gruppo, lato, lista, nome) {
    const n = this.p.length / 9, celle = new Map(), P = this.p; for (let i = 0; i < n; i++) { const j = i * 9, x = (P.get(j) + P.get(j + 3) + P.get(j + 6)) / 3, z = (P.get(j + 2) + P.get(j + 5) + P.get(j + 8)) / 3, id = Math.floor(x / lato + .5) + ',' + Math.floor(z / lato + .5); let c = celle.get(id); if (!c) celle.set(id, c = []); c.push(i); }
    for (const [id, c] of celle) { const g = this.rete(c), m = new THREE.Mesh(g, this.mat); m.castShadow = this.opt.cast !== false; m.receiveShadow = true; m.matrixAutoUpdate = false; g.computeBoundingSphere(); gruppo.add(m); lista.push({ m, c: g.boundingSphere.center, r: g.boundingSphere.radius, nome }); }
    this.vuota();
  }
}
K.Batch = Batch;

// superficie da funzione (u,v) -> [x,y,z]
K.surf = (fn, nu, nv) => { if (K.leggero) { if (nu > 16) nu = Math.ceil(nu * .55); if (nv > 10) nv = Math.ceil(nv * .6); } return K.surf0(fn, nu, nv); };
K.surf0 = (fn, nu, nv) => {
  const p = [], t = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...fn(i / nu, j / nv)); t.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
K.lathe = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);

// sul telefono le curve hanno meno lati: da quella distanza non si nota, e la memoria si dimezza
K.alleggerisci = () => { K.leggero = true; const giu = (n, da, k) => n > da ? Math.max(da, Math.ceil(n * k)) : n, C = (nome, f) => { const O = THREE[nome]; THREE[nome] = class extends O { constructor(...a) { super(...f(a)); } }; };
  C('SphereGeometry', a => { a[1] = giu(a[1] ?? 32, 10, .5); a[2] = giu(a[2] ?? 16, 6, .5); return a; }); C('CylinderGeometry', a => { a[3] = giu(a[3] ?? 32, 8, .55); return a; }); C('TorusGeometry', a => { a[2] = giu(a[2] ?? 12, 5, .5); a[3] = giu(a[3] ?? 48, 12, .5); return a; }); C('TubeGeometry', a => { a[1] = giu(a[1] ?? 64, 8, .6); a[3] = giu(a[3] ?? 8, 4, .6); return a; }); C('TorusKnotGeometry', a => { a[2] = giu(a[2] ?? 64, 40, .5); a[3] = giu(a[3] ?? 8, 6, .5); return a; }); C('LatheGeometry', a => { a[1] = giu(a[1] ?? 12, 12, .55); return a; }); };
// manda subito un'immagine disegnata alla scheda grafica e ne libera la copia
K.spedisci = (r, m) => { for (const k of ['map', 'bumpMap', 'emissiveMap', 'normalMap']) { const t = m[k], c = t && t.image; if (c && c.getContext && c.width > 64) { r.initTexture(t); c.width = c.height = 1; } } };
// ---------- texture ----------
// canvas più fitto con le stesse coordinate
K.HD = 1; K.canvasHD = (w, h, q = K.HD) => { const [c, x] = K.canvas(w * q, h * q); x.scale(q, q); return [c, x]; };
K.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
K.tex = (c, srgb = true, rep = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = K.AN || 8; return t; };
function grain(x, w, h, n, a) { const r = K.rng(7); for (let i = 0; i < n; i++) { x.fillStyle = r() > .5 ? `rgba(255,255,255,${a * r()})` : `rgba(60,40,20,${a * r()})`; const s = 1 + r() * 5; x.fillRect(r() * w, r() * h, s, s * (.5 + r())); } }

// Piani superiori: 4 campate x 4 piani, con mappa colore, rilievo e luci accese.
K.imposte = [];
K.facade = () => {
  const S = 1024, B = 256, r = K.rng(33), [c, x] = K.canvasHD(S, S), [b, y] = K.canvasHD(S, S), [e, z] = K.canvasHD(S, S);
  x.fillStyle = '#f7f3ec'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 90); g.addColorStop(0, `rgba(120,90,60,${r() * .1})`); g.addColorStop(1, 'rgba(120,90,60,0)'); x.save(); x.translate(r() * S, r() * S); x.scale(1, .6 + r() * 1.4); x.fillStyle = g; x.fillRect(-90, -90, 180, 180); x.restore(); }
  grain(x, S, S, 9000, .1); y.fillStyle = '#808080'; y.fillRect(0, 0, S, S); z.fillStyle = '#000'; z.fillRect(0, 0, S, S);
  for (let j = 0; j < 4; j++) {
    const Y = j * B; K.imposte[j] = []; x.fillStyle = '#e8dcc6'; x.fillRect(0, Y + 236, S, 14); x.fillStyle = 'rgba(70,45,25,.4)'; x.fillRect(0, Y + 250, S, 6); y.fillStyle = '#d8d8d8'; y.fillRect(0, Y + 236, S, 14);
    for (let i = 0; i < 4; i++) {
      const X = i * B + 128, w = 74, h = 132, top = Y + 62, arch = j === 1, sh = r(); K.imposte[j][i] = sh < .7;
      x.fillStyle = 'rgba(80,55,30,.25)'; x.fillRect(X - w / 2 - 10, top - 8, w + 24, h + 24);
      x.fillStyle = '#efe5d2'; x.fillRect(X - w / 2 - 12, top - 12, w + 24, h + 22); y.fillStyle = '#cfcfcf'; y.fillRect(X - w / 2 - 12, top - 12, w + 24, h + 22);
      if (arch) { x.beginPath(); x.moveTo(X - 56, top - 12); x.lineTo(X, top - 40); x.lineTo(X + 56, top - 12); x.fill(); y.beginPath(); y.moveTo(X - 56, top - 12); y.lineTo(X, top - 40); y.lineTo(X + 56, top - 12); y.fill(); }
      else { x.fillRect(X - w / 2 - 20, top - 22, w + 40, 11); y.fillRect(X - w / 2 - 20, top - 22, w + 40, 11); }
      const g = x.createLinearGradient(0, top, 0, top + h); g.addColorStop(0, '#26323d'); g.addColorStop(.5, '#4d606c'); g.addColorStop(1, '#1f2931'); x.fillStyle = g; x.fillRect(X - w / 2, top, w, h); y.fillStyle = '#303030'; y.fillRect(X - w / 2, top, w, h);
      z.fillStyle = '#fff'; z.fillRect(X - w / 2 + 1, top + 1, w - 2, h - 2); z.fillStyle = '#000'; z.fillRect(X - 3, top, 6, h); z.fillRect(X - w / 2, top + 42, w, 5); x.fillStyle = 'rgba(40,25,12,.42)'; x.fillRect(X - w / 2 - 12, top + h + 17, w + 24, 5); { const q = x.createLinearGradient(0, top + h + 18, 0, top + h + 60); q.addColorStop(0, 'rgba(70,50,30,.16)'); q.addColorStop(1, 'rgba(70,50,30,0)'); x.fillStyle = q; x.fillRect(X - w / 2 - 8, top + h + 18, w + 16, 40); }
      x.fillStyle = '#e4d6bd'; x.fillRect(X - 3, top, 6, h); x.fillRect(X - w / 2, top + 42, w, 5);
      x.fillStyle = '#d9ccb3'; x.fillRect(X - w / 2 - 18, top + h + 8, w + 36, 9); y.fillStyle = '#f0f0f0'; y.fillRect(X - w / 2 - 18, top + h + 8, w + 36, 9);
      if (sh < .7) for (const s of [-1, 1]) { const sx = s < 0 ? X - w / 2 - 50 : X + w / 2 + 12; x.fillStyle = ['#56665a', '#6e5440', '#4d5f68'][j % 3]; x.fillRect(sx, top - 4, 38, h + 8); y.fillStyle = '#b0b0b0'; y.fillRect(sx, top - 4, 38, h + 8); x.fillStyle = 'rgba(0,0,0,.28)'; for (let k = 0; k < 14; k++) x.fillRect(sx + 4, top + 2 + k * 9.4, 30, 3); }
    }
  }
  return { map: K.tex(c), bump: K.tex(b, false), em: K.tex(e) };
};
// Piano terra: 4 campate in pietra, una con la porta. Nella terza mappa il bianco è vetro: la stanza dietro la calcola vetri.js.
K.shops = () => {
  const W = 1024, H = 320, r = K.rng(5), [c, x] = K.canvasHD(W, H, K.HD * 2), [b, y] = K.canvasHD(W, H), [e, z] = K.canvasHD(W, H, K.HD * 2);
  x.fillStyle = '#e4d8c2'; x.fillRect(0, 0, W, H); for (let j = 0; j < 7; j++) for (let i = 0; i < 17; i++) { x.fillStyle = `rgba(${r() > .5 ? '255,250,238' : '120,95,65'},${r() * .2})`; x.fillRect(i * 64 - (j % 2) * 32, j * 46, 63, 45); } grain(x, W, H, 7000, .14); y.fillStyle = '#909090'; y.fillRect(0, 0, W, H); z.fillStyle = '#000'; z.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(70,50,32,.5)'; y.fillStyle = '#505050'; for (let k = 1; k < 7; k++) { x.fillRect(0, k * 46 - 1, W, 2); y.fillRect(0, k * 46 - 2, W, 3); } for (let j = 0; j < 7; j++) for (let i = 0; i < 17; i++) { x.fillRect(i * 64 - (j % 2) * 32 - 1, j * 46, 1.6, 46); y.fillRect(i * 64 - (j % 2) * 32 - 1, j * 46, 2.4, 46); }
  { const g = x.createLinearGradient(0, H - 70, 0, H); g.addColorStop(0, 'rgba(70,52,34,0)'); g.addColorStop(1, 'rgba(70,52,34,.42)'); x.fillStyle = g; x.fillRect(0, H - 70, W, 70); }
  for (let i = 0; i < 4; i++) {
    const X = i * 256 + 128, w = 204, sp = 132, porta = i === 1, R2 = w / 2, telaio = porta ? '#3a2417' : '#241c16';
    const path = (q, d = 0) => { q.beginPath(); q.moveTo(X - R2 + d, H); q.lineTo(X - R2 + d, sp); q.arc(X, sp, R2 - d, Math.PI, 0); q.lineTo(X + R2 - d, H); q.closePath(); };
    x.strokeStyle = '#f0e6d2'; x.lineWidth = 26; path(x); x.stroke(); x.strokeStyle = 'rgba(70,50,32,.55)'; x.lineWidth = 1.6; path(x, -13); x.stroke(); y.strokeStyle = '#d8d8d8'; y.lineWidth = 26; path(y); y.stroke(); y.fillStyle = '#404040'; path(y); y.fill(); x.fillStyle = '#f3ead8'; x.beginPath(); x.moveTo(X - 13, sp - R2 - 18); x.lineTo(X + 13, sp - R2 - 18); x.lineTo(X + 9, sp - R2 + 6); x.lineTo(X - 9, sp - R2 + 6); x.fill();
    x.fillStyle = telaio; path(x); x.fill(); // l'imbotte in ombra e poi il telaio
    const buco = f => { z.save(); path(z, 7); z.clip(); z.fillStyle = '#fff'; f(); z.restore(); }; buco(() => { z.fillRect(X - R2, 0, w, sp - 3); if (porta) { z.fillRect(X - R2 + 10, sp + 6, 38, 144); z.fillRect(X + R2 - 48, sp + 6, 38, 144); z.fillRect(X - 45, sp + 6, 40, 166); z.fillRect(X + 5, sp + 6, 40, 166); } else { z.fillRect(X - R2 + 8, sp + 6, R2 - 11, H - sp - 28); z.fillRect(X + 3, sp + 6, R2 - 11, H - sp - 28); } z.fillStyle = '#000'; for (let a = 1; a < 4; a++) { z.save(); z.translate(X, sp); z.rotate(Math.PI + a * Math.PI / 4); z.fillRect(0, -2, R2, 4); z.restore(); } z.beginPath(); z.arc(X, sp, 26, Math.PI, 0); z.lineWidth = 4; z.strokeStyle = '#000'; z.stroke(); });
    if (porta) { x.fillStyle = '#c99a3f'; for (const s of [-1, 1]) x.fillRect(X + s * 7 - 1.5 + s * 1.5, 214, 3, 44); x.fillStyle = 'rgba(255,220,170,.13)'; x.fillRect(X - 46, sp + 4, 92, 2); }
  }
  return { map: K.tex(c), bump: K.tex(b, false), em: K.tex(e) };
};
K.roof = () => {
  const S = 512, r = K.rng(8), [c, x] = K.canvasHD(S, S, 2), [b, y] = K.canvasHD(S, S, 2); x.fillStyle = '#8a4b30'; x.fillRect(0, 0, S, S); y.fillStyle = '#333'; y.fillRect(0, 0, S, S);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const X = i * 32, Y = j * 32, l = 40 + r() * 17; const g = x.createLinearGradient(X, 0, X + 32, 0); g.addColorStop(0, `hsl(${14 + r() * 10},45%,${l * .55}%)`); g.addColorStop(.45, `hsl(${16 + r() * 10},50%,${l + 8}%)`); g.addColorStop(1, `hsl(14,45%,${l * .5}%)`); x.fillStyle = g; x.fillRect(X, Y, 31, 32); x.fillStyle = 'rgba(40,15,5,.5)'; x.fillRect(X, Y + 28, 32, 4); const h = y.createLinearGradient(X, 0, X + 32, 0); h.addColorStop(0, '#222'); h.addColorStop(.45, '#eee'); h.addColorStop(1, '#222'); y.fillStyle = h; y.fillRect(X, Y, 32, 28); }
  return { map: K.tex(c), bump: K.tex(b, false) };
};
K.paving = () => {
  const S = 1024, r = K.rng(12), [c, x] = K.canvasHD(S, S), [b, y] = K.canvasHD(S, S); x.fillStyle = '#6d655b'; x.fillRect(0, 0, S, S); y.fillStyle = '#444'; y.fillRect(0, 0, S, S);
  for (let j = 0; j < 16; j++) { let X = -r() * 60; while (X < S) { const w = 60 + r() * 80, l = 60 + r() * 18; for (const o of [0, S]) { x.fillStyle = `hsl(${28 + r() * 12},${8 + r() * 9}%,${l}%)`; x.fillRect(X - o + 1.5, j * 64 + 1.5, w - 3, 61); } const v = 170 + r() * 50 | 0; y.fillStyle = `rgb(${v},${v},${v})`; y.fillRect(X + 2, j * 64 + 2, w - 5, 60); X += w; } }
  grain(x, S, S, 12000, .13); return { map: K.tex(c), bump: K.tex(b, false) };
};
K.noiseTex = (a, b2, n = 14000) => { const [c, x] = K.canvas(512, 512); x.fillStyle = a; x.fillRect(0, 0, 512, 512); const r = K.rng(3); x.fillStyle = b2; for (let i = 0; i < n; i++) { x.globalAlpha = r() * .35; x.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 4); } x.globalAlpha = 1; return K.tex(c); };
K.waterNormal = () => {
  const S = 256, [c, x] = K.canvas(S, S), im = x.createImageData(S, S), h = (u, v) => { let s = 0; for (const [a, b, k, p] of [[1, 2, 1, 0], [3, -1, .7, 2], [-2, 5, .5, 1], [6, 3, .35, 4], [-7, 4, .3, 3], [5, -9, .22, 5], [11, 6, .16, 1], [-9, 13, .12, 2]]) s += k * Math.sin(6.28318 * (a * u + b * v) + p + Math.sin(6.28318 * (b * u - a * v) + p) * .6); return s; };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S, v = j / S, e = 1 / S, k = 4 * (j * S + i), dx = (h(u + e, v) - h(u - e, v)) * 1.4, dy = (h(u, v + e) - h(u, v - e)) * 1.4, L = Math.hypot(dx, dy, 1); im.data[k] = 128 - 127 * dx / L; im.data[k + 1] = 128 - 127 * dy / L; im.data[k + 2] = 128 + 127 / L; im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); return K.tex(c, false);
};
K.glow = () => { const [c, x] = K.canvas(128, 128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return K.tex(c, true, false); };

// Opere dimostrative originali, dipinte dal codice (8 stili) + le immagini I-Piero già fatte.
K.PAL = [['#13315c', '#e4572e', '#f3a712', '#f0ead2', '#2e86ab'], ['#e63946', '#f1faee', '#a8dadc', '#457b9d', '#1d3557'], ['#ff7f51', '#720026', '#ce4257', '#ffd5a5', '#1b998b'], ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51'], ['#5f0f40', '#9a031e', '#fb8b24', '#e36414', '#0f4c5c'], ['#003049', '#d62828', '#f77f00', '#fcbf49', '#eae2b7']];
K.paint = (x, X, Y, S, st, seed) => {
  const r = K.rng(seed * 97 + 5), p = K.PAL[seed % K.PAL.length], pk = () => p[r() * 5 | 0]; x.save(); x.beginPath(); x.rect(X, Y, S, S); x.clip(); x.translate(X, Y); x.fillStyle = p[3]; x.fillRect(0, 0, S, S);
  if (st === 0 || st === 7) { // nastri di colore, per i murales
    for (let k = 0; k < 26; k++) { const y0 = r() * S * 1.2 - S * .1, a = S * (.08 + r() * .16), f = 1 + r() * 2, ph = r() * 6.3, th = S * (.03 + r() * .1), c = pk(); x.fillStyle = c; x.globalAlpha = .92; x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(i / 40 * S, y0 + a * Math.sin(ph + f * i / 40 * 5) + (i / 40 - .5) * S * .4 * (st ? -1 : 1)); for (let i = 40; i >= 0; i--) x.lineTo(i / 40 * S, y0 + th * (1 + .6 * Math.sin(i / 6 + ph)) + a * Math.sin(ph + f * i / 40 * 5 + .25) + (i / 40 - .5) * S * .4 * (st ? -1 : 1)); x.fill(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.stroke(); }
  } else if (st === 1) { for (let i = 0; i < 3; i++) { const c = pk(); x.shadowColor = c; x.shadowBlur = S * .06; x.fillStyle = c; x.fillRect(S * .08, S * (.07 + i * .3), S * .84, S * .25); } }
  else if (st === 2) { x.lineCap = 'round'; for (let i = 0; i < 70; i++) { x.strokeStyle = i % 4 ? pk() : '#14110f'; x.globalAlpha = .5 + r() * .5; x.lineWidth = S * (.004 + r() * .035); const a = r() * S, b = r() * S; x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a + (r() - .5) * S * .6, b + (r() - .5) * S * .6, a + (r() - .5) * S * .6, b + (r() - .5) * S * .6, a + (r() - .5) * S * .5, b + (r() - .5) * S * .5); x.stroke(); } }
  else if (st === 3) { const n = 6; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = pk(); const q = S / n; x.fillRect(i * q, j * q, q, q); x.fillStyle = pk(); x.beginPath(); if (r() < .5) x.arc(i * q + (r() < .5 ? 0 : q), j * q + (r() < .5 ? 0 : q), q, 0, 7); else x.arc(i * q + q / 2, j * q + q / 2, q * .32, 0, 7); x.save(); const c2 = new Path2D(); c2.rect(i * q, j * q, q, q); x.clip(c2); x.fill(); x.restore(); } }
  else if (st === 4) { for (let i = 9; i > 0; i--) { x.fillStyle = pk(); x.beginPath(); x.arc(S * .5 + Math.sin(i) * S * .06, S * .5, S * i * .065, 0, 7); x.fill(); } }
  else if (st === 5) { const g = x.createLinearGradient(0, 0, 0, S * .6); g.addColorStop(0, p[0]); g.addColorStop(1, p[2]); x.fillStyle = g; x.fillRect(0, 0, S, S); x.fillStyle = p[3]; x.beginPath(); x.arc(S * .65, S * .33, S * .09, 0, 7); x.fill(); for (let k = 0; k < 6; k++) { x.fillStyle = p[k % 2 ? 1 : 4]; x.globalAlpha = .75; x.beginPath(); x.moveTo(0, S); for (let i = 0; i <= 30; i++) x.lineTo(i / 30 * S, S * (.5 + k * .08) + Math.sin(i * .35 + k * 2) * S * .05 + r() * S * .012); x.lineTo(S, S); x.fill(); } }
  else { const q = S / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `hsl(${12 + r() * 38},${55 + r() * 30}%,${55 + r() * 25}%)`; x.fillRect(i * q, j * q, q, q); } x.fillStyle = 'rgba(255,240,220,.35)'; x.beginPath(); x.ellipse(S / 2, S * .48, S * .36, S * .4, 0, 0, 7); x.fill(); x.fillStyle = '#c0392b'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(S / 2 + s * S * .14, S * .42, S * .055, S * .05, 0, 0, 7); x.fill(); } x.strokeStyle = '#5b2a1c'; x.lineWidth = S * .014; x.beginPath(); x.moveTo(S * .5, S * .4); x.lineTo(S * .47, S * .6); x.lineTo(S * .52, S * .6); x.stroke(); x.fillStyle = '#7b2d1f'; x.fillRect(S * .45, S * .68, S * .05, S * .035); x.fillRect(S * .51, S * .68, S * .05, S * .035); }
  x.globalAlpha = 1; x.shadowBlur = 0; x.restore(); x.save(); x.beginPath(); x.rect(X, Y, S, S); x.clip(); const im = K.rng(seed); for (let i = 0; i < 1800; i++) { x.fillStyle = im() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)'; x.fillRect(X + im() * S, Y + im() * S, 3, 1.5); } x.restore();
};
