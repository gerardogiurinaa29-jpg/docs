// Trova il volto e la figura in una fotografia, tutto sul dispositivo di chi si fa ritrarre: nessuna immagine viene spedita.
// Esegue in JavaScript tre piccole reti di MediaPipe (Google, licenza Apache 2.0): volti, 468 punti del viso, sagoma della persona. I pesi stanno in ritratto/reti.bin.
const RETE = {};
{
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mezzo = new Float32Array(65536); for (let i = 0; i < 65536; i++) { const s = i & 32768 ? -1 : 1, e = i >> 10 & 31, f = i & 1023; mezzo[i] = s * (e ? Math.pow(2, e - 15) * (1 + f / 1024) : f * Math.pow(2, -24)); }
let reti = null;
RETE.carica = () => reti = reti || fetch('ritratto/reti.bin' + (window.V_FILE || '')).then(r => { if (!r.ok) throw new Error('reti ' + r.status); return r.arrayBuffer(); }).then(b => {
  const n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  for (const k in H) H[k].p = H[k].w.map(([da, l]) => { const q = new Uint16Array(b, 4 + n + da, l), f = new Float32Array(l); for (let i = 0; i < l; i++) f[i] = mezzo[q[i]]; return f; });
  return H;
}).catch(e => { reti = null; throw e; });

// i dati sono righe, colonne, canali
const lati = (n, k, s, same) => same ? Math.max((Math.ceil(n / s) - 1) * s + k - n, 0) >> 1 : 0;
const att = (o, a) => { if (a === 1) for (let i = 0; i < o.length; i++) { if (o[i] < 0) o[i] = 0; } else if (a === 3) for (let i = 0; i < o.length; i++) o[i] = o[i] < 0 ? 0 : o[i] > 6 ? 6 : o[i]; return o; };
const F = {
  c: (q, [A], w, b) => { // convoluzione
    const [, h, l, c] = A.s, [, H, W, C] = q.s, [, kh, kw] = q.k, s = q.p[0], pt = lati(h, kh, s, q.p[1]), pl = lati(l, kw, s, q.p[1]), a = A.d, o = new Float32Array(H * W * C), n = c - c % 4;
    for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++) { const y0 = y * s - pt, x0 = x * s - pl;
      for (let k = 0; k < C; k++, j++) { let t = b ? b[k] : 0; for (let v = 0; v < kh; v++) { const r = y0 + v; if (r < 0 || r >= h) continue; for (let u = 0; u < kw; u++) { const z = x0 + u; if (z < 0 || z >= l) continue; let i = (r * l + z) * c, m = ((k * kh + v) * kw + u) * c, e = 0; for (; e < n; e += 4, i += 4, m += 4) t += a[i] * w[m] + a[i + 1] * w[m + 1] + a[i + 2] * w[m + 2] + a[i + 3] * w[m + 3]; for (; e < c; e++) t += a[i++] * w[m++]; } } o[j] = t; } }
    return att(o, q.a); },
  d: (q, [A], w, b) => { // un filtro per canale
    const [, h, l, c] = A.s, [, H, W] = q.s, [, kh, kw] = q.k, s = q.p[0], pt = lati(h, kh, s, q.p[1]), pl = lati(l, kw, s, q.p[1]), a = A.d, o = new Float32Array(H * W * c);
    for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j += c) { const y0 = y * s - pt, x0 = x * s - pl; if (b) for (let k = 0; k < c; k++) o[j + k] = b[k]; for (let v = 0; v < kh; v++) { const r = y0 + v; if (r < 0 || r >= h) continue; for (let u = 0; u < kw; u++) { const z = x0 + u; if (z < 0 || z >= l) continue; const i = (r * l + z) * c, m = (v * kw + u) * c; for (let k = 0; k < c; k++) o[j + k] += a[i + k] * w[m + k]; } } }
    return att(o, q.a); },
  t: (q, [A], w, b) => { // ingrandisce del doppio
    const [, h, l, c] = A.s, [, H, W, C] = q.s, [, kh, kw] = q.k, a = A.d, o = new Float32Array(H * W * C);
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) for (let v = 0; v < kh; v++) for (let u = 0; u < kw; u++) for (let k = 0; k < C; k++) { let t = b ? b[k] : 0; const i = (y * l + x) * c, m = ((k * kh + v) * kw + u) * c; for (let e = 0; e < c; e++) t += a[i + e] * w[m + e]; o[((y * 2 + v) * W + x * 2 + u) * C + k] = t; }
    return o; },
  m: (q, [A]) => { const [, h, l, c] = A.s, [, H, W] = q.s, [kh, kw] = q.k, s = q.p[0], a = A.d, o = new Float32Array(H * W * c).fill(-1e9); for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j += c) for (let v = 0; v < kh; v++) for (let u = 0; u < kw; u++) { const r = y * s + v, z = x * s + u; if (r >= h || z >= l) continue; const i = (r * l + z) * c; for (let k = 0; k < c; k++) if (a[i + k] > o[j + k]) o[j + k] = a[i + k]; } return o; },
  v: (q, [A]) => { const [, h, l, c] = A.s, [, H, W] = q.s, [kh, kw] = q.k, s = q.p[0], a = A.d, o = new Float32Array(H * W * c); for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j += c) { let n = 0; for (let v = 0; v < kh; v++) for (let u = 0; u < kw; u++) { const r = y * s + v, z = x * s + u; if (r >= h || z >= l) continue; n++; const i = (r * l + z) * c; for (let k = 0; k < c; k++) o[j + k] += a[i + k]; } for (let k = 0; k < c; k++) o[j + k] /= n; } return o; },
  p: (q, [A]) => { const [, h, l, c] = A.s, [, H, W, C] = q.s, o = new Float32Array(H * W * C), [, , t, , s, , k] = q.k; for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) for (let e = 0; e < c; e++) o[((y + t) * W + x + s) * C + e + k] = A.d[(y * l + x) * c + e]; return o; },
  b: (q, [A]) => { const [, h, l, c] = A.s, [, H, W] = q.s, [ang, cen] = q.k, a = A.d, o = new Float32Array(H * W * c), g = (n, N) => ang && N > 1 ? (n - 1) / (N - 1) : n / N, gy = g(h, H), gx = g(l, W);
    for (let y = 0, j = 0; y < H; y++) { const fy = Math.max(0, cen ? (y + .5) * gy - .5 : y * gy), y0 = Math.min(h - 1, fy | 0), y1 = Math.min(h - 1, y0 + 1), v = fy - y0; for (let x = 0; x < W; x++) { const fx = Math.max(0, cen ? (x + .5) * gx - .5 : x * gx), x0 = Math.min(l - 1, fx | 0), x1 = Math.min(l - 1, x0 + 1), u = fx - x0; for (let k = 0; k < c; k++, j++) o[j] = (a[(y0 * l + x0) * c + k] * (1 - u) + a[(y0 * l + x1) * c + k] * u) * (1 - v) + (a[(y1 * l + x0) * c + k] * (1 - u) + a[(y1 * l + x1) * c + k] * u) * v; } } return o; },
  r: (q, [A], w) => { const c = A.s[3], a = A.d, o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] < 0 ? a[i] * w[i % c] : a[i]; return o; },
  R: (q, [A]) => att(A.d.slice(), 1), e: (q, [A]) => A.d, l: (q, [A]) => A.d.map(v => 1 / (1 + Math.exp(-v))), h: (q, [A]) => A.d.map(v => v * Math.min(6, Math.max(0, v + 3)) / 6),
  u: (q, I) => { const o = new Float32Array(I.reduce((s, A) => s + A.d.length, 0)); let j = 0; for (const A of I) { o.set(A.d, j); j += A.d.length; } return o; }
};
const due = f => (q, [A, B], w) => { const a = A.d, C = q.s[3], n = w || B.d, uno = n.length === 1, b = n.length === a.length, piccolo = !b && a.length < n.length, o = new Float32Array(q.s.reduce((x, y) => x * y)); for (let i = 0; i < o.length; i++) o[i] = f(piccolo ? a[i % C] : a[i], uno ? n[0] : b || piccolo ? n[i] : n[i % C]); return att(o, q.a); };
F['+'] = due((a, b) => a + b); F['*'] = due((a, b) => a * b);
// passa: quando il lavoro dura, si lascia respirare la pagina
const passa = RETE.passa = async (N, dati) => { const T = { [N.in]: { d: dati, s: [1, N.lato, N.lato, 3] } }, fine = {}; N.ops.forEach((q, i) => q.i.forEach(k => fine[k] = i)); let t = performance.now(); for (const [i, q] of N.ops.entries()) { T[q.o] = { s: q.s, d: F[q.t](q, q.i.map(k => T[k]), q.w == null ? null : N.p[q.w], q.b == null ? null : N.p[q.b]) }; for (const k of q.i) if (fine[k] === i && !N.out.includes(k)) delete T[k]; if (performance.now() - t > 40) { await new Promise(r => setTimeout(r, 0)); t = performance.now(); } } return N.out.map(k => T[k].d); };

