// Contemporanea: volumi chiari a tetto piano, vetrate a tutta altezza sfalsate, lame verticali, pensiline sottili e attici arretrati.
// È l'abito con cui la città si apre. nuova = cambia anche piazza, Tempietto, fontane, lampioni e vasi (contemporaneo.js e citta.js).
VESTI.contemporanea = ({ caso, sh, fogli, vetro, taglia, rett, estr }) => {
  const BI = '#f4f4f2', GH = '#26282b', BR = '#9a6f4e', AL = '#c3c7ca', LU = '#fff1d8', VE = '#4a5b66';
  // a ogni piano la vetrata scivola da una parte: X = inizio, w = larghezza, sui 256 punti della campata
  const PIANI = [[10, 160], [86, 160], [10, 236], [10, 160]];
  return { nuova: true, tinte: ['#f3f3f1', '#dededb', '#f6f6f4', '#c2c3c2', '#ececea', '#efeae4'], pietra: BI, cornici: BI, piatto: true, intonaco: { tinta: .22, macro: .3, rilievo: .1 }, pietraF: { tinta: .1, macro: .12, rilievo: .1 },
    salta: ['persiane', 'mensola', 'bugnato', 'coppi', 'pluviale', 'fascia', 'cornice'], dist: { solaio: 140, lame: 90, telaio: 90, lastrico: 170, attico: 320 },
    facade: () => { const f = fogli(1024, 1024, '#ffffff'); for (let j = 0; j < 4; j++) { const Y = j * 256, [a, w] = PIANI[j]; for (let i = 0; i < 4; i++) { const X = i * 256 + a; vetro(f, rett(X, Y + 16, w, 222), GH); const n = w > 200 ? 3 : 2; for (let m = 1; m < n; m++) taglia(f, GH, [X + w * m / n - 1.5, Y + 16, 3, 222]); f.x.fillStyle = 'rgba(30,34,40,.16)'; f.x.fillRect(X, Y + 238, w, 3); }
        f.x.fillStyle = 'rgba(40,44,50,.28)'; f.x.fillRect(0, Y + 251, 1024, 2); f.y.fillStyle = '#404040'; f.y.fillRect(0, Y + 250, 1024, 4); } return f.fine(); },
    shops: () => { const f = fogli(1024, 320, '#e9e9e7', K.HD * 2); for (let i = 0; i < 4; i++) { const X = i * 256; vetro(f, rett(X + 5, 22, 246, 298), GH); taglia(f, GH, [X + 5, 312, 246, 8], [X + 126, 22, 4, 298], ...(i === 1 ? [[X + 66, 22, 4, 298], [X + 186, 22, 4, 298], [X + 66, 100, 124, 4]] : [])); } return f.fine(); },
    segna: ({ w, y, n, piani, metti, r, seme }) => { const p = w.L / n, s = p / 3.7, br = caso(seme, 5); for (let j = 0; j <= piani; j++) metti('solaio', w.p(w.L / 2, y + j * 3.7), w.ry, [w.L + .24, 1, 1], '#ffffff');
      for (let j = 0; j < piani; j++) { const R = r(j), [a, l] = PIANI[R], pieno = 256 - l - 20; for (let i = 0; i < n; i++) { const X = (i + (a + l / 2) / 256) * p; if ((i * 3 + j * 5 + seme) % 4 === 0) metti('telaio', w.p(X, y + j * 3.7), w.ry, [s * l / 256, 1, 1], br < 2 ? BR : br < 4 ? '#ffffff' : GH); if (l < 200) metti('lame', w.p((i + (a < 50 ? a + l + pieno / 2 + 5 : a / 2) / 256) * p, y + j * 3.7), w.ry, [s, 1, 1], br < 2 ? BR : br < 4 ? '#fbfbfa' : '#6d7175'); } } },
    edificio: ({ p, parete, metti, H, y0, base, c }) => { const q = Math.round(Math.abs(p[0].x * 3 + p[0].z * 7)); let W = 1e9, D = 1e9, ry = 0; for (let i = 0; i < 4; i++) { const w = parete(p[i], p[(i + 1) % 4], c); metti('lastrico', w.p(w.L / 2, H + .4), w.ry, [w.L + .5, 1, 1], '#ffffff'); if (i % 2) D = Math.min(D, w.L); else { W = Math.min(W, w.L); ry = w.ry; } }
      if (H - y0 - base > 7 && caso(q, 5) < 3 && W > 6) { (CITTA.attici = CITTA.attici || []).push([c.x, c.z, H + 3.58, ry, W * .72, D * .67]); /* ci va un prato: giardini.js */ metti('attico', c.clone().setY(H + .45), ry, [W * .62, 1, D * .58], '#ffffff'); } },
    stampi: ({ crea, box, T, tel }) => {
      crea('solaio', L => { box(L, 0, -.06, .09, 1, .2, .2, BI); box(L, 0, -.18, .05, 1, .04, .1, GH); });
      // cinque lame davanti alla parte piena, una più sporgente dell'altra
      crea('lame', L => { const n = tel ? 4 : 6; for (let i = 0; i < n; i++) { const d = .16 + .24 * Math.sin((i + .6) / n * Math.PI); L.push([new THREE.BoxGeometry(.055, 3.46, d), T(-.44 + .88 * i / (n - 1), 1.85, d / 2), '#ffffff']); } });
      // cornice profonda e sottile attorno a una vetrata (larga 3,7 prima della scala)
      crea('telaio', L => { for (const s of [-1, 1]) L.push([new THREE.BoxGeometry(.07, 3.34, .46), T(s * 1.86, 1.85, .23), '#ffffff']); for (const y of [.2, 3.5]) L.push([new THREE.BoxGeometry(3.79, .07, .46), T(0, y, .23), '#ffffff']); });
      crea('lastrico', L => { box(L, 0, .22, -.14, 1, .5, .16, BI); box(L, 0, .48, -.14, 1, .03, .24, AL); });
      // attico di vetro arretrato, con il tetto che sporge
      crea('attico', L => { box(L, 0, 1.45, 0, 1, 2.9, 1, VE); for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) { box(L, -.5 + i / 6, 1.45, s * .502, .008, 2.9, .006, AL); box(L, s * .502, 1.45, -.5 + i / 6, .006, 2.9, .008, AL); } box(L, 0, 3.02, 0, 1.22, .2, 1.22, BI); box(L, 0, 2.89, 0, 1.12, .06, 1.12, LU); });
      // la pensilina corre sopra le vetrine: una lama bianca con una riga di luce sotto
      crea('marcapiano', L => { box(L, 0, .0, .42, 1, .11, .86, '#ffffff'); box(L, 0, -.07, .62, 1, .025, .05, LU); box(L, 0, .02, .02, 1, .34, .08, '#ffffff'); });
      crea('arco', L => { for (const s of [-1, 1]) box(L, s * 1.83, 2.24, .05, .05, 4.48, .12, GH); }); },
    // colonne bianche sottilissime, soffitto liscio con la luce nascosta e una balaustra di lamelle
    portico: ({ k, w, rF, TR }) => { const n = 9; for (let j = 0; j < n; j++) k.cyl('pietra', -w / 2 + .9 + (w - 1.8) * j / (n - 1), 3.5, rF - .35 + (j % 2) * .5, .13, .13, 7, BI, 18); k.box('pietra', 0, 7.2, rF - .3, w + .8, .3, 1.7, BI); k.box('luce', 0, 7.03, rF + .1, w - .8, .03, .07, '#ffe9c4'); const m = K.leggero ? 26 : 52; for (let i = 0; i <= m; i++) k.box('pietra', -w / 2 + w * i / m, 7.95, rF - .55, .05, 1.1, .16, BI); k.box('pietra', 0, 8.5, rF - .55, w + .1, .06, .24, BI); } };
};
