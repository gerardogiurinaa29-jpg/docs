// I quartieri degli artisti: isole attorno alla stella, ispirate al carattere di quartieri veri ma con case, nomi e insegne nostri.
// Qui ci sono solo il posto, il ponte e la sagoma da lontano. Il quartiere vero sta in un file suo: si costruisce quando ci si avvicina e lascia la memoria quando ci si allontana.
const QUARTI = { lista: [], fa: {}, subito: false };
{
const TAU = Math.PI * 2, V3 = THREE.Vector3, BORDO = 212; let A = null, attivo = null, giro = 0;
QUARTI.aggiungi = q => {
  let a = q.i * TAU / 16, d = new V3(Math.sin(a), 0, Math.cos(a)), c = d.clone().multiplyScalar(q.r), z0 = BORDO - q.r; const z1 = 3 - q.R;
  // q.da = isola sorella da cui parte il ponte, al posto della stella
  if (q.da) { const t = q.da * TAU / 16, o = new V3(Math.sin(t), 0, Math.cos(t)).multiplyScalar(520), id = SORELLE.find(s => s.i === q.da).id; d = c.clone().sub(o); z0 = 146 - d.length(); d.normalize(); a = Math.atan2(d.x, d.z); (PONTI.varchi[id] = PONTI.varchi[id] || []).push([a, 3.1 / 148]); }
  // sistema locale: z cresce allontanandosi dalla città, il ponte arriva da z negativo
  Object.assign(q, { a, d, c, z0, z1, raggio: q.R, M: new THREE.Matrix4().makeRotationY(a).setPosition(c), loc: (x, z) => { x -= c.x; z -= c.z; return [x * d.z - z * d.x, x * d.x + z * d.z]; }, stato: 0 });
  q.nel = (x, z) => [c.x + x * d.z + z * d.x, c.z - x * d.x + z * d.z]; { const [x, z] = q.nel(0, z0 + 12); q.arriva = [x, z, a + Math.PI, .1]; }
  q.y = z => { const u = (z - z0 - 3) / (z1 - z0 - 6); return u <= 0 || u >= 1 ? .06 : .06 + 1.5 * Math.sin(Math.PI * u) ** 2; }; QUARTI.lista.push(q); };
const sulPonte = (q, x, z, m = 0) => Math.abs(x) < 2.35 - m && z > q.z0 - 8 && z < q.z1 + 2;
QUARTI.terra = (X, Z) => QUARTI.lista.some(q => { const [x, z] = q.loc(X, Z); return Math.hypot(x, z) < q.R - 1.2 || sulPonte(q, x, z); });
{ const altra = MONDO.terra; MONDO.terra = (x, z) => QUARTI.terra(x, z) ? false : altra(x, z); }
// il sentiero verso il ponte resta senza alberi, e il parapetto della stella si apre
QUARTI.sentiero = (X, Z, m = 0) => QUARTI.lista.some(q => { if (q.da) return false; const [x, z] = q.loc(X, Z); return Math.abs(x) < 3.4 + m && z > 188 - q.r && z < q.z0 + 6; });
{ const altri = QUADRI.sgombro; QUADRI.sgombro = (x, z) => altri(x, z) || QUARTI.sentiero(x, z, 1.5); }
QUARTI.varco = i => QUARTI.lista.some(q => q.i === i && q.r < 400);

QUARTI.crea = scene => { const { kit, B, up, TR } = GAL.c; for (const q of QUARTI.lista) {
  const k = kit(q.M), P = (x, y, z) => new V3(x, y, z).applyMatrix4(q.M), pi = '#e2d3b4', ch = '#f1e7d2', N = 18;
  GAL.zone.push({ x: q.c.x, z: q.c.z, r: q.R - .5, suolo: (x, z, y) => q.opera && q.opera.suolo ? q.opera.suolo(...q.loc(x, z), y) : .06, blocca: (X, Z, m, y) => { const [x, z] = q.loc(X, Z), r = Math.hypot(x, z); if (r > q.R - 1.4 - m * .3 && !(Math.abs(x) < 2.35 && z < 0)) return true; return q.opera ? q.opera.blocca(x, z, m, y) : z > q.z1 + 7 || Math.abs(x) > 5; }, quarto: q });
  { const zm = (q.z0 + q.z1) / 2, L = q.z1 - q.z0, [x, z] = q.nel(0, zm - .5); GAL.zone.push({ x, z, r: L / 2 + 1, suolo: (X, Z) => { const [a, b] = q.loc(X, Z); return Math.abs(a) < 3 ? q.y(b) : 0; }, blocca: (X, Z, m) => { const [a, b] = q.loc(X, Z); return b > q.z0 - 1 && Math.abs(a) > 2.3 - Math.min(m, .5) * .5 && b < q.z1; }, ponteQ: q }); }
  // sentiero, ponte ad arco ribassato, parapetti
  if (q.da) for (let z = q.z0 - 7; z < q.z0 + .1; z += 3.5) B.selciato.quad(P(-2.4, .06, z), P(2.4, .06, z), P(2.4, .06, z + 3.5), P(-2.4, .06, z + 3.5), [0, z / 7, .68, (z + 3.5) / 7], '#f1e4cc', up);
  if (!q.da) for (let z = 190 - q.r; z < q.z0; z += 5) { const e = Math.min(z + 5, q.z0); B.selciato.quad(P(-2.3, .06, z), P(2.3, .06, z), P(2.3, .06, e), P(-2.3, .06, e), [0, z / 7, .66, e / 7], '#f3e8d6', up); }
  const Q = i => q.z0 + (q.z1 - q.z0) * i / N, sotto = z => { const u = (z - q.z0) / (q.z1 - q.z0), w = u * 3 % 1; return q.y(z) - .75 - 5.5 * Math.pow(Math.abs(w * 2 - 1), 2.6); };
  for (let i = 0; i < N; i++) { const a = Q(i), e = Q(i + 1); B.selciato.quad(P(-2.4, q.y(a), a), P(2.4, q.y(a), a), P(2.4, q.y(e), e), P(-2.4, q.y(e), e), [0, a / 7, .68, e / 7], '#efe4d2', up); }
  for (const s of [-1, 1]) for (let i = 0; i < N * 3; i++) { const a = q.z0 + (q.z1 - q.z0) * i / N / 3, e = q.z0 + (q.z1 - q.z0) * (i + 1) / N / 3, fu = new V3(s, 0, 0).transformDirection(q.M), de = fu.clone().negate(); B.pietra.quad(P(s * 2.75, q.y(a) + .95, a), P(s * 2.75, q.y(e) + .95, e), P(s * 2.75, sotto(e - .001), e), P(s * 2.75, sotto(a + .001), a), null, pi, fu); B.pietra.quad(P(s * 2.4, q.y(a) + .95, a), P(s * 2.4, q.y(e) + .95, e), P(s * 2.4, q.y(e), e), P(s * 2.4, q.y(a), a), null, pi, de); B.pietra.quad(P(s * 2.32, q.y(a) + 1.02, a), P(s * 2.32, q.y(e) + 1.02, e), P(s * 2.84, q.y(e) + 1.02, e), P(s * 2.84, q.y(a) + 1.02, a), null, ch, up); B.pietra.quad(P(s * 2.32, q.y(a) + .92, a), P(s * 2.32, q.y(e) + .92, e), P(s * 2.32, q.y(e) + 1.02, e), P(s * 2.32, q.y(a) + 1.02, a), null, ch, de); if (s > 0) B.pietra.quad(P(-2.75, sotto(a + .001), a), P(2.75, sotto(a + .001), a), P(2.75, sotto(e - .001), e), P(-2.75, sotto(e - .001), e), null, '#cbb994', new V3(0, -1, 0)); }
  for (const s of [-1, 1]) { k.box('pietra', s * 2.6, .95, q.z0 - .3, 1, 2, 1, ch); k.sph('pietra', s * 2.6, 2.25, q.z0 - .3, .36, ch); }
  // l'isola: scogliera di blocchi, bordo e pavimento di base
  const n = 72, p = (r, t, y) => P(Math.sin(t) * r, y, Math.cos(t) * r); for (let j = 0; j < n; j++) { const t = j / n * TAU, e = (j + 1) / n * TAU, m = (t + e) / 2, o = p(1, m, 0).sub(q.c), u = v => [v.x / 7, v.z / 7], O = P(0, 0, 0), a = p(q.R, t, 0), b = p(q.R, e, 0); B.selciato.tri(O, a, b, u(O), u(a), u(b), K.col('#e3d8c6'), up); B.pietra.quad(p(q.R + 3.4, t, -9), p(q.R + 3.4, e, -9), p(q.R, e, .02), p(q.R, t, .02), [0, 0, 1.6, 2.2], j % 2 ? '#cdb992' : '#c6b089', o);
    if (Math.abs(m - Math.PI) * q.R < 4) continue; const w = 2 * q.R * Math.sin(TAU / n / 2) + .06, g = p(q.R - .35, m, 0), ry = q.a + m; k.box('pietra', Math.sin(m) * (q.R - .35), .5, Math.cos(m) * (q.R - .35), w, 1, .6, pi, m); k.box('pietra', Math.sin(m) * (q.R - .35), 1.05, Math.cos(m) * (q.R - .35), w, .14, .82, ch, m); }
  // la sagoma: le stesse case, senza dettagli
  const S = new THREE.Group(), bm = new K.Batch(CITTA.mat.muro), bt = new K.Batch(CITTA.mat.tetto); for (const h of q.piano().case) { const [cx, cz] = h.p.reduce((s, v) => [s[0] + v[0] / 4, s[1] + v[1] / 4], [0, 0]), y0 = P(cx, h.H + 1.6, cz), mc = P(cx, 0, cz); for (let i = 0; i < 4; i++) { const a = h.p[i], b = h.p[(i + 1) % 4], L = Math.hypot(a[0] - b[0], a[1] - b[1]), A1 = P(a[0], 0, a[1]), B1 = P(b[0], 0, b[1]), out = A1.clone().add(B1).multiplyScalar(.5).sub(mc); bm.quad(A1, B1, P(b[0], h.H, b[1]), P(a[0], h.H, a[1]), [0, 0, L / 15, h.H / 15], h.tinta, out); bt.tri(P(a[0], h.H, a[1]), P(b[0], h.H, b[1]), y0, [0, 0], [L / 4, 0], [L / 8, 1.4], K.col('#fff'), up); } }
  bm.build(S); bt.build(S); scene.add(S); q.sagoma = S; } };

QUARTI.monta = a => { A = a; };
const pezzo = n => new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/' + n + '.js' + (window.V_FILE || ''); s.onload = ok; s.onerror = () => { s.remove(); no(new Error(n)); }; document.body.append(s); });
const carica = async q => { q.stato = 1; try { if (!QUARTI.attrezzi) await pezzo('quartiere-attrezzi'); if (q.case && !QUARTI.case) await pezzo('quartiere-case'); if (!QUARTI.fa[q.id]) await pezzo(q.file); if (q.stato !== 1) return; q.lavoro = QUARTI.fa[q.id](q, A); q.stato = 2; } catch (e) { console.error(e); q.stato = 0; q.riprova = performance.now() + 8000; } };
const butta = q => { if (q.opera) q.opera.via(); else if (q.cantiere) q.cantiere.via(); q.opera = q.cantiere = q.lavoro = null; q.stato = 0; q.sagoma.visible = true; if (attivo === q) attivo = null; };
QUARTI.butta = butta;
QUARTI.anima = (t, dt, cam) => { if (!A) return; const dentro = !!MONDO.interno; for (const q of QUARTI.lista) { if (q.opera) q.opera.G.visible = !dentro; q.sagoma.visible = !dentro && q.stato !== 3; }
  if (dentro) return;
  if (!(giro++ % 10)) { let b = null, m = 1e9; for (const q of QUARTI.lista) { const d = Math.hypot(cam.position.x - q.c.x, cam.position.z - q.c.z) - q.R; if (d < m) { m = d; b = q; } if (q.stato > 1 && d > 330) butta(q); } if (b && m < 215 && b.stato === 0 && performance.now() > (b.riprova || 0) && t > 3) { for (const q of QUARTI.lista) if (q !== b && q.stato > 1) butta(q); attivo = b; carica(b); } }
  const q = attivo; if (!q) return;
  // si costruisce a piccoli passi, così chi cammina non sente scatti
  if (q.stato === 2) { const fine = performance.now() + (QUARTI.subito ? 1e9 : 6); try { let r; do r = q.lavoro.next(); while (!r.done && performance.now() < fine); if (r.done) { q.opera = r.value; q.cantiere = q.lavoro = null; q.stato = 3; q.sagoma.visible = false; A.ombra(true); } } catch (e) { console.error(e); butta(q); q.riprova = performance.now() + 60000; } }
  if (q.stato === 3 && q.opera.anima) q.opera.anima(t, dt, cam); };
QUARTI.vai = q => A.velo(() => { VITA.fuori(); A.chiudi(); A.setModo('cammina'); const [x, z, yaw, pitch] = q.arriva; Object.assign(A.io, { x, z, y: 0, yaw, pitch, vai: null }); });

// ---------- Barrio delle Lanterne: vicoli storti attorno a una piazza e a una grande sala di pietra ----------
const GO = { pianta: null };
QUARTI.aggiungi({ id: 'barrio-lanterne', nome: 'Barrio delle Lanterne', i: 5, r: 331, R: 74, h: 58, file: 'quartiere-gotico', chi: 'Quartiere degli artisti, ispirato ai vicoli gotici di Barcellona', txt: 'Vicoli stretti di pietra, archi fra una casa e l’altra, piazzette che si aprono all’improvviso. Al centro la Sala delle Ogive, con il rosone e le opere degli artisti. Quando fa buio si accendono le lanterne.',
  piano: () => { if (GO.pianta) return GO.pianta; const R = 74, r = K.rng(1376), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, wx = v => 3.1 * Math.sin(v * .055 + .8) + 1.5 * Math.sin(v * .13), wz = u => 2.8 * Math.sin(u * .06 + 2) + 1.3 * Math.sin(u * .15 + 1);
    // la griglia storta: vicino alla sala e all'ingresso torna dritta
    const storta = (u, v) => { const k = sm(12, 30, Math.hypot(Math.max(0, Math.abs(u) - 6), Math.max(0, Math.abs(v - 26) - 14))) * sm(0, 16, v + 71); return [u + wx(v) * k, v + wz(u) * k]; };
    const T = ['#dcc9a4', '#cfb891', '#e2d2b2', '#c9ad84', '#d8bf98', '#e6d9bf', '#c4a67c', '#d2b48a'], case_ = [];
    const isolato = (u0, u1, v0, v1, nu = 2, nv = 2, o = {}) => { const U = [u0], W = [v0]; for (let i = 1; i < nu; i++) U.push(u0 + (u1 - u0) * (i + (r() - .5) * .22) / nu); U.push(u1); for (let i = 1; i < nv; i++) W.push(v0 + (v1 - v0) * (i + (r() - .5) * .22) / nv); W.push(v1);
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { if (o.salta && o.salta(i, j)) { r(); r(); continue; } let p = [[U[i], W[j]], [U[i + 1], W[j]], [U[i + 1], W[j + 1]], [U[i], W[j + 1]]].map(c => storta(...c)); const cx = (p[0][0] + p[2][0]) / 2, cz = (p[0][1] + p[2][1]) / 2, d = Math.hypot(cx, cz); const H = (o.H || 11.5) + r() * 5.2 - (d > 54 ? 2.2 : 0), s = r() * 1e4 | 0; if (d > R - 11) continue; p = p.map(([x, z]) => { const l = Math.hypot(x, z); return l > R - 5.2 ? [x / l * (R - 5.2), z / l * (R - 5.2)] : [x, z]; });
        case_.push({ p, H, seme: s, tinta: T[s % 8], tipo: o.tipo || (s % 10 < 6 ? 'conci' : 'calce'), tetto: s % 7 < 4 ? 'falde' : 'terrazza', centro: [cx, cz], portico: o.portico }); } };
    for (const s of [-1, 1]) { const X = (a, b) => s < 0 ? [-b, -a] : [a, b];
      isolato(...X(2.3, 21.6), -66, -46.4, 2, 2); isolato(...X(2.3, 21.6), -42.8, -23.6, 2, 2); isolato(...X(15.5, 22.4), -20, 8.4, 1, 3, { portico: s, H: 10.5, tipo: 'conci' });
      isolato(...X(12.4, 22.4), 12, 31.4, 1, 2); isolato(...X(12.4, 22.4), 34.8, 48.6, 1, 1); isolato(...X(2.4, 22.4), 52.4, 66, 2, 1);
      isolato(...X(25.6, 45.8), -62, -46.4, 2, 1); isolato(...X(25.8, 45.8), -42.8, -23.8, 2, 2, s > 0 ? { salta: (i, j) => i === 0 && j === 1 } : {}); isolato(...X(25.8, 45.8), -20.4, 8, 2, 3, s > 0 ? {} : { salta: (i, j) => i === 1 && j === 1 }); isolato(...X(25.8, 45.8), 11.4, 31.4, 2, 2, s < 0 ? { salta: (i, j) => i === 1 && j === 0 } : {}); isolato(...X(25.8, 45.8), 34.8, 54, 2, 2);
      isolato(...X(49.2, 68), -40, -23.8, 2, 1); isolato(...X(49.2, 69), -20.4, 8, 2, 2); isolato(...X(49.2, 68), 11.4, 31.4, 2, 1); }
    return GO.pianta = { case: case_, storta, sala: { w: 8.6, z0: 13, z1: 47.5, h: 7.4 } }; } });

// ---------- pianta a isolati, per i quartieri con strade più dritte ----------
QUARTI.pianta = ({ R, seme, tinte, storta = (u, v) => [u, v], isolati, H = 14, dH = 5, terrazze = .5 }) => { const r = K.rng(seme), L = []; for (const [u0, u1, v0, v1, nu = 2, nv = 2, o = {}] of isolati) { const T = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * (i + (i && i < n ? (r() - .5) * .24 : 0)) / n), U = T(u0, u1, nu), W = T(v0, v1, nv); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const h = (o.H || H) + r() * dH, s = r() * 1e4 | 0, tt = r(); if (o.salta && o.salta(i, j)) continue; let p = [[U[i], W[j]], [U[i + 1], W[j]], [U[i + 1], W[j + 1]], [U[i], W[j + 1]]].map(c => storta(...c)); const cx = (p[0][0] + p[2][0]) / 2, cz = (p[0][1] + p[2][1]) / 2, d = Math.hypot(cx, cz); if (d > R - 11) continue; p = p.map(([x, z]) => { const l = Math.hypot(x, z); return l > R - 5.5 ? [x / l * (R - 5.5), z / l * (R - 5.5)] : [x, z]; }); L.push({ p, H: h, seme: s, tinta: tinte[(s + i * 3 + j * 5) % tinte.length], tetto: tt < terrazze ? 'terrazza' : 'falde', centro: [cx, cz], ...o.casa }); } } return L; };

