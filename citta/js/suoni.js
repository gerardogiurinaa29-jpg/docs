// I suoni della città: cambiano con il luogo, l'ora, il tempo e ciò che ti sta vicino. Ogni suono arriva dalla sua direzione e si attenua con la distanza.
// Quasi tutto è generato qui, al momento. Le poche registrazioni stanno in suoni/ (crediti in fondo e in suoni/LICENZA.txt) e si caricano solo quando servono.
// Un quadro nuovo può portare la sua atmosfera: QUADRI.aggiungi({ ..., suoni: { strati: { vento: .3 }, eventi: [['uccellino', 2, 6, .5]], suolo: 'erba', eco: 0 } }).
// Chi suona una musica sua (uno spettacolo, un cabaret) mette SUONI.scena = .3 all'inizio e SUONI.scena = 1 alla fine: l'ambiente si abbassa e poi torna.
const SUONI = { regia: null, pronti: false, scena: 1, spenti: false };
{
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, caso = (a, b) => a + Math.random() * (b - a), scegli = a => a[Math.random() * a.length | 0];
const CHIAVE = 'ipiero-suoni', conf = Object.assign({ spenti: false, vol: 80, passi: 'avatar' }, (() => { try { return JSON.parse(localStorage.getItem(CHIAVE)); } catch (e) { return null; } })()), salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(conf)); } catch (e) { } };
let x = null, uscita, eco, muto = null; // x: il motore audio del telefono o del computer

// ---------- suoni disegnati con i numeri ----------
const FR = 24000;
// suona(d, i): valore al secondo d. Il risultato si calcola una volta sola e poi si riusa
const disegna = (dur, f, hz = FR) => { const b = x.createBuffer(1, Math.round(dur * hz), hz), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f(i / hz, i); return b; };
const rum = () => Math.random() * 2 - 1;
// rumore filtrato: taglio basso (lo) e alto (hi), in Hz
const banda = (lo, hi, hz = FR) => { const a = 1 - Math.exp(-TAU * hi / hz), b = 1 - Math.exp(-TAU * lo / hz); let p = 0, q = 0, r = 0; return () => { p += (rum() - p) * a; q += (p - q) * a; r += (q - r) * b; return q - r; }; };
const modi = (L, d) => { let s = 0; for (const [f, v, t] of L) s += v * Math.sin(TAU * f * d) * Math.exp(-d / t); return s; };
const colpo = (L, lo, hi, vr, tr, dur = .22, hz = 44100) => k => { const n = banda(lo, hi, hz), M = L.map(([f, v, t]) => [f * k, v, t]); return disegna(dur, d => (modi(M, d) + n() * vr * Math.exp(-d / tr)) * Math.min(1, d * 2500), hz); };
const verso = (dur, note) => disegna(dur, (() => { let fase = 0; return d => { let s = 0; for (const [a, l, f0, f1, v, vib = 0, pro = 0] of note) { const u = (d - a) / l; if (u < 0 || u > 1) continue; fase += TAU * (f0 + (f1 - f0) * u + pro * Math.sin(TAU * vib * d)) / FR; s += v * Math.sin(Math.PI * u) ** .6 * (Math.sin(fase) + .12 * Math.sin(fase * 2)); } return s; }; })());
const accordo = L => disegna(8, d => L.reduce((s, [f, v, m]) => s + v * Math.sin(TAU * Math.round(f * 8) / 8 * d) * (.62 + .38 * Math.sin(TAU * d * m / 8 + f)), 0), 12000);

