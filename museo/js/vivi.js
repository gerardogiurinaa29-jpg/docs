// Chi ti è vicino è vivo: ogni persona ha uno scheletro proprio, ricalcolato a ogni fotogramma.
// Passi e gesti registrati da persone vere (Rocketbox, licenza MIT), piedi che restano fermi dove appoggiano, sguardo, volto, capelli e stoffe.
// Chi è lontano usa ancora i movimenti già pronti sulla scheda grafica (umani.js), che non costano nulla.
const VIVI = { pronti: false, max: 24, raggio: 260 }; // raggio: metri al quadrato
{
const NV = 32, LARGO = 80, TAU = Math.PI * 2, dati = new Float32Array(LARGO * NV * 4), tex = new THREE.DataTexture(dati, LARGO, NV, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
VIVI.dati = dati; VIVI.u = { uVivi: { value: tex } };
const { sin, cos, abs, min, max, sqrt, atan2, exp, hypot, floor, random, PI } = Math, lim = (x, a, b) => x < a ? a : x > b ? b : x, dolce = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); }, caso = (a, b) => a + (b - a) * random(), giro = d => { d %= TAU; return d > PI ? d - TAU : d < -PI ? d + TAU : d; };
let G = null, OS = null, prima = 0;
const PASSI = { m: ['passo_neutral', 'passo_neutral_01', 'passo_neutral_02', 'passo_slow_01', 'passo_slow_02', 'passo_stroll_01', 'passo_cool_01', 'passo_fast_01'], f: ['passo_neutral', 'passo_neutral_01', 'passo_neutral_02', 'passo_slow_02', 'passo_stroll_01', 'passo_cool_01', 'passo_self-assured', 'passo_fast_01'] };
// lunghezza (metri per ciclo di due passi) e velocità naturale di ogni camminata: servono anche prima che i dati arrivino
const PASSO = { m: [[1.50, 1.40], [1.21, 1.01], [1.44, 1.35], [1.20, .82], [1.12, .88], [1.09, .69], [1.33, 1.05], [1.60, 1.50]], f: [[1.60, 1.29], [1.46, 1.21], [1.63, 1.32], [1.28, .94], [1.30, .93], [1.17, .88], [1.38, 1.15], [1.58, 1.53]] };
const ANZIANI = /Male_Adult_03|Business_Male_04|Male_Adult_13/, h = (s, n) => { const x = sin(s * 437.1 + n * 91.7) * 4375.5; return x - floor(x); };
// il carattere: come cammina, quanto si muove, dove guarda, quanto sorride. Dipende da corpo ed età e resta sempre lo stesso
VIVI.carattere = (p, T) => { const s = T.C.h.s, q = p.seme = p.seme || random(), vec = ANZIANI.test(T.nome), i = vec ? (h(q, 1) < .6 ? 3 : 5) : h(q, 1) * 9 | 0, w = min(7, i), sc = (p.al || 1) * T.C.h.bacino / (s === 'f' ? .919 : .895), [L, v] = PASSO[s][w];
  p.car = { w, L: L * sc, curva: vec ? .07 + .05 * h(q, 2) : -.03 + .08 * h(q, 2), braccia: .75 + .4 * h(q, 3), fianchi: (s === 'f' ? .035 : .012) * (.4 + h(q, 4)), testa: (h(q, 5) - .5) * .07, brio: vec ? .82 : .86 + .26 * h(q, 6), curioso: h(q, 7), lieto: h(q, 8), rit: .92 + .16 * h(q, 9), largo: (h(q, 10) - .45) * .05 }; p.vel = v * sc * p.car.rit; p.fd = TAU / p.car.L; return p.car; };

