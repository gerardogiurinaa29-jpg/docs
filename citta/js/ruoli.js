// Due ingressi: il visitatore entra e basta; il proprietario ha già uno spazio e lo apre con la sua chiave.
// Ogni spazio avrà una chiave sola, casuale, che non si ricava dall'indirizzo. Questo sito è pubblico: qui sta soltanto la chiave di prova.
// Le chiavi vere vanno create e controllate da un servizio online, mai scritte in un file del sito.
const CHIAVI_PROVA = { 'RKU3XSKRYPSH': 'DES-5-0' };
const RUOLO = { K: 'ipiero-chiave', mio: null, suEntra: null, A: {} };
{
  const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; }, $r = q => document.querySelector(q);
  const pulita = t => t.toUpperCase().replace(/[^A-Z0-9]/g, ''), trova = t => SPAZI_CITTA.find(s => s.cod === CHIAVI_PROVA[pulita(t)]) || null;
  const apri = id => { RUOLO.A.apri(id); };
  try { RUOLO.mio = trova(localStorage.getItem(RUOLO.K) || ''); } catch (e) { }
  const segna = () => { document.body.dataset.ruolo = RUOLO.mio ? 'proprietario' : 'visitatore'; diventa.hidden = !!RUOLO.mio; };

  // ---------- all'ingresso ----------
  const porta = (r, t, s, f) => { const b = el('button', 'ruolo ' + (r === 'visitatore' ? 'pr' : 'sec')); b.type = 'button'; b.dataset.r = r; b.append(el('b', '', t), el('span', '', s)); b.onclick = f; return b; };
  const porte = [porta('visitatore', 'Visitatore', 'Entra e scopri artisti e opere', () => RUOLO.suEntra('visitatore')), porta('proprietario', 'Proprietario', 'Entra nel tuo spazio con la chiave', () => RUOLO.mio ? dentro() : chiedi())];
  const dentro = () => { NEGOZIO.scegli(RUOLO.mio); RUOLO.suEntra('proprietario'); };

  // ---------- la chiave ----------
  const C = el('section', 'foglio'); C.id = 'chiaveF'; C.hidden = true; C.innerHTML = '<button class="x" data-chiudi aria-label="Chiudi">×</button><h2>Inserisci la tua chiave</h2><form><label for="chiaveT">La chiave del tuo spazio</label><input id="chiaveT" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" placeholder="XXXX-XXXX-XXXX" required><p class="err" role="alert"></p><div class="az"><button class="pr" type="submit">Apri il mio spazio</button></div></form><p>Ogni spazio ha una sola chiave: la riceve chi lo compra.</p><p class="nota">Per ora funziona una chiave di prova: arredi e opere restano su questo dispositivo.</p>'; document.body.append(C);
  const campo = C.querySelector('input'), err = C.querySelector('.err'), chiedi = () => { campo.value = err.textContent = ''; apri('#chiaveF'); campo.focus({ preventScroll: true }); };
  campo.oninput = () => { err.textContent = ''; const v = pulita(campo.value).slice(0, 12); if (campo.selectionStart === campo.value.length) campo.value = v.replace(/(.{4})(?=.)/g, '$1-'); };
  C.querySelector('form').onsubmit = e => { e.preventDefault(); const s = trova(campo.value); if (!s) { err.textContent = 'Questa chiave non apre nessuno spazio. Controlla di averla scritta tutta.'; return; } RUOLO.mio = s; try { localStorage.setItem(RUOLO.K, pulita(campo.value)); } catch (x) { } campo.blur(); segna(); RUOLO.A.chiudi(); dentro(); };

  // ---------- il visitatore può diventare proprietario ----------
  const diventa = el('button', 'voce diventa'); diventa.append(el('b', '', 'Diventa proprietario'), el('span', '', 'Trova il tuo spazio: acquisto, affitto o riscatto')); diventa.onclick = () => SPAZI_P.apri();

  // ---------- il tuo spazio ----------
  const F = el('section', 'foglio'); F.id = 'mioSpazio'; F.hidden = true; F.innerHTML = '<button class="x" data-chiudi aria-label="Chiudi">×</button><h2>Il tuo spazio</h2><p class="dove"></p><div class="passi"></div><p class="nota">Chiave di prova: arredi e opere restano su questo dispositivo.</p>'; document.body.append(F);
  const passo = (t, s, f) => { const b = el('button', 'voce'); b.append(el('b', '', t), el('span', '', s)); b.onclick = f; return b; };
  RUOLO.apri = () => {
    const s = RUOLO.mio; if (!s) return chiedi(); NEGOZIO.scegli(s); const n = NEGOZIO.stato().arredi.length; F.querySelector('.dove').textContent = `${s.m2} m² in ${SPAZI_P.dove(s)}`;
    F.querySelector('.passi').replaceChildren(...[RUOLO.A.entraSpazio && passo('Entra', 'Guardalo da dentro', () => RUOLO.A.entraSpazio(s)), passo('Arreda', n ? (n === 1 ? 'Un arredo' : n + ' arredi') + ' in galleria' : 'Divani, sedie, luci, piante', () => NEGOZIO.apri()), RUOLO.A.tuaOpera && passo('Appendi una tua opera', 'Scegli una foto dal tuo dispositivo', () => { const c = $r('#nChi'); c.value = 'mia'; c.onchange(); RUOLO.A.tuaOpera(); }), passo('Esci dal profilo', 'Per rientrare servirà di nuovo la chiave', () => { RUOLO.mio = null; try { localStorage.removeItem(RUOLO.K); } catch (e) { } segna(); RUOLO.A.chiudi(); })].filter(Boolean));
    apri('#mioSpazio');
  };
  RUOLO.monta = o => { Object.assign(RUOLO.A, o); if (!porte[0].isConnected) { $r('#porte').prepend(...porte); $r('#lista h2').after(diventa); } $r('#bGioca').textContent = 'Il tuo spazio'; $r('#bGioca').onclick = RUOLO.apri; segna(); };
}