const FATTI = {
  // passi: [variante] una serie di altezze diverse, così non si ripetono
  tacco: colpo([[1750, .3, .011], [2850, .22, .008], [4300, .12, .005], [330, .4, .018]], 1500, 9000, .5, .004), punta: colpo([[900, .1, .012], [240, .22, .02]], 500, 4500, .4, .012),
  scarpa: colpo([[105, .5, .03], [215, .25, .02]], 250, 2600, 1.1, .024), legno: colpo([[125, .55, .05], [235, .34, .04], [430, .16, .025]], 300, 2400, .5, .014), vetro: colpo([[2150, .1, .07], [3420, .07, .05], [5100, .04, .04], [260, .3, .03]], 900, 6000, .35, .008),
  erba: k => { const n = banda(1500 * k, 6500, 44100); return disegna(.24, d => n() * .55 * Math.sin(Math.PI * clamp(d / .23, 0, 1)) ** 1.4 * (.45 + .55 * Math.abs(Math.sin(d * 190 * k + Math.sin(d * 77)))), 44100); },
  schizzo: k => { const n = banda(700, 5200); return disegna(.34, d => n() * .75 * Math.exp(-d / .06) * Math.min(1, d * 200) + .16 * Math.sin(TAU * (520 * k + 1500 * d) * d) * Math.exp(-((d - .1) ** 2) / .0012)); },
  // zoccoli: il «clop» cavo sulla pietra
  zoccolo: colpo([[720, .62, .022], [1130, .4, .016], [1790, .2, .009], [190, .4, .03]], 700, 5000, .35, .005), zolla: colpo([[92, .6, .045], [170, .2, .03]], 120, 900, .7, .03),
  tonfo: k => { const n = banda(40, 420); return disegna(.6, d => .85 * Math.sin(TAU * (66 * k * d - 30 * d * d)) * Math.exp(-d / .13) + n() * .7 * Math.exp(-d / .08)); },
  giunto: colpo([[420, .3, .02], [980, .22, .012]], 500, 4000, .5, .008),
  remata: k => { const n = banda(350, 3800 * k); return disegna(1.1, d => n() * (.9 * Math.exp(-(((d - .16) / .1) ** 2)) + .42 * Math.exp(-(((d - .55) / .24) ** 2))) + (d > .7 && Math.random() < .0016 ? .3 : 0)); },
  sbuffo: k => { const n = banda(130, 1500 * k); return disegna(.5, d => n() * 1.5 * Math.min(1, d * 60) * Math.exp(-d / .11)); },
  fischio: () => { const n = banda(500, 3000); return disegna(2.4, d => { const v = Math.min(1, d * 7) * sm(2.4, 1.9, d); return v * (.17 * (Math.sin(TAU * 311 * d) + Math.sin(TAU * 392 * d) + .8 * Math.sin(TAU * 466 * d) + .3 * Math.sin(TAU * 622 * d)) + n() * .16); }); },
  clacson: () => disegna(.42, d => { const u = d < .16 || d > .23 ? 1 : 0; return u * .16 * (Math.sign(Math.sin(TAU * 415 * d)) * .6 + Math.sin(TAU * 523 * d) + Math.sin(TAU * 1046 * d) * .5) * sm(.42, .38, d); }),
  bramito: () => { const n = banda(120, 1300); let f = 0; return disegna(1.7, d => { const u = d / 1.7; f += TAU * (125 + 70 * Math.sin(Math.PI * u) + 9 * Math.sin(d * 43)) / FR; return Math.sin(Math.PI * u) ** .7 * (.26 * Math.sin(f) + .2 * Math.sin(f * 2) + .14 * Math.sin(f * 3) + .09 * Math.sin(f * 5) + n() * .4) * (.7 + .3 * Math.sin(d * 61)); }); },
  scintilla: k => disegna(.9, d => modi([[2349 * k, .1, .3], [3520 * k, .07, .22], [5274 * k, .04, .15]], d)),
  // aria
  frullo: k => { const n = banda(260, 2600); return disegna(1.3, d => { const u = d / 1.3; return n() * 1.7 * Math.max(0, Math.sin(TAU * (12.5 * k * d - 1.6 * d * d))) ** 2.2 * Math.min(1, u * 12) * (1 - u) ** 1.3; }); },
  ala: k => { const n = banda(90, 1300 * k); return disegna(.42, d => n() * 1.9 * Math.sin(Math.PI * clamp(d / .4, 0, 1)) ** 2.4); },
  uccellino: () => { const t = Math.random(), N = []; if (t < .34) { const f = caso(3300, 4600), n = 3 + Math.random() * 5 | 0; for (let i = 0; i < n; i++) N.push([i * .13, .09, f * caso(.95, 1.08), f * caso(.72, .86), .28]); } else if (t < .67) { const f = caso(2300, 3100); N.push([0, .3, f, f * 1.12, .24], [.36, .16, f * 1.3, f * 1.18, .24], [.56, .5, f * 1.05, f * .98, .22, 26, 210]); } else { const f = caso(4200, 5600); N.push([0, .75, f, f * .9, .15, 21, 620], [.82, .12, f * .7, f, .2]); } return verso(1.35, N); },
  tuba: k => { const n = banda(120, 500); return disegna(1.9, d => { let s = 0; for (const [a, l, f] of [[0, .32, 390], [.4, .78, 440], [1.28, .5, 385]]) { const u = (d - a) / l; if (u > 0 && u < 1) s += Math.sin(Math.PI * u) ** .8 * (.27 * Math.sin(TAU * f * k * (d + .004 * Math.sin(d * 19))) + n() * .16) * (.8 + .2 * Math.sin(TAU * 21 * d)); } return s; }); },
  gufo: () => verso(2.6, [[0, .34, 345, 338, .3], [.62, .13, 338, 350, .2], [.82, .13, 345, 350, .22], [1.05, .95, 352, 318, .32, 7, 5]]),
  rana: k => disegna(.62, d => { const u = d / .3 % 1, on = d < .6 ? 1 : 0; return on * Math.sin(Math.PI * u) ** .6 * .24 * (Math.sin(TAU * 610 * k * d) + .7 * Math.sin(TAU * 1220 * k * d)) * (.5 + .5 * Math.sign(Math.sin(TAU * 46 * d))); }),
  tuono: () => { const n = banda(24, 170), m = banda(60, 900); return disegna(5, d => (n() * 5.5 * (.55 + .45 * Math.sin(d * 5.3 + 1.4 * Math.sin(d * 2.1))) + m() * .5 * Math.exp(-d / .5)) * Math.min(1, d * 4) * Math.exp(-d / 1.5), 12000); },
  ondata: () => { const n = banda(70, 1900); return disegna(5.5, d => n() * 1.5 * (sm(0, 2.2, d) * sm(5.5, 2.3, d)) ** 1.5); },
  campana: () => { const f = 196; return disegna(6, d => modi([[f * .5, .16, 3.4], [f, .2, 2.4], [f * 1.19, .15, 1.7], [f * 1.5, .1, 1.3], [f * 2, .17, 1.2], [f * 2.52, .07, .7], [f * 3.01, .07, .5], [f * 4.1, .05, .3], [f * 5.43, .03, .16]], d) * Math.min(1, d * 500) * sm(6, 5, d)); },
  corda: k => { const N = Math.round(FR / (110 * k)), b = Float32Array.from({ length: N }, rum); let i = 0; return disegna(2.6, d => { const j = (i + 1) % N, v = b[i]; b[i] = .4985 * (b[i] + b[j]); i = j; return v * .4 * sm(2.6, 1.8, d); }); },
  cigolio: k => { let f = 0; return disegna(.5, d => { const u = d / .5; f += TAU * (740 * k + 180 * Math.sin(u * 5) + 40 * rum()) / FR; return .07 * Math.sin(Math.PI * u) * (Math.sin(f) + .6 * Math.sin(f * 2) + .4 * Math.sin(f * 3)); }); },
  // tappeti continui
  pioggia: () => { const n = banda(500, 7500), g = banda(90, 700); return disegna(4, () => n() * .4 + g() * .5 + (Math.random() < .0011 ? rum() * .55 : 0)); },
  vento: () => { const n = banda(70, 750); return disegna(6, () => n() * 1.6); },
  rullio: () => { const n = banda(60, 2200); return disegna(3, d => n() * 1.3 * (.8 + .2 * Math.sin(TAU * 7 * d)) + (Math.random() < .0016 ? rum() * .5 : 0)); },
  fuoco: () => { const n = banda(60, 420); let c = 0; return disegna(4, () => { if (Math.random() < .0009) c = caso(.3, .9); c *= .985; return n() * 1.3 + rum() * c * .7; }); },
  notte: () => accordo([[73.4, .16, 1], [110, .13, 2], [164.8, .09, 3], [220, .05, 2], [329.6, .03, 5]]), inferi: () => accordo([[41.2, .26, 1], [58.3, .2, 2], [61.7, .16, 3], [87.3, .07, 5], [123.5, .03, 7]]), incanto: () => accordo([[82.4, .15, 1], [116.5, .11, 3], [155.6, .08, 2], [233.1, .05, 5], [311.1, .03, 4]])
};
const REG = { voci: 14, uccelli: 22, onde: 22, acqua: 10, grilli: 12, sciabordio: 14, gabbiano: 0, nitrito: 0, barrito: 0, voci2: 22, '../musica/can-can': 70 }; // registrazioni: secondi dell'anello, 0 se suonano una volta sola
const RISATE = { donna: ['donna', 'donna2', 'ragazza'], uomo: ['uomo', 'uomo', 'uomini'], bimbo: ['bimbo', 'bimba'], tanti: ['ragazzi', 'ragazzi2', 'gruppo', 'uomini'] }; for (const k in RISATE) RISATE[k] = RISATE[k].map(n => (REG['risa-' + n] = 0, 'risa-' + n));
// le case da cui esce la musica: p = palazzo sulla piazza, v = via (si sceglie la facciata più vicina a metà strada)
const CASE = [['funiculi', 'p', 1], ['charleston', 'p', 6], ['jazzin-babies', 'p', 11], ['reginella', 'v', 1], ['lagrima', 'v', 3], ['the-entertainer', 'v', 5], ['nini', 'v', 7], ['chiaro-di-luna', 'v', 9], ['la-danza', 'v', 11], ['reginella', 'v', 13], ['the-entertainer', 'v', 15]]; for (const c of CASE) REG['casa-' + c[0]] = 36;
const VARIE = { tacco: 5, punta: 3, scarpa: 5, legno: 4, vetro: 4, erba: 4, schizzo: 3, zoccolo: 5, zolla: 3, tonfo: 3, giunto: 3, remata: 3, sbuffo: 2, frullo: 3, ala: 3, uccellino: 7, tuba: 2, rana: 3, corda: 6, scintilla: 4, cigolio: 2 }, TONI = [1, 1.06, .94, 1.12, .9, 1.19, .84];
const pronti = {}, usati = {}, attesa = {};
const suonoDi = n => { // restituisce il suono se c'è già; se è una registrazione, la chiede e intanto tace
  usati[n] = x.currentTime; if (n in REG) { if (!pronti[n] && !attesa[n]) attesa[n] = fetch('suoni/' + n + '.mp3' + (window.V_FILE || '')).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => x.decodeAudioData(b, ok, no))).then(b => { pronti[n] = b; attesa[n] = null; }).catch(() => { setTimeout(() => attesa[n] = null, 15000); }); return pronti[n]; }
  const q = VARIE[n] || 1, i = Math.random() * q | 0, L = pronti[n] = pronti[n] || []; return L[i] || (L[i] = FATTI[n](TONI[i])); };