VIVI.carica = async () => { try { const r = await fetch('umani/gesti.bin' + (window.V_FILE || '')); if (!r.ok || !window.DecompressionStream) return; G = UMANI.leggi(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); OS = G.h.ossa; for (const T of UMANI.tipi) prepara(T); if (K.HD < 2) VIVI.max = LEGGERA.livello ? 10 : 20; VIVI.pronti = true; for (const T of UMANI.tipi) await forme(T).catch(() => { }); } catch (e) { console.warn('vivi', e); } };
// otto espressioni per persona, più quanto ogni punto segue capelli, stoffa e occhi: una piccola tabella letta dalla scheda grafica
const forme = async T => { const r = await fetch('umani/' + T.nome + '-vivo.bin' + MATERIA.V); if (!r.ok) return; const D = UMANI.leggi(await r.arrayBuffer()), nv = T.C.q.length / 4, H = Math.ceil(nv / 128), a = new Uint8Array(1024 * H * 4); for (let i = 0; i < a.length; i += 4) { a[i] = a[i + 1] = a[i + 2] = 128; }
  D.i.forEach((v, i) => { const y = v >> 7, x = (v & 127) * 8; for (let f = 0; f < 8; f++) { const j = (y * 1024 + x + f) * 4; for (let c = 0; c < 3; c++) a[j + c] = D.d[(i * 8 + f) * 3 + c] + 128; if (f < 4) a[j + 3] = D.g[i * 4 + f]; } });
  const t = new THREE.DataTexture(a, 1024, H, THREE.RGBAFormat, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; const o = D.h.occhi, k = 255 / 127; T.u.uForme.value = t; T.u.uFq.value = D.h.sc.map(x => x * k); T.u.uOcA.value.set(o[0][0], o[0][1], o[0][2]); T.u.uOcB.value.set(o[1][0], o[1][1], o[1][2]); T.u.uFp.value = 1; };

// ---------- piccola aritmetica dei quaternioni, su tabelle piatte ----------
const mulq = (o, i, a, ia, b, ib) => { const ax = a[ia], ay = a[ia + 1], az = a[ia + 2], aw = a[ia + 3], bx = b[ib], by = b[ib + 1], bz = b[ib + 2], bw = b[ib + 3]; o[i] = aw * bx + ax * bw + ay * bz - az * by; o[i + 1] = aw * by - ax * bz + ay * bw + az * bx; o[i + 2] = aw * bz + ax * by - ay * bx + az * bw; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz; };
const ruota = (o, i, q, iq, x, y, z) => { const a = q[iq], b = q[iq + 1], c = q[iq + 2], w = q[iq + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[i] = x + w * tx + b * tz - c * ty; o[i + 1] = y + w * ty + c * tx - a * tz; o[i + 2] = z + w * tz + a * ty - b * tx; };
const X = new Float32Array(4), Y = new Float32Array(4), Z = new Float32Array(4), eul = (o, x, y, z) => { const a = sin(x / 2), b = cos(x / 2), c = sin(y / 2), d = cos(y / 2), e = sin(z / 2), f = cos(z / 2); o[0] = a * d * f + b * c * e; o[1] = b * c * f - a * d * e; o[2] = b * d * e - a * c * f; o[3] = b * d * f + a * c * e; return o; };
const verso = (o, ax, ay, az, bx, by, bz) => { const la = 1 / (hypot(ax, ay, az) || 1), lb = 1 / (hypot(bx, by, bz) || 1); ax *= la; ay *= la; az *= la; bx *= lb; by *= lb; bz *= lb; const w = 1 + ax * bx + ay * by + az * bz; if (w < 1e-5) { o[0] = 1; o[1] = o[2] = o[3] = 0; return o; } const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = 1 / hypot(x, y, z, w); o[0] = x * l; o[1] = y * l; o[2] = z * l; o[3] = w * l; return o; };
const prepara = T => { const C = T.C, nb = 25, m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), bq = new Float32Array(100), bp = new Float32Array(75), rl = new Float32Array(100), iq = new THREE.Quaternion(); for (let b = 0; b < nb; b++) { m.set(...C.inv.subarray(b * 12, b * 12 + 12), 0, 0, 0, 1).invert().decompose(p, q, s); q.toArray(bq, b * 4); p.toArray(bp, b * 3); } for (let b = 1; b < nb; b++) { const a = C.h.par[b]; q.fromArray(bq, a * 4).invert().multiply(iq.fromArray(bq, b * 4)).toArray(rl, b * 4); }
  T.vv = { bq, bp, rl, k: C.h.bacino / G.h.y[C.h.s], giu: {}, clip: G.h.c[C.h.s] }; };
// una posa di un movimento, tra due fotogrammi
const da = (T, nome, x, Q, P) => { const c = T.vv.clip[nome], n = c[1]; x = ((x % n) + n) % n; const f = floor(x), u = x - f, a = c[0] + f, b = c[0] + (f + 1) % n, nn = OS.length, q = G.q, M = G.m, mo = c[4] * nn * 4, I = 1 / 32767; for (let j = 0; j < nn; j++) { const i = (a * nn + j) * 3, k = (b * nn + j) * 3; const x = (q[i] + (q[k] - q[i]) * u) * I, y = (q[i + 1] + (q[k + 1] - q[i + 1]) * u) * I, z = (q[i + 2] + (q[k + 2] - q[i + 2]) * u) * I; X[0] = x; X[1] = y; X[2] = z; X[3] = sqrt(max(0, 1 - x * x - y * y - z * z)); mulq(Q, OS[j] * 4, M, mo + j * 4, X, 0); } const pp = G.p, k = T.vv.k / 20000; for (let c = 0; c < 3; c++) P[c] = (pp[a * 3 + c] + (pp[b * 3 + c] - pp[a * 3 + c]) * u) * k; return G.c[u < .5 ? a : b]; };
const misto = (A, PA, B, PB, k) => { for (let j = 0; j < OS.length; j++) { const i = OS[j] * 4, s = A[i] * B[i] + A[i + 1] * B[i + 1] + A[i + 2] * B[i + 2] + A[i + 3] * B[i + 3] < 0 ? -k : k, r = 1 - k, x = A[i] * r + B[i] * s, y = A[i + 1] * r + B[i + 1] * s, z = A[i + 2] * r + B[i + 2] * s, w = A[i + 3] * r + B[i + 3] * s, l = 1 / sqrt(x * x + y * y + z * z + w * w); A[i] = x * l; A[i + 1] = y * l; A[i + 2] = z * l; A[i + 3] = w * l; } for (let c = 0; c < 3; c++) PA[c] += (PB[c] - PA[c]) * k; };
const Q1 = new Float32Array(100), Q2 = new Float32Array(100), P1 = new Float32Array(3), P2 = new Float32Array(3), WQ = new Float32Array(100), WP = new Float32Array(75), NQ = new Float32Array(4), v3 = new Float32Array(3);
const osso = (C, b, wq, iw) => { const a = C.h.par[b]; ruota(v3, 0, WQ, a * 4, C.off[b * 3], C.off[b * 3 + 1], C.off[b * 3 + 2]); WP[b * 3] = WP[a * 3] + v3[0]; WP[b * 3 + 1] = WP[a * 3 + 1] + v3[1]; WP[b * 3 + 2] = WP[a * 3 + 2] + v3[2]; mulq(WQ, b * 4, wq || WQ, wq ? iw : a * 4, Q1, b * 4); };
const gira = (b, q) => { mulq(Y, 0, q, 0, WQ, b * 4); WQ.set(Y, b * 4); };
// quanto va abbassato un movimento perché la suola tocchi terra (calcolato una volta sola)
const terra = (T, nome) => { const g = T.vv.giu; if (g[nome] !== undefined) return g[nome]; const c = T.vv.clip[nome], C = T.C; let y = 9; for (let f = 0; f < c[1]; f += c[3] ? 1 : 24) { da(T, nome, f, Q1, P1); WQ.set(Q1.subarray(0, 4)); WP.set(P1); for (const b of [1, 17, 18, 19, 20, 21, 22, 23, 24]) osso(C, b); for (const b of [20, 24]) y = min(y, WP[b * 3 + 1] - T.vv.bp[b * 3 + 1]); } return g[nome] = y; };

// ---------- chi è vivo adesso ----------
const posti = new Array(NV).fill(null), nuovo = (p, T, slot) => { const s = T.C.h.s, v = p.vivo = { slot, T, a: null, b: null, k: 1, ta: 0, tb: 0, fine: 0, piede: [0, 1].map(() => ({ fisso: false, x: 0, z: 0, g: 0, ox: 0, oz: 0, og: 0, s: 1, d: .4, dax: 0, daz: 0, dag: 0, y: 0 })), nato: true, giu: 0, gp: p.giro, vg: 0, vx: 0, ty: 0, tp: 0, ey: 0, ep: 0, sx: 0, sz: 0, sy: 1.6, tg: 0, chi: null, ms: 0, my: 0, mp: 0, bt: caso(.3, 3), b0: -1, viso: new Float32Array(8), meta: new Float32Array(8), sil: 0, fr: 0, cap: [0, 0, 0], cv: [0, 0, 0], cx: 0, cy: 0, cz: 0, sto: [0, 0, 0], sv: [0, 0, 0], px: p.x, pz: p.z, vel: 0, ac: 0, sm: 0, st: 0, parla: 0, mus: s }; if (!p.car) VIVI.carattere(p, T); posti[slot] = p; return v; };
const lascia = p => { posti[p.vivo.slot] = null; p.vivo = null; };
// i più vicini prendono un posto; chi si allontana lo lascia
VIVI.scegli = (L, tipo) => { if (!VIVI.pronti) return; for (const p of posti) if (p) p.vq = false; L.sort((a, b) => (a.vd2 - (a.vivo ? 6 : 0)) - (b.vd2 - (b.vivo ? 6 : 0))); const n = min(VIVI.max, L.length, NV); for (let i = 0; i < n; i++) L[i].vq = true; for (const p of posti) if (p && (!p.vq || p.vivo.T !== tipo(p))) lascia(p); for (let i = 0; i < n; i++) if (!L[i].vivo) { const s = posti.indexOf(null); if (s < 0) break; nuovo(L[i], tipo(L[i]), s); } };

const FERMI = ['fermo_01', 'fermo_02', 'fermo_09', 'idle_breathe_03', 'fermo_04'], ASCOLTA = ['listen_neutral_01', 'listen_neutral_02', 'listen_neutral_01', 'listen_accept_01'], PARLA = ['talk_neutral_01', 'talk_neutral_02', 'talk_relaxed_01', 'talk_excited_01'], GUARDA = ['fermo_01', 'fermo_04', 'thoughtful_01', 'listen_neutral_02', 'fermo_09', 'idle_breathe_03'], VEZZI = ['idle_look_around_03', 'idle_touch_face_01', 'idle_touch_hair_01'], SEDUTI = ['sit_chair_breathe_01', 'sit_chair_fermo_01', 'sit_chair_idle_relaxed_01'], SEDUTI_PARLA = ['sit_chair_thoughtful', 'sit_chair_fermo_01'];
// chi parla con chi, e a chi tocca: i due si danno il turno
const coppia = (p, q, t) => { let c = p.dial || q.dial; if (!c || c.a !== p && c.b !== p) c = { a: p, b: q, chi: random() < .5 ? p : q, fino: t + caso(2, 6), ride: 0 }; p.dial = q.dial = c; if (t > c.fino) { const r = random(); if (r < .78) c.chi = c.chi === c.a ? c.b : c.a; c.fino = t + caso(2.2, 7.5); if (r > .86) c.ride = t + caso(1.5, 3); } return c; };
const cambia = (v, nome, sf) => { if (v.a === nome && sf) return; v.b = v.a; v.tb = v.ta; v.a = nome; const c = v.T.vv.clip[nome]; v.ta = sf ? 0 : random() * c[1]; v.k = v.b ? 0 : 1; v.sf = sf || .7; };
const uno = a => a[random() * a.length | 0];

VIVI.muovi = (t, dt, o) => { // o: { me, cam, vento, dentro }
  if (!VIVI.pronti) return; const io = o.me; for (const p of posti) if (p) try { anima(p, p.vivo, t, dt, o, io); } catch (e) { if (!VIVI.err) console.warn('vivi', VIVI.err = e); }
  tex.needsUpdate = true; prima = t; };

const anima = (p, v, t, dt, o, io) => {
  const T = v.T, C = T.C, V = T.vv, c = p.car, S = p.al || 1, cg = cos(p.giro), sg = sin(p.giro);
  // velocità vera, accelerazione, curva
  const id = dt > 1e-4 ? 1 / dt : 0, mx = p.x - v.px, mz = p.z - v.pz; if (hypot(mx, mz) > 1.5) { v.nato = true; v.a = null; } v.px = p.x; v.pz = p.z; const ve = v.nato ? 0 : hypot(mx, mz) * id, l = 1 - exp(-dt * 7), ac = v.nato ? 0 : (ve - v.vel) * id; v.vel += (ve - v.vel) * l; v.ac += (lim(ac, -4, 4) - v.ac) * (1 - exp(-dt * 5)); const vg = v.nato ? 0 : giro(p.giro - v.gp) * id; v.gp = p.giro; v.vg += (lim(vg, -4, 4) - v.vg) * l;
  const k = lim(p.passo, 0, 1), cammina = k > .45;
  // ---- che cosa sta facendo
  const socio = p.parla ? null : p.duo && !p.duo.via ? p.duo : p.capo && !p.capo.via ? p.capo : null, vicino = socio && hypot(socio.x - p.x, socio.z - p.z) < 2.2 && !cammina, dial = vicino ? coppia(p, socio, t) : null, parla = !cammina && (p.parla || dial && dial.chi === p), opera = !cammina && !dial && p.inc > .3 && p.m && p.m[4] > 2, ride = dial && t < dial.ride;
  const stato = p.saluta ? 'saluto' : ride ? 'riso' : parla ? 'parla' : dial ? 'ascolta' : opera ? 'opera' : 'fermo';
  if (!v.a || stato !== v.stato || t > v.fine) { const prec = v.stato; v.stato = stato; const L = p.siede ? parla || opera ? SEDUTI_PARLA : SEDUTI : stato === 'saluto' ? ['wave_01'] : stato === 'riso' ? ['laugh_low'] : stato === 'parla' ? PARLA : stato === 'ascolta' ? ASCOLTA : stato === 'opera' ? GUARDA : FERMI; let n = !p.siede && random() < .22 && prec === stato && (stato === 'fermo' || stato === 'opera') ? uno(VEZZI) : uno(L); if (prec === stato && n === v.a) n = uno(L); const cl = V.clip[n], corto = cl[1] < 210; cambia(v, n, corto || stato !== prec ? .55 : 0); v.fine = t + (corto ? cl[1] / cl[2] / c.brio - .5 : caso(7, 16)); }
  v.ta += dt * V.clip[v.a][2] * c.brio; v.k = min(1, v.k + dt / v.sf);
  da(T, v.a, v.ta, Q1, P1); const y0 = P1[1]; P1[1] -= terraC(T, v.a); if (v.k < 1 && v.b) { v.tb += dt * V.clip[v.b][2] * c.brio; da(T, v.b, v.tb, Q2, P2); P2[1] -= terraC(T, v.b); misto(Q1, P1, Q2, P2, 1 - dolce(v.k)); }
  let app = 3; if (k > .01) { const n = PASSI[C.h.s][c.w], cl = V.clip[n]; app = da(T, n, p.fase / TAU * cl[1], Q2, P2); P2[1] -= terraC(T, n); misto(Q1, P1, Q2, P2, dolce(k)); }
  // ---- busto: peso, respiro, inclinazione in curva e in partenza
  const re = sin(t * (1.45 + .3 * c.brio) + c.w * 2 + c.curioso * 9), fase = p.fase, kk = dolce(k), incl = lim(-v.vg * v.vel * .055, -.12, .12), avan = lim(v.ac * .022, -.09, .09);
  WQ.set(Q1.subarray(0, 4)); WP[0] = P1[0]; WP[1] = P1[1] - v.giu; WP[2] = P1[2];
  gira(0, eul(X, avan * .4, 0, incl * .7 + c.fianchi * kk * sin(fase + (C.h.s === 'f' ? PI : 0))));
  osso(C, 1); gira(1, eul(X, c.curva * .35 + avan * .4 + re * .004, v.ty * .06, incl * .2 - c.fianchi * .5 * kk * sin(fase + (C.h.s === 'f' ? PI : 0)))); osso(C, 2); gira(2, eul(X, c.curva * .4 + re * .006, v.ty * .10, 0)); osso(C, 3); gira(3, eul(X, c.curva * .4 - re * .012, v.ty * .10, 0));
  osso(C, 4); NQ.set(WQ.subarray(16, 20)); osso(C, 5);
  // ---- lo sguardo: prima gli occhi, poi la testa, un poco il busto
  const hx = p.x + (WP[15] * cg + WP[17] * sg) * S, hz = p.z + (-WP[15] * sg + WP[17] * cg) * S, hy = .06 + (p.y || 0) + (WP[16] + .07) * S;
  sguardo(p, v, c, t, o, io, { dial, socio, opera, parla, cammina, hx, hy, hz });
  X[0] = -V.bq[20]; X[1] = -V.bq[21]; X[2] = -V.bq[22]; X[3] = V.bq[23]; mulq(Y, 0, WQ, 20, X, 0); ruota(v3, 0, Y, 0, 0, 0, 1); const ny = atan2(v3[0], v3[2]), np = -Math.asin(lim(v3[1], -1, 1));
  const lx = v.sx - hx, lz = v.sz - hz, ly = v.sy - hy, my = giro(atan2(lx, lz) - p.giro), mp = -atan2(ly, hypot(lx, lz)), fuori = abs(my) > 1.9; // non si gira la testa come un gufo
  if (v.nm === undefined) { v.nm = ny; v.pm = np; } v.nm += (ny - v.nm) * (1 - exp(-dt * 2)); v.pm += (np - v.pm) * (1 - exp(-dt * 2));
  const wy = fuori ? 0 : lim(my, -1.25, 1.25) * .86 - v.nm, wp = fuori ? 0 : lim(mp, -.6, .55) * .8 - v.pm * .8; // molla smorzata
  const kt = cammina ? 26 : 34; v.wy = (v.wy || 0) + ((wy - v.ty) * kt - (v.wy || 0) * 9.5) * dt; v.wp = (v.wp || 0) + ((wp - v.tp) * kt - (v.wp || 0) * 9.5) * dt; v.ty += v.wy * dt; v.tp += v.wp * dt; if (v.nato) { v.ty = wy; v.tp = wp; v.wy = v.wp = 0; }
  gira(4, eul(X, v.tp * .3, v.ty * .28, 0)); osso(C, 5); gira(5, eul(X, v.tp * .7 - c.curva * .9, v.ty * .5, c.testa + (parla ? sin(t * 1.7 + c.w) * .02 : 0) + v.ty * -.05));
  X[0] = -V.bq[20]; X[1] = -V.bq[21]; X[2] = -V.bq[22]; X[3] = V.bq[23]; mulq(Y, 0, WQ, 20, X, 0); ruota(v3, 0, Y, 0, 0, 0, 1); const fy = atan2(v3[0], v3[2]), fp = -Math.asin(lim(v3[1], -1, 1));
  if (t > v.ms) { v.ms = t + caso(.35, 1.9); v.my = caso(-.05, .05); v.mp = caso(-.035, .035); } const oy = fuori ? v.my : lim(giro(my - fy) + v.my, -.34, .34), op = fuori ? v.mp : lim(mp - fp + v.mp, -.13, .22), ks = 1 - exp(-dt * 38); if (abs(oy - v.ey) > .3 && v.b0 < 0 && random() < .4) v.bt = 0; v.ey += (oy - v.ey) * ks; v.ep += (op - v.ep) * ks;
  for (const b of [6, 7, 8]) { Q1.set(V.rl.subarray(b * 4, b * 4 + 4), b * 4); osso(C, b); }
  // ---- braccia: partono dalle spalle, non dal collo che gira
  for (const [cl, br, av, ma, s] of ARTI) { osso(C, cl, NQ, 0); gira(cl, eul(X, 0, 0, s * (.010 * re - .008))); osso(C, br); gira(br, eul(X, 0, 0, s * (c.largo + .02 * kk))); osso(C, av); osso(C, ma); }
  // ---- gambe e piedi: chi appoggia resta dov'è
  let vuole = 0; for (let j = 0; j < 2; j++) { const a = 17 + j * 4, f = v.piede[j], g = v.piede[1 - j]; osso(C, a); osso(C, a + 1); osso(C, a + 2); osso(C, a + 3); const ix = (a + 2) * 3, X0 = WP[ix + 3], Y0 = WP[ix + 1] + v.giu, Z0 = WP[ix + 5], ax = WP[ix] - X0, az = WP[ix + 2] - Z0, /* si blocca la punta: il tallone si stacca prima, come nei passi veri */ dx = p.x + (X0 * cg + Z0 * sg) * S, dz = p.z + (-X0 * sg + Z0 * cg) * S; let x, z, y = Y0, gy; f.dbx = dx; f.dbz = dz;
    if (p.siede) { f.fisso = false; f.s = 1; f.ox = f.oz = f.og = 0; x = dx; z = dz; gy = p.giro; } else { if (v.nato) { f.fisso = true; f.s = 1; f.x = dx; f.z = dz; f.g = p.giro; f.ox = f.oz = f.og = 0; }
    if (cammina) { const tocca = (app >> j) & 1; f.s = 1; if (tocca && !f.fisso) { f.fisso = true; f.x = dx + f.ox; f.z = dz + f.oz; f.g = p.giro + f.og; } else if (f.fisso && (!tocca || hypot(f.x - dx, f.z - dz) > .22 || abs(giro(f.g - p.giro)) > .8)) { f.fisso = false; f.ox = f.x - dx; f.oz = f.z - dz; f.og = giro(f.g - p.giro); } if (f.fisso) { x = f.x; z = f.z; gy = f.g; } else { const e = exp(-dt * 9); f.ox *= e; f.oz *= e; f.og *= e; x = dx + f.ox; z = dz + f.oz; gy = p.giro + f.og; } }
    else { if (!f.fisso && f.s >= 1) { f.dax = dx + f.ox; f.daz = dz + f.oz; f.dag = p.giro + f.og; f.s = 0; f.d = .3; f.alto = .02; } const er = hypot(f.x - dx, f.z - dz) + abs(giro(f.g - p.giro)) * .22; f.er = er;
      if (f.s >= 1 && er > .085 && g.s >= 1 && (g.er || 0) <= er + .02) { f.s = 0; f.fisso = false; f.dax = f.x; f.daz = f.z; f.dag = f.g; const d = hypot(f.x - dx, f.z - dz); f.d = .34 + d * .5; f.alto = .025 + min(.045, d * .16); }
      if (f.s < 1) { f.s = min(1, f.s + dt / f.d); const e = dolce(f.s); x = f.dax + (dx - f.dax) * e; z = f.daz + (dz - f.daz) * e; gy = f.dag + giro(p.giro - f.dag) * e; y += sin(PI * f.s) * f.alto; if (f.s >= 1) { f.fisso = true; f.x = x; f.z = z; f.g = gy; } } else { x = f.x; z = f.z; gy = f.g; } f.ox = x - dx; f.oz = z - dz; f.og = giro(gy - p.giro); } }
    // dal mondo al corpo, poi anca, ginocchio e caviglia
    const rx = (x - p.x) / S, rz = (z - p.z) / S, e = giro(gy - p.giro), ce = cos(e), se = sin(e); vuole = max(vuole, gamba(a, rx * cg - rz * sg + ax * ce + az * se, y, rx * sg + rz * cg - ax * se + az * ce, v.giu)); if (abs(e) > .002) { eul(X, 0, e, 0); gira(a + 2, X); gira(a + 3, X); }
    ruota(v3, 0, WQ, (a + 2) * 4, C.off[(a + 3) * 3], C.off[(a + 3) * 3 + 1], C.off[(a + 3) * 3 + 2]); for (let i = 0; i < 3; i++) WP[(a + 3) * 3 + i] = WP[ix + i] + v3[i]; }
  v.giu += (min(.09, vuole) - v.giu) * (1 - exp(-dt * 14));
  volto(p, v, c, t, dt, { dial, parla, ride, opera, stato });
  molle(p, v, t, dt, o, hx, hy, hz, cg, sg, kk, fase);
  // ---- le matrici per la scheda grafica
  const I = C.inv, D = dati, r0 = v.slot * LARGO * 4; for (let b = 0; b < 25; b++) { const x = WQ[b * 4], y = WQ[b * 4 + 1], z = WQ[b * 4 + 2], w = WQ[b * 4 + 3], j = r0 + b * 12, i = b * 12, R = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; for (let q = 0; q < 3; q++) { const a = R[q * 3], e = R[q * 3 + 1], f = R[q * 3 + 2]; for (let s = 0; s < 4; s++) D[j + q * 4 + s] = a * I[i + s] + e * I[i + 4 + s] + f * I[i + 8 + s] + (s === 3 ? WP[b * 3 + q] : 0); } }
  const j = r0 + 300, F = v.viso; for (let i = 0; i < 8; i++) D[j + i] = F[i]; D[j + 8] = v.ey; D[j + 9] = v.ep; for (let i = 0; i < 3; i++) { D[j + 12 + i] = v.cap[i]; D[j + 16 + i] = v.sto[i]; } v.nato = false; };
const ARTI = [[9, 10, 11, 12, 1], [13, 14, 15, 16, -1]], terraC = (T, n) => { const g = T.vv.giu[n]; if (g !== undefined) return g; const a = Q1.slice(), b = P1.slice(), y = terra(T, n); Q1.set(a); P1.set(b); return y; };
// porta la caviglia nel punto voluto piegando il ginocchio; restituisce quanto dovrebbe scendere il bacino per arrivarci
const gamba = (a, x, y, z, giu) => { const A = a * 3, B = A + 3, E = A + 6, hx = WP[A], hy = WP[A + 1], hz = WP[A + 2], kx = WP[B] - hx, ky = WP[B + 1] - hy, kz = WP[B + 2] - hz, ex = WP[E] - WP[B], ey = WP[E + 1] - WP[B + 1], ez = WP[E + 2] - WP[B + 2], l1 = hypot(kx, ky, kz), l2 = hypot(ex, ey, ez), L = (l1 + l2) * .9985; let dx = x - hx, dy = y - hy, dz = z - hz, d = hypot(dx, dy, dz); const oriz = dx * dx + dz * dz, giust = hy + giu - y - sqrt(max(0, L * L * .996 - oriz)); dx /= d; dy /= d; dz /= d; d = min(L, max(.2, d)); const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), q = sqrt(max(0, l1 * l1 - u * u)), s = kx * dx + ky * dy + kz * dz; let px = kx - dx * s, py = ky - dy * s, pz = kz - dz * s; if (pz < .05) { const w = .07; px -= dx * dz * w; py -= dy * dz * w; pz += (1 - dz * dz) * w; } if (pz < .01) { const w = .02 - pz; pz += w; py -= dy * w * dz; } const m = hypot(px, py, pz) || 1; /* il ginocchio piega sempre in avanti */ const nx = dx * u + px / m * q, ny = dy * u + py / m * q, nz = dz * u + pz / m * q;
  verso(X, kx, ky, kz, nx, ny, nz); gira(a, X); verso(X, ex, ey, ez, dx * d - nx, dy * d - ny, dz * d - nz); gira(a + 1, X); WP[B] = hx + nx; WP[B + 1] = hy + ny; WP[B + 2] = hz + nz; WP[E] = hx + dx * d; WP[E + 1] = hy + dy * d; WP[E + 2] = hz + dz * d; return max(0, giust); };

