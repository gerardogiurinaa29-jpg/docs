// Il Café des Onze Pinceaux: la facciata in città e la porta. L'interno, gli artisti e la camera dei pittori si caricano solo entrando.
const CAFFE = { nome: 'Café des Onze Pinceaux', qui: false, img: 'caffe/' };
{
const V3 = THREE.Vector3, TAU = Math.PI * 2, RG = 174.5, POSTO = 39, a = POSTO / 96 * TAU, S = Math.sin(a), C = Math.cos(a);
// luogo: come gli altri della città, così si apre anche con il link #caffe-artisti
CAFFE.luogo = { id: 'caffe-artisti', nome: CAFFE.nome, chi: 'Parigi, fra il 1870 e il 1920', txt: 'Un caffè d’epoca dove siedono undici pittori, da Monet a Modigliani. Scegline uno e fatti una foto insieme: la foto diventa un dipinto.', a, c: new V3(S * RG, 0, C * RG), h: 7, raggio: 9, arriva: [S * (RG - 10), C * (RG - 10), a + Math.PI, .1] };
// la piazzetta occupa un cuneo di giardino: niente alberi né erba sotto le case. qx, qz: coordinate della piazza, con il fronte verso il centro
const piazza = (x, z) => [z * S - x * C, RG - (x * S + z * C)];
CAFFE.sgombro = (x, z) => { const [u, w] = piazza(x, z); return u > -20.5 && u < 24.5 && w > -26 && w < 13; };
CAFFE.piano = piazza; CAFFE.terrazza = (x, z) => { const [u, w] = piazza(x, z); return u > -18 && u < 22 && w > -23 && w < 6.6; };
{ const altri = QUADRI.sgombro; QUADRI.sgombro = (x, z) => altri(x, z) || CAFFE.sgombro(x, z); }
let A = null, entrando = null;
const nel = (x, z) => new V3(-C * x + S * (RG - z), 0, S * x + C * (RG - z)), porta = nel(-10.8, -1.6), portaC = nel(6, -11);

// da lontano: le stesse case, semplici. Quelle vere arrivano avvicinandosi (caffe-piazza.js)
let lontano = null;
CAFFE.crea = scene => {
  const { kit, TR, mat } = GAL.c, M = new THREE.Matrix4().makeRotationY(a + Math.PI).setPosition(CAFFE.luogo.c), B = {}, k = kit(M), nomi = ['pietra', 'lucido', 'titanio', 'luce'], G = lontano = new THREE.Group(), X = new THREE.Matrix4(); for (const n of nomi) B[n] = new K.Batch(mat[n], { cast: n !== 'luce' });
  const box = (b, x, y, z, w, h, d, c, L = M) => B[b].geo(new THREE.BoxGeometry(w, h, d), X.multiplyMatrices(L, TR(x, y, z)), c);
  const casa = (L, x0, x1, z, p, h, n, neg) => { const w = x1 - x0, x = (x0 + x1) / 2; box('pietra', x, h / 2, z - p / 2, w, h, p, '#e6d8bc', L); box('pietra', x, h + .1, z - p / 2, w + .7, .4, p + .7, '#dccba9', L); box('titanio', x, h + 1.5, z - p / 2, w - .9, 2.7, p - 1, '#66707a', L); box('lucido', x, 2.1, z + .05, w - .3, 4, .2, neg, L); box('luce', x, 1.9, z + .16, w - 1.4, 2, .04, '#c99a5c', L); for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) box('luce', x0 + (i + .5) * w / n, 5.7 + j * 3.3, z + .03, 1.1, 2.1, .06, (i + j) % 3 ? '#a98253' : '#55504a', L); };
  casa(M, -17, -4.6, -3, 8.6, 14, 5, '#123a2f'); casa(M.clone().multiply(TR(16.5, 0, -3.2, 0, -Math.PI / 2)), -8.6, 8.6, 0, 5, 13.6, 7, '#2b3a4a');
  box('pietra', 6, 5.3, -17, 16, 10.6, 9.6, '#a8524a'); box('pietra', 6, 2.6, -12.1, 16.2, 5.2, .4, '#e6d8bc'); box('luce', 6, 7.4, -12.1, 5, 4, .1, '#d99a4a'); box('luce', 6, 4.6, -11.6, 7, 1.1, .2, '#e0a850'); for (const x of [-1.1, 13.1]) box('titanio', x, 12.6, -13.2, 1.8, 3.6, 1.8, '#6f8a86'); box('pietra', -.4, .06, -3, 34, .14, 18, '#a9a096');
  for (const n of nomi) { const m = B[n].build(G); if (m) m.matrixAutoUpdate = false; } scene.add(G);
  // muri e arredi che fermano chi cammina
  const o = (x, z, r) => k.ostacolo(x, z, r); for (let x = -16.4; x < -4.6; x += 1.1) if (Math.abs(x + 10.8) > .1) o(x, -4, 1); for (let z = -4; z > -12; z -= 1.2) { o(-5.5, z, .95); o(-16.2, z, .95); } for (let x = -1.3; x < 14; x += 1.1) o(x, -13.2, 1); for (let z = -12; z < 6; z += 1.1) o(17.5, z, 1.05);
  for (const [x, z] of [[-3.4, 4.4], [8.6, 3.2], [-3.3, -9.2], [-17.2, 4.6], [13.6, -8.8]]) o(x, z, .22); o(1.2, -.6, .95); o(11, -2.6, 1.3); o(13, 2.4, .9); o(5.2, 4.2, .6); o(-.6, 3.9, .6); for (const [x, z] of [[-15.2, -.9], [-13.2, .5], [-8.2, .5], [-6.2, -.9], [-11.9, 2], [-9.5, 2]]) o(x, z, .55);
};
CAFFE.semplice = si => { if (lontano && lontano.visible !== si) { lontano.visible = si; A && A.ombra(true); } };
CAFFE.monta = app => { A = CAFFE.regia = app; };
CAFFE.vicino = () => { if (!A || A.modo() !== 'cammina') return null; if (CAFFE.qui) return CAFFE.qui === 'cabaret' ? CAFFE.cabaret.vicino() : CAFFE.dentro.vicino(); if (MONDO.interno || A.io.y > 1) return null; if (Math.hypot(A.io.x - portaC.x, A.io.z - portaC.z) < 5.5) return ['Entra a La Comète Folle', CAFFE.entraCabaret]; return Math.hypot(A.io.x - porta.x, A.io.z - porta.z) < 5.5 ? ['Entra nel ' + CAFFE.nome, CAFFE.entra] : null; };
const presi = {}, pezzo = n => presi[n] = presi[n] || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/' + n + '.js' + (window.V_FILE || ''); s.onload = ok; s.onerror = () => { s.remove(); delete presi[n]; no(new Error(n)); }; document.body.append(s); });
const basi = CAFFE.basi = async () => { if (typeof PARIGI === 'undefined') await pezzo('caffe-materia'); if (typeof EPOCA === 'undefined') await pezzo('caffe-gente'); };
CAFFE.entra = () => entrando = entrando || (async () => { A.suggerisci('Apro la porta del caffè…'); try { await basi(); if (!window.PITTURA_ok) { await pezzo('caffe-foto'); window.PITTURA_ok = true; } if (!CAFFE.dentro) await pezzo('caffe-dentro'); await CAFFE.dentro.entra(A); } catch (e) { console.error(e); A.suggerisci('Il caffè non si è aperto. Controlla la connessione e riprova.'); } entrando = null; })();
// il cabaret: stessi materiali del caffè, sala sua. La musica si prepara nel momento del tocco, altrimenti l'iPhone la blocca
CAFFE.sblocca = () => { const a = CAFFE.voce = CAFFE.voce || new Audio(); a.playsInline = true; if (!a.src) a.src = 'musica/can-can.mp3'; a.muted = true; a.play().then(() => { if (!CAFFE.mostra || !CAFFE.mostra.va) { a.pause(); a.currentTime = 0; } a.muted = false; }).catch(() => { a.muted = false; }); try { CAFFE.ctx = CAFFE.ctx || new (window.AudioContext || window.webkitAudioContext)(); CAFFE.ctx.resume(); } catch (e) { } };
CAFFE.entraCabaret = () => { CAFFE.sblocca(); return entrando = entrando || (async () => { A.suggerisci('Si apre la porta del cabaret…'); try { await basi(); if (!CAFFE.dentro) await pezzo('caffe-dentro'); if (!CAFFE.cabaret) await pezzo('caffe-cabaret'); await CAFFE.cabaret.entra(A); } catch (e) { console.error(e); A.suggerisci('Il cabaret non si è aperto. Controlla la connessione e riprova.'); } entrando = null; })(); };
// da fuori: si arriva davanti alla porta
CAFFE.vai = () => A.velo(() => { VITA.fuori(); A.chiudi(); A.setModo('cammina'); const [x, z, yaw, pitch] = CAFFE.luogo.arriva; Object.assign(A.io, { x, z, y: 0, yaw, pitch, vai: null }); });
let riprova = 0;
const avvicina = t => { if (!A || CAFFE.piazza && CAFFE.piazza.pronta && CAFFE.piazza.pronta() || t < riprova || MONDO.interno) return; const p = A.cam.position, c = CAFFE.luogo.c; if (Math.hypot(p.x - c.x, p.z - c.z) > 95 || p.y > 90) return; riprova = 1e9; (async () => { try { await basi(); if (!CAFFE.piazza) await pezzo('caffe-piazza'); await CAFFE.piazza.apri(A); } catch (e) { console.warn('piazzetta', e); riprova = t + 20; } })(); };
CAFFE.anima = (t, dt) => { avvicina(t); if (CAFFE.piazza && CAFFE.piazza.anima) CAFFE.piazza.anima(t, dt); if (CAFFE.dentro) CAFFE.dentro.anima(t, dt); if (CAFFE.cabaret) CAFFE.cabaret.anima(t, dt); };
}