// ---------- chi ascolta ----------
const io = { x: 0, y: 0, z: 0, rx: 1, rz: 0, fx: 0, fz: -1 };
const dove = (X, Z) => { const dx = X - io.x, dz = Z - io.z, d = Math.hypot(dx, dz) || .001; return { d, pan: clamp((dx * io.rx + dz * io.rz) / d, -1, 1) * .85 * Math.min(1, d / 2.5), dietro: (dx * io.fx + dz * io.fz) / d < -.35 }; };
const lontano = (d, r, max) => d > max ? 0 : 1 / (1 + (d / r) ** 2) * sm(max, max * .6, d);
const pannello = () => x.createStereoPanner ? x.createStereoPanner() : null;

// un suono breve. o: { pan, tono, hz (taglio), eco, x, z, r, max }
const uno = (n, v, o = {}) => { if (!x || x.state !== 'running' || v < .004) return; let pan = o.pan || 0, hz = o.hz || 0; if (o.x !== undefined) { const p = dove(o.x, o.z); v *= lontano(p.d, o.r || 8, o.max || 60); pan = p.pan; if (p.dietro) hz = Math.min(hz || 9e3, 2600); if (v < .004) return; } const b = suonoDi(n); if (!b) return;
  const s = x.createBufferSource(), g = x.createGain(); s.buffer = b; s.playbackRate.value = o.tono || 1; g.gain.value = v; let u = s; if (hz) { const f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hz; u.connect(f); u = f; } u.connect(g); u = g; const p = pan && pannello(); if (p) { p.pan.value = pan; u.connect(p); u = p; } u.connect(uscita); if (o.eco) { const e = x.createGain(); e.gain.value = o.eco; u.connect(e); e.connect(eco); } s.start(x.currentTime + (o.fra || 0)); };

// un tappeto continuo: nasce quando si sente, si ferma quando tace
const tappeti = {};
const tappeto = (id, v, o = {}) => { let T = tappeti[id]; const n = o.da || id; if (v < .004) { if (T && T.v) { T.v = 0; T.g.gain.setTargetAtTime(0, x.currentTime, o.lento || .5); T.fine = x.currentTime + 6; } return; }
  if (!T) { const b = suonoDi(n); if (!b) return; T = tappeti[id] = { s: x.createBufferSource(), f: x.createBiquadFilter(), g: x.createGain(), p: pannello() }; T.s.buffer = b; T.s.loop = true; if (REG[n]) { T.s.loopStart = .12; T.s.loopEnd = .12 + REG[n]; } T.f.type = 'lowpass'; T.f.frequency.value = o.hz || 16000; T.g.gain.value = 0; T.s.connect(T.f); T.f.connect(T.g); if (o.eco) { const e = x.createGain(); e.gain.value = o.eco; T.g.connect(e); e.connect(eco); } if (T.p) { T.g.connect(T.p); T.p.connect(uscita); } else T.g.connect(uscita); T.s.start(0, Math.random() * b.duration * .8); }
  usati[n] = x.currentTime; T.n = n; T.v = v; T.fine = 0; const q = x.currentTime, k = o.lento || .35; T.g.gain.setTargetAtTime(v, q, k); T.f.frequency.setTargetAtTime(o.hz || 16000, q, k); if (T.p) T.p.pan.setTargetAtTime(o.pan || 0, q, k); T.s.playbackRate.setTargetAtTime(o.tono || 1, q, k); };
const pulisci = () => { const q = x.currentTime; for (const id in tappeti) { const T = tappeti[id]; if (T.fine && q > T.fine) { T.s.stop(); (T.p || T.g).disconnect(); delete tappeti[id]; } } for (const n in usati) if (REG[n] !== undefined && pronti[n] && q - usati[n] > 100 && !Object.values(tappeti).some(T => T.n === n)) delete pronti[n]; };

// il motorino e i robot: un motore vero e proprio, che sale di giri con la velocità
let mot = null; const motore = (tipo, v) => { if (!tipo) { if (mot) { const m = mot; mot = null; m.g.gain.setTargetAtTime(0, x.currentTime, .12); setTimeout(() => { m.o.forEach(o => o.stop()); m.g.disconnect(); }, 900); } return; }
  if (!mot || mot.tipo !== tipo) { motore(null); const g = x.createGain(), f = x.createBiquadFilter(), a = x.createGain(), n = x.createBufferSource(), o1 = x.createOscillator(), o2 = x.createOscillator(), l = x.createGain(); g.gain.value = 0; f.type = 'lowpass'; f.Q.value = 1.6; o1.type = 'sawtooth'; o2.type = tipo === 'robot' ? 'triangle' : 'square'; a.gain.value = .35; l.gain.value = .65; n.buffer = suonoDi('rullio'); n.loop = true; o1.connect(f); o2.connect(f); n.connect(a); o1.connect(l); l.connect(a.gain); a.connect(f); f.connect(g); g.connect(uscita); [o1, o2, n].forEach(s => s.start()); mot = { tipo, g, f, o1, o2, o: [o1, o2, n] }; }
  const q = x.currentTime, rob = tipo === 'robot', ape = tipo === 'ronzio', au = tipo === 'auto', giri = au ? 25 + (v < 4 ? v * 7 : v < 9 ? 12 + (v - 4) * 4.6 : 16 + (v - 9) * 3) + caso(-.6, .6) : ape ? 172 + v * 3 + caso(-4, 4) : rob ? 42 + v * 1.5 : 31 + Math.min(v, 16) * 5.6 + caso(-1, 1); mot.o1.frequency.setTargetAtTime(giri, q, .16); mot.o2.frequency.setTargetAtTime(rob ? 190 + v * 26 : giri * .5, q, .16); mot.f.frequency.setTargetAtTime(ape ? 1100 : au ? 240 + v * 48 : rob ? 420 : 330 + v * 95, q, .16); mot.g.gain.setTargetAtTime(ape ? .045 : rob ? .03 + Math.min(.045, v * .007) : .045 + Math.min(.055, v * .005), q, .14); };

// ---------- le atmosfere dei quadri ----------
// strati: tappeti continui; eventi: [suono, ogni quanto da, a, volume, altro]; suolo: il rumore dei passi
const ATMOSFERE = {
  seurat: { strati: { voci: .22, uccelli: .42, sciabordio: .22 }, eventi: [['uccellino', 2, 6, .3], ['frullo', 14, 30, .2]], suolo: 'erba' },
  gogh: { strati: { vento: .34, grilli: .3, notte: .3 }, eventi: [['gufo', 16, 38, .22], ['campana', 40, 80, .16, { hz: 700 }]], suolo: 'erba' },
  ideale: { strati: { vento: .07 }, eventi: [['frullo', 12, 26, .3], ['tuba', 9, 22, .2], ['campana', 45, 90, .2, { hz: 1200 }]], suolo: 'pietra', eco: .42 },
  onda: { strati: { onde: .85, vento: .5 }, eventi: [['ondata', 5, 10, .75], ['tuono', 40, 80, .3]], suolo: 'schizzo' },
  ninfee: { strati: { sciabordio: .3, uccelli: .3 }, eventi: [['rana', 3, 9, .2], ['uccellino', 3, 9, .26], ['schizzo', 9, 20, .16]], suolo: () => io.y > .1 ? 'legno' : 'erba' },
  // a sinistra il paradiso, a destra gli inferi
  stige: { strati: q => { const X = io.x + 9000, su = sm(4, -26, X), giu = sm(-4, 26, X); return { sciabordio: .5 - .3 * Math.max(su, giu), vento: .1 + .2 * giu, uccelli: .45 * su, fuoco: .4 * giu, inferi: .1 + .45 * giu, acqua: .08 * su }; }, eventi: [['uccellino', 3, 8, .3, { se: () => io.x + 9000 < -10 }], ['tonfo', 7, 18, .4, { hz: 300, se: () => io.x + 9000 > 8 }]], suolo: 'erba' },
  altro: { strati: { vento: .14 }, eventi: [], suolo: 'pietra' }
};
SUONI.atmosfere = ATMOSFERE;
const dorme = {}; const ogni = (k, da, a, f, subito) => { const q = x.currentTime; if (!dorme[k] || dorme[k].v < q - a - 20) dorme[k] = { q: q + (subito ?? caso(da * .3, a * .7)), v: q }; const D = dorme[k]; D.v = q; if (q >= D.q) { D.q = q + caso(da, a); f(); } };
const intorno = (n, v, o = {}) => { const a = Math.random() * TAU, d = caso(o.da || 5, o.a || 22); uno(n, v, Object.assign({ x: io.x + Math.sin(a) * d, z: io.z + Math.cos(a) * d, r: 14, max: 80, tono: caso(.93, 1.08) }, o)); };
const rintocchi = (n, v, o) => { for (let i = 0; i < n; i++) uno('campana', v, { ...o, fra: i * 2.3 }); };