// ---------- dove guarda ----------
const sguardo = (p, v, c, t, o, io, q) => {
  const testa = a => { v.sx = a.x; v.sz = a.z; v.sy = .06 + (a.y || 0) + 1.6 * (a.al || 1); }, avanti = (d, y) => { v.sx = q.hx + sin(p.giro + d) * 8; v.sz = q.hz + cos(p.giro + d) * 8; v.sy = q.hy + y; };
  if (v.chi === 'io' && io) { v.sx = io.x; v.sz = io.z; v.sy = io.y; } else if (v.chi && v.chi !== 'io') testa(v.chi);
  if (t < v.tg && v.sgS === v.stato && v.sgC === q.cammina) { if (!v.chi && q.cammina) avanti(v.sd || 0, v.sh || 0); return; } v.sgS = v.stato; v.sgC = q.cammina; v.chi = null;
  // qualcuno davanti, abbastanza vicino da notarlo; chi visita conta più degli altri
  const davanti = (x, z, D) => { const dx = x - p.x, dz = z - p.z, d = hypot(dx, dz); return d > .5 && d < D && (dx * sin(p.giro) + dz * cos(p.giro)) / d > (q.cammina ? .55 : .1); };
  if (p.parla && io) { v.chi = random() < .8 ? 'io' : null; v.tg = t + caso(1.5, 4); if (v.chi) { v.sx = io.x; v.sz = io.z; v.sy = io.y; } else avanti(caso(-.6, .6), caso(-1, .8)); return; }
  if (q.dial) { if (random() < (q.parla ? .7 : .88)) { v.chi = q.socio; testa(q.socio); v.tg = t + caso(1.4, 4.5); } else { avanti(caso(-.8, .8), caso(-1.4, .9)); v.tg = t + caso(.5, 1.3); } return; }
  if (io && davanti(io.x, io.z, 4.2) && t > (v.visto || 0) && random() < .35 + .6 * c.curioso) { v.chi = 'io'; v.sx = io.x; v.sz = io.z; v.sy = io.y; v.tg = t + caso(1.1, 2.6); v.visto = t + caso(5, 14); if (random() < .3 + .65 * c.lieto) v.sorr = t + caso(1.6, 3); return; }
  if (q.opera && random() < .9) { const e = p.m[5], l = caso(-.75, .75), n = e && e.n; v.sx = p.m[2] + (n ? n.z * l : 0); v.sz = p.m[3] - (n ? n.x * l : 0); v.sy = (e ? e.p.y : q.hy + .3) + caso(-.55, .5); v.tg = t + caso(.7, 2.8); return; }
  if (random() < .3 + .4 * c.curioso) { for (const a of posti) if (a && a !== p && davanti(a.x, a.z, 5) && random() < .5) { v.chi = a; testa(a); v.tg = t + caso(.7, 1.8); return; } }
  v.sd = q.cammina ? caso(-.22, .22) * (random() < .3 ? 3 : 1) : caso(-.8, .8); v.sh = q.cammina ? caso(-1.5, .2) : caso(-1.4, .9); avanti(v.sd, v.sh); v.tg = t + caso(1, 3.6); };

