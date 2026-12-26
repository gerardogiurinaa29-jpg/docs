// Il cammino di chi visita: visitatore, curioso, appassionato, collezionista, proprietario.
// Si sale abitando la città. Un invito per volta, solo davanti a un'opera o a uno spazio libero, e mai due di fila.
// Gli acquisti li conclude una persona: da qui parte soltanto una richiesta, che scrive e manda chi la fa.
const CAMMINO = { OPERE: 5, GALLERIE: 3, PAUSA: 75 };
{
  const POSTA = 'info@reditaliaart.com', TEL = '+39089301397', $c = q => document.querySelector(q), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const S = Object.assign({ salvate: [], chieste: [], comprate: [], visto: 0 }, mem('ipiero-cammino')), salva = () => mem('ipiero-cammino', S), apri = id => RUOLO.A.apri(id), chiave = (a, i) => a.id + '-' + i;
  const opera = k => { const j = k.lastIndexOf('-'), a = ARTISTI.find(q => q.id === k.slice(0, j)), i = +k.slice(j + 1); return a && a.o[i] ? { a, i, k, t: a.o[i][0] } : null; };
  const elenco = L => L.map(opera).filter(Boolean), conta = (n, uno, piu) => n === 1 ? uno : n + ' ' + piu;

  // ---------- a che passo sei ----------
  const passi = () => { const g = ABITA.gallerie(), s = elenco(S.salvate).length; return [true, g >= CAMMINO.GALLERIE, s >= CAMMINO.OPERE, S.comprate.length > 0, !!RUOLO.mio]; };
  CAMMINO.livello = () => { const P = passi(); return P[4] ? 4 : P[3] ? 3 : P[1] && P[2] ? 2 : P[1] ? 1 : 0; };
  CAMMINO.righe = () => { const P = passi(), g = Math.min(ABITA.gallerie(), CAMMINO.GALLERIE), s = Math.min(elenco(S.salvate).length, CAMMINO.OPERE), ch = elenco(S.chieste); return [
    ['Visitatore', 'Sei entrato in città.', P[0]],
    ['Curioso', P[1] ? 'Hai visitato ' + conta(ABITA.gallerie(), 'una galleria.', 'gallerie.') : `Fermati in ${CAMMINO.GALLERIE} gallerie: sei a ${g}.`, P[1], 'Cerca una galleria', () => CERCA.apri()],
    ['Appassionato', P[2] ? 'Hai salvato ' + conta(S.salvate.length, 'un’opera.', 'opere.') : `Salva ${CAMMINO.OPERE} opere che ami: sei a ${s}.`, P[2], S.salvate.length ? 'Le tue opere salvate' : 'Scegli le opere', () => S.salvate.length ? CAMMINO.apri(true) : CERCA.apri()],
    ['Collezionista', P[3] ? 'Hai la tua prima opera.' : ch.length ? `Hai chiesto «${ch[ch.length - 1].t}». La galleria ti conferma quando l’acquisto è concluso.` : 'Compra la tua prima opera.', P[3], ch.length || P[3] ? '' : 'Scegli un’opera', () => S.salvate.length ? CAMMINO.apri(true) : CERCA.apri()],
    ['Proprietario', P[4] ? 'Hai il tuo spazio.' : 'Apri la tua galleria: acquisto, affitto o riscatto.', P[4], P[4] ? '' : 'Diventa proprietario', () => SPAZI_P.apri()]]; };
  const F = el('section', 'foglio'); F.id = 'cammino'; F.hidden = true; F.innerHTML = '<button class="x" data-chiudi aria-label="Chiudi">×</button><p class="chi">Il tuo cammino</p><h2></h2><p class="ora"></p><ol class="passi5"></ol><h3 class="ts">Le opere che hai salvato</h3><div class="op3"></div><div class="az"></div><p class="nota">Il cammino resta su questo dispositivo.</p>'; document.body.append(F);
  CAMMINO.apri = aOpere => {
    const R = CAMMINO.righe(), l = CAMMINO.livello(), pros = R.findIndex(r => !r[2]), O = F.querySelector('.passi5'); F.querySelector('h2').textContent = R[l][0]; F.querySelector('.ora').textContent = pros < 0 ? 'Hai percorso tutto il cammino.' : `Il prossimo passo: ${R[pros][0].toLowerCase()}.`; O.replaceChildren();
    R.forEach(([t, s, ok, b, f], i) => { const d = el('li', ok ? 'ok' : i === pros ? 'ora5' : ''); d.append(el('b', '', t), el('span', '', s)); if (b && !ok) { const k = el('button', i === pros ? 'pr' : 'sec', b); k.onclick = f; d.append(k); } O.append(d); });
    const L = elenco(S.salvate), G = F.querySelector('.op3'); F.querySelector('.ts').hidden = !L.length; G.replaceChildren(...L.slice().reverse().map(o => { const d = el('div'), m = el('img'); m.src = `opere/${o.k}.jpg`; m.alt = o.t; m.loading = 'lazy'; d.append(m, o.t); d.onclick = () => CAMMINO.scheda(o); return d; }));
    const Z = F.querySelector('.az'); Z.replaceChildren(); if (typeof GIOCO !== 'undefined' && GIOCO.monta && RUOLO.A.tre) { const b = el('button', 'sec', 'Giochi e Piero'); b.onclick = () => GIOCO.apri(); Z.append(b); } if (!RUOLO.mio) { const b = el('button', 'sec', 'Ho già una chiave'); b.onclick = () => RUOLO.chiedi(); Z.append(b); }
    apri('#cammino'); if (aOpere) F.querySelector('.ts').scrollIntoView({ block: 'start' }); else F.scrollTop = 0; };
  CAMMINO.scheda = o => { if (RUOLO.A.artista) RUOLO.A.artista(o.a, o.i); };

  // ---------- nella scheda dell'opera: salva e compra ----------
  let qui = null; const bC = el('button', 'pr', 'Compra quest’opera'), bS = el('button', 'sec'); bC.id = 'oCompra'; bS.id = 'oSalva'; $c('#artista .az').prepend(bC, bS); $c('#oRec').className = 'sec';
  const segnaS = () => { const si = qui && S.salvate.includes(qui.k); bS.textContent = si ? 'Salvata' : 'Salva l’opera'; bS.setAttribute('aria-pressed', !!si); };
  CAMMINO.mostra = (a, i) => { qui = { a, i, k: chiave(a, i), t: a.o[i][0] }; segnaS(); };
  CAMMINO.cambia = k => { S.salvate = S.salvate.includes(k) ? S.salvate.filter(q => q !== k) : [...S.salvate, k]; salva(); segnaS(); CAMMINO.segna(); };
  bS.onclick = () => qui && CAMMINO.cambia(qui.k); bC.onclick = () => qui && CAMMINO.compra(qui);

  // ---------- la richiesta alla galleria ----------
  const C = el('section', 'foglio'); C.id = 'compra'; C.hidden = true; C.innerHTML = `<button class="x" data-chiudi aria-label="Chiudi">×</button><h2>Compra quest’opera</h2><div class="cosa"><img alt=""><p><b></b><span></span></p></div><p>Scrivi alla galleria: ti risponde con prezzo, disponibilità e spedizione. Paghi solo dopo, con la galleria.</p><pre class="testo"></pre><div class="az"><a class="pr m">Apri la posta e invia</a><button class="sec c">Copia il testo</button><a href="tel:${TEL}">Chiama 089 301397</a></div><p class="nota">Il messaggio lo invii tu: la città non conserva i tuoi dati e non incassa nulla.</p>`; document.body.append(C);
  CAMMINO.compra = o => { const did = [o.a.o[o.i][1], o.a.o[o.i][2]].filter(Boolean).join(', '), t = `Buongiorno,\nho visto a I-Piero «${o.t}», di ${o.a.n}${did ? ` (${did})` : ''}, e vorrei comprarla.\n\nMi mandate prezzo, disponibilità e costo di spedizione?\n\nIl mio nome:\nIl mio telefono:\n`, m = C.querySelector('.m'), c = C.querySelector('.c'), im = C.querySelector('img');
    im.src = `opere/${o.k}.jpg`; im.alt = o.t; C.querySelector('.cosa b').textContent = o.t; C.querySelector('.cosa span').textContent = [o.a.n, did].filter(Boolean).join(' · '); C.querySelector('.testo').textContent = t; m.href = `mailto:${POSTA}?subject=${encodeURIComponent(`Vorrei comprare «${o.t}», di ${o.a.n}`)}&body=${encodeURIComponent(t)}`;
    const chiesta = () => { if (!S.chieste.includes(o.k)) { S.chieste.push(o.k); salva(); } }; m.onclick = chiesta; C.querySelector('a[href^=tel]').onclick = chiesta; c.textContent = 'Copia il testo'; c.onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { c.textContent = 'Copiato'; chiesta(); }, () => c.textContent = 'Non riesco a copiare'); apri('#compra'); };

  // ---------- un invito per volta ----------
  const I = el('div'); I.id = 'invito'; I.hidden = true; I.setAttribute('role', 'status'); const iT = el('b'), iS = el('span'), iB = el('button', 'pr'), iB2 = el('button', 'sec'), iX = el('button', 'xx', '×'), iZ = el('div', 'az'); iX.setAttribute('aria-label', 'Chiudi l’invito'); iZ.append(iB, iB2); I.append(iX, iT, iS, iZ); document.body.append(I);
  let fine = 0, ultimo = -1e9; const ora = () => performance.now() / 1000, via = () => { I.hidden = true; }; iX.onclick = via; const fatti = new Set();
  const invita = (t, s, a, b, dura = 14) => { iT.textContent = t; iS.textContent = s; [[iB, a], [iB2, b]].forEach(([e, q]) => { e.hidden = !q; if (q) { e.textContent = q[0]; e.onclick = () => { via(); q[1](); }; } }); I.hidden = false; ultimo = ora(); clearTimeout(fine); fine = setTimeout(via, dura * 1000); };
  // quando si sale di un passo lo si dice, una volta sola
  const PREMIO = [null, ['Ora sei curioso', 'Hai visitato tre gallerie. Adesso salva le opere che ami.'], ['Ora sei appassionato', 'Cinque opere salvate. Una può diventare tua.'], ['Ora sei collezionista', 'Hai la tua prima opera.'], null];
  CAMMINO.segna = () => { const l = CAMMINO.livello(), b = $c('#bGioca'); if (b && !RUOLO.mio) b.textContent = LIVELLI[l][1]; if (l > S.visto) { S.visto = l; salva(); if (PREMIO[l]) invita(...PREMIO[l], ['Vedi il tuo cammino', () => CAMMINO.apri()], null, 9); } };
  // chiamata dalla città mentre si cammina: op è l'opera davanti, libero lo spazio vuoto più vicino
  let chi = '', da = 0; CAMMINO.guarda = (op, dentro, libero) => {
    const t = ora(), k = op && dentro ? 'o:' + chiave(op.a, op.num || 0) : libero && !RUOLO.mio ? 's:' + libero.x.toFixed(0) + libero.z.toFixed(0) : ''; if (k !== chi) { chi = k; da = t; if (!I.hidden && t - ultimo > 5) via(); return; }
    if (!k || fatti.has(k) || t - ultimo < CAMMINO.PAUSA || t - da < (k[0] === 'o' ? 7 : 2.5) || document.body.classList.contains('inscena') || document.querySelector('.foglio:not([hidden])')) return; fatti.add(k);
    if (k[0] === 's') return invita('Questo spazio è libero', 'Può essere la tua galleria: acquisto, affitto o riscatto.', ['Diventa proprietario', () => { const v = VIALI[libero.i]; SPAZI_P.apri(v && v.spazi ? { via: libero.i, q: v.q } : {}); }]);
    const o = opera(k.slice(2)); if (!o) return; const si = S.salvate.includes(o.k); invita(o.t, 'di ' + o.a.n, ['Compra quest’opera', () => CAMMINO.compra(o)], si ? null : ['Salva', () => CAMMINO.cambia(o.k)]); };
}