// ---------- che cosa c'è intorno ----------
// il mare: si cerca la riva in dodici direzioni, una alla volta
const RIVA = Array(12).fill(1e9), PASSI = [5, 12, 22, 36, 54, 78, 110]; let giro = 0, rx0 = 1e9, rz0 = 1e9;
const cercaRiva = i => { const { mare } = MEZZI.prova(), a = i * TAU / 12; RIVA[i] = PASSI.find(d => mare(io.x + Math.sin(a) * d, io.z + Math.cos(a) * d)) || 1e9; };
const mareVicino = () => { if (Math.hypot(io.x, io.z) < 95) return null; if (Math.hypot(io.x - rx0, io.z - rz0) > 25) { for (let i = 0; i < 12; i++) cercaRiva(i); } else cercaRiva(giro = (giro + 1) % 12); rx0 = io.x; rz0 = io.z; let X = 0, Z = 0, m = 1e9; RIVA.forEach((d, i) => { if (d > 1e8) return; const a = i * TAU / 12, w = 1 / d; X += Math.sin(a) * w; Z += Math.cos(a) * w; m = Math.min(m, d); }); return m > 1e8 ? null : { ...dove(io.x + X * 100, io.z + Z * 100), d: m }; };
const prato = () => { const R = Math.hypot(io.x, io.z); if (Math.abs(io.z - DELIZIE.luogo.c.z) < 119 && Math.abs(io.x) < 119) return DELIZIE.erba(io.x, io.z); if (R > 143 && R < 205) { if (Math.abs(R - 166) < 5 || CITTA.quartieri.some(l => Math.hypot(io.x - l.c.x, io.z - l.c.z) < l.raggio + 1.5)) return false; const a = Math.atan2(io.x, io.z) / (TAU / 16), s = Math.abs(a - Math.round(a)) * TAU / 16 * R; return s > 6; } const r = Math.hypot(io.x - ISOLA.c.x, io.z - ISOLA.c.z); return r < ISOLA.R && r > 60 || MONDO.citta.some(o => { const d = Math.hypot(io.x - o.c.x, io.z - o.c.z); return d > 128 && d < 146; }); };
// quanto verde c'è, da 0 a 1: decide quanti uccelli e quanti grilli si sentono
const verde = () => { if (Math.hypot(io.x, io.z - DELIZIE.luogo.c.z) < 125) return 1; const R = Math.hypot(io.x, io.z); if (R < 215) return .3 + .7 * sm(105, 150, R); return Math.hypot(io.x - ISOLA.c.x, io.z - ISOLA.c.z) < ISOLA.R ? .7 : .35; };
const PONTE = { vetro: 'vetro', colore: 'vetro', neon: 'vetro', legno: 'legno', glicine: 'legno', rosso: 'legno' };
const quadroQui = () => QUADRI.qui && MONDO.interno ? [...QUADRI.lista, ...SCULTURE.lista].find(q => Math.abs(MONDO.interno.z.z + 9000 + 600 * q.n) < 1) : null, atm = q => q.suoni || ATMOSFERE[q.id] || ATMOSFERE.altro;
let chiuso = null; // dove si è: null all'aperto, altrimenti { eco, suolo }
const suolo = () => { const q = quadroQui(); if (q) { const s = atm(q).suolo || 'pietra'; return typeof s === 'function' ? s(io) : s; } if (chiuso) return chiuso.suolo; const p = PONTI.sopra(io.x, io.z); if (p) return PONTE[p.stile] || 'pietra'; return prato() ? 'erba' : 'pietra'; };
const fontane = () => fontane.L || (fontane.L = [[27, 0, 1], [-27, 0, 1], [ISOLA.c.x, ISOLA.c.z, .6], ...MONDO.citta.filter(o => o.id === 'vetro').map(o => [o.c.x, o.c.z, .6])]);

// chi parla intorno a te: quante persone, quanto vicine, da che parte
const folla = () => { let s = 0, X = 0, Z = 0, m = 1e9; for (const p of GENTE.tutti || []) { if (p.via) continue; const dx = p.x - io.x, dz = p.z - io.z, dy = (p.y || 0) + 1.6 - io.y; if (Math.abs(dx) > 34 || Math.abs(dz) > 34) continue; const d = Math.hypot(dx, dy > 2.5 || dy < -1 ? dy : 0, dz); if (d > 34) continue; const w = (p.in && !chiuso ? .2 : 1) * sm(34, 12, d) / (1 + (d / 7) ** 2); s += w; X += dx * w; Z += dz * w; m = Math.min(m, d); } return s > .05 ? { s, m, ...dove(io.x + X / s, io.z + Z / s), raccolte: Math.hypot(X, Z) / s } : null; };

// chi ride: una persona a caso fra quelle che ti stanno vicino in compagnia. La risata nasce da dove sta, con la voce che le somiglia
const ride = (v, hz) => { const L = [], vicino = (p, m) => Math.abs(p.x - io.x) < m && Math.abs(p.z - io.z) < m && Math.abs((p.y || 0) + 1.6 - io.y) < 3.5; for (const g of COMPAGNIE.lista || []) if (!g.via && g.p && g.p.length > 1 && vicino(g, 30)) for (const p of g.p) L.push([p, g.p.length]);
  const G = []; for (const p of GENTE.tutti || []) if (!p.via && (!p.in || chiuso) && vicino(p, 26)) G.push(p); for (const p of G) { let n = 1; for (const q of G) if (q !== p && Math.hypot(q.x - p.x, q.z - p.z) < 2.2) n++; if (n > 1) L.push([p, n]); } if (!L.length) return;
  const [p, n] = scegli(L), T = p.T || (p.k >= 11 ? UMANI.tipi[p.k - 11] : null), f = T && T.anni ? RISATE.bimbo : n > 3 && Math.random() < .6 ? RISATE.tanti : (T && T.donna !== undefined ? T.donna : donna(p.k || 0)) ? RISATE.donna : RISATE.uomo, ton = caso(.92, 1.08), o = { x: p.x, z: p.z, r: 8, max: 42, hz, eco: .07 }; SUONI.risa = f[0]; uno(scegli(f), v, { ...o, tono: ton }); if (n > 1 && Math.random() < .4) uno(scegli(Math.random() < .5 ? RISATE.donna : RISATE.uomo), v * .6, { ...o, tono: caso(.9, 1.1), fra: caso(.4, 1) }); };
