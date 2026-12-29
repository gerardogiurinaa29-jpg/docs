// La cassa: come si paga tutto ciò che si compra in città (opere, cataloghi, stampe, cornici, servizi), quanti Piero si scalano e quanto trattiene I-Piero.
// Qui non si incassa nulla: la cassa fa i conti e prepara la richiesta. Il denaro si muove solo con la galleria, dopo la sua conferma.
// Si cambia tutto da qui.
const CASSA = {
  PIERO_MAX: .5,        // parte massima del prezzo pagabile in Piero
  // Eccezioni per tipo di acquisto, per esempio { catalogo: .05 }. Chi non è qui segue PIERO_MAX. Spazi e affitti non passano dalla cassa
  QUOTE: {},
  PIERO_EURO: 1,        // quanto vale un Piero come sconto, in euro
  COMMISSIONE: .05,     // commissione di I-Piero su ogni vendita, calcolata sul prezzo intero, Piero compresi
  LA_PAGA: 'vende',     // 'vende': si toglie dall'incasso di chi vende. 'compra': si aggiunge al totale di chi compra
  // [id, nome, che cosa succede]
  METODI: [
    ['carta', 'Carta', 'Credito, debito o prepagata'],
    ['apple', 'Apple Pay', 'Dall’iPhone o dal Mac'],
    ['google', 'Google Pay', 'Dal telefono Android o dal browser'],
    ['paypal', 'PayPal', 'Con il tuo conto PayPal'],
    ['satispay', 'Satispay', 'Dall’app Satispay'],
    ['bonifico', 'Bonifico', 'La galleria ti manda l’IBAN'],
    ['rate', 'A rate', 'Se la finanziaria approva']
  ],
  PREZZI: {}            // prezzi confermati, in euro: 'm03-0': 1200. Chi non è qui lo scrive a mano o lo chiede alla galleria
};
// I conti, in centesimi per non perdere un euro negli arrotondamenti. Vale per ogni vendita: opere, aste, rivendite.
CASSA.quota = tipo => CASSA.QUOTE[tipo] ?? CASSA.PIERO_MAX;
CASSA.riparti = ({ prezzo, piero = 0, tipo }) => {
  const c = Math.max(0, Math.round((+prezzo || 0) * 100)), v = CASSA.PIERO_EURO * 100, max = Math.floor(c * CASSA.quota(tipo) / v), p = Math.min(max, Math.max(0, Math.floor(+piero || 0))), com = Math.round(c * CASSA.COMMISSIONE), sopra = CASSA.LA_PAGA === 'compra' ? com : 0, resto = c - p * v;
  return { prezzo: c / 100, max, piero: p, sconto: p * v / 100, commissione: com / 100, euro: (resto + sopra) / 100, incasso: (resto + sopra - com) / 100 };
};
CASSA.euro = n => '€ ' + n.toLocaleString('it-IT', { useGrouping: 'always', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
CASSA.perc = q => (q * 100).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + '%';
// «1.200», «1200,50», «1200.50», «€ 1.200,00»
CASSA.leggi = t => { let s = String(t).replace(/[^\d.,]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = Number(s); return s && isFinite(n) && n > 0 && n < 1e8 ? Math.round(n * 100) / 100 : 0; };
{
  // le parole di ogni tipo di acquisto: titolo, prezzo, «su quest'opera», «per quest'opera»
  const TIPI = {
    opera: { h: 'Compra quest’opera', p: 'Prezzo dell’opera', q: 'quest’opera' },
    catalogo: { h: 'Compra il catalogo', p: 'Prezzo del catalogo', q: 'questo catalogo', c: 'vorrei comprare', manda: 1 },
    stampa: { h: 'Compra la stampa', p: 'Prezzo della stampa', q: 'questa stampa', c: 'vorrei ordinare la stampa di', manda: 1 },
    oggetto: { h: 'Compra l’oggetto', p: 'Prezzo dell’oggetto', q: 'questo oggetto', c: 'vorrei ordinare', manda: 1 },
    servizio: { h: 'Paga il servizio', p: 'Prezzo del servizio', q: 'questo servizio', c: 'vorrei pagare questo servizio:' }
  };
  const POSTA = 'info@reditaliaart.com', TEL = '+39089301397', K = 'ipiero-ordini', el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  let O = {}; try { O = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { } const salva = () => { try { localStorage.setItem(K, JSON.stringify(O)); } catch (e) { } };
  const st = el('style'); st.textContent = `#compra .cosa{display:block;margin:12px 0 14px}#compra .cosa figure{margin:0 -20px 12px;height:clamp(210px,38vh,400px);padding:26px 24px 30px;display:grid;grid-template-rows:minmax(0,1fr);place-items:center;overflow:hidden;background:radial-gradient(ellipse 62% 80% at 50% 34%,#6d5c48 0,#40342a 46%,#1d1712 100%)}#compra .cosa figure img{width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;background:none;border-radius:0;box-shadow:0 2px 3px #0009,0 18px 34px #000b}#compra .cosa b{font:300 26px/1.15 Oswald,sans-serif}#compra .modi{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin-top:8px}#compra .modi button{min-height:62px;padding:8px 12px;text-align:left;background:#ffffff17;line-height:1.25}#compra .modi b,#compra .modi span{display:block}#compra .modi span{font-size:13px;color:#e2d3bb}#compra .modi [aria-checked=true]{background:var(--oro);color:#241a0d}#compra .modi [aria-checked=true] span{color:#4a3514}#compra .conti td{white-space:normal}#compra .conti td:last-child{white-space:nowrap;padding-left:12px}#compra .conti .tot td{font-size:19px;font-weight:600;color:var(--oro)}#compra .conti .lieve td{font-size:14px;font-weight:400;color:#e2d3bb}#compra .reca{margin-top:16px}#compra .manca{color:var(--oro);font-weight:600}#compra .fatta{background:#ffffff14;border-radius:12px;padding:12px 14px;margin:0 0 12px}#compra .fatta button{margin-top:8px}#compra details{margin-top:14px}#compra summary{cursor:pointer;min-height:36px;color:var(--oro);font-weight:600}`; document.head.append(st);
  const C = el('section', 'foglio'); C.id = 'compra'; C.hidden = true; C.innerHTML = `<button class="x" data-chiudi aria-label="Chiudi">×</button><h2></h2><div class="cosa"><figure><img alt=""></figure><p><b></b><span></span></p></div><div class="fatta" role="status" hidden><span></span><br><button class="sec annulla">Annulla la richiesta</button></div><label for="kPrezzo"></label><input id="kPrezzo" type="text" inputmode="decimal" autocomplete="off" placeholder="Per esempio 1.200"><p class="nota sp"></p><div class="qp"><label for="kPiero">Paga in Piero: <span></span></label><input id="kPiero" type="range" min="0" step="1"></div><p class="nota nota-p"></p><h3 id="kMod">Come vuoi pagare il resto</h3><div class="modi" role="radiogroup" aria-labelledby="kMod"></div><table class="prezzi conti"></table><div class="reca" hidden><h3>I tuoi dati</h3><label for="kNome">Nome e cognome</label><input id="kNome" maxlength="60" autocomplete="name"><label for="kTel">Telefono o e-mail</label><input id="kTel" maxlength="80"><div class="dove"><label for="kVia">Indirizzo di consegna in Italia</label><input id="kVia" maxlength="160" autocomplete="street-address" placeholder="Via, numero, CAP, città"></div><p class="nota">Restano nel messaggio che invii tu: la città non li conserva.</p><p class="manca" role="status"></p></div><div class="az"><a class="pr m">Invia la richiesta alla galleria</a><button class="sec c">Copia il testo</button><a href="tel:${TEL}">Chiama 089 301397</a></div><details><summary>Leggi il messaggio</summary><pre class="testo"></pre></details><p class="nota"><span class="fine"></span> I Piero sono di prova: si scalano su questo dispositivo quando invii la richiesta e tornano tuoi se la annulli.</p>`; document.body.append(C);
  const q = s => C.querySelector(s), iP = q('#kPrezzo'), iQ = q('#kPiero'); let o = null, metodo = 'carta', avevo = 0, tocco = false;
  const val = s => q(s).value.trim(), didascalia = () => [o.a.o[o.i][1], o.a.o[o.i][2]].filter(Boolean).join(', ');
  const nomeM = () => CASSA.METODI.find(m => m[0] === metodo)[1], num = n => n.toLocaleString('it-IT', { useGrouping: 'always' }), chi = CASSA.LA_PAGA === 'compra' ? 'a carico di chi compra' : 'a carico di chi vende';
  CASSA.METODI.forEach(([id, n, s]) => { const b = el('button'); b.type = 'button'; b.dataset.id = id; b.setAttribute('role', 'radio'); b.append(el('b', '', n), el('span', '', s)); b.onclick = () => { metodo = id; conta(); }; q('.modi').append(b); });
  q('.modi').onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const L = CASSA.METODI, i = L.findIndex(m => m[0] === metodo); metodo = L[(i + d + L.length) % L.length][0]; conta(); q('.modi [aria-checked=true]').focus(); };
  // i Piero che si possono usare: quelli in tasca più quelli già scalati per questa stessa opera
  const tasca = () => PIERO.saldo() + avevo, fisso = () => o.prezzo || CASSA.PREZZI[o.k], tipo = () => TIPI[o.tipo], opera = () => o.tipo === 'opera', perc = () => CASSA.perc(CASSA.quota(o.tipo)), prezzo = () => fisso() || CASSA.leggi(iP.value);
  const testo = r => { const did = opera() ? didascalia() : '', V = tipo(), sped = o.spedizione === 'compresa' ? ', spedizione compresa' : V.manda || opera() ? ', spedizione esclusa' : '', R = !opera() ? ['Buongiorno,', `${V.c} «${o.t}»${o.sotto ? ` (${o.sotto})` : ''}.`, ''] : [`Buongiorno,`, `ho visto a I-Piero «${o.t}», di ${o.a.n}${did ? ` (${did})` : ''}, e vorrei comprarla${o.cornice ? ', ' + o.cornice : ''}.`, ''];
    if (r.prezzo) { R.push(`${V.p}: ${CASSA.euro(r.prezzo)}${fisso() ? '' : ' (indicato da me, da confermare)'}`); if (r.piero) R.push(`Sconto in Piero: ${num(r.piero)} Piero, pari a ${CASSA.euro(r.sconto)} (saldo da verificare)`); R.push(`Da pagare in euro: ${CASSA.euro(r.euro)}${sped}`, `Commissione I-Piero del ${CASSA.perc(CASSA.COMMISSIONE)}, ${chi}: ${CASSA.euro(r.commissione)}`); }
    else R.push('Mi mandate il prezzo?', `Vorrei usare i miei Piero fino al ${perc()} del prezzo: ne ho ${num(tasca())} (saldo da verificare).`);
    if (o.cornice && r.prezzo) R.push('La cornice è da aggiungere, se potete fornirla: mi dite quanto costa? Vorrei usare i Piero anche per quella.');
    R.push(`Metodo di pagamento che preferisco: ${nomeM()}`, '', o.spedizione === 'compresa' ? 'Mi confermate l’ordine e come pagare?' : sped ? 'Mi confermate disponibilità, costo di spedizione e come pagare?' : 'Mi confermate il prezzo e come pagare?', '');
    if (opera()) R.push('Il mio nome:', 'Il mio telefono:', ''); else { R.push(`Nome: ${val('#kNome')}`, `Contatto: ${val('#kTel')}`); if (V.manda) R.push(`Consegna in Italia: ${val('#kVia')}`); R.push(''); } return R.join('\n'); };
  let ultimo = null; const conta = () => {
    const p = prezzo(), max = Math.min(CASSA.riparti({ prezzo: p, tipo: o.tipo }).max, tasca()); iQ.max = max; if (!tocco) iQ.value = max; const r = ultimo = CASSA.riparti({ prezzo: p, tipo: o.tipo, piero: Math.min(+iQ.value, max) });
    q('.qp').hidden = !max; q('.qp span').textContent = `${num(r.piero)} su ${num(max)}`; iQ.setAttribute('aria-valuetext', num(r.piero) + ' Piero');
    q('.nota-p').textContent = !tasca() ? `Con i Piero paghi fino al ${perc()} del prezzo. Ora non ne hai: li guadagni visitando le gallerie e giocando.` : !p ? `Hai ${num(tasca())} Piero. Li puoi usare fino al ${perc()} del prezzo: 1 Piero vale ${CASSA.euro(CASSA.PIERO_EURO)} di sconto.` : `Hai ${num(tasca())} Piero. Su ${tipo().q} ne puoi usare al massimo ${num(CASSA.riparti({ prezzo: p, tipo: o.tipo }).max)}, fino al ${perc()} del prezzo.`;
    q('.modi').querySelectorAll('button').forEach(b => { const si = b.dataset.id === metodo; b.setAttribute('aria-checked', si); b.tabIndex = si ? 0 : -1; });
    const T = q('.conti'), riga = (a, b, k) => { const tr = el('tr', k); tr.append(el('td', '', a), el('td', '', b)); T.append(tr); }; T.replaceChildren(); T.hidden = !p;
    if (p) { riga(tipo().p, CASSA.euro(r.prezzo)); if (r.piero) riga(`Sconto: ${num(r.piero)} Piero`, '− ' + CASSA.euro(r.sconto)); const cc = `Commissione I-Piero ${CASSA.perc(CASSA.COMMISSIONE)}`; if (CASSA.LA_PAGA === 'compra') riga(cc, CASSA.euro(r.commissione)); riga(`Paghi con ${nomeM() === 'A rate' ? 'le rate' : nomeM()}${o.spedizione === 'compresa' ? ', spedizione compresa' : opera() || tipo().manda ? ', spedizione esclusa' : ''}`, CASSA.euro(r.euro), 'tot'); if (CASSA.LA_PAGA !== 'compra') riga(cc + ', già nel prezzo: la paga chi vende', CASSA.euro(r.commissione), 'lieve'); }
    const t = testo(r); q('.testo').textContent = t; q('.m').href = `mailto:${POSTA}?subject=${encodeURIComponent(opera() ? `Vorrei comprare «${o.t}», di ${o.a.n}` : `${{ stampa: 'Ordine stampa', catalogo: 'Ordine catalogo', oggetto: 'Ordine oggetto', servizio: 'Servizio' }[o.tipo]}: «${o.t}»${o.sotto ? `, ${o.sotto}` : ''}`)}&body=${encodeURIComponent(t)}`; q('.c').textContent = 'Copia il testo'; };
  const stato = () => { const d = O[o.k]; q('.fatta').hidden = !d; if (d) q('.fatta span').textContent = `Hai già preparato la richiesta${d.piero ? `: ${num(d.piero)} Piero sono da parte per ${tipo().q}` : ''}. Se la invii di nuovo, vale l’ultima.`; q('.m').textContent = d ? 'Invia di nuovo la richiesta' : opera() ? 'Invia la richiesta alla galleria' : tipo().manda ? 'Invia l’ordine' : 'Invia la richiesta'; };
  // la richiesta parte: i Piero si scalano una volta sola, anche se si invia di nuovo
  const parte = () => { const r = ultimo, diff = avevo - r.piero; if (diff) PIERO.muovi(diff); avevo = r.piero; O[o.k] = { prezzo: r.prezzo, piero: r.piero, euro: r.euro, commissione: r.commissione, metodo, quando: Date.now() }; if (o.cornice) O[o.k].cornice = o.cornice; salva(); if (opera()) CAMMINO.chiesta(o.k, true); stato(); };
  // per le cose da spedire servono nome, contatto e indirizzo: senza, l'ordine non parte
  const manca = () => { if (opera()) return false; const c = [['#kNome', 'il tuo nome'], ['#kTel', 'un telefono o un’e-mail'], ...(tipo().manda ? [['#kVia', 'l’indirizzo di consegna']] : [])].find(([s]) => !val(s)); q('.manca').textContent = c ? `Manca ${c[1]}.` : ''; if (c) q(c[0]).focus(); return !!c; };
  q('.annulla').onclick = () => { if (avevo) { PIERO.muovi(avevo); if (typeof CONSIGLI !== 'undefined') CONSIGLI.pari(); } avevo = 0; delete O[o.k]; salva(); if (opera()) CAMMINO.chiesta(o.k, false); tocco = false; stato(); conta(); };
  q('.m').onclick = e => { if (manca()) e.preventDefault(); else parte(); }; ['#kNome', '#kTel', '#kVia'].forEach(s => q(s).oninput = () => { q('.manca').textContent = ''; conta(); }); q('.c').onclick = () => { if (manca()) return; const b = q('.c'), t = q('.testo').textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { parte(); b.textContent = 'Copiato'; }, () => b.textContent = 'Non riesco a copiare'); };
  iP.oninput = () => conta(); iQ.oninput = () => { tocco = true; conta(); }; iP.onkeydown = e => { if (e.key === 'Enter') iP.blur(); };
  // un'opera della città: op = { a, i, k, t, cornice? }
  CASSA.apri = (op, apri) => { const d = O[op.k]; mostra({ cornice: d && d.cornice, ...op, tipo: 'opera', sotto: '' }, apri); };
  // tutto il resto: v = { k, tipo, t, sotto?, img?, prezzo?, spedizione? }
  // k: chiave unica dell'acquisto. tipo: una voce di TIPI. prezzo: in euro, se è fisso; senza, lo scrive chi compra o lo dice I-Piero. spedizione: 'compresa' oppure niente
  CASSA.vendi = (v, apri) => { if (!TIPI[v.tipo] || v.tipo === 'opera') throw new Error('Cassa: tipo sconosciuto ' + v.tipo); mostra({ ...v }, apri); };
  const mostra = (op, apri) => { o = op; const d = O[o.k], fermo = fisso(), V = tipo(); avevo = d ? d.piero : 0; tocco = !!d; metodo = d && CASSA.METODI.some(m => m[0] === d.metodo) ? d.metodo : metodo;
    q('h2').textContent = V.h; q('[for=kPrezzo]').textContent = V.p + ', in euro'; q('.reca').hidden = opera(); q('.dove').hidden = !V.manda; q('.manca').textContent = ''; q('details').open = false;
    q('.fine').textContent = opera() ? 'Ora non paghi nulla. La galleria conferma prezzo, spedizione e metodo di pagamento, poi paghi. ' : o.spedizione === 'compresa' ? 'Ora non paghi nulla. I-Piero conferma l’ordine e il metodo di pagamento, poi paghi. La spedizione è compresa, solo in Italia. ' : V.manda ? 'Ora non paghi nulla. I-Piero conferma prezzo, spedizione e metodo di pagamento, poi paghi. ' : 'Ora non paghi nulla. I-Piero conferma il prezzo e il metodo di pagamento, poi paghi. ';
    const im = q('figure img'); q('figure').hidden = !opera() && !o.img; im.onerror = opera() ? () => { im.onerror = null; im.src = `opere/${o.k}.jpg`; } : () => { q('figure').hidden = true; }; if (opera()) im.src = OPERA_HD(o.k); else if (o.img) im.src = o.img; im.alt = o.t; q('.cosa b').textContent = o.t; q('.cosa span').textContent = (opera() ? [o.a.n, didascalia(), o.cornice] : [o.sotto]).filter(Boolean).join(' · ');
    const p = fermo || d && d.prezzo; iP.value = p ? p.toLocaleString('it-IT', { useGrouping: 'always' }) : ''; iP.readOnly = !!fermo; q('.sp').textContent = fermo ? (opera() ? 'Prezzo della galleria.' + (o.cornice ? ' La cornice è da aggiungere: anche quella si paga in Piero fino al ' + perc() + '.' : '') : o.spedizione === 'compresa' ? 'Prezzo fisso, spedizione compresa in Italia.' : 'Prezzo fisso.') : opera() ? 'Se non lo conosci lascia vuoto: te lo dice la galleria.' : 'Se non lo conosci lascia vuoto: te lo dice I-Piero.'; iQ.max = 1e9; if (d) iQ.value = d.piero; conta(); stato(); apri('#compra'); };
}
