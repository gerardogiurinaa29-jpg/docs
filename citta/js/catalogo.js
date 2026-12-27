// I 92 artisti del catalogo Miami: stile, tecnica e via in cui si trovano. Da qui nasce la ricerca.
// Stili e vie sono una proposta redazionale, da far confermare agli artisti. Le tecniche vengono dalle didascalie del catalogo.
const GENERI = [['figurativo', 'Figurativo'], ['pop', 'Pop'], ['astratto', 'Astratto'], ['informale', 'Informale'], ['concettuale', 'Concettuale'], ['metafisico', 'Metafisico']];
const TECNICHE = [['olio', 'Olio'], ['acrilico', 'Acrilico e smalto'], ['tempera', 'Tempera'], ['mista', 'Tecnica mista'], ['collage', 'Collage e materia'], ['grafica', 'Grafica e disegno'], ['foto', 'Fotografia e digitale'], ['mosaico', 'Mosaico e intarsio'], ['tessuto', 'Tessuto e ricamo'], ['scultura', 'Scultura']];
const SCULTURE = [['marmo', 'Marmo'], ['bronzo', 'Bronzo e metallo'], ['legno', 'Legno'], ['terra', 'Terracotta e ceramica'], ['cemento', 'Terra cruda e cemento'], ['resina', 'Cartapesta e resina'], ['3d', 'Stampa 3D']];
const CATALOGO = {};
{
  // via: indice in VIALI (0 = viale della Porta, 8 = viale del Museo)
  const VIE = { 0: '03 15 22 40 44 54 28 77 63 73 27 79 80 90 88 67', 1: '', 2: '',
    3: '09 10 13 16 18 25 60 26 17 48 81 86 62 57 78', 4: '02 04 05 08 24 32 33 37 39 45 72 87 58 61 85', 5: '55 74', 6: '49 84 19 69 53', 7: '00 43 71 65 59 11 12 14 46 01', 8: '30 36 51 70 83 89 66 75 76 52', 9: '38 42 20', 10: '64 23',
    11: '07 06 21 47 68 82 29 41', 12: '34', 13: '31', 14: '91 35 50', 15: '56' };
  const STI = { pop: '00 01 03 11 12 31 35 43 59 65 71 74', metafisico: '09 15 28 40 44 54 62 77', concettuale: '06 20 21 23 30 31 34 38 42 53 57 61 84 85', astratto: '04 08 30 32 33 36 37 41 42 50 51 56 66 70 75 83 89 91', informale: '02 05 19 24 39 45 49 52 53 58 69 72 76 87',
    figurativo: '07 09 10 13 14 15 16 17 18 22 25 26 27 29 35 46 47 48 50 51 54 55 56 57 58 60 61 63 64 67 68 73 78 79 80 81 82 86 88 90' };
  // ciò che la didascalia non dice in modo diretto
  const PIU = { '55': 'foto', '74': 'foto', '84': 'grafica', '49': 'grafica mista', '03': 'grafica', '43': 'grafica', '35': 'mosaico', '50': 'mosaico', '91': 'mosaico', '64': 'tessuto', '23': 'tessuto', '31': 'scultura:bronzo scultura:marmo scultura:terra', '07': 'scultura:bronzo', '06': 'scultura:bronzo scultura:terra', '21': 'scultura:bronzo scultura:legno scultura:marmo', '47': 'scultura:resina', '68': 'scultura:terra scultura:cemento', '82': 'scultura:legno', '29': 'scultura', '41': 'scultura:legno', '34': 'collage', '38': 'collage' };
  const RE = [['olio', /\bolio\b/i], ['acrilico', /acrilic|smalt|vinilic/i], ['tempera', /temper[ae]/i], ['mista', /\bmist[ao]\b/i], ['collage', /collage|decollage|conchigli|bricolage|banconote|polimateric|stoffa|sabbi/i], ['grafica', /serigrafia|pennarell|su carta|fusaggine/i], ['foto', /digitale|fotograf/i], ['mosaico', /mosaico|intarsio/i], ['tessuto', /stoffa|ricamo|organza|arazzo/i]];
  const di = (o, k) => Object.keys(o).filter(q => o[q].split(' ').includes(k));
  ARTISTI.forEach((a, i) => {
    const k = a.id.slice(1), t = new Set(), s = new Set(); for (const [n, , tec] of a.o.map(o => [o[0], 0, o[1] || ''])) RE.forEach(([id, re]) => re.test(tec) && t.add(id));
    (PIU[k] || '').split(' ').filter(Boolean).forEach(q => { const [x, y] = q.split(':'); t.add(x); if (y) s.add(y); });
    CATALOGO[a.id] = { i, stili: di(STI, k), tec: [...t], scu: [...s], via: +(di(VIE, k)[0] ?? 3) };
  });
}
// senza accenti e senza maiuscole: «nicolo» trova «Nicolò»
const liscio = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ').trim();
const indirizzo = a => { const v = CATALOGO[a.id].via; return (v === 0 ? 'Viale della Porta' : v === 8 ? 'Viale del Museo' : VIALI[v].nome) + (PIANTA.dove[a.id] ? ' ' + PIANTA.dove[a.id] : ''); };