// le case che suonano: dove sono, una volta sola
const case_ = () => { if (case_.L) return case_.L; if (!VETRI.gallerie || !VETRI.gallerie.length) return []; const v = new THREE.Vector3(); return case_.L = CASE.map(([n, t, i]) => { const a = (t === 'p' ? i + .5 : i) * TAU / 16; if (t === 'p') return [Math.sin(a) * 64, Math.cos(a) * 64, 'casa-' + n, 16, 72]; let m = 1e9, P = null; for (const g of VETRI.gallerie) { v.setFromMatrixPosition(g.M); const d = Math.hypot(v.x - Math.sin(a) * 112, v.z - Math.cos(a) * 112); if (d < m) { m = d; P = [v.x, v.z]; } } return [...P, 'casa-' + n, 12, 52]; }); };

// ---------- il battito: otto volte al secondo si ascolta dove sei ----------
let cuoreQ = 0, oraPrima = null, tic = 0, ultimaFolla = null, ultimoMare = null, partito = false;
const zittisci = () => { for (const id in tappeti) tappeto(id, 0); motore(null); };
const video = () => FILM.attivo || !$('#svV').paused || document.body.classList.contains('infilm');
const battito = () => {
  if (!x || x.state !== 'running') return; const A = SUONI.regia, q = x.currentTime; tic++; if (tic % 16 === 0) pulisci();
  const modo = A && document.body.classList.contains('dentro') ? A.modo() : null, zitto = conf.spenti || !modo || modo === 'mondo' || video() || document.hidden, parla = !SUONO.voc.paused && !SUONO.voc.muted, canta = SUONO.acceso && !SUONO.mus.paused && !SUONO.mus.ended;
  const vol = (conf.vol / 100) ** 1.5 * 1.7; SUONI.livello = zitto ? 0 : vol * Math.min(parla ? .2 : canta ? .4 : 1, SUONI.scena); uscita.gain.setTargetAtTime(SUONI.livello, q, zitto || parla ? .18 : .5); if (zitto) { if (!SUONI.fermo) { SUONI.fermo = true; zittisci(); } return; } SUONI.fermo = false;
  const piedi = modo === 'cammina', e = A.cam.matrixWorld.elements, l = Math.hypot(e[0], e[2]) || 1; io.rx = e[0] / l; io.rz = e[2] / l; io.fx = io.rz; io.fz = -io.rx; if (piedi) { io.x = A.io.x; io.y = A.io.y; io.z = A.io.z; } else { io.x = e[12]; io.y = e[13]; io.z = e[14]; }
  const Q = quadroQui(), sala = !Q && piedi && !MONDO.interno ? GAL.dentro(io.x, io.z, io.y) : null; chiuso = Q ? null : MONDO.interno ? MUSEO.dentro || STANZE.qui && STANZE.qui.tipo === 'balena' ? { suolo: 'pietra', eco: .4 } : { suolo: 'legno', eco: .12 } : sala ? sala.tempio ? { suolo: 'pietra', eco: .35, aperto: .75 } : { suolo: 'legno', eco: .12, aperto: .22 } : null;
  const attivi = new Set(), T = (id, v, o) => { attivi.add(id); tappeto(id, v, o); };
  if (tic % 3 === 1) ultimaFolla = Q ? null : folla(); const F = ultimaFolla, notte = CITTA.U.notte.value > .6, tram = CITTA.U.notte.value > .1 && !notte, piove = NATURA.forza || 0;
  // il brusio della città: si chiarisce quando passi vicino a chi parla, e nelle vie non tace mai del tutto
  { const fuori = !Q && !MONDO.interno, fondo = fuori && piedi && Math.hypot(io.x, io.z) < 150 ? (notte ? .1 : .24) * (1 - .6 * piove) * (chiuso ? chiuso.aperto : 1) : 0, v = Math.max(fondo, F ? Math.min(1, F.s / 2.4) * (notte ? .6 : 1) * (1 - .5 * piove) : 0), pan = F ? F.pan * Math.min(1, F.raccolte / 6) : 0, m = F ? F.m : 30; if (v) { T('voci', .56 * v, { pan: pan * .8, hz: 800 + 3200 * sm(16, 2.5, m) }); T('voci2', .5 * v, { pan: -.3 + pan * .6, hz: 700 + 5200 * sm(12, 2, m) }); }
    if (!Q && F) ogni('risate', notte ? 9 : 4, notte ? 20 : 11, () => ride(.85, chiuso && chiuso.aperto < .5 ? 900 : 0), 2);
    // la musica dalle case: da lontano arriva ovattata, davanti alla finestra si apre. Tace se hai scelto tu un brano
    if (fuori && !canta) { const ap = chiuso ? chiuso.aperto : 1, alt = piedi ? 0 : io.y; let b = null, w = 0; for (const c of case_()) { const p = dove(c[0], c[1]), k = lontano(Math.hypot(p.d, alt), c[3], c[4]); if (k > w) { w = k; b = [c, p]; } } if (b) T(b[0][2], .95 * w * ap * (notte ? .7 : 1), { pan: b[1].pan * .8, hz: ap < .5 ? 700 : (900 + 5600 * w) * (b[1].dietro ? .6 : 1), eco: .22, lento: .6 }); } }
  if (Q) { const a = atm(Q), S = typeof a.strati === 'function' ? a.strati(Q) : a.strati || {}; for (const n in S) T(n, S[n] * (n === 'vento' || n === 'onde' ? .82 + .18 * Math.sin(q * .37) : 1), { lento: 1 }); (a.eventi || []).forEach(([n, da, z, v, o = {}], i) => { if (!o.se || o.se()) ogni(Q.id + n + i, da, z, () => n === 'campana' ? rintocchi(3, v, { pan: caso(-.5, .5), eco: .25, ...o }) : intorno(n, v, { eco: a.eco || .06, ...o })); }); }
  else if (!MONDO.interno) { // all'aperto, o in una sala affacciata sulla strada
    const ap = DELIZIE.dentro ? .15 : chiuso ? chiuso.aperto : 1, hz = ap < .5 ? 620 : ap < 1 ? 5000 : 0, alt = piedi ? 0 : io.y, giu = 1 / (1 + (alt / 45) ** 2), V = verde(), R = Math.hypot(io.x, io.z), sera = notte ? 0 : tram ? .7 : 1;
    if (tic % 2) ultimoMare = piedi && MEZZI.acqua() ? { d: 0, pan: 0 } : piedi ? mareVicino() : { d: 55, pan: 0 }; const M = ultimoMare; if (M) { const v = lontano(M.d, 34, 135); T('onde', (piedi ? .62 : .3) * v * ap, { pan: M.pan * .6, hz: hz || 900 + 6000 * v, lento: 1 }); if (v > .18 && !notte) ogni('gabbiano', 8, 20, () => intorno('gabbiano', .5 * ap, { da: 10, a: 40, r: 22, max: 90, tono: caso(.88, 1.12), hz })); }
    let fa = 0, fp = null; for (const [X, Z, k] of fontane()) { const p = dove(X, Z), v = k * lontano(Math.hypot(p.d, alt), 11, 62); if (v > fa) { fa = v; fp = p; } } if (fp) { T('fontana', .62 * fa * ap, { da: 'acqua', pan: fp.pan, hz: hz || 1100 + 9000 * fa * (fp.dietro ? .45 : 1) }); }
    const uc = V * sera * (1 - piove) * ap * (piedi ? 1 : giu); T('uccelli', .34 * uc, { hz: hz || 9000, pan: .3 * Math.sin(q * .05) }); if (uc > .12) ogni('uccellino', 1.4, 7.5 - 4.5 * V, () => intorno('uccellino', .3 * uc + .06, { hz }));
    T('grilli', notte ? .3 * V * (1 - piove) * ap * giu : 0, { hz: hz || 8000 }); if (notte && V > .5 && piove < .3) ogni('gufo', 18, 45, () => intorno('gufo', .3 * ap, { da: 14, a: 34, hz }));
    if (piedi && R < 75 && !notte && ap > .5) ogni('tuba', 7, 18, () => intorno('tuba', .2)); if (piedi && !notte && ap > .5 && (R < 75 || V > .6)) ogni('frullo', 9, 22, () => intorno('frullo', .34, { da: 3, a: 12 }));
    const alto2 = piedi ? sm(3, 30, io.y) : .35 + .4 * sm(60, 500, alt), ponte = piedi && PONTI.sopra(io.x, io.z) ? .35 : 0; T('vento', (.05 + .28 * Math.max(alto2, ponte, M && M.d < 30 ? .3 : 0) + .12 * piove) * ap * (.8 + .2 * Math.sin(q * .31) + .12 * Math.sin(q * .83)), { hz: hz || 500 + 260 * Math.sin(q * .23), lento: .9 });
    T('jet', CIELO.rombo > .01 ? .5 * CIELO.rombo * ap : 0, { da: 'vento', tono: CIELO.lato ? .62 : .8, hz: Math.min(hz || 900, CIELO.lato ? 520 : 900), lento: .8 });
    T('pioggia', piove > .02 ? .5 * piove * (ap < .5 ? .55 : 1) : 0, { hz: ap < .5 ? 700 : 9000 }); if (piove > .7) ogni('tuono', 16, 42, () => uno('tuono', .5 * (.5 + .5 * ap), { pan: caso(-.7, .7), hz: hz || 600 }));
    // le campane del Tempietto: poco dopo l'arrivo, ogni cinque minuti e quando cambia l'ora
    const suonaB = () => { const p = dove(0, 0); rintocchi(tram ? 5 : 3, .5 / (1 + Math.hypot(p.d, alt) / 130) * (.35 + .65 * ap), { pan: p.pan * .7, eco: .2, hz: hz || clamp(5200 - p.d * 12, 900, 5200) }); }; ogni('campane', 280, 340, suonaB, 14); const oo = notte ? 2 : tram ? 1 : 0; if (oraPrima !== null && oo !== oraPrima) dorme.campane.q = q + 1.2; oraPrima = oo;
    if (DELIZIE.dentro) { T('incanto', .4, { lento: 1.5 }); T('uccelli', 0); ogni('corda', .8, 3.4, () => intorno('corda', .3, { tono: scegli([1, 1.189, 1.414, 1.682, 2, .75]), eco: .35 })); }
  } else { if (piove > .1) T('pioggia', .1 * piove, { hz: 420 });
    // nei caffè si chiacchiera e tintinnano i bicchieri
    const S = STANZE.qui; if (S && MONDO.interno.g === S.G && /caff|cabaret/i.test(S.tipo)) { T('voci', .42, { hz: 2600, pan: -.25 }); T('voci2', .36, { pan: .35, hz: 2600 }); ogni('risateC', 7, 18, () => intorno(scegli([...RISATE.donna, ...RISATE.uomo, ...RISATE.tanti]), .4, { da: 3, a: 9, eco: .1 })); ogni('bicchieri', 3, 9, () => intorno('scintilla', .14, { da: 2, a: 7, tono: caso(1.1, 1.6), eco: .1 })); }
    // dentro Alisea: il mare al di là delle costole, il cuore a tempo con la luce che pulsa, un canto lontano
    if (S && MONDO.interno.g === S.G && S.tipo === 'abisso') { T('sciabordio', .16, { hz: 420, lento: 1.4 }); T('notte', .16, { lento: 1.6 }); ogni('cantoB', 40, 90, () => BALENA.canto(.16), 14); }
    if (S && MONDO.interno.g === S.G && S.tipo === 'balena') { T('sciabordio', .26, { hz: 900, lento: 1 }); T('notte', .2, { lento: 1.5 }); const c = CITTA.U.t.value * .92 % 1, m = ((1.06 - c) % 1) / .92; if (m < .2 && q - cuoreQ > .6) { cuoreQ = q; uno('tonfo', .3, { tono: .75, hz: 170, fra: m }); uno('tonfo', .19, { tono: .82, hz: 170, fra: m + .23 }); } ogni('cantoB', 28, 55, () => BALENA.canto(.45), 9); } }
  mezzo(piedi, T); for (const id in tappeti) if (!attivi.has(id)) tappeto(id, 0);
};

