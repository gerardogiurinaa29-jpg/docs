// Il Café des Onze Pinceaux: la facciata in città e la porta. L'interno, gli artisti e la camera dei pittori si caricano solo entrando.
const CAFFE = { nome: 'Café des Onze Pinceaux', qui: false, img: 'caffe/' };
{
const V3 = THREE.Vector3, TAU = Math.PI * 2, RG = 174.5, POSTO = 39, a = POSTO / 96 * TAU, S = Math.sin(a), C = Math.cos(a);
// luogo: come gli altri della città, così si apre anche con il link #caffe-artisti
CAFFE.luogo = { id: 'caffe-artisti', nome: CAFFE.nome, chi: 'Parigi, fra il 1870 e il 1920', txt: 'Un caffè d’epoca dove siedono undici pittori, da Monet a Modigliani. Scegline uno e fatti una foto insieme: la foto diventa un dipinto.', a, c: new V3(S * RG, 0, C * RG), h: 7, raggio: 9, arriva: [S * (RG - 11), C * (RG - 11), a + Math.PI, .04] };
CAFFE.sgombro = (x, z) => { const s = x * S + z * C, l = Math.abs(x * C - z * S); return s > 154 && s < 182 && l < 8; };
// niente erba né siepi fra i tavolini e sotto la casa
CAFFE.terrazza = (x, z) => { const s = x * S + z * C, l = Math.abs(x * C - z * S); return s > RG - 6 && s < RG + 4 && l < 7; };
{ const altri = QUADRI.sgombro; QUADRI.sgombro = (x, z) => altri(x, z) || CAFFE.sgombro(x, z); }
let A = null, entrando = null;
const porta = new V3(S * (RG - 2.6), 0, C * (RG - 2.6));

CAFFE.crea = scene => {
  const { kit, TR } = GAL.c, M = new THREE.Matrix4().makeRotationY(a + Math.PI).setPosition(CAFFE.luogo.c), k = kit(M), ve = '#17443a', vs = '#0f3029', cr = '#f2e4c8', W = 10.4;
  k.box('pietra', 0, .1, 1.2, W + 1.2, .2, 7.4, '#e4d8c2'); k.box('pietra', 0, 3, -1.4, W, 6, 2.6, cr); k.box('pietra', 0, 3.95, -.02, W + .3, .16, .5, '#e9dcc0'); k.box('pietra', 0, 6.02, -1.35, W + .5, .3, 3.1, '#e9dcc0');
  // tetto di zinco con gli abbaini
  { const g = new THREE.CylinderGeometry(.74, 1, 1.9, 4, 1); g.rotateY(Math.PI / 4); k.add('titanio', g, TR(0, 7.1, -1.4, 0, 0, 0, W * .72, 1, 2.15), '#8d99a3'); for (const x of [-3, 0, 3]) { k.box('pietra', x, 6.95, .1, 1.2, 1.5, .7, cr); k.box('luce', x, 6.95, .46, .8, 1.1, .02, '#ffce8a'); k.box('lucido', x, 6.95, .48, .05, 1.1, .03, '#f6efe0'); k.box('lucido', x, 7.05, .48, .8, .05, .03, '#f6efe0'); k.box('titanio', x, 7.76, .12, 1.4, .12, .86, '#7f8b95'); } }
  // finestre del piano alto, con ringhiere
  for (const x of [-3.6, -1.2, 1.2, 3.6]) { k.box('lucido', x, 4.95, -.08, 1.12, 1.6, .06, '#33424a'); k.box('luce', x, 4.95, -.05, .92, 1.42, .02, '#e8b873'); for (const e of [-1, 1]) k.box('lucido', x + e * .72, 4.95, -.06, .34, 1.6, .06, '#7f9aa0'); k.box('lucido', x, 4.95, -.03, .05, 1.42, .03, '#f6efe0'); k.box('lucido', x, 4.42, .12, 1.3, .05, .05, '#1a1d1e'); for (let i = 0; i < 8; i++) k.box('lucido', x - .6 + i * .171, 4.2, .12, .025, .44, .025, '#1a1d1e'); }
  // vetrine di legno verde e porta
  k.box('lucido', 0, 1.95, -.04, W - .3, 3.6, .1, ve); const vetro = (x, w) => { k.box('luce', x, 1.9, .03, w, 1.9, .02, '#ffc87c'); k.box('lucido', x, .62, .06, w, .55, .06, vs); for (const e of [-1, 0, 1]) k.box('oro', x + e * w / 2, 1.9, .06, .05, 1.96, .05, '#ffe0a0'); k.box('oro', x, 2.42, .06, w, .045, .05, '#ffe0a0'); k.box('oro', x, .93, .06, w, .045, .05, '#ffe0a0'); for (let i = 0; i < 5; i++) k.sph('lucido', x - w * .36 + i * w * .18, 1.02, .05, .07, ['#6b2f1e', '#26352e', '#8c2f3b', '#caa45a', '#3a4a5a'][i], 1.7, 10); };
  vetro(-3.15, 3); vetro(3.15, 3); k.box('luce', 0, 1.6, .03, 1.5, 2.5, .02, '#ffd596'); for (const e of [-1, 0, 1]) k.box('lucido', e * .76, 1.6, .07, e ? .12 : .08, 2.6, .08, '#6b3220'); for (const y of [.42, .95, 2.88]) k.box('lucido', 0, y, .07, 1.5, y < .5 ? .5 : .08, .07, '#6b3220'); for (const e of [-1, 1]) k.sph('oro', e * .12, 1.4, .13, .045, '#ffe0a0', 1, 10); for (const x of [-1.45, 1.45, -4.85, 4.85]) { k.box('lucido', x, 1.95, .05, .3, 3.5, .12, vs); k.box('oro', x, 3.52, .08, .36, .08, .16, '#ffe0a0'); }
  k.box('lucido', 0, 3.42, .1, 7.2, .78, .1, vs); k.pan('insegna', 0, 3.42, .17, 6.2, .775, CITTA.segno('CAFÉ DES ONZE PINCEAUX', '#f7d77a', '#0f3029')); for (const e of [-1, 1]) k.box('oro', 0, 3.42 + e * .4, .15, 7.2, .04, .06, '#ffe0a0');
  // tenda a righe
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const x = s * 3.15 - 1.58 + i * .35; k.box('stoffa', x, 2.96, .82, .35, .03, 1.62, i % 2 ? '#fff4dc' : '#a5232f', 0, .32); k.box('stoffa', x, 2.6, 1.585, .33, .2, .02, i % 2 ? '#fff4dc' : '#a5232f'); }
  // tavolini e sedie sul marciapiede
  const sedia = (x, z, r) => { const sn = Math.sin(r), cs = Math.cos(r); k.box('lucido', x, .66, z, .4, .04, .4, '#a5232f', r); k.box('lucido', x - sn * .2, .92, z - cs * .2, .4, .42, .03, '#c7a06a', r); for (const p of [-1, 1]) for (const q of [-1, 1]) k.box('lucido', x + (p * cs + q * sn) * .17, .43, z + (-p * sn + q * cs) * .17, .03, .46, .03, '#3a2416', r); };
  for (const [x, z] of [[-3.9, 2.3], [-2.1, 3.3], [2.1, 3.3], [3.9, 2.3]]) { k.cyl('lucido', x, .94, z, .36, .36, .035, '#f7f2e8', 24); k.cyl('oro', x, .925, z, .37, .37, .02, '#ffe0a0', 24); k.cyl('lucido', x, .55, z, .03, .03, .76, '#1a1d1e', 8); k.cyl('lucido', x, .22, z, .22, .06, .05, '#1a1d1e', 14); sedia(x - .62, z + .1, 1.4); sedia(x + .62, z - .05, -1.7); k.cyl('lucido', x + .08, 1.02, z, .03, .04, .12, '#7fa05a', 10); k.ostacolo(x, z, .62); }
  // globi a gas e lavagna
  for (const x of [-5, 5]) { k.cyl('lucido', x, 1.7, 3.6, .07, .045, 3, '#12302a', 10); k.sph('luce', x, 3.35, 3.6, .2, '#ffe2ab', 1, 16); k.cyl('oro', x, 3.14, 3.6, .1, .13, .06, '#ffe0a0', 14); k.ostacolo(x, 3.6, .25); }
  k.box('lucido', 1.62, .78, 1.7, .62, 1.05, .05, '#6b3220', -.3, -.12); k.pan('insegna', 1.6, .86, 1.745, .5, .0625, CITTA.segno('PHOTO', '#ffffff', '#20352e'), -.3, '#fff', -.12); k.ostacolo(1.62, 1.7, .4);
  for (let x = -4.6; x < 5; x += 1.15) k.ostacolo(x, -1.1, 1.1);
};
CAFFE.monta = app => { A = CAFFE.regia = app; };
CAFFE.vicino = () => { if (!A || A.modo() !== 'cammina') return null; if (CAFFE.qui) return CAFFE.dentro.vicino(); if (MONDO.interno || A.io.y > 1) return null; return Math.hypot(A.io.x - porta.x, A.io.z - porta.z) < 5.5 ? ['Entra nel ' + CAFFE.nome, CAFFE.entra] : null; };
const pezzo = n => new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/' + n + '.js' + (window.V_FILE || ''); s.onload = ok; s.onerror = () => { s.remove(); no(new Error(n)); }; document.body.append(s); });
CAFFE.entra = () => entrando = entrando || (async () => { A.suggerisci('Apro la porta del caffè…'); try { if (typeof PARIGI === 'undefined') await pezzo('caffe-materia'); if (!window.PITTURA_ok) { await pezzo('caffe-foto'); window.PITTURA_ok = true; } if (!CAFFE.dentro) await pezzo('caffe-dentro'); await CAFFE.dentro.entra(A); } catch (e) { console.error(e); A.suggerisci('Il caffè non si è aperto. Controlla la connessione e riprova.'); } entrando = null; })();
// da fuori: si arriva davanti alla porta
CAFFE.vai = () => A.velo(() => { VITA.fuori(); A.chiudi(); A.setModo('cammina'); const [x, z, yaw, pitch] = CAFFE.luogo.arriva; Object.assign(A.io, { x, z, y: 0, yaw, pitch, vai: null }); });
CAFFE.anima = (t, dt) => { if (CAFFE.dentro) CAFFE.dentro.anima(t, dt); };
}