// ---------- il volto: palpebre, sorriso, sopracciglia, bocca che parla ----------
// 0 palpebre, 1 sorriso, 2 sopracciglia su, 3 sopracciglia strette, 4 A, 5 O, 6 E, 7 labbra chiuse
const volto = (p, v, c, t, dt, q) => { const F = v.viso, M = v.meta;
  if (v.b0 < 0) { v.bt -= dt; if (v.bt <= 0) { v.b0 = 0; v.bt = random() < .12 ? .12 : caso(1.6, 5.8) * (q.opera ? 1.25 : 1); } } let b = 0; if (v.b0 >= 0) { v.b0 += dt; b = v.b0 < .07 ? v.b0 / .07 : v.b0 < .10 ? 1 : 1 - dolce((v.b0 - .10) / .13); if (v.b0 > .23) { v.b0 = -1; b = 0; } } F[0] = min(1, max(b, lim(v.ep * .75, -.05, .32) + .12));
  const sorr = t < (v.sorr || 0) ? .75 : 0; M[1] = q.ride ? 1 : max(sorr, (q.dial ? .16 + .22 * c.lieto : .02 + .16 * c.lieto) + .1 * sin(t * .23 + c.w * 3) * c.lieto); if (p.parla) M[1] = .3;
  if (t > v.fr) { v.fr = t + caso(.9, 3.2); M[2] = random() < (q.parla ? .5 : .2) ? caso(.25, .8) : 0; M[3] = random() < (q.opera ? .35 : .12) ? caso(.2, .6) : 0; }
  if (q.parla) { if (t > v.sil) { const r = random(); M[4] = M[5] = M[6] = M[7] = 0; if (r < .1) { v.sil = t + caso(.22, .6); } else { const f = caso(.45, 1), s = caso(.085, .17); if (r < .24) M[7] = .9; else if (r < .55) M[4] = f * .55; else if (r < .78) M[6] = f * .85; else M[5] = f * .7; v.sil = t + s; } } } else { M[4] = q.ride ? .28 + .14 * sin(t * 17) : 0; M[5] = M[6] = M[7] = 0; }
  for (let i = 1; i < 8; i++) F[i] += (M[i] - F[i]) * (1 - exp(-dt * (i > 3 ? 17 : i > 1 ? 9 : 4.5))); };

