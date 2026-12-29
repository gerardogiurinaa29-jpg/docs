// I cataloghi delle fiere: dove si comprano, a che pagina c'è ogni artista, e l'espositore nelle gallerie.
// Per aggiungere un catalogo: una voce qui, le pagine in cataloghi/<id>/p/, la riga in CATALOGHI (gallerie.js) e la copertina nel foglio img/cataloghi-coperte.jpg.
const CATA = {
  // i negozi, con la pagina del libro
  libri: {
    miami: { n: 'Catalogo Miami 2026', pagg: 448, isbn: '9788898325016', dm: 'https://www.daphnemuseum.net/miami2026.html', lettore: 'https://www.daphnemuseum.net/flipbook/reader.html?pdf=MIAMI_2026.pdf', negozi: [
      ['Amazon', 'https://www.amazon.it/dp/8898325010'],
      ['Feltrinelli', 'https://www.lafeltrinelli.it/miami-2026-catalogo-internazionale-d-libro-re-d-italia-art/e/9788898325016'],
      ['Mondadori', 'https://www.mondadoristore.it/miami-2026-catalogo-internazionale-d-arte-ediz-italiana-e-inglese-libro-re-d-italia-art/p/9788898325016'],
      ['IBS', 'https://www.ibs.it/miami-2026-catalogo-internazionale-d-libro-re-d-italia-art/e/9788898325016']] },
    bruxelles: { n: 'Catalogo Bruxelles 2025', pagg: 304, isbn: '9788898325948', dm: 'https://www.daphnemuseum.net/bruxelles2025.html', lettore: 'https://www.daphnemuseum.net/flipbook/reader.html?pdf=bruxelles2025.pdf', negozi: [ // la pagina di Mondadori non è ancora stata trovata
      ['Amazon', 'https://www.amazon.it/dp/8898325940'],
      ['Feltrinelli', 'https://www.lafeltrinelli.it/catalogo-bruxelles-2025-collezioni-private-libro-re-d-italia-art/e/9788898325948'],
      ['IBS', 'https://www.ibs.it/catalogo-bruxelles-2025-collezioni-private-libro-re-d-italia-art/e/9788898325948']] },
    dubai: { n: 'Catalogo Dubai 2025', pagg: 296, isbn: '9788898325900', dm: 'https://www.daphnemuseum.net/dubai2025.html', negozi: [
      ['Amazon', 'https://www.amazon.it/dp/8898325908'],
      ['Feltrinelli', 'https://www.lafeltrinelli.it/dubai-2025-private-italian-art-libro-vari/e/9788898325900'],
      ['Mondadori', 'https://www.mondadoristore.it/dubai-2025-private-italian-art-collections-collezioni-private-d-arte-italiana-catalogo-della-mostra-dubai-17-20-aprile-2025-ediz-illustrata-libro/p/9788898325900'],
      ['IBS', 'https://www.ibs.it/dubai-2025-private-italian-art-libro-vari/e/9788898325900']] }
  },
  // artista:pagina, dal testo dei tre PDF
  pagine: {
    miami: '00:20 01:24 02:30 03:42 04:54 05:84 06:106 07:108 08:114 09:118 10:122 11:129 12:132 13:147 14:151 15:152 16:153 17:154 18:155 19:156 20:157 21:158 22:159 23:160 24:161 25:162 26:164 27:166 28:167 29:168 30:169 31:170 32:171 33:172 34:173 35:174 36:175 37:176 38:177 39:178 40:179 41:180 42:181 43:182 44:183 45:184 46:185 47:186 48:188 49:189 50:190 51:192 52:193 53:194 54:195 55:196 56:197 57:198 58:199 59:200 60:201 61:202 62:203 63:204 64:205 65:206 66:207 67:208 68:209 69:210 70:211 71:212 72:213 73:214 74:215 75:216 76:217 77:218 78:219 79:220 80:221 81:222 82:223 83:224 84:225 85:226 86:227 87:228 88:229 89:230 90:231 91:232',
    bruxelles: '00:20 01:24 02:28 03:36 04:44 05:66 06:84 07:86 08:81 09:92 10:96 11:101 12:104 13:63 14:135 19:136 25:140 26:142 41:138 48:159 54:139 59:144 70:146 74:147 80:153',
    dubai: '00:20 01:22 02:26 03:34 04:42 05:64 06:82 07:86 08:78 09:92 10:98 11:110 12:100 13:60 19:134 25:136 26:140 54:137 59:138 74:158'
  }, posti: []
};
{
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, ID = Object.keys(CATA.libri), PAG = {};
  ID.forEach(c => CATA.pagine[c].split(' ').forEach(v => { const [a, p] = v.split(':'); (PAG['m' + a] = PAG['m' + a] || []).push([c, +p]); }));
  CATA.di = a => PAG[a.id] || []; // i cataloghi in cui c'è l'artista: [[catalogo, pagina], …]

  // ---------- la riga con i negozi ----------
  document.head.append(el('style', '', `.negozi{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;justify-content:center;font-size:14px;line-height:1.3}.negozi p{margin:0;flex-basis:100%;text-align:center;color:#e2d3bb}.negozi a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:10px;background:#ffffff1c;color:#f7ecd8;text-decoration:none;font-weight:600}.negozi a:hover,.negozi a:focus-visible{background:var(--oro);color:#241a0d}.negozi .dm{background:none;box-shadow:inset 0 0 0 1px var(--oro);color:var(--oro)}.libri{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:26px 16px;margin-top:14px}.suoi .negozi{justify-content:flex-start;margin-top:12px}#libro .negozi{margin-top:10px}.esci{position:absolute;z-index:2;left:calc(10px + env(safe-area-inset-left,0px));top:calc(10px + var(--st));background:var(--oro);color:#241a0d;font-size:15px;font-weight:700;border-radius:14px;box-shadow:0 2px 12px #0008}#libro .x{z-index:2;top:calc(10px + var(--st));right:calc(10px + env(safe-area-inset-right,0px));height:44px;min-height:44px;background:#000c;color:#fff;border-radius:50%}.conneg{display:flex;flex-direction:column;gap:8px;min-width:0}.conneg .negozi{justify-content:flex-start}.conneg .negozi p{text-align:left}@media(max-width:620px){#libro .negozi a{padding:0 11px}}@media(max-height:500px){#libro .negozi{margin-top:6px;flex-wrap:nowrap}#libro .negozi p{flex-basis:auto;text-align:left}}`));
  // il museo digitale dell'editore. Dall'artista si apre il suo lettore: il PDF di Daphne ha due pagine di copertina in più, quindi il numero è +2.
  // Oggi il lettore parte sempre da pagina 1; il numero è scritto sul tasto e nell'indirizzo (page=), pronto per quando lo leggerà
  const daphne = (id, t, p) => { const l = CATA.libri[id], a = el('a', 'dm', t); a.href = p && l.lettore ? `${l.lettore}&page=${p + 2}` : l.dm; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', `${l.n} sul Daphne Museum${p && l.lettore ? ', pagina ' + (p + 2) : ''}`); return a; };
  CATA.negozi = id => { const l = CATA.libri[id], d = el('div', 'negozi'); d.append(el('p', '', 'In distribuzione nelle librerie Feltrinelli e Mondadori. Compralo online:')); l.negozi.forEach(([n, u]) => { const a = el('a', '', n); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', `Compra ${l.n} su ${n}`); d.append(a); }); d.append(daphne(id, 'Daphne Museum')); const b = el('button', 'pr', 'Compralo con i Piero'); b.setAttribute('aria-label', `Compra ${l.n} con i Piero`); b.onclick = () => CATA.compra(id); d.append(b); return d; };
  // dai negozi esterni i Piero non valgono: con i Piero si compra da I-Piero, dalla cassa. Il prezzo fisso, se c'è, è prezzo: in CATA.libri
  CATA.compra = id => { const l = CATA.libri[id]; chiudi(); CASSA.vendi({ k: 'catalogo-' + id, tipo: 'catalogo', t: l.n, sotto: `${l.pagg} pagine, ISBN ${l.isbn}`, img: `img/cat-${id}.jpg`, prezzo: l.prezzo }, RUOLO.A.apri); };
  CATA.sotto = (libro, id) => { const v = libro.querySelector('.negozi'); if (v) v.remove(); libro.append(CATA.negozi(id)); };
  CATA.scheda = (carta, id) => { const d = el('div', 'conneg'); d.append(carta, CATA.negozi(id)); return d; };

  // ---------- «Esci dalla galleria» ----------
  // lo stesso tasto della passeggiata, anche sopra la scheda dell'artista e sopra il catalogo. CATA.fuori lo mettono app.js e leggera.js.
  // In città c'è solo se si è davvero dentro (e si vede #bEsci); senza 3D la galleria è la scheda
  const uscita = dove => { let b = dove.querySelector('.esci'); if (!b) { b = el('button', 'esci'); b.onclick = () => { chiudi(); CATA.fuori(); }; dove.append(b); } const e = document.querySelector('#bEsci'), leggera = typeof VITA === 'undefined'; b.textContent = leggera ? 'Esci dalla galleria' : e.textContent; b.hidden = !CATA.fuori || (leggera ? dove === li && document.querySelector('#artista').hidden : getComputedStyle(e).display === 'none' || !(MONDO.interno || VITA.galleria())); };

  // ---------- sfogliare ----------
  // Il lettore si apre sopra a tutto e non chiude niente: quando si chiude si è di nuovo nello spazio, o nella scheda, da cui si era partiti.
  // Si chiude con la ×, con «Chiudi», con Esc e con il gesto «indietro» del telefono
  const li = el('section'); li.id = 'libro'; li.hidden = true; li.setAttribute('role', 'dialog'); li.setAttribute('aria-label', 'Catalogo'); li.innerHTML = '<button class="x" aria-label="Chiudi il catalogo">×</button><div class="tav"><img class="a" alt=""><img class="b" alt=""></div><div class="cmd"><button class="sec i">Indietro</button><input type="range" min="1" aria-label="Pagina"><button class="sec v">Avanti</button><span></span><button class="pr f">Chiudi</button></div>'; document.body.append(li);
  let cat = null, pag = 1, passo = false; const lq = s => li.querySelector(s), url = n => `../cataloghi/${cat[1]}/p/${String(n).padStart(3, '0')}.jpg`, due = () => innerWidth > innerHeight * 1.15 && innerWidth > 700;
  const mostra = (n, verso) => { const d = due(); n = Math.max(1, Math.min(cat[2], n)); if (d && n > 1) n -= n % 2; pag = n; const doppia = d && n > 1 && n < cat[2]; lq('.a').src = url(n); lq('.b').hidden = !doppia; if (doppia) lq('.b').src = url(n + 1); lq('input').value = n; lq('span').textContent = doppia ? `${n} e ${n + 1} di ${cat[2]}` : `${n} di ${cat[2]}`; const t = lq('.tav'); if (verso) { t.classList.remove('va', 'vi'); void t.offsetWidth; t.classList.add(verso > 0 ? 'va' : 'vi'); } for (const k of [n + 2, n + 3]) if (k <= cat[2]) new Image().src = url(k); };
  const avanti = s => mostra(pag + s * (due() ? (pag === 1 && s > 0 ? 1 : 2) : 1), s), chiudi = () => { if (li.hidden) return; li.hidden = true; if (passo) { passo = false; history.back(); } };
  CATA.aperto = () => !li.hidden;
  CATA.leggi = (id, n = 1) => { cat = [CATA.libri[id].n, id, CATA.libri[id].pagg]; lq('input').max = cat[2]; if (typeof SUONO !== 'undefined') SUONO.zitto(); document.querySelectorAll('.foglio video').forEach(v => v.pause()); if (li.hidden) try { history.pushState({ libro: 1 }, ''); passo = true; } catch (e) { } li.hidden = false; mostra(n); CATA.sotto(li, id); uscita(li); };
  lq('.i').onclick = () => avanti(-1); lq('.v').onclick = () => avanti(1); lq('.f').onclick = lq('.x').onclick = chiudi; lq('input').oninput = e => mostra(+e.target.value); lq('.tav').onclick = e => avanti(e.clientX > innerWidth / 2 ? 1 : -1);
  { let x0; li.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true }); li.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45 && e.target.tagName !== 'INPUT') { avanti(d < 0 ? 1 : -1); e.preventDefault(); } }); }
  addEventListener('popstate', () => { passo = false; li.hidden = true; });
  addEventListener('keydown', e => { if (li.hidden) return; if (e.code === 'ArrowRight') avanti(1); if (e.code === 'ArrowLeft') avanti(-1); if (e.code === 'Escape') { e.stopImmediatePropagation(); chiudi(); } }, true);
  CATA.sfoglia = (id, p = 1) => { if (typeof VITA !== 'undefined' && VITA.sfoglia) VITA.sfoglia(CATALOGHI.find(c => c[1] === id), p); else CATA.leggi(id, p); };
  // nella scheda dell'artista, un tasto per ogni catalogo che lo pubblica
  CATA.suScheda = a => { uscita(document.querySelector('#artista')); const v = document.querySelector('#artista .leggi'); let d = v.querySelector('.suoi'); if (!d) { d = el('div', 'suoi'); v.append(d); } d.replaceChildren(); const L = CATA.di(a); d.hidden = !L.length; d.append(el('h3', '', 'Nei cataloghi')); const s = el('div', 'scelte'); L.forEach(([c, p]) => { const b = el('button', '', `Sfoglia il ${CATA.libri[c].n}, pagina ${p}`); b.onclick = () => CATA.sfoglia(c, p); s.append(b); }); d.append(s, el('h3', '', 'Sul Daphne Museum')); const m = el('div', 'negozi'); L.forEach(([c, p]) => m.append(daphne(c, CATA.libri[c].n.replace('Catalogo ', '') + (CATA.libri[c].lettore ? ', pagina ' + (p + 2) : ''), p))); d.append(m); };

  // ---------- il bookshop senza 3D, per telefoni e tablet: lo apre leggera.js ----------
  CATA.bookshop = apri => { let F = document.querySelector('#bookshopF'); if (!F.dataset.ok) { F.dataset.ok = 1; ID.forEach(c => { const b = el('button', 'carta'), m = el('img'); m.src = `img/cat-${c}.jpg`; m.alt = ''; m.style.objectFit = 'contain'; b.append(m, el('b', '', CATA.libri[c].n), el('span', '', 'Tocca per sfogliarlo')); b.onclick = () => CATA.sfoglia(c); F.querySelector('.libri').append(CATA.scheda(b, c)); }); } apri('#bookshopF'); };
  { const F = el('section', 'foglio largo'); F.id = 'bookshopF'; F.hidden = true; F.innerHTML = '<button class="x" data-chiudi aria-label="Chiudi">×</button><h2>Bookshop</h2><p>I cataloghi delle nostre fiere, da sfogliare e da comprare.</p><div class="libri"></div>'; document.body.append(F); }

  // ---------- l'espositore nelle gallerie ----------
  // un foglio solo con le tre copertine, nell'ordine di CATA.libri
  CATA.prepara = (mat, B, K) => { const t = new THREE.TextureLoader().load('img/cataloghi-coperte.jpg'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mat.coperta = GAL.interno({ map: t, roughness: .5 }); B.coperta = new K.Batch(mat.coperta); };
  // x, z = centro; ry = da che parte si legge. Colori e misure si cambiano qui
  CATA.espone = (Q, a, x, z, ry) => {
    const L = CATA.di(a), P = .4, l = L.length * P + .12, { TR } = GAL.c, F = TR(x, 0, z, 0, ry, 0), T = (u, y, v, rx = 0) => F.clone().multiply(TR(u, y, v, rx, 0, 0)), bl = (u, y, v, w, h, d, c, rx) => Q.pezzo('iLuc', new THREE.BoxGeometry(w, h, d), T(u, y, v, rx), c), I = .55, c = Math.cos(I), s = Math.sin(I);
    bl(0, .44, -.02, l - .1, .88, .26, '#f7f4ec'); bl(0, .97, 0, l, .03, .5, '#3a2a1e', I); bl(0, .97 - .235 * s + .025 * c, .235 * c + .025 * s, l, .04, .02, '#3a2a1e', I);
    L.forEach(([id, p], j) => { const u = (j - (L.length - 1) / 2) * P, i = ID.indexOf(id), g = new THREE.PlaneGeometry(.34, .425), uv = g.attributes.uv; bl(u, .97 + .032 * c, .032 * s, .345, .03, .43, '#e9e2d4', I); for (let q = 0; q < 4; q++) uv.setX(q, (i + .004 + uv.getX(q) * .992) / ID.length);
      const t = T(u, .97 + .049 * c, .049 * s, I - Math.PI / 2); Q.pezzo('coperta', g, t, '#ffffff', 1.1); CATA.posti.push({ p: new THREE.Vector3().setFromMatrixPosition(t).applyMatrix4(Q.M), zona: Q.zona, id, pag: p }); });
    const e = Math.abs(Math.sin(ry)) > .5, mx = (e ? .5 : l) / 2, mz = (e ? l : .5) / 2; Q.muro(x - mx, x + mx, z - mz, z + mz, 0, 1.2);
  };
  // un leggio del bookshop: il catalogo si apre dalla copertina
  CATA.leggio = (Q, id, x, y, z) => CATA.posti.push({ p: new THREE.Vector3(x, y, z).applyMatrix4(Q.M), zona: Q.zona, id, pag: 1 });
  const apri = c => CATA.sfoglia(c.id, c.pag), qui = (x, z, y) => { const g = GAL.dentro(x, z, y); return g ? CATA.posti.filter(c => c.zona === g) : []; };
  CATA.vicino = (x, z, y) => { const c = qui(x, z, y).reduce((b, c) => { const d = Math.hypot(c.p.x - x, c.p.z - z); return d < b[0] ? [d, c] : b; }, [1.9, null])[1]; return c && ['Sfoglia il ' + CATA.libri[c.id].n, () => apri(c)]; };
  CATA.mira = (ray, x, z, y) => { const d = c => ray.origin.distanceTo(c.p), c = qui(x, z, y).filter(c => d(c) < 9 && ray.distanceToPoint(c.p) < .24).sort((a, b) => ray.distanceToPoint(a.p) - ray.distanceToPoint(b.p))[0]; if (c) apri(c); return !!c; };
}
