// Il tasto «Esci»: lo stesso posto e lo stesso tasto in ogni luogo chiuso o in alto. Qui si decide quando si vede, che cosa dice e dove porta.
// Dentro stanze, quadri, museo, metropolitana e abissi ci pensa MONDO.passa; nelle gallerie VITA.varca. Qui ci sono tutti gli altri luoghi.
const USCITA = { ora: null };
{
let A = null, io = null, prima = null;
const colline = q => typeof COLLINE !== 'undefined' && COLLINE.dentro && COLLINE.dentro(q.x, q.z); // i borghi arrivano dopo il resto
const fuoriDa = (a, t) => A.velo(() => { VITA.fuori(); A.chiudi(); A.setModo('cammina'); const l = CITTA.blocca(a[0], a[1], .45, 0) && VITA.strada(a[0], a[1]); Object.assign(io, { x: l ? l.x : a[0], z: l ? l.z : a[1], yaw: a[2] ?? io.yaw, pitch: a[3] ?? .05, vai: null }); io.y = GAL.suolo(io.x, io.z, 0); GENTE.sen.visto = 0; if (t) A.suggerisci(t); }), strada = () => { const s = VITA.strada(io.x, io.z) || A.qui(); fuoriDa([s.x, s.z, io.yaw]); };
// dove sono, se non è una stanza a parte: [scritta, che cosa fa]
USCITA.trova = () => { if (!A || MONDO.interno || MEZZI.aria()) return null; if (typeof BALENA !== 'undefined' && BALENA.sopra) return ['Scendi in città', () => BALENA.scendi()]; if (VITA.corsa) return null; if (VITA.galleria()) return ['Esci dalla galleria', prima];
  const p = PIANI.dove(); if (p) return ['Esci in strada', () => PIANI.vai(p, 0)];
  const v = VETRERIA.qui(io); if (v) return ['Esci all’aperto', () => fuoriDa(v.arriva, v.nome)];
  if (typeof TORRE !== 'undefined' && io.y > 1.2 && Math.hypot(io.x - TORRE.luogo.c.x, io.z - TORRE.luogo.c.z) < TORRE.luogo.raggio) return ['Esci dalla torre', () => fuoriDa(TORRE.luogo.arriva)];
  if (typeof DELIZIE !== 'undefined' && DELIZIE.dentro) return ['Esci dal globo', () => fuoriDa([0, 520, 0])];
  if (PONTI.sopra(io.x, io.z)) return null; if (GAL.dentro(io.x, io.z, io.y)) return ['Esci in strada', strada];
  if (io.y > 3 && !colline(io) && !(GAL.zona(io.x, io.z, io.y) || {}).suolo) return ['Scendi in strada', VITA.scendi]; return null; };
USCITA.guarda = piedi => { const u = piedi ? USCITA.trova() : null, b = document.getElementById('bEsci'), C = document.body.classList; USCITA.ora = u; if (C.contains('uscita') !== !!u) C.toggle('uscita', !!u); const t = u ? u[0] : ''; if (b.dataset.t !== t) { b.dataset.t = t; if (t) b.textContent = t; } /* le traduzioni cambiano la scritta: si confronta l'originale */ };
USCITA.monta = a => { A = a; io = a.io; prima = VITA.esci; VITA.esci = () => { const u = MONDO.interno ? null : USCITA.trova(); return u ? u[1]() : prima(); }; };
}
