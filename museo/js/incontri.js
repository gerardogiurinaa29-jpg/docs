// Incontrarsi in città: chi apre lo stesso link si vede camminare accanto, da dispositivi diversi.
// Le posizioni passano da Firebase Realtime Database (regole in strumenti/firebase-regole.json) e spariscono quando si esce.
// Solo su invito: entra chi ha il link con il codice scritto nelle regole del database, al posto di CODICE-INVITO. Il codice non va mai scritto in questo sito, che è pubblico.
// Chi non ha aperto un link d'invito non vede nessun pulsante. Per chiudere un invito si cambia il codice nelle regole.
// Finché FIREBASE è null gli incontri sono spenti e in città non compare nulla. Per accenderli si incolla qui la configurazione
// web del progetto: { apiKey: '…', authDomain: '…', databaseURL: 'https://…', projectId: '…', appId: '…' }. Non è un segreto: chi può scrivere lo decidono le regole.
const FIREBASE = { apiKey: 'AIzaSyCEf4whx3ug4Bj_AqtP2TMss4wWIjnr6NE', authDomain: 'i-piero-incontri.firebaseapp.com', databaseURL: 'https://i-piero-incontri-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'i-piero-incontri', appId: '1:749869166146:web:07a874b2eb18703f4907db' };

const INCONTRI = (() => {
  const DOCS = 'https://gerardogiurinaa29-jpg.github.io/docs/', Q = new URLSearchParams(location.search), CODICE = /^[a-z0-9]{12}$/, MAX = 12, PASSO = 200;
  const SALUTI = ['Ciao!', 'Vieni con me', 'Guarda che bello', 'Dove andiamo?', 'Grazie', 'A presto'];
  const I = { acceso: !!FIREBASE, ospiti: [], quanti: () => 0, vicino: () => null, anima: () => { }, monta: () => { }, apri: () => { } }; if (!FIREBASE) return I;
  const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };
  const num = v => Number.isFinite(+v) ? +v : 0, giro = (a, b, k) => { let d = (b - a) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; return a + d * k; };
  const CHIAVE_I = 'ipiero-invito', ricorda = v => { try { if (v === undefined) return localStorage.getItem(CHIAVE_I) || ''; v ? localStorage.setItem(CHIAVE_I, v) : localStorage.removeItem(CHIAVE_I); } catch (e) { return ''; } };
  let H = null, invitato = CODICE.test(Q.get('incontro') || ''), codice = invitato ? Q.get('incontro') : CODICE.test(ricorda()) ? ricorda() : null, chiama = AVATAR.pulito(Q.get('da')), nodo = null, stato = '', giri = 0, ultimo = '', orologio = 0;
  const persone = new Map(); I.acceso = !!codice;
  I.quanti = () => nodo ? persone.size + 1 : 0;

  // ---------- la pagina dell'incontro ----------
  const f = el('section', 'foglio'); f.id = 'incontroF'; f.hidden = true;
  f.innerHTML = '<button class="x" data-chiudi aria-label="Chiudi">×</button><h2></h2><p class="t"></p><p class="stato" role="status"></p><div class="chi2"></div><div class="dentro2"><h3>Di’ qualcosa</h3><div class="az saluti"></div></div><div class="invito"><h3>Invita</h3><div class="az"><a class="pr wa" target="_blank" rel="noopener">Manda il link su WhatsApp</a><button class="sec li">Copia il link</button></div></div><div class="az"><button class="pr en"></button><button class="sec av">Il tuo avatar</button><button class="sec es">Esci dall’incontro</button></div><p class="nota">Chi ha il link vede il nome del tuo avatar, il suo aspetto e dove ti trovi in città, finché resti nell’incontro. I dati passano da Firebase, un servizio di Google, e si cancellano quando esci. Se preferisci, usa un nome d’arte.</p>';
  document.body.append(f); const q = s => f.querySelector(s);
  SALUTI.forEach((t, i) => { const b = el('button', 'sec', t); b.onclick = () => { saluta(i); H.chiudi(); }; q('.saluti').append(b); });
  const link = () => `${DOCS}museo/?incontro=${codice}&da=${encodeURIComponent(AVATAR.nome)}`;
  const mostra = () => {
    const on = !!nodo, wa = q('.wa'); q('h2').textContent = invitato && !on ? (chiama ? chiama + ' ti aspetta in città' : 'Ti aspettano in città') : on ? 'Siete insieme' : 'Incontra qualcuno'; if (on && !persone.size) q('h2').textContent = 'In attesa';
    q('.t').textContent = on ? (persone.size ? '' : 'Manda il link: chi lo apre compare accanto a te. Tieni aperta questa pagina.') : invitato ? 'Entra con il tuo avatar: vi vedrete camminare e potrete salutarvi, ognuno dal suo dispositivo.' : 'Entri in città, mandi un link e chi lo apre compare accanto a te, dal suo telefono o dal suo computer.';
    q('.stato').textContent = stato; q('.invito').hidden = !on; q('.dentro2').hidden = !on || !persone.size; q('.es').hidden = q('.av').hidden = !on; q('.en').hidden = on; q('.en').textContent = (H.tre ? 'Entra in 3D' : 'Entra') + (AVATAR.nome ? ' come ' + AVATAR.nome : ' in città'); if (on) wa.href = 'https://wa.me/?text=' + encodeURIComponent(`Ci vediamo a I-Piero, la città dell’arte? Apri il link e vieni accanto a me.\n${link()}`);
    q('.chi2').replaceChildren(...[...persone.values()].map(o => { const r = el('div', 'riga2'), t = el('div'), b = el('button', 'sec', 'Raggiungi'); t.append(el('b', '', o.n), el('span', '', dove(o))); b.hidden = o.z === 'v' || o.z === 'p' || o.z.startsWith('s:mostra:'); b.onclick = () => raggiungi(o); r.append(t, b); return r; }));
  };
  const dove = o => o.z === 'p' ? 'In pausa' : o.z === 'v' ? 'Guarda la città dall’alto' : o.d || 'In città';
  I.apri = () => { mostra(); H.apri('#incontroF'); };
  q('.li').onclick = async e => { const b = e.target; try { await navigator.clipboard.writeText(link()); b.textContent = 'Link copiato'; } catch (x) { prompt('Copia il link', link()); } setTimeout(() => b.textContent = 'Copia il link', 2200); };
  q('.av').onclick = () => H.apri('#avatar'); q('.es').onclick = () => { esci(); H.chiudi(); H.suggerisci('Hai lasciato l’incontro'); };
  // serve un avatar registrato; dalla versione leggera si passa prima al 3D
  const inizia = I.inizia = () => { if (!AVATAR.nome) return AVATAR.apri(inizia); if (H.tre) { I.attesa = true; H.chiudi(); return H.tre(); } entra(); }; q('.en').onclick = inizia;

  // ---------- il collegamento ----------
  const pezzo = n => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = `js/firebase/firebase-${n}-compat.js`; s.onload = ok; s.onerror = () => { s.remove(); ko(new Error(n)); }; document.body.append(s); });
  const entro = (p, ms) => Promise.race([p, new Promise((_, ko) => setTimeout(() => ko(new Error('tempo')), ms))]);
  let db = null, uid = '', staccaRete = null;
  const collega = async () => { if (!window.firebase) await pezzo('app'); if (!firebase.auth) await pezzo('auth'); if (!firebase.database) await pezzo('database'); if (!firebase.apps.length) firebase.initializeApp(FIREBASE); const c = await firebase.auth().signInAnonymously(); uid = c.user.uid; db = firebase.database(); db.goOnline(); };
  const qui = () => { const io = H.io, m = H.modo(), s = STANZE.qui; let z = 'c', x = io.x, Z = io.z; if (document.hidden) z = 'p'; else if (m !== 'cammina') z = 'v'; else if (MUSEO.dentro) z = 'm'; else if (MONDO.interno && s) { z = 's:' + s.id; x -= s.entra.x; Z -= s.entra.z; } // le stanze nascono in punti diversi su ogni dispositivo: si misura dalla porta
    return { z: z.slice(0, 40), p: [x, Z, io.y, GENTE.io.a].map(v => Math.round(v * 100) / 100).join(','), d: String(z === 'v' || z === 'p' ? '' : VITA.nomeQui() || $('#dove').textContent).slice(0, 60) }; };
  const io0 = () => { const a = AVATAR.persona(); return { n: AVATAR.nome, k: String(a.k).slice(0, 30), v: a.v || '' }; };
  const manda = () => { if (!nodo) return; const u = qui(), k = u.z + u.p + u.d; if (k === ultimo) return; ultimo = k; nodo.update(u).catch(() => { }); };
  const saluta = i => { if (!nodo) return; GENTE.io.saluta = 4; nodo.update({ s: i, si: ++giri }).catch(() => { }); H.suggerisci(`Hai detto: ${SALUTI[i]}`); };
  let entrando = false; const entra = async () => {
    if (nodo || entrando) return; entrando = true; stato = 'Mi collego'; mostra(); const inv = invitato;
    try {
      await entro(collega(), 20000); const stanza = db.ref('incontri/' + codice), gia = await entro(stanza.once('value'), 15000); if (gia.numChildren() >= MAX && !gia.hasChild(uid)) throw new Error('pieno');
      if (!document.body.classList.contains('dentro')) H.entra(); if (H.modo() !== 'cammina') await H.piazza(); const n = stanza.child(uid), entrata = Date.now(); giri = entrata % 1e6;
      const presente = () => { ultimo = ''; const u = qui(); ultimo = u.z + u.p + u.d; return n.onDisconnect().remove().then(() => n.set({ ...io0(), ...u, e: firebase.database.ServerValue.TIMESTAMP })); };
      await entro(presente(), 15000); nodo = n; ricorda(codice);
      const rete = db.ref('.info/connected'); let caduta = false; const suRete = rete.on('value', s => { if (!s.val()) { caduta = true; if (nodo) { stato = 'Connessione persa, riprovo'; aggiorna(); } } else if (caduta && nodo) { caduta = false; stato = ''; presente().catch(() => { }); aggiorna(); } });
      const c = s => s.key !== uid && arrivo(s.key, s.val() || {}); stanza.on('child_added', c); stanza.on('child_changed', c); stanza.on('child_removed', s => s.key !== uid && partenza(s.key));
      staccaRete = () => { rete.off('value', suRete); stanza.off(); }; orologio = setInterval(manda, PASSO); document.addEventListener('visibilitychange', manda); stato = ''; document.body.classList.add('insieme'); if (location.search.includes('incontro=')) history.replaceState(null, '', location.pathname);
      gia.forEach(s => { if (s.key !== uid && !persone.has(s.key)) arrivo(s.key, s.val() || {}); }); const primo = [...persone.values()].filter(o => 'cm'.includes(o.z) || o.z.startsWith('s:')).sort((a, b) => a.e - b.e)[0]; H.chiudi(); if (inv && primo) raggiungi(primo); else if (persone.size) aggiorna(); else I.apri(); aggiorna();
    } catch (e) { console.error(e); nodo = null; if (db) db.goOffline(); const no = /permission.denied/i.test(e.code + ' ' + e.message); if (no) ricorda(''); stato = no ? 'Questo invito non è valido o è stato chiuso.' : e.message === 'pieno' ? `Questo incontro è pieno: ci sono già ${MAX} persone.` : 'Non riesco a collegarmi. Controlla la connessione e riprova.'; I.apri(); }
    entrando = false;
  };
  const esci = () => { if (!nodo) return; clearInterval(orologio); document.removeEventListener('visibilitychange', manda); staccaRete(); const n = nodo; nodo = null; n.onDisconnect().cancel(); n.remove().catch(() => { }).then(() => { if (!nodo && !entrando) db.goOffline(); }); [...persone.keys()].forEach(k => togli(k)); invitato = false; chiama = ''; stato = ''; document.body.classList.remove('insieme'); aggiorna(); };
  const aggiorna = () => { I.ospiti = [...persone.values()]; AVATAR.segna(); if (!f.hidden) mostra(); };

  // ---------- gli altri ----------
  const E = el('div'); E.id = 'nomiO'; document.body.append(E);
  const arrivo = (id, v) => {
    let o = persone.get(id); const nuovo = !o; if (nuovo) { if (persone.size >= MAX) return; const e = el('div', 'nomeO'); e.append(el('i'), el('b')); E.append(e); o = { el: e, x: 0, z0: 0, y: 0, a: 0, fase: 0, passo: 0, inc: 0, sem: .7, al: 1, c: null, vis: false, si: v.si, abito: '', e: num(v.e) }; persone.set(id, o); }
    const p = String(v.p || '').split(',').map(num), z = String(v.z || 'c'), salto = nuovo || z !== o.z; Object.assign(o, { n: AVATAR.pulito(v.n) || 'Ospite', z, d: String(v.d || '').slice(0, 60), mx: num(p[0]), mz: num(p[1]), my: num(p[2]), ma: num(p[3]) }); if (salto) o.salta = true;
    const ab = v.k + '|' + v.v; if (ab !== o.abito) { o.abito = ab; GENTE.vestiOspite(o, String(v.k), /^#[0-9a-f]{6}$/i.test(v.v) ? v.v : ''); } o.el.lastChild.textContent = o.n;
    if (v.si !== o.si) { o.si = v.si; const t = SALUTI[v.s]; if (t) { o.detto = 5; o.el.firstChild.textContent = t; if (!vedo(o)) H.suggerisci(`${o.n}: ${t}`); } }
    if (nuovo && nodo) H.suggerisci(o.n + ' è in città con te'); if (nuovo || salto) aggiorna();
  };
  const togli = id => { const o = persone.get(id); if (o) { o.el.remove(); persone.delete(id); } return o; }, partenza = id => { const o = togli(id); if (o) { H.suggerisci(o.n + ' ha lasciato l’incontro'); aggiorna(); } };
  const mia = () => MUSEO.dentro ? 'm' : MONDO.interno ? 's:' + (STANZE.qui ? STANZE.qui.id : '') : 'c', vedo = o => o.z === mia();
  // dove disegnarli: si scivola verso l'ultima posizione ricevuta
  I.anima = dt => {
    if (GENTE.io.saluta > 0) GENTE.io.saluta -= dt; const zona = mia(), s = STANZE.qui, W = innerWidth, h = innerHeight;
    for (const o of I.ospiti) {
      o.vis = o.z === zona; if (o.detto > 0 && (o.detto -= dt) <= 0) o.el.firstChild.textContent = ''; o.sem = o.detto > 0 ? .9 : .7; if (!o.vis) { o.salta = true; o.el.style.display = 'none'; continue; }
      const st = zona[0] === 's' && s, X = o.mx + (st ? s.entra.x : 0), Z = o.mz + (st ? s.entra.z : 0), D = Math.hypot(X - o.x, Z - o.z0); if (o.salta || D > 14) { o.salta = false; o.x = X; o.z0 = Z; o.y = o.my; o.a = o.ma; o.passo = 0; }
      else { const k = 1 - Math.exp(-dt * 7), v = D * k / Math.max(dt, .001); o.x += (X - o.x) * k; o.z0 += (Z - o.z0) * k; o.y += (o.my - o.y) * k; o.a = giro(o.a, o.ma, k); o.fase += D * k * (v > 9 ? 2.3 : 2.5); o.passo += ((v > .25 ? Math.min(1.35, v / 5.6 + .15) : 0) - o.passo) * Math.min(1, dt * 7); }
      P.set(o.x, o.y + 2.12, o.z0); const lon = P.distanceTo(H.cam.position); P.project(H.cam); const on = P.z < 1 && lon < 90 && Math.abs(P.x) < 1.05 && Math.abs(P.y) < 1.05; o.el.style.display = on ? '' : 'none'; if (on) { o.el.style.transform = `translate(${(P.x + 1) / 2 * W | 0}px,${(1 - P.y) / 2 * h | 0}px) translate(-50%,-100%)`; o.el.style.opacity = lon > 60 ? .6 : 1; }
    }
  };
  I.vicino = () => { const o = I.ospiti.filter(o => o.vis).map(o => [Math.hypot(o.x - H.io.x, o.z0 - H.io.z), o]).filter(a => a[0] < 4 && Math.abs(a[1].y - H.io.y) < 2).sort((a, b) => a[0] - b[0])[0]; return o ? ['Saluta ' + o[1].n, () => saluta(0)] : null; };
  const raggiungi = async o => {
    H.chiudi(); const accanto = () => { const s = STANZE.qui, st = MONDO.interno && !MUSEO.dentro, x = o.mx + (st ? s.entra.x : 0), z = o.mz + (st ? s.entra.z : 0); for (let R = 1.7; R > .5; R -= .5) for (let j = 0; j < 12; j++) { const a = o.ma + j * .5236, X = x + Math.sin(a) * R, Z = z + Math.cos(a) * R; if (CITTA.blocca(X, Z, .4, o.my)) continue; H.setModo('cammina'); return Object.assign(H.io, { x: X, z: Z, y: o.my, yaw: Math.atan2(X - x, Z - z), pitch: 0, vai: null }); } H.setModo('cammina'); Object.assign(H.io, { x, z, y: o.my, vai: null }); };
    if (o.z === mia() && o.z !== 'c') return H.velo(accanto);
    if (o.z === 'c') return H.velo(() => { VITA.fuori(); accanto(); }); if (o.z === 'm') { await VITA.entraMuseo(); return accanto(); }
    const m = /^s:([a-z0-9_]+):(\d{1,8})$/i.exec(o.z); if (!m || !Object.prototype.hasOwnProperty.call(STANZE.tipi, m[1])) return H.suggerisci('Da qui non si può raggiungere'); const [, tipo, n] = m, seme = +n;
    if (tipo === 'personale') { const a = ARTISTI[seme - 1]; if (a) CHIAVE.entra(a, H); return; }
    const v = tipo === 'casa' && { 13: 2, 14: 2, 15: 2, 9: 0, 11: 3 }[seme / 3 | 0]; await VITA.entraStanza({ tipo, seme, nome: o.d || undefined, ...(Number.isInteger(v) ? { v, vista: seme / 3 | 0 } : {}) }); accanto();
  };

  // ---------- si aggancia alla città ----------
  let P = null; const porta = el('button', 'sec', 'Incontra qualcuno in città'); porta.id = 'pInc'; porta.onclick = I.apri;
  I.monta = h => { H = h; if (!codice) return; $('#pReg').after(porta); if (h.tre) { if (invitato && !h.caduta) I.apri(); return; }
    P = new THREE.Vector3(); const L = $('#perTe'), v = el('button', 'voce'); v.append(el('b', '', 'Incontra qualcuno'), el('span', '', 'Manda un link e passeggiate insieme')); v.onclick = I.apri; L.prepend(v); const b = el('button', 'sec', 'Incontra qualcuno'); b.onclick = I.apri; $('#vOcchi').after(b);
    AVATAR.suCambio = () => { if (nodo) nodo.update(io0()).catch(() => { }); }; addEventListener('pagehide', () => { if (nodo) nodo.remove(); }); addEventListener('pageshow', e => { if (e.persisted && nodo) nodo.set({ ...io0(), ...qui(), e: firebase.database.ServerValue.TIMESTAMP }).catch(() => { }); });
    if (I.attesa) { I.attesa = false; entra(); } else if (invitato) I.apri(); };
  return I;
})();