// ---------- mezzi e animali ----------
const GRUPPI = { cavalli: 'cavallo', carrozze: 'carrozza', canoe: 'remi', robot: 'robot' }, BARCHE = { battello: 'battello', vela: 'barca' };
const PROPRIO = { carrozza: 1.15, robot: 2.6 }; // chi non conta i suoi passi: un colpo ogni tanti metri
let strada = 0; const qualeMezzo = () => { if (MEZZI.suono) { const m = MEZZI.suono(); if (m && !m.passo && !m.vola && PROPRIO[m.tipo]) m.passo = strada / PROPRIO[m.tipo]; return m; } if (!MEZZI.attivo) return null; const { A0, vv } = MEZZI.prova(); if (!A0) return null; return { id: A0.id, tipo: BARCHE[A0.id] || (A0.gruppo === 'barche' ? 'remi' : GRUPPI[A0.gruppo] || A0.id), v: vv, passo: strada / (A0.gruppo === 'robot' ? 2.6 : .85) }; };
const VERSI = { cavallo: ['nitrito', .5], carrozza: ['nitrito', .34], elefante: ['barrito', .6], cammello: ['bramito', .4], drago: ['bramito', .6, .5], pegaso: ['nitrito', .5] }, BATTUTA = { cavallo: 'zoccolo', carrozza: 'zoccolo', cammello: 'zolla', giraffa: 'zoccolo', struzzo: 'zolla', elefante: 'tonfo', robot: 'tonfo', drago: 'tonfo', pegaso: 'zoccolo', uccello: 'erba', insetto: 'erba' }, FORZA = { cavallo: .42, carrozza: .3, cammello: .4, giraffa: .3, struzzo: .26, elefante: .5, robot: .6, drago: .5, pegaso: .42, uccello: .2, insetto: .1 }, ALE = { drago: .6, pegaso: .85, uccello: 1.15, insetto: 1.6 };
const tonoV = m => (VERSI[m.tipo][2] || 1) * (/zebra/.test(m.id) ? 1.25 : 1);
let su = null, passoM = 0, aliM = 0, saltiM = 0, metri = 0, prossima = 0;
const mezzo = (piedi, T) => { const m = piedi && !QUADRI.qui && !MONDO.interno ? qualeMezzo() : null, id = m ? m.id : null, q = x.currentTime; if (id !== su) { su = id; if (m) { passoM = Math.floor(m.passo || 0); aliM = Math.floor(m.ali || 0); saltiM = Math.floor(m.salta || 0); const c = VERSI[m.tipo]; if (c) { suonoDi(c[0]); setTimeout(() => uno(c[0], c[1], { tono: tonoV(m) }), 900); } else if (m.tipo === 'scooter') setTimeout(() => uno('clacson', .3), 500); else if (m.tipo === 'battello') setTimeout(() => uno('fischio', .45, { eco: .2 }), 700); } }
  motore(m && (m.ronza && m.vola ? 'ronzio' : m.tipo === 'scooter' || m.tipo === 'robot' || m.tipo === 'auto' ? m.tipo : null), m ? m.v : 0); if (!m) return; const v = m.v, k = Math.min(1, v / 7), c = VERSI[m.tipo]; if (c) ogni('verso' + id, 30, 75, () => uno(c[0], c[1] * .8, { tono: caso(.93, 1.06) * tonoV(m) }), 30);
  if (m.tipo === 'carrozza') { T('ruote', .3 * k, { da: 'rullio', hz: 420 + 60 * v, tono: .55 + v * .035, lento: .15 }); if (v > .5) ogni('cigolio', 1.6, 5, () => uno('cigolio', .3, { tono: caso(.8, 1.1) })); }
  else if (m.tipo === 'bici') T('ruote', .1 * k, { da: 'rullio', hz: 2600 + 300 * v, tono: 1.5 + v * .05, lento: .12 });
  else if (/skate|pattini|monopattino/.test(m.tipo)) T('ruote', (m.tipo === 'monopattino' ? .16 : .26) * k, { da: 'rullio', hz: 1500 + 260 * v, tono: .9 + v * .07, lento: .12 });
  else if (/remi|barca|battello/.test(m.tipo)) { T('scafo', .3 + .35 * k, { da: 'sciabordio', lento: .5 }); if (q > prossima && v > .35) { if (m.tipo === 'remi') { uno('remata', .42, { pan: caso(-.4, .4), tono: caso(.92, 1.08) }); prossima = q + clamp(2.3 - v * .12, 1.15, 2.2); } else if (m.tipo === 'battello') { uno('sbuffo', .4, { tono: caso(.94, 1.04) }); prossima = q + clamp(1.05 - v * .05, .42, 1); } } if (m.tipo === 'barca') T('vela', .12 + .3 * k, { da: 'vento', hz: 900 }); if (m.tipo === 'battello') T('ruote', .3 * k, { da: 'acqua', hz: 1800 }); } };