// ---------- la ricerca: nome, stile, tecnica. La stessa sul telefono e in 3D ----------
const CERCA = { stato: { q: '', stile: '', tec: '', scu: '' } };
CERCA.trova = ({ q, stile, tec, scu } = CERCA.stato) => { const p = liscio(q).split(/\s+/).filter(Boolean); return ARTISTI.filter(a => { const c = CATALOGO[a.id], n = liscio(a.n); return p.every(w => n.includes(w)) && (!stile || c.stili.includes(stile)) && (!tec || c.tec.includes(tec)) && (!scu || c.scu.includes(scu)); }).sort((a, b) => a.n.localeCompare(b.n, 'it')); };
CERCA.monta = ({ apri, artista, vai }) => {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, S = CERCA.stato, F = document.querySelector('#artisti'), q = F.querySelector('#cerca'), ris = F.querySelector('#nomi'), conta = F.querySelector('.conta');
  const nome = (L, k) => (L.find(l => l[0] === k) || [])[1];
  const pillole = (dove, L, k, cambia) => { const d = F.querySelector(dove); d.replaceChildren(); L.forEach(([id, t]) => { const n = CERCA.trova({ ...S, [k]: id, ...(k === 'tec' ? { scu: '' } : {}) }).length, b = el('button', 'pil', t); b.type = 'button'; b.append(el('i', '', n)); b.setAttribute('aria-pressed', S[k] === id); b.classList.toggle('zero', !n); b.onclick = () => { S[k] = S[k] === id ? '' : id; cambia && cambia(); mostra(); }; d.append(b); }); };
  const mostra = () => {
    pillole('.pStile', GENERI, 'stile'); pillole('.pTec', TECNICHE, 'tec', () => S.scu = ''); const sc = S.tec === 'scultura'; F.querySelector('.bScu').hidden = !sc; if (sc) pillole('.pScu', SCULTURE, 'scu');
    const L = CERCA.trova(), filtri = S.q || S.stile || S.tec; conta.textContent = L.length === 1 ? '1 artista' : L.length + ' artisti'; F.querySelector('.azzera').hidden = !filtri; ris.replaceChildren();
    if (!L.length) { ris.append(el('p', 'nota', S.scu === '3d' ? 'Nel catalogo Miami nessun artista lavora ancora in 3D. La Via delle Forme 3D ha spazi liberi per loro.' : 'Nessun artista con questi filtri. Prova a toglierne uno.')); return; }
    L.forEach(a => { const c = CATALOGO[a.id], d = el('div', 'art'), b = el('button', 'apre'), m = el('img'); m.src = `opere/${a.id}-0.jpg`; m.alt = ''; m.loading = 'lazy'; const x = el('span', 'di'); x.append(el('b', '', a.n), el('small', '', [...c.stili.map(s => nome(GENERI, s)), ...(c.tec.length ? c.tec.map(t => nome(TECNICHE, t)) : ['tecnica da indicare'])].join(' · ')), el('small', 'ind', indirizzo(a))); b.append(m, x); b.onclick = () => artista(a); d.append(b); if (vai) { const g = el('button', 'sec', 'Portami lì'); g.setAttribute('aria-label', 'Portami da ' + a.n); g.onclick = () => vai(a); d.append(g); } ris.append(d); });
  };
  q.oninput = () => { S.q = q.value; mostra(); }; F.querySelector('.azzera').onclick = () => { Object.assign(S, { q: '', stile: '', tec: '', scu: '' }); q.value = ''; mostra(); };
  CERCA.apri = (o = {}) => { Object.assign(S, o); q.value = S.q; mostra(); apri('#artisti'); }; CERCA.mostra = mostra;
};
