// La chiave digitale: chi arriva da un link-chiave entra subito nella galleria personale dell'artista, con le sue opere alle pareti.
const CHIAVE = { attesa: /[?&]chiave\b/.test(location.search) };
{
  const foto = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  // appende un'opera intera, un po’ più grande del vero, con la sua cornice
  const appendi = (Q, o, lato, s, y, tetto) => {
    const S = Q.S, { TR } = GAL.c, mis = /(\d+(?:[.,]\d+)?)\s*x\s*(\d+(?:[.,]\d+)?)/.exec(o.a.o[o.n][2] || ''), vero = mis ? Math.max(...mis.slice(1).map(v => +v.replace(',', '.'))) / 100 : 1.2, L = Math.min(tetto, Math.max(1.55, vero * 1.25)), m = Math.min(L / Math.max(o.im.width, o.im.height), GAL.linea(S, lato, s, y) / o.im.width), w = o.im.width * m, h = o.im.height * m;
    const [x, z, ry, nx, nz] = lato === 'sx' ? [-S.w / 2 + .06, s, Math.PI / 2, 1, 0] : lato === 'dx' ? [S.w / 2 - .06, s, -Math.PI / 2, -1, 0] : [s, S.d - .06, Math.PI, 0, -1], M = TR(x, y, z, 0, ry), P = (a, b, c) => M.clone().multiply(TR(a, b, c));
    const t = new THREE.Texture(o.im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = K.AN || 8; t.needsUpdate = true;
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); q.userData.mia = 1; q.applyMatrix4(Q.M.clone().multiply(P(0, 0, .04))); GAL.c.scene.add(q);
    for (const e of [-1, 1]) { Q.pezzo('iOro', new THREE.BoxGeometry(.08, h + .16, .08), P(e * (w / 2 + .04), 0, 0), '#ffd98a', 1.3); Q.pezzo('iOro', new THREE.BoxGeometry(w, .08, .08), P(0, e * (h / 2 + .04), 0), '#ffd98a', 1.3); }
    if (o.finta) return; const p = new THREE.Vector3(x, y, z).applyMatrix4(Q.M), n = new THREE.Vector3(nx, 0, nz).transformDirection(Q.M); MONDO.opere.push({ q: ARTISTI.indexOf(o.a), a: o.a, num: o.n, p, n, w, h, gal: Q.zona, y: S.quota || 0 });
  };
  CHIAVE.appendi = appendi; // la usa anche il vernissage; un'opera «finta» si appende senza scheda
  STANZE.tipi.personale = { n: 'Galleria', w: 6.6, d: 7.8, h: 4, chi: [], p: [0, 6.3, 'Uno spazio così per le tue opere', 'spazi'], fa: (Q, r, o) => {
    const S = Q.S, col = '#f8f3e8'; S.amb = [.5, .48, .45]; for (let z = 2.1; z < S.d - 1; z += 2.9) S.luci.push({ p: [0, S.h - .4, z], c: '#fff0d8', i: 3 }); const op = o.opere, L = o.posti || [['fondo', 0, 1.85, 2.3], ['sx', 4.4, 1.8, 2.2], ['dx', 4.4, 1.8, 2.2]]; GAL.fari(S, L.map(l => l.slice(0, 3)), 1.7, '#fff1d8');
    GAL.guscio(Q, '#efe4cd'); Q.pav('iSpina', 1.8, '#f6dfc0'); Q.soff('iP', 1, '#fbf7ee'); for (const a of ['sx', 'dx', 'fondo']) Q[a]('iP', 1, a === 'fondo' ? '#7c3b46' : col);
    const l = (S.w - 2.2) / 2; for (const s of [-1, 1]) GAL.piastra('iP', Q.M, S, [s < 0 ? -S.w / 2 : 1.1, 0, .02], [1, 0, 0], [0, 1, 0], l, S.h, [0, 0, 1], 1, col); GAL.piastra('iP', Q.M, S, [-1.1, 2.7, .02], [1, 0, 0], [0, 1, 0], 2.2, S.h - 2.7, [0, 0, 1], 1, col);
    Q.k.box('pietra', 0, S.h / 2, -.2, S.w + .6, S.h, .3, '#efe4cd'); Q.k.pan('iLed', 0, 1.35, .03, 2.1, 2.7, [0, 0, 1, 1], 0, '#dbe9f2'); for (const e of [-1, 0, 1]) Q.box('iLuc', e * 1.07, 1.35, .06, .08, 2.7, .08, '#5a3a22'); Q.box('iLuc', 0, 2.72, .06, 2.3, .1, .1, '#5a3a22'); Q.muro(-S.w / 2, S.w / 2, -.3, .05); Q.k.pan('insegna', 0, 3.02, .06, 1.9, .2375, CITTA.segno('USCITA'));
    L.forEach((p, i) => op[i] && appendi(Q, op[i], ...p)); Q.k.pan('insegna', 0, 3.5, S.d - .05, 3.6, .45, CITTA.segno((o.titolo || o.artista.n).toUpperCase()), Math.PI);
    GAL.panca(Q, 0, 3.4, 1.5, '#5a1524'); GAL.pianta(Q, -S.w / 2 + .7, S.d - .8, 2, '#c9703f', 1); GAL.pianta(Q, S.w / 2 - .7, S.d - .8, 2, '#c9703f', 1); } };
  // la mostra scelta da un visitatore: da una a nove opere, la sala si allunga quanto serve
  STANZE.tipi.mostra = { ...STANZE.tipi.personale, n: 'Mostra', w: 7.4 };
  CHIAVE.sala = async (m, A) => {
    const op = (await Promise.all(m.o.map(({ a, n, hd }) => foto(hd).then(im => ({ a, n, im }))))).filter(o => o.im); if (!op.length) return A.suggerisci('Le opere non si sono caricate. Controlla la connessione e riprova.');
    const T = STANZE.tipi.mostra, file = Math.ceil((op.length - 1) / 2); T.d = 4.8 + 3.1 * Math.max(1, file); T.p = [0, T.d - 1.5, 'Crea la tua mostra', 'mostra'];
    const posti = [['fondo', 0, 1.85, 2.3]]; for (let i = 0; i < op.length - 1; i++) posti.push([i % 2 ? 'dx' : 'sx', 3.4 + 3.1 * (i / 2 | 0), 1.8, 2.2]);
    const seme = [...m.t + m.o.map(o => o.k)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1e8, 7) + 1; A.chiudi();
    // le sale di mostre precedenti si buttano: sul telefono la memoria conta
    const vecchie = Object.keys(STANZE.fatte).filter(k => k.startsWith('mostra:') && k !== 'mostra:' + seme).map(k => [k, STANZE.fatte[k]]);
    await VITA.entraStanza({ tipo: 'mostra', seme, nome: m.t + (m.di ? ', di ' + m.di : ''), titolo: m.t, opere: op, posti });
    for (const [k, s] of vecchie) { delete STANZE.fatte[k]; s.G.removeFromParent(); s.G.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.userData.mia) { q.material.map.dispose(); q.material.dispose(); } }); for (let i = MONDO.opere.length; i--;) if (MONDO.opere[i].gal === s.zona) MONDO.opere.splice(i, 1); }
  };
  // il visitatore entra; uscendo si ritrova sul viale, davanti alle opere dell'artista
  CHIAVE.entra = async a => {
    const op = (await Promise.all(a.o.map((_, n) => foto(OPERA_HD(`${a.id}-${n}`)).then(im => ({ a, n, im }))))).filter(o => o.im), v = MONDO.opere.find(o => o.a === a && o.via != null);
    let da; if (v) { const p = v.p.clone().addScaledVector(v.n, 3.1); da = { x: p.x, z: p.z, y: 0, yaw: Math.atan2(v.p.x - p.x, v.p.z - p.z) }; }
    VITA.entraStanza({ tipo: 'personale', seme: ARTISTI.indexOf(a) + 1, nome: 'La galleria di ' + a.n, artista: a, opere: op, da });
  };
}