// ---------- Barrio dei Colori: facciate accese, balconi di ferro, la piazza delle terrazze e il mercato delle arti ----------
const memo = f => { let v = null; return () => v || (v = f()); };
QUARTI.aggiungi({ id: 'barrio-colori', nome: 'Barrio dei Colori', i: 5, da: 6, r: 640, R: 75, h: 58, file: 'quartiere-colori', case: 1, ombra: [.45, 1.55], chi: 'Quartiere degli artisti, ispirato allo spirito libero di Chueca, a Madrid', txt: 'Case di ogni colore, balconi di ferro pieni di fiori, fili di luci da una finestra all’altra. Nella piazza ci si siede con chi si vuole. Dietro c’è il Mercato delle Arti, e di notte si accendono i neon.',
  piano: memo(() => { const T = ['#f2b09a', '#f5cf86', '#a9cfc6', '#f0b5c0', '#a3c1dd', '#f6e0ab', '#e39a86', '#c6d7ad', '#d2bcdc', '#f7ecd8', '#efc09f', '#95c1c0'], st = (u, v) => [u + 1.2 * Math.sin(v * .07) * Math.min(1, Math.max(0, (Math.abs(u) - 20) / 10)), v + 1.1 * Math.sin(u * .08 + 1) * Math.min(1, Math.max(0, (Math.abs(u) - 24) / 12))], I = []; for (const s of [-1, 1]) { const X = (a, b) => s < 0 ? [-b, -a] : [a, b]; I.push([...X(3.2, 21.5), -66, -45.6, 2, 2], [...X(3.2, 21.5), -40.6, -24.4, 2, 1], [...X(18.5, 27.6), -19.4, 13.6, 1, 3, { H: 16 }], [...X(18.5, 27.6), 18.6, 47, 1, 3], [...X(3, 27.6), 52, 67, 2, 1], [...X(26.5, 45), -62, -45.6, 2, 1], [...X(26.5, 45), -40.6, -24.4, 2, 2], [...X(32.6, 49.4), -19.4, 13.6, 2, 3], [...X(32.6, 49.4), 18.6, 36, 2, 2], [...X(32.6, 49.4), 41, 56, 2, 1], [...X(50, 66), -40.6, -24.4, 2, 1], [...X(54.4, 69), -19.4, 13.6, 1, 3], [...X(54.4, 67), 18.6, 34, 1, 2]); }
    return { case: QUARTI.pianta({ R: 75, seme: 777, tinte: T, storta: st, isolati: I, H: 13.5, dH: 5.5, terrazze: .6 }), mercato: { w: 12.6, z0: 19.5, z1: 46.5, h: 6.4 } }; }) });
}
