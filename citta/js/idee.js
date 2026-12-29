// L'opera del giorno, la mia collezione, la cartolina e il vernissage del mese.
// Si carica prima del 3D, quindi funziona anche nella versione leggera per telefono. Senza server: collezioni e inviti viaggiano dentro il link.

// I vernissage in programma. Finché l'elenco è vuoto, in città non compare nulla. Quello che si vede è il primo non ancora passato, e resta visibile per due giorni dopo la fine.
// Per sceglierli senza scrivere codice: citta/?vernissage=prepara (vernissage-prepara.js). Per annunciarne uno:
// { titolo: '…', artista: 'm03', inizio: '2027-01-15T18:30:00+01:00', minuti: 60, piero: 30 (il regalo a chi è presente; se manca vale PREMI.vernissage), link: 'https://… (videochiamata, facoltativo)', testo: '…',
//   corpo: 'Female_Adult_05' (l'avatar dell'artista, da PERSONE in avatar.js), benvenuto: ['…'], parole: [['frase sulla prima opera', '…'], …] }
// benvenuto e parole sono ciò che l'avatar dice nella sala (inaugura.js): solo parole scritte o approvate dall'artista. Se mancano, parla una presentazione con i dati già pubblicati.
const VERNISSAGI = [
];
const VERNISSAGE = VERNISSAGI.filter(v => Date.parse(v.inizio) + ((v.minuti || 60) + 2880) * 6e4 > Date.now()).sort((a, b) => Date.parse(a.inizio) - Date.parse(b.inizio))[0] || null;