const leggi = (c, a, b) => { const D = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data, o = new Float32Array(c.width * c.height * 3); for (let i = 0, j = 0; j < o.length; i += 4) { o[j++] = D[i] * a + b; o[j++] = D[i + 1] * a + b; o[j++] = D[i + 2] * a + b; } return o; };
const ANC = []; for (const [g, n] of [[16, 2], [8, 6]]) for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) for (let k = 0; k < n; k++) ANC.push([(x + .5) / g, (y + .5) / g]);
// un riquadro quadrato della foto: [centro x, centro y, lato, angolo] in pixel, girato e portato alla misura della rete
const riquadro = (img, [x, y, l, a = 0], n) => { let s = img, k = 1; while (l * k > n * 2.4) { const q = tela(Math.max(1, s.width >> 1), Math.max(1, s.height >> 1)); q.getContext('2d').drawImage(s, 0, 0, q.width, q.height); s = q; k /= 2; } const c = tela(n, n), X = c.getContext('2d', { willReadFrequently: true }); X.fillStyle = '#000'; X.fillRect(0, 0, n, n); X.translate(n / 2, n / 2); X.scale(n / l, n / l); X.rotate(-a); X.translate(-x, -y); X.imageSmoothingQuality = 'high'; X.drawImage(s, 0, 0, img.width, img.height); return c; };
const cerca = async (N, img, q) => { const c = riquadro(img, q, 128), [R, C] = await passa(N, leggi(c, 1 / 127.5, -1)), v = []; for (let i = 0; i < 896; i++) { const p = 1 / (1 + Math.exp(-Math.max(-80, Math.min(80, C[i])))); if (p < .55) continue; const g = k => [q[0] + (R[i * 16 + k] / 128 + ANC[i][0] - .5) * q[2], q[1] + (R[i * 16 + k + 1] / 128 + ANC[i][1] - .5) * q[2]]; v.push({ p, c: g(0), l: R[i * 16 + 2] / 128 * q[2], o: [g(4), g(6)] }); } return v; };
// il volto più grande della foto. Se da intera non si vede, si guarda più da vicino, a pezzi
RETE.trova = async img => { const N = (await RETE.carica()).trova, W = img.width, H = img.height, M = Math.max(W, H), m = Math.min(W, H); let v = await cerca(N, img, [W / 2, H / 2, M]);
  if (!v.length) for (const l of [m, m * .6]) { for (let y = l / 2; y <= H - l / 2 + 1; y += Math.max(1, Math.min(l / 2, H - l || l))) for (let x = l / 2; x <= W - l / 2 + 1; x += Math.max(1, Math.min(l / 2, W - l || l))) v.push(...await cerca(N, img, [x, y, l])); if (v.length) break; }
  if (!v.length) return null; v.sort((a, b) => b.l * b.p - a.l * a.p); return v[0]; };