// ---------- passi: a ogni quadro, a tempo con le gambe ----------
const SOPRA = { pietra: ['scarpa', .34], legno: ['legno', .4], vetro: ['vetro', .34], erba: ['erba', .3], schizzo: ['schizzo', .3] };
let faseP = 0, sotto = 'pietra', px = 0, pz = 0; const altri = new Map();
const donna = k => k >= 11 ? (t => t.donna !== undefined ? !!t.donna : /female/i.test(t.nome))(UMANI.tipi[k - 11] || {}) : K.BASE[k] % 2 === 1; // le figure 3D vere vengono dopo le undici disegnate
const tacchi = k => conf.passi === 'tacchi' || conf.passi === 'avatar' && donna(k);
const passo = (s, tac, v, o) => { const duro = s !== 'erba' && s !== 'schizzo'; if (tac && duro) { uno('tacco', v * .5, { ...o, tono: caso(.95, 1.05) * (s === 'legno' ? .8 : s === 'vetro' ? 1.2 : 1) }); uno('punta', v * .3, { ...o, fra: .055 }); if (s === 'legno') uno('legno', v * .25, o); } else { const [n, f] = SOPRA[s] || SOPRA.pietra; uno(n, v * f, { ...o, tono: caso(.93, 1.07) }); } };
const cammino = () => {
  const A = SUONI.regia, G = GENTE.io, X = A.io.x, Z = A.io.z, d = Math.hypot(X - px, Z - pz); px = X; pz = Z; if (d < 5) { metri += d; strada += d; } const f = Math.floor(G.fase / Math.PI + .5), mez = !MONDO.interno && MEZZI.attivo ? qualeMezzo() : null;
  if (f !== faseP) { faseP = f; if (!mez && !VITA.corsa && d < 5) { sotto = suolo(); const ec = chiuso ? chiuso.eco : QUADRI.qui ? (atm(quadroQui() || {}).eco || 0) : .03, bagnato = !chiuso && !QUADRI.qui ? NATURA.forza || 0 : 0; passo(sotto, tacchi(G.k), caso(.85, 1) * (.75 + .25 * Math.min(1, G.passo)), { pan: f % 2 ? .12 : -.12, eco: ec }); if (bagnato > .25) uno('schizzo', .13 * bagnato, { tono: caso(.9, 1.2) }); } }
  if (mez) { const w = Math.floor(mez.ali || 0), j = Math.floor(mez.salta || 0); if (w !== aliM) { aliM = w; if (mez.vola && !mez.ronza) uno('ala', .5, { tono: (ALE[mez.tipo] || 1) * caso(.94, 1.06) }); } if (j !== saltiM) { saltiM = j; uno('erba', .3, { tono: 1.3 }); uno('zolla', .16, { fra: .3 }); }
    const n = Math.floor(mez.passo || 0), b = BATTUTA[mez.tipo]; if (n !== passoM) { if (b && mez.v > .15) { sotto = suolo(); const mol = sotto === 'erba' && b === 'zoccolo', nome = mol ? 'zolla' : b; uno(nome, FORZA[mez.tipo] * caso(.75, 1), { tono: caso(.92, 1.08) * (sotto === 'legno' && !mol ? .78 : 1), pan: n % 2 ? .15 : -.15, eco: .04 }); if (mez.tipo === 'carrozza' && Math.random() < .5) uno('scintilla', .1, { tono: caso(1, 1.3) }); if (/unicorno/.test(mez.id) && Math.random() < .4) uno('scintilla', .3, { tono: scegli([1, 1.125, 1.26, 1.5]) }); } passoM = n; } if (/skate|pattini/.test(mez.tipo) && metri > 2.4) { metri = 0; uno('giunto', .13 * Math.min(1, mez.v / 5), { tono: caso(.9, 1.1) }); } }
  // i passi di chi ti cammina accanto
  if (QUADRI.qui) return; let n = 0; for (const p of GENTE.tutti || []) { if (p.via || Math.abs(p.x - X) > 9 || Math.abs(p.z - Z) > 9 || Math.abs((p.y || 0) - A.io.y) > 2) continue; if (++n > 5) break; const g = Math.floor(p.fase / Math.PI), h = altri.get(p); altri.set(p, g); if (h !== undefined && h !== g && p.passo > .4) passo(chiuso ? chiuso.suolo : sotto === 'erba' ? 'erba' : 'pietra', donna(p.k) && p.sem > .35, .55, { x: p.x, z: p.z, r: 3, max: 10, eco: chiuso ? chiuso.eco : 0 }); } if (altri.size > 60) altri.clear();
};