const IDEE = (() => {
  const DOCS = 'https://gerardogiurinaa29-jpg.github.io/docs/', MAX = 9, Q = new URLSearchParams(location.search), SITO = /\/(museo|citta)\//.test(location.pathname);
  const I = { attesa: null }; let H = null;
  const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };
  const mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const trova = k => { const i = String(k).lastIndexOf('-'), a = ARTISTI.find(a => a.id === k.slice(0, i)), n = +k.slice(i + 1); return a && a.o[n] ? { k: a.id + '-' + n, a, n, t: a.o[n][0], img: `opere/${a.id}-${n}.jpg`, hd: OPERA_HD(`${a.id}-${n}`) } : null; };
  const pulito = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n), leggi = s => [...new Set(String(s || '').split('.'))].map(trova).filter(Boolean).slice(0, MAX);
  const foglio = (id, html, largo = true) => { const s = el('section', 'foglio' + (largo ? ' largo' : '')); s.id = id; s.hidden = true; s.innerHTML = '<button class="x" data-chiudi aria-label="Chiudi">×</button>' + html; document.body.append(s); return q => s.querySelector(q); };
  const wa = t => 'https://wa.me/?text=' + encodeURIComponent(t);
  // Sul telefono si apre il foglio di condivisione, così si sceglie fra WhatsApp e WhatsApp Business; da computer si apre WhatsApp Web.
  I.manda = async t => { const vai = () => { if (!open(wa(t), '_blank')) location.href = wa(t); }; if (!navigator.share || !matchMedia('(pointer:coarse)').matches) return vai(); try { await navigator.share({ text: t }); } catch (e) { if (e.name !== 'AbortError') location.href = wa(t); } };
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="https://wa.me/?text="]'); if (!a) return; e.preventDefault(); I.manda(new URL(a.href).searchParams.get('text')); });
  const copia = async (b, t) => { const prima = b.dataset.t = b.dataset.t || b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Link copiato'; } catch (e) { prompt('Copia il link', t); } setTimeout(() => b.textContent = prima, 2200); };
  const miniatura = (o, f, sotto, hd) => { const b = el('button', 'mini'), m = el('img'); m.src = hd ? o.hd : o.img; m.alt = ''; m.loading = 'lazy'; b.append(m, el('b', '', o.t), el('span', '', sotto || o.a.n)); b.onclick = f; return b; };
  // chiusa la scheda si torna al foglio da cui si è partiti: la mostra ricevuta, l'opera del giorno, il vernissage
  const scheda = o => { const da = [...document.querySelectorAll('.foglio')].find(f => !f.hidden && f.id !== 'artista'), x = $('#artista [data-chiudi]'); H.artista(o.a, o.n); const c = $('#oTre').children[o.n]; if (o.n && c) c.click(); if (da) x.onclick = () => { SUONO.zitto(); x.onclick = H.chiudi; H.apri('#' + da.id); }; };

  // ---------- l'opera del giorno: 276 giorni senza ripetizioni, uguale per tutti (ora italiana) ----------
  const giorno = (d = new Date()) => { const [y, m, g] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d).split('-').map(Number); return Date.UTC(y, m - 1, g) / 864e5; };
  const delGiorno = I.delGiorno = g => { const N = ARTISTI.length; return trova(ARTISTI[g * 35 % N].id + '-' + (g / N | 0) % 3); };
  const data = (g, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(g * 864e5).toLocaleDateString('it-IT', { timeZone: 'UTC', ...o });
  const G = foglio('giornoF', '<div class="due"><img class="opera" alt=""><div><p class="chi"></p><h2></h2><p class="di"></p><p class="nota tec"></p><div class="az"><a class="pr wa" target="_blank" rel="noopener">Manda su WhatsApp</a><button class="sec au">Ascolta l’audioguida</button><button class="sec co"></button><button class="sec ca">Fanne una cartolina</button><button class="sec sc">Apri la scheda</button></div><p class="bio"></p></div></div><h3>I giorni scorsi</h3><div class="griglia ieri"></div><div class="az"><button class="sec mia">La mia collezione</button></div>');
  let corrente = null; I.domani = () => opera(delGiorno(giorno() + 1), giorno() + 1); // anteprima per chi abita la città
  const opera = I.opera = (o, g) => {
    corrente = o; const oggi = giorno(); G('.chi').textContent = g === undefined ? (delGiorno(oggi).k === o.k ? 'Opera del giorno, ' + data(oggi) : 'Un’opera per te') : (g === oggi ? 'Opera del giorno, ' : g > oggi ? 'In anteprima, ' : 'L’opera di ') + data(g);
    G('.opera').src = o.hd; G('.opera').alt = o.t; G('h2').textContent = o.t; G('.di').textContent = o.a.n; G('.tec').textContent = o.a.o[o.n].slice(1).filter(Boolean).join(', '); G('.bio').textContent = o.a.b;
    G('.wa').href = wa(`${delGiorno(oggi).k === o.k ? 'L’opera del giorno a I-Piero' : 'Guarda quest’opera'}: ${o.t}, di ${o.a.n}\n${DOCS}opera/${o.k}/`);
    const au = G('.au'); au.hidden = !SITO; au.textContent = 'Ascolta l’audioguida'; au.onclick = () => { if (SUONO.voc.paused) { SUONO.guida(o.a.id); au.textContent = 'Ferma l’audioguida'; } else { SUONO.zitto(); au.textContent = 'Ascolta l’audioguida'; } };
    G('.co').onclick = () => cambia(o.k); G('.ca').onclick = () => cartolina({ img: o.hd, titolo: o.t, sotto: o.a.n }); G('.sc').onclick = () => scheda(o); G('.mia').onclick = () => collezione();
    const L = G('.ieri'); L.replaceChildren(); for (let i = 1; i < 5; i++) { const p = delGiorno(oggi - i); L.append(miniatura(p, () => opera(p, oggi - i), data(oggi - i, { day: 'numeric', month: 'long' }))); }
    etichette(); H.apri('#giornoF');
  };
  const oggi = I.oggi = () => opera(delGiorno(giorno()), giorno());

  // ---------- la mia collezione ----------
  const KEY = 'ipiero-collezione', mia = Object.assign({ t: '', di: '', o: [] }, mem(KEY)); mia.o = leggi((Array.isArray(mia.o) ? mia.o : []).join('.')).map(o => o.k); const salva = () => mem(KEY, mia);
  const linkMostra = m => `${DOCS}mostra/?mostra=${encodeURIComponent(m.t || 'La mia collezione')}${m.di ? '&di=' + encodeURIComponent(m.di) : ''}&o=${m.o.join('.')}`;
  const C = foglio('collezioneF', '<h2>La mia collezione</h2><p>Scegli fino a nove opere, dai un titolo alla mostra e manda il link: chi lo apre la visita.</p><div class="campi"><div><label for="cTit">Titolo della mostra</label><input id="cTit" maxlength="40" autocomplete="off" placeholder="La mia collezione"></div><div><label for="cDi">Il tuo nome, se vuoi che si veda</label><input id="cDi" maxlength="30" autocomplete="off"></div></div><h3 class="n" aria-live="polite"></h3><div class="griglia scelte9"></div><div class="az"><a class="pr wa" target="_blank" rel="noopener">Manda su WhatsApp</a><button class="sec li">Copia il link</button><button class="sec sa">Entra nella sala 3D</button></div><p class="nota">La collezione resta su questo dispositivo. Il link contiene il titolo, il nome che hai scritto e le opere scelte.</p><h3>Scegli le opere</h3><label for="cCe">Cerca un artista o un titolo</label><input id="cCe" autocomplete="off"><div class="griglia tutte"></div><div class="az"><button class="sec al">Mostra altre opere</button></div>');
  let quante = 24; const TUTTE = [0, 1, 2].flatMap(n => ARTISTI.map(a => trova(a.id + '-' + n)));
  const elenca = () => { const q = $('#cCe').value.trim().toLowerCase(), L = TUTTE.filter(o => (o.a.n + ' ' + o.t).toLowerCase().includes(q)); C('.tutte').replaceChildren(...L.slice(0, quante).map(o => { const b = miniatura(o, () => cambia(o.k)); b.dataset.k = o.k; return b; })); C('.al').hidden = L.length <= quante; if (!L.length) C('.tutte').append(el('p', '', 'Nessuna opera con questo nome.')); };
  const etichette = () => { // tutto quello che dipende dalle opere scelte
    const n = mia.o.length; C('.n').textContent = n ? `Le tue opere, ${n} di ${MAX}` : 'Non hai ancora scelto un’opera'; C('.scelte9').replaceChildren(...mia.o.map(trova).map(o => { const b = miniatura(o, () => cambia(o.k), 'Togli'); b.setAttribute('aria-label', `Togli ${o.t}, ${o.a.n}`); return b; }));
    C('.scelte9').nextElementSibling.hidden = !n; C('.wa').href = wa(`Ho allestito una mostra a I-Piero: ${mia.t || 'La mia collezione'}\n${linkMostra(mia)}`); C('.tutte').querySelectorAll('.mini').forEach(b => b.setAttribute('aria-pressed', mia.o.includes(b.dataset.k)));
    if (corrente) G('.co').textContent = mia.o.includes(corrente.k) ? 'Togli dalla mia collezione' : 'Nella mia collezione'; const s = inScheda(); if (s) bCol.textContent = mia.o.includes(s.k) ? 'Togli dalla collezione' : 'Nella mia collezione';
  };
  const cambia = k => { const i = mia.o.indexOf(k); if (i >= 0) mia.o.splice(i, 1); else if (mia.o.length >= MAX) return avviso(`La mostra è piena: togli un’opera per appendere questa.`); else mia.o.push(k); salva(); etichette(); avviso(i >= 0 ? 'Opera tolta dalla tua collezione' : `Appesa nella tua collezione, ${mia.o.length} di ${MAX}`); };
  const collezione = I.collezione = () => { $('#cTit').value = mia.t; $('#cDi').value = mia.di; elenca(); etichette(); H.apri('#collezioneF'); };
  $('#cTit').oninput = e => { mia.t = pulito(e.target.value, 40); salva(); etichette(); }; $('#cDi').oninput = e => { mia.di = pulito(e.target.value, 30); salva(); etichette(); };
  $('#cCe').oninput = () => { quante = 24; elenca(); etichette(); }; C('.al').onclick = () => { quante += 24; elenca(); etichette(); }; C('.li').onclick = e => copia(e.target, linkMostra(mia));
  C('.sa').onclick = () => sala({ t: mia.t || 'La mia collezione', di: mia.di, o: mia.o.map(trova) });
  // il messaggio breve in basso, anche senza 3D
  const av = el('div'); av.id = 'avviso'; av.setAttribute('role', 'status'); document.body.append(av); let avT; const avviso = t => { av.textContent = t; av.classList.add('su'); clearTimeout(avT); avT = setTimeout(() => av.classList.remove('su'), 2600); };

  // ---------- la mostra ricevuta ----------
  const M = foglio('mostraF', '<p class="chi"></p><h2></h2><div class="griglia grandi"></div><div class="az"><button class="pr sa">Entra nella sala 3D</button><button class="sec cr">Crea la tua mostra</button></div>');
  const mostra = m => { M('.chi').textContent = m.di ? 'Una mostra di ' + m.di : 'Una mostra per te'; M('h2').textContent = m.t; M('.grandi').replaceChildren(...m.o.map(o => miniatura(o, () => scheda(o), '', true))); M('.sa').onclick = () => sala(m); M('.cr').onclick = collezione; H.apri('#mostraF'); };
  const sala = m => { if (!m.o.length) return; if (H.tre) { I.attesa = { sala: m }; H.tre(); } else CHIAVE.sala(m, H); };

  // ---------- la cartolina ----------
  const K_ = foglio('cartolinaF', '<h2>La tua cartolina</h2><canvas width="1080" height="1350" role="img" aria-label="Anteprima della cartolina"></canvas><label for="kTe">Scrivi un pensiero, se vuoi</label><input id="kTe" maxlength="60" autocomplete="off"><div class="az"><button class="pr co">Condividi</button><button class="sec sa">Salva l’immagine</button></div><p class="nota">La cartolina si crea su questo dispositivo e la vede solo chi la riceve da te.</p>', false);
  const tela = K_('canvas'); let carta = null, blob = null, giro = 0;
  const riga = (x, t, X, Y, largo, px, font) => { let s = px; do { x.font = font.replace('#', s); s -= 2; } while (x.measureText(t).width > largo && s > 18); let u = t; while (u && x.measureText(u + (u === t ? '' : '…')).width > largo) u = u.slice(0, -1); x.fillText(u === t ? t : u.trimEnd() + '…', X, Y); };
  const disegna = async () => {
    const io = ++giro, x = tela.getContext('2d'), { fonte, scena, titolo, sotto } = carta, pensiero = pulito($('#kTe').value, 60); blob = null; K_('.co').disabled = K_('.sa').disabled = true;
    try { await Promise.race([Promise.all([document.fonts.load('400 40px Oswald'), document.fonts.load('600 40px Figtree')]), new Promise(r => setTimeout(r, 1500))]); } catch (e) { } if (io !== giro) return;
    x.fillStyle = '#f7eedc'; x.fillRect(0, 0, 1080, 1350); const W = 1000, A = 1000, w = fonte.width, h = fonte.height;
    if (scena) { const r = Math.max(W / w, A / h); x.drawImage(fonte, (w - W / r) / 2, (h - A / r) / 2, W / r, A / r, 40, 40, W, A); }
    else { x.fillStyle = '#5e2430'; x.fillRect(40, 40, W, A); const r = Math.min(820 / w, 820 / h), a = w * r, b = h * r, X = 540 - a / 2, Y = 540 - b / 2; x.save(); x.shadowColor = '#0009'; x.shadowBlur = 40; x.shadowOffsetY = 18; x.fillStyle = '#d9a94c'; x.fillRect(X - 18, Y - 18, a + 36, b + 36); x.restore(); x.drawImage(fonte, X, Y, a, b); }
    x.textBaseline = 'alphabetic'; x.fillStyle = '#4a101d'; riga(x, pensiero || titolo, 44, 1130, 992, 64, '400 #px Oswald, sans-serif'); x.fillStyle = '#3a2a1c'; riga(x, pensiero ? [titolo, sotto].filter(Boolean).join(', ') : sotto || '', 44, 1190, 992, 34, '600 #px Figtree, sans-serif');
    x.fillStyle = '#d9a94c'; x.fillRect(44, 1232, 992, 3); x.fillStyle = '#4a101d'; riga(x, 'I-Piero, la città dell’arte', 44, 1294, 560, 36, '400 #px Oswald, sans-serif'); x.fillStyle = '#3a2a1c'; x.textAlign = 'right'; riga(x, data(giorno(), { day: 'numeric', month: 'long', year: 'numeric' }), 1036, 1292, 400, 28, '400 #px Figtree, sans-serif'); x.textAlign = 'left';
    tela.toBlob(b => { if (io !== giro) return; blob = b; K_('.co').disabled = K_('.sa').disabled = !b; }, 'image/jpeg', .9);
  };
  const cartolina = I.cartolina = c => { $('#kTe').value = ''; const via = f => { carta = { ...c, fonte: f }; H.apri('#cartolinaF'); disegna(); }; if (c.fonte) return via(c.fonte); const i = new Image(); i.onload = () => via(i); i.onerror = () => avviso('L’immagine non si è caricata. Riprova.'); i.src = c.img; };
  let kT; $('#kTe').oninput = () => { clearTimeout(kT); kT = setTimeout(disegna, 250); };
  const salvaCarta = () => { if (!blob) return; const a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'cartolina-i-piero.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }; K_('.sa').onclick = salvaCarta;
  K_('.co').onclick = async () => { if (!blob) return; const f = new File([blob], 'cartolina-i-piero.jpg', { type: 'image/jpeg' }), d = { files: [f], text: 'Un saluto da I-Piero, la città dell’arte\n' + DOCS + 'museo/' }; if (navigator.canShare && navigator.canShare(d)) { try { await navigator.share(d); } catch (e) { if (e.name !== 'AbortError') { salvaCarta(); avviso('Cartolina salvata: ora puoi mandarla a chi vuoi'); } } } else { salvaCarta(); avviso('Cartolina salvata: ora puoi mandarla a chi vuoi'); } };

  // ---------- il vernissage del mese ----------
  const Ve = VERNISSAGE && ARTISTI.some(a => a.id === VERNISSAGE.artista) ? VERNISSAGE : null, vA = Ve && ARTISTI.find(a => a.id === Ve.artista), vI = Ve && new Date(Ve.inizio), vF = Ve && new Date(+vI + (Ve.minuti || 60) * 6e4);
  const V_ = Ve && foglio('vernissageF', '<p class="chi"></p><h2></h2><p class="di"></p><p class="testo"></p><p class="dono"></p><div class="griglia grandi"></div><div class="az"><button class="pr sa">Entra nella sala</button><a class="en" target="_blank" rel="noopener">Entra nell’incontro</a><a class="wa" target="_blank" rel="noopener">Invita su WhatsApp</a><button class="sec ic">Mettilo in calendario</button></div><p class="nota">L’avatar dell’artista segue un programma scritto, e il pubblico intorno è animato dal computer.</p>');
  const quando = () => vI.toLocaleString('it-IT', { timeZone: 'Europe/Rome', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + ' (ora italiana)';
  const vernissage = I.vernissage = () => {
    const t = Date.now(), manca = giorno(vI) - giorno(); V_('.chi').textContent = t > vF ? 'Il vernissage è passato, la mostra resta aperta' : t > vI - 9e5 ? 'Vernissage in corso' : manca === 0 ? 'Vernissage, oggi' : manca === 1 ? 'Vernissage, domani' : `Vernissage, fra ${manca} giorni`;
    V_('h2').textContent = Ve.titolo; V_('.di').textContent = `${vA.n}, ${quando()}`; V_('.testo').textContent = Ve.testo || ''; V_('.dono').textContent = t > vF ? '' : INAUGURA.regalo(); V_('.grandi').replaceChildren(...vA.o.map((_, n) => trova(vA.id + '-' + n)).map(o => miniatura(o, () => scheda(o), '', true)));
    const en = V_('.en'); en.hidden = !Ve.link || t > vF; if (Ve.link) en.href = Ve.link; V_('.wa').href = wa(`Un invito per te: ${Ve.titolo}, vernissage di ${vA.n} a I-Piero\n${quando()}\n${DOCS}citta/?vernissage`); V_('.ic').hidden = t > vF; V_('.sa').onclick = () => INAUGURA.entra();
    V_('.ic').onclick = () => { const z = d => d.toISOString().replace(/[-:]|\.\d+/g, ''), e = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), a = el('a'); a.href = URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//I-Piero//Vernissage//IT', 'BEGIN:VEVENT', `UID:vernissage-${z(vI)}@i-piero`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(vI)}`, `DTEND:${z(vF)}`, `SUMMARY:${e('Vernissage I-Piero: ' + Ve.titolo)}`, `DESCRIPTION:${e(vA.n + '\n' + DOCS + 'citta/?vernissage')}`, `URL:${Ve.link || DOCS + 'citta/?vernissage'}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar' })); a.download = 'vernissage-i-piero.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    H.apri('#vernissageF');
  };

  // ---------- pulsanti nella scheda dell'opera: seguono l'opera mostrata in grande ----------
  const inScheda = () => { const m = /([^/]+)\.jpg$/.exec($('#oGrande').getAttribute('src') || ''); return m && trova(m[1]); }, az = $('#artista .info > .az');
  const bCol = el('button', 'sec', 'Nella mia collezione'), aMan = el('a', 'sec', 'Manda su WhatsApp'); aMan.target = '_blank'; aMan.rel = 'noopener'; bCol.onclick = () => { const o = inScheda(); if (o) cambia(o.k); }; az.append(aMan); // in scheda c'è un solo «Salva»: la collezione si allestisce dalla sua pagina
  new MutationObserver(() => { const o = inScheda(); if (!o) return; aMan.href = wa(`Guarda quest’opera: ${o.t}, di ${o.a.n}\n${DOCS}opera/${o.k}/`); etichette(); }).observe($('#oGrande'), { attributes: true, attributeFilter: ['src'] });

  // ---------- si aggancia alla città: prima alla versione leggera, poi al 3D se parte ----------
  const o0 = delGiorno(giorno()), copertina = el('button', 'delgiorno'); copertina.id = 'pGiorno'; { const m = el('img'), d = el('span'); m.src = o0.img; m.alt = ''; d.append(el('small', '', 'Opera del giorno'), el('b', '', o0.t), el('span', '', o0.a.n)); copertina.append(m, d); copertina.onclick = oggi; }
  if (Q.has('mostra')) { const o = leggi(Q.get('o')); if (o.length) I.attesa = { mostra: { t: pulito(Q.get('mostra'), 40) || 'La mia collezione', di: pulito(Q.get('di'), 30), o } }; } else if (Q.has('opera')) { const o = trova(Q.get('opera')); if (o) I.attesa = { opera: o }; } else if (Q.has('vernissage') && Ve) I.attesa = { vernissage: 1 };
  I.monta = h => {
    H = h; $('#porte').before(copertina); const at = h.caduta ? null : I.attesa;
    if (!h.tre) { // siamo nella città in 3D
      const L = $('#perTe'), v = (a, b, f) => { const e = el('button', 'voce'); e.append(el('b', '', a), el('span', '', b)); e.onclick = f; L.append(e); }; if (Ve) v('Vernissage: ' + Ve.titolo, `${vA.n}, ${quando()}`, vernissage); v('L’opera del giorno', `${o0.t}, ${o0.a.n}`, oggi); v('La mia collezione', 'Allestisci una mostra e manda il link', collezione); v('Scatta una cartolina', 'Una foto da mandare a chi vuoi', () => h.scatta()); $('#bFoto').onclick = () => h.scatta();
    }
    if (!at) return; I.attesa = null; if (at.sala) { h.entra(); return sala(at.sala); } if (at.mostra) { if (h.tre) mostra(at.mostra); else { h.entra(); sala(at.mostra); } return; }
    if (h.entra) { h.entra(); } if (at.opera) opera(at.opera); else vernissage();
  };
  return I;
})();