// i 468 punti del viso, in pixel della foto (il terzo numero è la profondità, più piccola verso chi guarda), e quanto la rete è sicura
RETE.punti = async (img, v) => { const N = (await RETE.carica()).volto; let a = Math.atan2(v.o[1][1] - v.o[0][1], v.o[1][0] - v.o[0][0]), q = [v.c[0], v.c[1], v.l * 1.5, a], P = null, ok = 0;
  for (let giro = 0; giro < 2; giro++) { const [p, s] = await passa(N, leggi(riquadro(img, q, 192), 1 / 255, 0)), S = Math.sin(q[3]), C = Math.cos(q[3]), k = q[2] / 192; ok = s[0] < 0 || s[0] > 1 ? 1 / (1 + Math.exp(-s[0])) : s[0]; P = []; for (let i = 0; i < 468; i++) { const x = (p[i * 3] - 96) * k, y = (p[i * 3 + 1] - 96) * k; P.push([q[0] + x * C - y * S, q[1] + x * S + y * C, p[i * 3 + 2] * k]); }
    a = Math.atan2(P[263][1] - P[33][1], P[263][0] - P[33][0]); const c = Math.cos(a), z = Math.sin(a); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P) { const u = x * c + y * z, w = -x * z + y * c; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, w); y1 = Math.max(y1, w); } const u = (x0 + x1) / 2, w = (y0 + y1) / 2; q = [u * c - w * z, u * z + w * c, Math.max(x1 - x0, y1 - y0) * 1.5, a]; }
  return { p: P, ok, a }; };