// ---------- accensione: su iPhone l'audio parte solo durante un tocco ----------
const accendi = () => { try {
  if (!x) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch (e) { } } else if (/iP(hone|ad|od)/.test(navigator.userAgent)) { // iPhone meno recenti: un file muto in riproduzione fa sentire i suoni anche con la levetta su silenzioso
      const n = 4000, w = new DataView(new ArrayBuffer(44 + n)), t = (o, s) => [...s].forEach((c, i) => w.setUint8(o + i, c.charCodeAt(0))); t(0, 'RIFF'); w.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, 8000, true); w.setUint32(28, 8000, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); t(36, 'data'); w.setUint32(40, n, true); for (let i = 0; i < n; i++) w.setUint8(44 + i, 128); muto = new Audio(URL.createObjectURL(new Blob([w], { type: 'audio/wav' }))); muto.loop = true; }
    x = window.AUDIO_CITTA || new AC(); const C = x.createDynamicsCompressor(); C.threshold.value = -12; C.ratio.value = 4; C.attack.value = .004; C.release.value = .2; uscita = x.createGain(); uscita.gain.value = 0; uscita.connect(C); C.connect(x.destination);
    eco = x.createConvolver(); { const N = x.sampleRate * 1.7 | 0, b = x.createBuffer(1, N, x.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < N; i++) { const u = i / N; p += (rum() - p) * (.75 - .6 * u); d[i] = p * (1 - u) ** 3.2; } eco.buffer = b; } eco.connect(uscita); SUONI.pronti = true; SUONI.x = x; SUONI.uscita = uscita; }
  if (conf.spenti || document.hidden) return; if (muto && muto.paused) muto.play().catch(() => { }); if (x.state !== 'running') x.resume().catch(() => { });
} catch (e) { console.warn('suoni', e); } };
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => { if (!conf.spenti && (!x || x.state !== 'running')) accendi(); }, { capture: true, passive: true });
if (window.AUDIO_CITTA) accendi(); // il primo tocco, sulla copertina, ha già aperto l'audio: i suoni ci sono fin dall'arrivo
document.addEventListener('visibilitychange', () => { if (!x) return; if (document.hidden) { x.suspend().catch(() => { }); if (muto) muto.pause(); } else accendi(); });
setInterval(() => { try { battito(); } catch (e) { if (!SUONI.errore) { SUONI.errore = e; console.warn('suoni', e); } } }, 125);
CITTA.anima.push(() => { if (!x || x.state !== 'running' || conf.spenti || SUONI.fermo || !SUONI.regia || SUONI.regia.modo() !== 'cammina') return; try { cammino(); } catch (e) { if (!SUONI.errore) { SUONI.errore = e; console.warn('suoni', e); } } });
// la pioggia e il volo dei piccioni avevano già un suono: ora passano da qui, così si abbassano e si spengono con gli altri
NATURA.suono = accendi; NATURA.frullo = () => { intorno('frullo', .6, { da: 3, a: 7 }); intorno('frullo', .45, { da: 4, a: 9, fra: .18 }); };

// ---------- comandi ----------
const CREDITI = [['Chiacchiericcio', 'stephan', 'pubblico dominio', 'https://soundbible.com/1664-Restaurant-Ambiance.html'], ['Uccelli', 'kvgarlic', 'CC0', 'https://freesound.org/people/kvgarlic/sounds/156826/'], ['Conversazioni e risate', 'Mixkit', 'licenza gratuita per gli effetti sonori', 'https://mixkit.co/free-sound-effects/laugh/'], ['Musica dalle case', 'brani del menu Musica', 'pubblico dominio o CC0', 'musica/LICENZA.txt'], ['Onde', 'Luftrum', 'CC BY, riadattato', 'https://freesound.org/people/Luftrum/sounds/48412/'], ['Acqua', 'gluckose', 'CC0', 'https://freesound.org/people/gluckose/sounds/333987/'], ['Barca', 'Falcet', 'CC0', 'https://freesound.org/people/Falcet/sounds/439365/'], ['Grilli', 'Lisa Redfern', 'pubblico dominio', 'https://soundbible.com/2083-Crickets-Chirping-At-Night.html'], ['Gabbiano', 'avphillips', 'pubblico dominio', 'https://commons.wikimedia.org/wiki/File:Gull_2.ogg'], ['Nitrito', 'Hü', 'pubblico dominio', 'https://commons.wikimedia.org/wiki/File:Wiehern.ogg'], ['Barrito', 'தகவலுழவன்', 'CC0', 'https://commons.wikimedia.org/wiki/File:Elephant_voice_-_trumpeting.ogg']];
{ const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };
  const b = el('button'); b.id = 'bSuoni'; b.innerHTML = '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" style="display:block"><path d="M3 7.6v4.8h3l4 3.4V4.2L6 7.6z"/><path class="on" d="M13 7.4a4 4 0 0 1 0 5.2M15.4 5a7.4 7.4 0 0 1 0 10"/><path class="off" d="M13.4 7.8l4.4 4.4M17.8 7.8l-4.4 4.4"/></svg>'; $('#bMus').before(b);
  const st = el('style', '', '#bSuoni{padding:0 12px}#bSuoni[aria-pressed=true]{color:var(--oro)}#bSuoni[aria-pressed=true] .off,#bSuoni[aria-pressed=false] .on{display:none}@media(max-width:620px){#destra #bSuoni{position:fixed;left:20px;bottom:calc(212px + var(--sb))}}#suoniBox .az{margin-top:10px}#suoniBox [aria-pressed=true]{background:var(--oro);color:#241a0d}'); document.head.append(st);
  const box = el('div'); box.id = 'suoniBox'; const acc = el('button', 'sec'), az = el('div', 'az'), vl = el('label', '', 'Volume dei suoni'), vo = el('input'), pt = el('label', '', 'I tuoi passi'), pz = el('div', 'az'); vl.htmlFor = vo.id = 'sVol'; vo.type = 'range'; vo.min = 0; vo.max = 100; vo.value = conf.vol; vo.oninput = () => { conf.vol = +vo.value; salva(); }; az.append(acc);
  const scelte = [['avatar', 'Come l’avatar'], ['tacchi', 'Tacchi'], ['scarpe', 'Scarpe']].map(([k, t]) => { const c = el('button', 'sec', t); c.onclick = () => { conf.passi = k; salva(); mostra(); if (x) for (let i = 0; i < 4; i++) setTimeout(() => passo('pietra', tacchi(GENTE.io.k), .9, {}), i * 330); }; c.dataset.k = k; pz.append(c); return c; });
  const cr = el('details', 'nota'), ul = el('ul', 'elenco'); cr.append(el('summary', '', 'Da dove vengono i suoni'), el('p', '', 'Passi, zoccoli, campane, motorino, pioggia, vento e quasi tutto il resto nascono qui, al momento. Queste sono le registrazioni:')); CREDITI.forEach(([t, a, l, u]) => { const li = el('li'), c = el('a', '', `${t}: ${a}, ${l}`); c.href = u; c.target = '_blank'; c.rel = 'noopener'; li.append(c); ul.append(li); }); cr.append(ul);
  box.append(el('h3', '', 'Suoni della città'), az, vl, vo, pt, pz, cr); $('#mLista').before(box); box.after(el('h3', '', 'I brani'));
  const mostra = () => { const s = !(SUONI.spenti = conf.spenti); b.setAttribute('aria-pressed', s); b.setAttribute('aria-label', s ? 'Spegni i suoni della città' : 'Accendi i suoni della città'); acc.textContent = s ? 'Spegni i suoni' : 'Accendi i suoni'; scelte.forEach(c => c.setAttribute('aria-pressed', c.dataset.k === conf.passi)); };
  SUONI.alterna = () => { conf.spenti = !conf.spenti; salva(); mostra(); if (conf.spenti) { if (muto) muto.pause(); setTimeout(() => { if (conf.spenti && x) x.suspend().catch(() => { }); }, 900); } else accendi(); SUONI.regia && SUONI.regia.suggerisci(conf.spenti ? 'Suoni della città spenti' : 'Suoni della città accesi'); }; b.onclick = acc.onclick = SUONI.alterna; mostra(); }
SUONI.prova = () => ({ io, tappeti, dorme, conf, chiuso, sotto, mot, uno, suolo, FATTI, REG, VARIE, disegna: suonoDi, ascolta: c => { x = c; } });
}
