// La pagina per preparare un vernissage: citta/?vernissage=prepara. Si sceglie artista, giorno, ora e regalo in Piero, si guarda l'anteprima e si manda la scelta.
// Non pubblica niente: la scelta resta su questo dispositivo finché non viene scritta in VERNISSAGI (idee.js).
const PREPARA_VERNISSAGE = (() => {
  const CHI = 'ipiero-vernissage-scelto', el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };
  const mem = v => { try { if (v === undefined) return JSON.parse(localStorage.getItem(CHI)); localStorage.setItem(CHI, JSON.stringify(v)); } catch (e) { return null; } };
  const f = el('section', 'foglio largo'); f.id = 'prepV'; f.hidden = true;
  f.innerHTML = `<button class="x" aria-label="Chiudi">×</button><h2>Prepara un vernissage</h2><p>Scegli, guarda l’anteprima e manda la scelta. Finché non viene annunciato, in città non compare nulla.</p>
<form><label for="vpA">Artista</label><select id="vpA" required></select><div class="griglia op"></div>
<label for="vpT">Titolo della mostra</label><input id="vpT" maxlength="60" autocomplete="off" required>
<div class="due"><div><label for="vpG">Giorno</label><input id="vpG" type="date" required></div><div><label for="vpO">Ora italiana</label><input id="vpO" type="time" required></div></div>
<div class="due"><div><label for="vpD">Durata</label><select id="vpD"><option value="30">30 minuti</option><option value="45">45 minuti</option><option value="60">1 ora</option><option value="90">1 ora e mezza</option><option value="120">2 ore</option></select></div><div><label for="vpP">Piero in regalo</label><input id="vpP" type="number" inputmode="numeric" min="0" max="500" step="5" required></div></div>
<label for="vpC">Avatar dell’artista</label><select id="vpC"></select>
<label for="vpB">Il benvenuto, con le parole dell’artista</label><textarea id="vpB" rows="4" maxlength="600" placeholder="Una frase per riga. Se resta vuoto, parla una presentazione con titolo e opere."></textarea>
<p class="nota">Scrivi solo frasi date o approvate dall’artista.</p>
<div class="az"><button class="pr" type="submit">Guarda l’anteprima</button><button class="sec manda" type="button">Manda la scelta</button><button class="sec copia" type="button">Copia</button></div><p class="nota esito" role="status"></p></form>`;
  document.head.append(el('style', '', '#prepV{z-index:11}#prepV .due{display:grid;grid-template-columns:1fr 1fr;gap:12px}#prepV textarea{width:100%;font:inherit;color:inherit;background:#120e0b;border:1px solid #ffffff4d;border-radius:10px;padding:10px 12px;font-size:16px;resize:vertical}#prepV input[type=date],#prepV input[type=time]{-webkit-appearance:none;appearance:none;display:block;line-height:46px;text-align:left}#prepV .op{display:flex;gap:8px;margin-top:10px}#prepV .op:empty{display:none}#prepV .op img{flex:1;width:0;height:96px;object-fit:cover;border-radius:8px}#prepV .esito:empty{display:none}'));
  const $q = s => f.querySelector(s), A = $q('#vpA'), T = $q('#vpT'), G = $q('#vpG'), O = $q('#vpO'), D = $q('#vpD'), P = $q('#vpP'), C = $q('#vpC'), B = $q('#vpB'), M = $q('form'), esito = t => { $q('.esito').textContent = t; };

  // giorno e ora italiani -> istante, con l'ora legale giusta per quel giorno
  const istante = (g, o) => { const u = Date.parse(`${g}T${o}:00Z`), come = d => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map(x => [x.type, x.value])); return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`); }; let t = u; for (let i = 0; i < 2; i++) t += u - come(new Date(t)); return new Date(t); };
  const artista = () => ARTISTI.find(a => a.id === A.value);
  const mostra = () => { const a = artista(); $q('.op').replaceChildren(...(a ? a.o.slice(0, 4).map((o, n) => { const m = el('img'); m.src = `opere/${a.id}-${n}.jpg`; m.alt = o[0]; return m; }) : [])); };
  let suo = false; A.onchange = () => { mostra(); if (!suo) T.value = artista() ? 'Mostra di ' + artista().n : ''; esito(''); }; T.oninput = () => { suo = !!T.value.trim(); };
  const scelta = () => ({ artista: A.value, titolo: T.value.replace(/\s+/g, ' ').trim(), giorno: G.value, ora: O.value, inizio: istante(G.value, O.value).toISOString(), minuti: +D.value, piero: Math.round(+P.value) || 0, corpo: C.value, ...(r => r.length ? { benvenuto: r } : {})(B.value.split('\n').map(r => r.trim()).filter(Boolean).slice(0, 5)) });
  const valida = () => { if (!M.reportValidity()) return null; const s = scelta(); if (Date.parse(s.inizio) < Date.now()) { esito('Questa data è già passata: scegli un giorno e un’ora futuri.'); return null; } esito(''); mem(s); return s; };
  const testo = s => { const a = artista(); return ['Vernissage da annunciare a I-Piero', `Artista: ${a.n} (${a.id})`, `Titolo: ${s.titolo}`, `Quando: ${new Date(s.inizio).toLocaleString('it-IT', { timeZone: 'Europe/Rome', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}, ora italiana`, `Durata: ${s.minuti} minuti`, `Regalo: ${s.piero} Piero`, `Avatar: ${s.corpo}`, ...(s.benvenuto ? ['Benvenuto:', ...s.benvenuto] : [])].join('\n'); };
  M.onsubmit = e => { e.preventDefault(); if (valida()) location.search = '?vernissage=anteprima'; };
  const copia = async s => { try { await navigator.clipboard.writeText(testo(s)); esito('Copiato. Incollalo nella chat del progetto I-Piero: verrà annunciato da lì.'); } catch (e) { esito(testo(s)); } };
  $q('.copia').onclick = () => { const s = valida(); if (s) copia(s); };
  $q('.manda').onclick = async () => { const s = valida(); if (!s) return; if (!navigator.share) return copia(s); try { await navigator.share({ text: testo(s) }); } catch (e) { if (e.name !== 'AbortError') copia(s); } };

  const V = {}; V.apri = h => {
    if (!f.isConnected) { document.body.append(f); $q('.x').onclick = h.chiudi; const v = el('option', '', 'Scegli un artista'); v.value = ''; A.append(v, ...ARTISTI.slice().sort((a, b) => a.n.localeCompare(b.n, 'it')).map(a => { const o = el('option', '', a.n); o.value = a.id; return o; })); C.append(...PERSONE.slice(1).map(([k, t]) => { const o = el('option', '', `${/Female/.test(k) ? 'Donna' : 'Uomo'}, ${t.charAt(0).toLowerCase() + t.slice(1)}`); o.value = k; return o; }));
      const s = mem() || {}, g = new Date(Date.now() + 7 * 864e5); G.min = new Date().toISOString().slice(0, 10); A.value = s.artista || ''; if (A.selectedIndex < 0) A.value = ''; T.value = s.titolo || ''; suo = !!s.titolo; G.value = s.giorno || g.toISOString().slice(0, 10); O.value = s.ora || '18:30'; D.value = s.minuti || 60; P.value = s.piero == null ? PREMI.vernissage : s.piero; C.value = s.corpo || PERSONE[1][0]; B.value = (s.benvenuto || []).join('\n'); mostra(); }
    h.apri('#prepV'); };
  V.istante = istante; return V;
})();