// il contorno della sagoma si appoggia ai contorni veri della foto (filtro guidato)
const bordi = (m, D) => { const n = 256, r = 5, g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = (.3 * D[i * 4] + .59 * D[i * 4 + 1] + .11 * D[i * 4 + 2]) / 255; const box = a => { const o = new Float32Array(n * n), S = new Float64Array((n + 1) * (n + 1)); for (let y = 0; y < n; y++) { let t = 0; for (let x = 0; x < n; x++) { t += a[y * n + x]; S[(y + 1) * (n + 1) + x + 1] = S[y * (n + 1) + x + 1] + t; } } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(n, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(n, y + r + 1); o[y * n + x] = (S[y1 * (n + 1) + x1] - S[y0 * (n + 1) + x1] - S[y1 * (n + 1) + x0] + S[y0 * (n + 1) + x0]) / ((x1 - x0) * (y1 - y0)); } return o; };
  const G = box(g), P = box(m), GP = box(g.map((v, i) => v * m[i])), GG = box(g.map(v => v * v)), a = GP.map((v, i) => (v - G[i] * P[i]) / (GG[i] - G[i] * G[i] + .0012)), b = P.map((v, i) => v - a[i] * G[i]), A = box(a), B = box(b); return m.map((v, i) => .35 * v + .65 * (A[i] * g[i] + B[i])); };
// la sagoma: una tela bianca su trasparente, grande quanto la foto ridotta
RETE.figura = async img => { const N = (await RETE.carica()).figura, c = tela(256, 256), X = c.getContext('2d', { willReadFrequently: true }); X.imageSmoothingQuality = 'high'; let s = img; while (s.width > 600) { const q = tela(s.width >> 1, s.height >> 1); q.getContext('2d').drawImage(s, 0, 0, q.width, q.height); s = q; } X.drawImage(s, 0, 0, 256, 256); const [m0] = await passa(N, leggi(c, 1 / 255, 0)), m = bordi(m0, X.getImageData(0, 0, 256, 256).data), I = X.createImageData(256, 256); for (let i = 0; i < 65536; i++) { I.data[i * 4] = I.data[i * 4 + 1] = I.data[i * 4 + 2] = 255; I.data[i * 4 + 3] = Math.max(0, Math.min(1, (m[i] - .3) / .5)) * 255; } X.putImageData(I, 0, 0); return c; };
}
