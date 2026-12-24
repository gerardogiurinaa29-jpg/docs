// Vernissage dal vivo: a un'ora fissata il sipario si apre, l'artista (un avatar) dà il benvenuto e accompagna tutti davanti alle opere.
// Tutto dipende solo dall'ora: chi entra nello stesso momento, da qualsiasi dispositivo, vede la stessa scena, e chi arriva tardi la trova già avviata.
// Chi è nella Lounge vede anche gli altri amici nella sala (incontri.js); il resto del pubblico è animato dal computer.
//
// Il vernissage vero si annuncia in un posto solo, la costante VERNISSAGE in idee.js: da lì vengono la pagina, l'invito, il calendario e questa sala.
// Finché VERNISSAGE è null in città non compare nulla; aprendo museo/?vernissage si vede la prova, che ricomincia ogni 10 minuti.
const INAUGURA = (() => {
  const I = { attesa: false, vicino: () => null, anima: () => { }, monta: () => { }, apri: () => { }, entra: async () => { } };
  const PROVA = { prova: true, titolo: 'Vernissage di prova', corpo: 'Female_Party_02', ogni: 10, dura: 7 }, CHIESTO = /[?&]vernissage\b/.test(location.search);
  const E = VERNISSAGE && ARTISTI.some(a => a.id === VERNISSAGE.artista) ? { ...VERNISSAGE, dura: VERNISSAGE.minuti || 60 } : CHIESTO ? PROVA : null, SEME = E && !E.prova ? Date.parse(E.inizio) / 6e4 % 1e7 | 0 : 1, visibile = !!E;
  const e0 = E || PROVA, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dolce = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };
  let H = null;

  // ---------- l'ora, uguale per tutti ----------
  let scarto = 0; const ora = () => Date.now() + scarto; // l'orologio del dispositivo può essere sbagliato: si corregge con quello del sito
  const regola = async () => { try { const a = Date.now(), r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }), d = Date.parse(r.headers.get('date')), b = Date.now(); if (d && b - a < 4000) { const s = d + 500 - (a + b) / 2; if (Math.abs(s) > 2500) scarto = s; } } catch (e) { } };
  // secondi dall'apertura: sotto zero si aspetta
  const adesso = () => { const n = ora() / 1000; if (!e0.ogni) return n - Date.parse(e0.inizio) / 1000; const c = e0.ogni * 60, t = n % c; return t < e0.dura * 60 ? t : t - c; };
  const finito = t => !e0.ogni && t >= e0.dura * 60, due = n => String(n).padStart(2, '0');
  const quando = t => { const d = new Date(ora() - t * 1000), h = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }), g = d.toDateString() === new Date(ora()).toDateString() ? 'oggi' : d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }); return `${g} alle ${h}`; };
  const manca = t => { const s = Math.ceil(-t); return s < 3600 ? `Si apre fra ${due(s / 60 | 0)}:${due(s % 60)}` : `Si apre ${quando(t)}`; };

  // ---------- le opere ----------
  const PROVE = [['Prova in rosso', '#b3261e', '#f2b134', '#2a1a1a'], ['Prova in blu', '#1f3a6e', '#8fd0e8', '#f4ead6'], ['Prova in giallo', '#f0b429', '#d9573f', '#26324a'], ['Prova grande', '#7d3f98', '#f0a53a', '#ffe9c4'], ['Prova in verde', '#2f6f6a', '#cfe3a1', '#f4f0e4'], ['Prova in rosa', '#d9799b', '#fbe3d6', '#5b2a4a'], ['Prova in nero', '#1b1a1c', '#c8953a', '#efe6d2']];
  const dipingi = ([, a, b, c], n) => { const W = 560, Hh = n === 3 ? 380 : n % 2 ? 700 : 560, q = document.createElement('canvas'), x = q.getContext('2d'), r = K.rng(n * 97 + 5); q.width = W; q.height = Hh; const g = x.createLinearGradient(0, 0, W * .6, Hh); g.addColorStop(0, a); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 7; i++) { x.globalAlpha = .28 + r() * .5; x.fillStyle = [a, b, c][i % 3]; x.beginPath(); if (n % 3 === 0) x.arc(r() * W, r() * Hh, 40 + r() * 170, 0, 7); else if (n % 3 === 1) { x.moveTo(r() * W, 0); x.lineTo(r() * W, Hh); x.lineTo(r() * W, Hh); x.lineTo(r() * W, 0); } else x.rect(r() * W * .8, r() * Hh * .8, 60 + r() * 260, 30 + r() * 240); x.fill(); }
    // le pennellate
    x.lineCap = 'round'; for (let i = 0; i < 240; i++) { x.globalAlpha = .07 + r() * .2; x.strokeStyle = [a, b, c, '#fff'][r() * 4 | 0]; x.lineWidth = 2 + r() * 12; const X = r() * W, Y = r() * Hh, A = n + r() * 1.2, L = 30 + r() * 110; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(A) * L, Y + Math.sin(A) * L, X + Math.cos(A + .7) * L * 1.5, Y + Math.sin(A + .7) * L * 1.5); x.stroke(); } x.globalAlpha = 1; return q; };
  let opere = null; const artista = () => ARTISTI.find(a => a.id === e0.artista), nome = () => e0.prova ? 'Artista di prova' : artista().n;
  const prepara = async () => { if (opere) return; const a = artista();
    if (!a) { const f = { n: nome(), o: PROVE.map((p, i) => [p[0], 'Disegno generato dal computer', i === 3 ? '150 x 100 cm' : '110 x 110 cm']) }; opere = PROVE.map((p, n) => ({ a: f, n, im: dipingi(p, n), finta: true })); return; }
    opere = (await Promise.all(a.o.map((_, n) => new Promise(ok => { const im = new Image(); im.onload = () => ok({ a, n, im }); im.onerror = () => ok(null); im.src = OPERA_HD(`${a.id}-${n}`); })))).filter(Boolean); if (!opere.length) { opere = null; throw new Error('opere'); } };

  // ---------- la scaletta ----------
  const FR = 6.5; let scene = null; // una frase resta sei secondi e mezzo
  const scaletta = () => { const L = [], n = opere.length, suo = !!e0.prova || !!e0.benvenuto, chi = suo ? nome() : 'Presentazione', aggiungi = (tipo, d, righe, i, voce) => { const da = L.length ? L[L.length - 1].a : 0; L.push({ tipo, da, a: da + d, righe: righe || [], i, chi: voce || chi, prima: tipo === 'opera' ? 3.5 : tipo === 'apre' ? 0 : 2 }); };
    aggiungi('apre', 13); const ben = e0.prova ? ['Benvenuti. Questa è una prova: al mio posto ci sarà un artista vero, con le sue parole.', 'Le opere alle pareti sono disegni di prova. Venite, le guardiamo insieme.'] : e0.benvenuto || [`Benvenuti a «${e0.titolo}», di ${nome()}.`]; aggiungi('benvenuto', 2 + ben.length * FR + 1, ben);
    opere.forEach((o, i) => { const d = o.a.o[o.n], P = e0.prova ? [`«${d[0]}». Qui l’artista racconta com’è nata l’opera.`, i % 2 ? 'Avvicinatevi pure: il colore cambia con la distanza.' : 'Restate quanto volete, poi passiamo alla prossima.'] : e0.parole && e0.parole[i]; const v = P || [`«${d[0]}». ${[d[1], d[2]].filter(Boolean).join(', ')}.`]; aggiungi('opera', 4.5 + v.length * FR, v, i, P ? nome() : 'Presentazione'); });
    aggiungi('brindisi', 24, e0.prova ? ['Grazie di essere qui. Brindiamo!', 'Ora la sala è vostra: girate con calma.'] : [`Un brindisi a ${nome()}. Ora la sala è vostra.`]); let k = 0; while (L[L.length - 1].a < e0.dura * 60) aggiungi('visita', 32, [], k++ % n); return L; };
  const scenaA = t => t < 0 || finito(t) ? null : scene.find(s => t < s.a) || scene[scene.length - 1], rigaA = (s, t) => { const j = Math.floor((t - s.da - s.prima) / FR); return t >= s.da + s.prima && s.righe[j] || ''; };

  // ---------- la sala ----------
  const ZC = 6.6, W = 12, ALTA = 5; let sala = null; // sala: ciò che si muove. ZC: dove sta il sipario
  const posti = n => { const l = Math.ceil((n - 1) / 2), L = []; for (let i = 0; i < l; i++) L.push(['sx', ZC + 3.2 + i * 3.6]); L.push(['fondo', 0]); for (let i = n - 2 - l; i >= 0; i--) L.push(['dx', ZC + 3.2 + i * 3.6]); return L; };
  const profonda = n => ZC + 3.2 + 3.6 * Math.max(1, Math.ceil((n - 1) / 2)) + .8;
  const cartello = (w, h, W2, H2) => { const [c, x] = K.canvas(W2, H2), t = K.tex(c, true, false), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); return { m, c, x, t, scritto: '' }; };
  const scrivi = (q, righe) => { const k = righe.map(r => r[0]).join('|'); if (k === q.scritto) return; q.scritto = k; const { x, c } = q; x.fillStyle = '#1a1210'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = '#c99a4b'; x.lineWidth = 6; x.strokeRect(14, 14, c.width - 28, c.height - 28); x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [t, y, s, col] of righe) { let z = s; do { x.font = `400 ${z}px Oswald, sans-serif`; z -= 3; } while (x.measureText(t).width > c.width - 90 && z > 14); x.fillStyle = col || '#f7ead0'; x.fillText(t, c.width / 2, c.height * y); } q.t.needsUpdate = true; };
  const telo = () => { const n = 72, g = new THREE.PlaneGeometry(4.15, 3.75, n, 1), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 2.075) / 4.15, f = Math.sin(u * 62) + .35 * Math.sin(u * 23), v = .52 + .3 * Math.cos(u * 62) + .1 * f; p.setX(i, u * 4.15); p.setZ(i, f * .075); c.set([.62 * v, .055 * v, .085 * v], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const tipo = () => { STANZE.tipi.vernissage = { n: e0.titolo, w: W, d: profonda(opere.length), h: ALTA, p: [0, 3.4, 'Il programma', () => I.apri()], chi: Array.from({ length: 14 }, (_, i) => [0, 3, 0]), fa: (Q, r) => {
    const S = Q.S, A = STANZE.arredi, D = S.d, L = posti(opere.length).map(([a, s]) => [a, s, 1.85, a === 'fondo' ? 3 : 2.1]); S.amb = [.36, .33, .31]; for (let z = 2.4; z < D; z += 4.2) S.luci.push({ p: [-2.6, S.h - .4, z], c: '#ffe6c0', i: 3.4 }, { p: [2.6, S.h - .4, z], c: '#ffe6c0', i: 3.4 }); GAL.fari(S, L.map(l => l.slice(0, 3)), 2.1, '#fff1d8');
    GAL.guscio(Q, '#efe4cd'); Q.pav('iSpina', 1.8, '#e9cfa8'); Q.soff('iP', 1, '#f4ecdf'); Q.sx('iP', 1, '#f1eadf'); Q.dx('iP', 1, '#f1eadf'); Q.fondo('iP', 1, '#6e1f2a');
    const l = (W - 2.2) / 2; for (const s of [-1, 1]) GAL.piastra('iP', Q.M, S, [s < 0 ? -W / 2 : 1.1, 0, .02], [1, 0, 0], [0, 1, 0], l, S.h, [0, 0, 1], 1, '#f1eadf'); GAL.piastra('iP', Q.M, S, [-1.1, 2.7, .02], [1, 0, 0], [0, 1, 0], 2.2, S.h - 2.7, [0, 0, 1], 1, '#f1eadf');
    Q.k.box('pietra', 0, S.h / 2, -.2, W + .6, S.h, .3, '#efe4cd'); Q.k.pan('iLed', 0, 1.35, .03, 2.1, 2.7, [0, 0, 1, 1], 0, '#dbe9f2'); for (const e of [-1, 0, 1]) Q.box('iLuc', e * 1.07, 1.35, .06, .08, 2.7, .08, '#5a3a22'); Q.box('iLuc', 0, 2.72, .06, 2.3, .1, .1, '#5a3a22'); Q.muro(-W / 2, W / 2, -.3, .05); Q.k.pan('insegna', 0, 3.02, .06, 1.9, .2375, CITTA.segno('USCITA'));
    // il boccascena: due quinte e la fascia con l'orologio; dietro, il sipario
    for (const s of [-1, 1]) { Q.box('iP', s * 5, S.h / 2, ZC, 2, S.h, .3, '#4d1620'); Q.box('iOro', s * 4.03, 1.86, ZC, .1, 3.72, .36, '#ffd98a'); Q.muro(s < 0 ? -W / 2 : 4, s < 0 ? -4 : W / 2, ZC - .2, ZC + .2); } Q.box('iP', 0, 4.36, ZC, 8, 1.28, .3, '#4d1620'); Q.box('iOro', 0, 3.72, ZC, 8.1, .1, .36, '#ffd98a');
    Q.box('iP', 0, .085, D / 2, 2.2, .02, D - 2, '#8a1f2b'); for (const e of [-1, 1]) Q.box('iOro', e * .98, .098, D / 2, .05, .01, D - 2.3, '#ffd98a'); GAL.lampadario(Q, 0, 3.7, ZC + 5, 1, 14); GAL.lampadario(Q, 0, 3.9, 3.2, .6, 8);
    // i calici per il brindisi
    for (const [x, z] of [[-4.7, D - 1.2], [4.7, D - 1.2], [-5, 2.2], [5, 2.2]]) { A.tondo(Q, x, z, .46, '#ffffff'); for (let i = 0; i < 6; i++) { const a = i * 1.047, X = x + Math.cos(a) * .27, Z = z + Math.sin(a) * .27; Q.cil('iRes', X, .775, Z, .035, .035, .008, '#ffffff', 12); Q.cil('iRes', X, .84, Z, .005, .005, .13, '#ffffff', 6); Q.cil('iOro', X, .95, Z, .018, .03, .12, '#ffe9b0', 12); } } for (const s of [-1, 1]) GAL.pianta(Q, s * 3.2, .8, 1.9, '#c9703f', 1);
    opere.forEach((o, i) => CHIAVE.appendi(Q, o, ...L[i]));
    // ciò che si muove
    const G = GAL.c.scene, M = Q.M, su = (m, x, y, z, ry = 0) => { m.applyMatrix4(M.clone().multiply(GAL.c.TR(x, y, z, 0, ry))); G.add(m); return m; }, mt = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), g = telo(); STANZE.basi.push(mt); mt.color.setScalar(GAL.uL.value);
    const o = new THREE.Vector3().applyMatrix4(M), teli = [-1, 1].map(s => { const t = new THREE.Mesh(g, mt); t.position.set(o.x + s * 4.05, 1.87, o.z + ZC); t.scale.x = -s; G.add(t); return t; }), tab = cartello(6.6, 1.03, 1024, 160); su(tab.m, 0, 4.36, ZC - .16, PI);
    // polvere d'oro del brindisi
    const n = 260, pg = new THREE.BufferGeometry(), pp = new Float32Array(n * 3); for (let i = 0; i < n; i++) pp.set([o.x + (r() - .5) * 10, r() * 4.6, o.z + ZC + .8 + r() * (D - ZC - 1.4)], i * 3); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); const oro = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ffd36b', size: .05, transparent: true, opacity: 0, depthWrite: false })); oro.frustumCulled = false; oro.visible = false; G.add(oro);
    sala = { o, D, teli, tab, oro, L, apre: -1, gente: null }; } }; };

  // ---------- dove sta ognuno, secondo l'ora ----------
  const opera = i => { const [a, s] = sala.L[i], x = a === 'sx' ? -W / 2 : a === 'dx' ? W / 2 : 0, z = a === 'fondo' ? sala.D : s, n = a === 'sx' ? [1, 0] : a === 'dx' ? [-1, 0] : [0, -1]; return { x, z, n }; };
  const lim = ([x, z, X, Z]) => [clamp(x, -W / 2 + .7, W / 2 - .7), z, X, Z];
  // posto di j (0 è l'artista) in una scena: x, z e il punto che guarda
  const posto = (s, j) => { const meno = j % 2 ? -1 : 1, f = Math.ceil(j / 2), CZ = ZC + 4.6;
    if (!s) return j ? lim([meno * (1.7 + (f - 1) % 3 * 1.15), 3 + (f > 3 ? 1.35 : 0) + (f % 3) * .28, 0, ZC]) : [0, CZ, 0, 0];
    if (s.tipo === 'apre' || s.tipo === 'benvenuto') return j ? (f => [meno * (.75 + (f - 1) % 4 * .95), ZC + 1.9 - (f > 4 ? 1 : 0) - .22 * ((f - 1) % 4 === 0), 0, CZ])(f) : [0, CZ, 0, 0];
    if (s.tipo === 'brindisi') { const z = (ZC + sala.D) / 2 + .4, a = (j - 1) / 13 * 6.283 + .24; return j ? [Math.sin(a) * 2.5, z + Math.cos(a) * 2.2, 0, z] : [0, z, 0, 0]; }
    if (s.tipo === 'visita' && j) { const o = opera((s.i + f) % opere.length), k = 1.7 + j % 3 * .5, l = meno * (.42 + j % 3 * .16); return lim([o.x + o.n[0] * k - o.n[1] * l, o.z + o.n[1] * k + o.n[0] * l, o.x, o.z]); }
    const o = opera(s.i), tx = -o.n[1], tz = o.n[0], c = Math.sign(tz) || 1; if (!j) { const l = o.n[1] ? 2 : 1.65; return [o.x + o.n[0] * 1 + tx * l * c, o.z + o.n[1] * 1 + tz * l * c, o.x + o.n[0] * 4, o.z + o.n[1] * 4]; } // accanto all'opera, rivolto al pubblico
    const a = (f - (j > 7 ? 3.9 : .5)) * .34 * meno, R = j > 7 ? 4 : 3; return lim([o.x + o.n[0] * Math.cos(a) * R + tx * Math.sin(a) * R, Math.max(ZC + .7, o.z + o.n[1] * Math.cos(a) * R + tz * Math.sin(a) * R), o.x, o.z]); };
  const giro = (a, b, k) => { let d = (b - a) % 6.28318; if (d > PI) d -= 6.28318; if (d < -PI) d += 6.28318; return a + d * k; };
  const muovi = (t, dt, s) => { const g = sala.gente, prec = s && scene[scene.indexOf(s) - 1] || null, pub = g.length;
    g.forEach((p, j) => { p.via = !j && !s || finito(t); if (p.via) return; const A = posto(prec, j), B = posto(s, j), l = Math.hypot(B[0] - A[0], B[1] - A[1]), v = Math.max(1.05 + j % 4 * .09, l / 7.5), rit = !s ? 0 : s.tipo === 'apre' ? (j ? 4 + j * .22 : 0) : j ? .5 + j * .13 : 0, u = !s || !prec && !j || l < .05 ? 1 : clamp((t - s.da - rit) * v / l, 0, 1);
      const x = sala.o.x + A[0] + (B[0] - A[0]) * u, z = sala.o.z + A[1] + (B[1] - A[1]) * u, va = u > 0 && u < 1, d = Math.hypot(x - p.x, z - p.z), salto = p.nuovo || d > 1.4; p.nuovo = false; p.x = x; p.z = z; p.y = 0; if (!salto) p.fase += d * (p.fd || 4.4);
      const fermo = !va, sala2 = s && (s.tipo === 'visita' || s.tipo === 'opera' && j % 3), gx = sala.o.x + (s && s.tipo === 'opera' && j && j % 3 === 0 ? posto(s, 0)[0] : B[2]), gz = sala.o.z + (s && s.tipo === 'opera' && j && j % 3 === 0 ? posto(s, 0)[1] : B[3]), socio = j && !s ? g[j + (j % 4 === 1 || j % 4 === 2 ? 2 : -2)] : null; p.duo = socio && !socio.via ? socio : undefined;
      const a = va ? Math.atan2(B[0] - A[0], B[1] - A[1]) : p.duo ? Math.atan2(p.duo.x - x, p.duo.z - z) * 1 : Math.atan2(gx - x, gz - z); p.giro = salto ? a : giro(p.giro, a, 1 - Math.exp(-dt * 5)); p.passo += ((va ? 1 : 0) - p.passo) * Math.min(1, dt * 6); if (salto) p.passo = 0;
      const o = j && s && s.i != null ? opera(s.tipo === 'visita' ? (s.i + Math.ceil(j / 2)) % opere.length : s.i) : null; p.m = fermo && sala2 && o ? [x, z, gx, gz, 9, { p: { x: gx, y: 1.85, z: gz }, n: { x: o.n[0], z: o.n[1] }, gal: 1 }] : null; p.inc += ((p.m ? 1 : 0) - p.inc) * Math.min(1, dt * 2);
      if (!j) { p.parla = fermo && !!rigaA(s, t) && s.chi === nome(); p.saluta = fermo && s.tipo === 'apre' && t > 3 || (I.saluti || 0) > performance.now(); } }); };

  // ---------- musica e applausi ----------
  let dopo = null, brano = '', battuto = ''; const suona = (n, t) => { if (brano === n || !dopo) return; const i = MUSICHE.findIndex(m => m[0] === n); if (i < 0 || brano && !SUONO.acceso) { brano = n; return; } brano = n; SUONO.suona(i); const m = SUONO.mus; if (t > 4) m.addEventListener('loadedmetadata', () => { try { if (brano === n && m.duration > 20) m.currentTime = t % (m.duration - 5); } catch (e) { } }, { once: true }); }; // chi ha spento la musica resta in silenzio
  let mani = null; const applausi = chiave => { if (battuto === chiave) return; battuto = chiave; const x = SUONI.x; if (!x || SUONI.spenti || x.state !== 'running') return;
    if (!mani) { const F = 24000, T = 5.5, b = mani = x.createBuffer(1, F * T, F), d = b.getChannelData(0); for (let i = 0; i < 420; i++) { const u = Math.random(), a = u * (T - .3), f = Math.sin(PI * Math.min(1, u * 1.15)) ** .5, n0 = a * F | 0, k = .25 + Math.random() * .3; let q = 0, p = 0; for (let j = 0; j < 900; j++) { const r = Math.random() * 2 - 1; q += (r - q) * k; p += (q - p) * .08; d[n0 + j] += (q - p) * Math.exp(-j / (90 + 130 * k)) * f * .5; } } }
    const s = x.createBufferSource(), g = x.createGain(); s.buffer = mani; g.gain.value = 1.5; s.connect(g); g.connect(SUONI.uscita); s.start(); };
  const entrato = () => { dopo = { i: SUONO.i, acceso: SUONO.acceso }; brano = ''; battuto = ''; SUONI.scena = .45; document.body.classList.add('vernissage'); };
  const uscito = () => { const d = dopo; dopo = null; SUONI.scena = 1; document.body.classList.remove('vernissage'); barra.hidden = tag.hidden = true; if (SUONO.acceso) { if (d.acceso) SUONO.suona(d.i); else SUONO.alterna(); } };

  // ---------- a ogni fotogramma ----------
  const barra = el('div'), bt = el('b'), bs = el('span'), tag = el('div', 'nomeO'); barra.id = 'vernB'; barra.setAttribute('role', 'status'); barra.setAttribute('aria-live', 'polite'); barra.hidden = tag.hidden = true; barra.append(bt, bs); tag.id = 'vernN'; tag.append(el('b'));
  const stile = el('style', '', '#vernB{position:fixed;z-index:4;left:50%;top:calc(70px + var(--st));transform:translateX(-50%);width:max-content;max-width:min(560px,calc(100vw - 24px));background:#1d1712e6;border:1px solid #f0c46c66;border-radius:14px;padding:9px 16px;text-align:center;line-height:1.35;pointer-events:none}#vernB b{display:block;color:var(--oro);font-size:14px}#vernB span{font-variant-numeric:tabular-nums}.vernissage #bussola{display:none!important}.vernissage #sugg{top:calc(168px + var(--st))!important;bottom:auto!important}#vernN{position:fixed;z-index:2;pointer-events:none}#vernF .quando{color:var(--oro);font-weight:600;font-variant-numeric:tabular-nums;margin:6px 0}#vernF{z-index:11}@media(max-width:620px){#vernB{top:calc(160px + var(--st));padding:8px 12px;font-size:15px}.vernissage #sugg{top:calc(262px + var(--st))!important}}@media(max-height:500px){#vernB{top:calc(8px + var(--st));max-width:44vw}.vernissage #sugg{top:calc(96px + var(--st))!important}}.vernissage.infilm #vernB{visibility:hidden}');
  const dentro = () => !!(sala && MONDO.interno && !MUSEO.dentro && STANZE.qui && STANZE.qui.tipo === 'vernissage' && MONDO.interno.z === STANZE.qui.zona);
  let P = null, totem = null, conta = 0;
  I.anima = dt => { if (!P) return; const t = adesso(); if (totem && !(conta++ % 20)) { totem.g.visible = !MONDO.interno; scrivi(totem.q, [['VERNISSAGE', .16, 74, '#f0c46c'], [e0.titolo, .4, 60], [e0.prova ? 'Esempio di prova' : nome(), .56, 40, '#e2d3bb'], [t < 0 ? manca(t) : finito(t) ? 'La mostra è aperta' : 'È in corso adesso', .8, 50, '#f0c46c']]); }
    if (!dentro()) { if (dopo) uscito(); return; } if (!dopo) { entrato(); sala.gente.forEach(p => p.nuovo = true); sala.apre = -1; }
    const s = scenaA(t), aperto = s || finito(t) ? dolce((finito(t) ? 9 : t - 1) / 5.5) : 0, io = H.io, lz = io.z - sala.o.z; if (sala.apre < 0) sala.apre = aperto; const vuole = aperto; sala.apre += clamp(vuole - sala.apre, -dt * .5, dt * .5); sala.teli.forEach((q, i) => q.scale.x = (i ? -1 : 1) * (1 - .86 * sala.apre));
    // a sipario chiuso si resta nel foyer
    if (sala.apre < .5) { if (lz > ZC + .5 && !I.torno) { I.torno = true; H.velo(() => { if (dentro()) { Object.assign(io, { x: sala.o.x, z: sala.o.z + 3, yaw: PI, vai: null }); } I.torno = false; }); } else if (lz > ZC - .75 && lz <= ZC + .5) { io.z = sala.o.z + ZC - .75; io.vai = null; } }
    muovi(t, dt, s); const brinda = s && s.tipo === 'brindisi', op = clamp(sala.oro.material.opacity + (brinda ? dt : -dt) * .6, 0, .9); sala.oro.material.opacity = op; sala.oro.visible = op > .01; if (sala.oro.visible) { const a = sala.oro.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (.25 + i % 7 * .05); if (y < .1) y = 4.7; a.setY(i, y); } a.needsUpdate = true; }
    suona(!s ? 'gymnopedie-1' : brinda || s.tipo === 'visita' ? 'vivaldi-allegro' : 'arabesque-1', !s ? 0 : brinda || s.tipo === 'visita' ? t - scene.find(q => q.tipo === 'brindisi').da : t); if (s && s.tipo === 'apre' && t < 8) applausi('apre' + Math.round(ora() / 6e4)); if (brinda && t - s.da < 10 && t - s.da > 2) applausi('brindisi');
    const r = s ? rigaA(s, t) : '', d = s && s.i != null && s.tipo === 'opera' ? opere[s.i].a.o[opere[s.i].n][0] : '', T = !s ? e0.titolo : r ? s.chi : e0.titolo, X = !s ? finito(t) ? 'Il vernissage è finito, la mostra resta aperta' : manca(t) : r || (s.tipo === 'apre' ? 'Si apre il sipario' : s.tipo === 'visita' ? 'Visita libera' : d || 'Fra poco'); if (bt.textContent !== T) bt.textContent = T; if (bs.textContent !== X) bs.textContent = X; barra.hidden = H.modo() !== 'cammina' || !!document.querySelector('.foglio:not([hidden])');
    scrivi(sala.tab, s ? [[e0.titolo, .36, 64], [d || 'Benvenuti', .74, 40, '#f0c46c']] : [[e0.titolo, .3, 46], [finito(t) ? 'La mostra resta aperta' : manca(t), .68, 70, '#f0c46c']]);
    const a = sala.gente[0]; tag.hidden = a.via || barra.hidden; if (!tag.hidden) { tag.firstChild.textContent = nome(); P.set(a.x, 2.1, a.z).project(H.cam); const on = P.z < 1 && Math.abs(P.x) < 1 && Math.abs(P.y) < 1; tag.style.display = on ? '' : 'none'; if (on) tag.style.transform = `translate(${(P.x + 1) / 2 * innerWidth | 0}px,${(1 - P.y) / 2 * innerHeight | 0}px) translate(-50%,-100%)`; } };
  I.vicino = () => { if (!P) return null; const io = H.io; if (!dentro()) return totem && !MONDO.interno && io.y < 1 && Math.hypot(io.x - totem.x, io.z - totem.z) < 3.4 ? ['Entra: ' + e0.titolo, () => I.apri()] : null;
    const a = sala.gente[0], D = Math.hypot(a.x - io.x, a.z - io.z), s = scenaA(adesso()); if (!a.via && D < 2.8 && s.tipo !== 'apre') return ['Saluta l’artista', () => { GENTE.io.saluta = 4; I.saluti = performance.now() + 3500; H.suggerisci(`${nome()} ti saluta`); }];
    if (e0.prova && io.z - sala.o.z > ZC) for (let i = 0; i < opere.length; i++) { const o = opera(i); if (Math.hypot(sala.o.x + o.x - io.x, sala.o.z + o.z - io.z) < 2.5) return [PROVE[i][0], () => H.suggerisci(`${PROVE[i][0]}. Disegno di prova generato dal computer`)]; }
    if (!a.via && D > 4.5 && s.tipo !== 'apre') return ['Raggiungi l’artista', () => { const s = scenaA(adesso()); if (!s) return; const [x, z] = posto(s, 0), o = s.i != null ? opera(s.i) : { n: [0, -1] }; io.vai = { x: sala.o.x + clamp(x + o.n[0] * 2.1, -W / 2 + 1, W / 2 - 1), z: sala.o.z + Math.max(ZC + 1, z + o.n[1] * 2.1) }; }]; return null; };

  // ---------- entrare ----------
  let entrando = false; I.entra = async () => { if (H.tre) { I.attesa = true; H.chiudi(); return H.tre(); } if (entrando) return; entrando = true;
    try { if (!document.body.classList.contains('dentro')) H.entra(); await prepara(); scene = scene || scaletta(); if (!STANZE.tipi.vernissage) tipo(); if (H.modo() !== 'cammina') await H.piazza(); H.chiudi(); const nuova = !sala; await VITA.entraStanza({ tipo: 'vernissage', seme: SEME, nome: e0.titolo });
      if (nuova) { const g = GENTE.tutti.filter(p => p.t === 's').slice(0, matchMedia('(pointer:coarse)').matches ? 10 : 14); GENTE.corpo(g[0], e0.corpo, e0.veste); g.forEach(p => { p.fermo = false; if (p.testa === 'aureola') p.testa = null; }); sala.gente = g; } }
    catch (e) { console.error(e); H.suggerisci('La sala non si è aperta. Controlla la connessione e riprova.'); } entrando = false; };

  // ---------- la pagina del vernissage ----------
  const f = el('section', 'foglio'); f.id = 'vernF'; f.hidden = true; f.innerHTML = '<button class="x" data-chiudi aria-label="Chiudi">×</button><h2></h2><p class="chi2"></p><p class="quando" role="status"></p><p class="t"></p><h3>Il programma</h3><ul class="elenco"><li>Si apre il sipario</li><li>Il benvenuto</li><li>Il giro delle opere, una per una</li><li>Il brindisi, poi visita libera</li></ul><div class="az"><button class="pr en"></button></div><p class="nota"></p>'; const q = s => f.querySelector(s);
  const mostra = () => { const t = adesso(); q('.quando').textContent = t < 0 ? manca(t) : finito(t) ? 'Il vernissage è finito, la mostra resta aperta' : 'È in corso adesso'; q('.en').hidden = !H.tre && typeof MONDO !== 'undefined' && dentro(); };
  I.apri = () => { if (!e0.prova) return IDEE.vernissage(); q('h2').textContent = e0.titolo; q('.chi2').textContent = e0.prova ? 'Esempio di prova: artista e opere sono inventati, e il vernissage ricomincia ogni 10 minuti.' : 'Mostra di ' + nome(); q('.t').textContent = 'Si apre alla stessa ora per tutti. Se arrivi prima aspetti nel foyer, se arrivi dopo lo trovi già cominciato.'; q('.en').textContent = H.tre ? 'Entra in 3D' : 'Entra nella sala'; q('.nota').textContent = 'L’avatar dell’artista segue un programma scritto, e il pubblico intorno è animato dal computer. Le persone vere si vedono solo fra chi è nella Lounge VIP e hanno il nome sopra la testa.'; mostra(); H.apri('#vernF'); }; q('.en').onclick = () => I.entra();
  setInterval(() => { if (H && !f.hidden) mostra(); }, 1000);

  I.monta = h => { H = h; document.head.append(stile); document.body.append(f, barra, tag); q('[data-chiudi]').onclick = h.chiudi; regola();
    if (visibile) { const b = el('button', 'sec', e0.titolo); b.id = 'pVern'; b.onclick = I.apri; $('#pReg').after(b); }
    if (h.tre) { if (e0.prova && CHIESTO && !h.caduta) I.apri(); return; }
    P = new THREE.Vector3(); if (!visibile) return; if (e0.prova) { const v = el('button', 'voce'); v.append(el('b', '', e0.titolo), el('span', '', 'Esempio di prova, ricomincia ogni 10 minuti')); v.onclick = I.apri; $('#perTe').prepend(v); }
    // la locandina in piazza
    { const q = cartello(1.5, 2.1, 512, 716), g = new THREE.Group(), leg = new THREE.MeshStandardMaterial({ color: '#8a6a32', metalness: .6, roughness: .35 }), box = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), leg); m.position.set(x, y, z); m.castShadow = true; g.add(m); }; box(1.66, 2.26, .1, 0, 1.55, 0); for (const s of [-1, 1]) box(.09, .5, .5, s * .6, .25, 0); q.m.position.set(0, 1.55, .056); g.add(q.m); const x = 5.2, z = 25.5; g.position.set(x, .06, z); g.rotation.y = Math.atan2(1 - x, 23 - z) * .5; h.scene.add(g); totem = { g, q, x, z }; }
    if (I.attesa) { I.attesa = false; I.entra(); } else if (e0.prova) I.apri(); };
  I.prova = { adesso, sposta: ms => scarto += ms, scena: () => scenaA(adesso()), get scene() { return scene; }, get sala() { return sala; }, dentro };
  return I;
})();