// ---------- capelli e stoffe: restano indietro, oscillano, sentono il vento ----------
const molle = (p, v, t, dt, o, hx, hy, hz, cg, sg, kk, fase) => { const dentro = p.in || p.t === 'm' || o.dentro, w = dentro ? .0 : (.35 + .65 * (o.vento || 0)) * (.55 + .45 * sin(t * .7 + p.x * .21) * sin(t * .31 + p.z * .17)), wx = w * (.7 + .5 * sin(t * 2.3 + p.x)), wz = w * (.5 * sin(t * 1.9 + p.z * .8)), n = max(1, Math.ceil(dt / .017)), d = dt / n;
  if (v.nato) { v.cx = hx; v.cy = hy; v.cz = hz; v.cvx = v.cvy = v.cvz = 0; } const id = dt > 1e-4 ? 1 / dt : 0, vx = (hx - v.cx) * id, vy = (hy - v.cy) * id, vz = (hz - v.cz) * id, l = 1 - exp(-dt * 25), nx = v.cvx + (vx - v.cvx) * l, ny = v.cvy + (vy - v.cvy) * l, nz = v.cvz + (vz - v.cvz) * l, ax = lim((nx - v.cvx) * id, -14, 14), ay = lim((ny - v.cvy) * id, -14, 14), az = lim((nz - v.cvz) * id, -14, 14); v.cx = hx; v.cy = hy; v.cz = hz; v.cvx = nx; v.cvy = ny; v.cvz = nz;
  // forze nel verso del corpo: resistenza dell'aria, inerzia, rotazione della testa, vento
  const fx = -ax * .9 - nx * 1.6 + wx * 2.6, fy = -ay * .8, fz = -az * .9 - nz * 1.6 + wz * 2.6, F = [fx * cg - fz * sg - (v.wy || 0) * 1.4 - v.vg * .5, fy, fx * sg + fz * cg], f2 = -v.vg * .35;
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { v.cv[c] += (F[c] - v.cap[c] * 95 - v.cv[c] * 6.5) * d; v.cap[c] = lim(v.cap[c] + v.cv[c] * d, -.075, .075); const g = c === 1 ? 0 : c === 0 ? F[0] * .8 + f2 + sin(fase) * 1.5 * kk : F[2] * .8 + sin(fase * 2 + 1) * 1.1 * kk; v.sv[c] += (g - v.sto[c] * 60 - v.sv[c] * 6) * d; v.sto[c] = lim(v.sto[c] + v.sv[c] * d, -.07, .07); } };

// la testa di chi è vivo, per cappelli e aureole
VIVI.testa = (p, e) => { if (!p.vivo) return false; const j = p.vivo.slot * LARGO * 4 + 60; for (let i = 0; i < 3; i++) for (let c = 0; c < 4; c++) e[c * 4 + i] = dati[j + i * 4 + c]; return true; };
VIVI.lista = posti;
}
