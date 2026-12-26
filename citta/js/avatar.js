// Registrare il proprio avatar: si sceglie una persona, le si dà un nome e si ricevono 100 Piero di prova, una volta sola.
// Si carica prima del 3D, quindi funziona anche nella versione leggera. Nome e avatar restano su questo dispositivo.

// le persone della città: tutte sul computer, le prime nove sul telefono. La prima è Senecio.
const PERSONE = [
  ['Male_Adult_03', 'In giacca di tweed'], ['Business_Female_03', 'In tailleur'], ['Male_Adult_08', 'In camicia'], ['Female_Adult_02', 'In gonna di jeans'],
  ['Male_Adult_04', 'Con la felpa'], ['Female_Party_02', 'Con i ricci'], ['Business_Male_02', 'In abito blu'], ['Female_Adult_06', 'Con il velo'],
  ['Male_Adult_02', 'Con il maglione'], ['Female_Adult_09', 'In giacca scura'], ['Male_Adult_12', 'In jeans'], ['Female_Adult_11', 'Con gli stivali'],
  ['Male_Adult_15', 'In abito chiaro'], ['Female_Adult_05', 'In giacca rosa'], ['Male_Adult_07', 'Con la sciarpa'], ['Female_Adult_08', 'In maglietta'],
  ['Male_Adult_13', 'Con il gilet a rombi'], ['Female_Adult_14', 'Con il cappotto'], ['Business_Male_04', 'Con il panciotto'], ['Female_Adult_13', 'In camicetta']];

const AVATAR = (() => {
  const CHI = 'ipiero-registrato', PERSONA = 'ipiero-persona', DONO = 100, NT = 9, A = {};
  const mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };
  const pulito = A.pulito = s => String(s || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
  let H = null, io = mem(CHI), scelto = null, dopo = null, da = ''; if (!io || !pulito(io.nome)) io = null; else io.nome = pulito(io.nome);
  Object.defineProperty(A, 'nome', { get: () => io ? io.nome : '' }); A.persona = () => Object.assign({ k: PERSONE[2][0], v: '' }, mem(PERSONA));

  const f = el('section', 'foglio'); f.id = 'registraF'; f.hidden = true;
  f.innerHTML = '<div class="testa"><div class="capo"><button class="sec" id="reIndietro" type="button">‹ Indietro</button><button class="x" data-chiudi aria-label="Chiudi">×</button></div></div><form><h2></h2><p class="t"></p><label for="reNome">Il nome del tuo avatar</label><input id="reNome" maxlength="20" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Il tuo nome, o un nome d’arte"><p class="err" role="alert"></p><h3>Chi vuoi essere</h3><div class="az volti"></div><div class="az"><button class="pr" type="submit"></button></div><p class="nota">Nome e avatar restano su questo dispositivo. Non servono email né password. I Piero sono di prova e non hanno valore.</p></form><div class="fatto" hidden><h2></h2><div class="grande"><strong></strong><span></span></div><div class="az"></div></div>';
  document.body.append(f); const q = s => f.querySelector(s);

  // Mentre si scrive, la tastiera del telefono copre metà schermo: il foglio si stringe nella parte che resta visibile, con solo nome e pulsante.
  const campo = q('#reNome'), vv = window.visualViewport;
  const adatta = () => { const su = matchMedia('(pointer:coarse)').matches && !f.hidden && document.activeElement === campo; f.classList.toggle('scrive', su);
    f.style.top = su && vv ? vv.offsetTop + 8 + 'px' : ''; f.style.maxHeight = su && vv ? vv.height - 16 + 'px' : ''; if (su) f.scrollTop = 0; };
  campo.addEventListener('focus', adatta); campo.addEventListener('blur', adatta); if (vv) { vv.addEventListener('resize', adatta); vv.addEventListener('scroll', adatta); }
  q('[type=submit]').addEventListener('pointerdown', e => e.preventDefault()); q('[type=submit]').addEventListener('mousedown', e => e.preventDefault());

  const volti = () => { const G = (A.mio() ? [['Il tuo avatar', '', [['io', 'Ti somiglia']]]] : []).concat([[PERSONAGGI[0][0], '', PERSONE.slice(1, H.tutte ? PERSONE.length : NT)]]); if (!G.some(g => g[2].some(p => p[0] === scelto))) scelto = PERSONE[2][0];
    q('.volti').replaceChildren(...G.flatMap(([t, , L]) => [el('h4', '', t), ...L.map(([k, t]) => { const b = el('button', 'viso'), m = new Image(); b.type = 'button'; m.loading = 'lazy'; m.alt = ''; m.src = VISO(k); b.append(m, el('span', '', t)); b.dataset.k = k; b.setAttribute('aria-pressed', k === scelto); b.onclick = () => { scelto = k; q('.volti').querySelectorAll('.viso').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === k)); }; return b; })])); };
  // l'avatar fatto dalla propria foto (somiglianza.js). Gli altri dispositivi ne ricevono solo l'abito, mai il viso
  let mio; A.mio = () => mio === undefined ? mio = mem('ipiero-io') : mio; A.mioCambia = () => { mio = undefined; }; A.perAltri = k => k !== 'io' ? k : A.mio() ? A.mio().o.corpo : PERSONE[2][0];
  // poi: che cosa fare appena registrati, per esempio entrare in un incontro
  A.apri = poi => { const v = document.querySelector('.foglio:not([hidden])'); if (v !== f) da = v ? v.id : ''; dopo = typeof poi === 'function' ? poi : null; scelto = A.persona().k; volti(); q('form').hidden = false; q('.fatto').hidden = true; q('.err').textContent = ''; q('#reNome').value = A.nome;
    q('h2').textContent = io ? 'Cambia nome o avatar' : 'Registra il tuo avatar'; q('.t').textContent = io ? '' : `Scegli chi essere, dagli un nome e ricevi ${DONO} Piero.`; q('[type=submit]').textContent = io ? 'Salva' : `Registra e ricevi ${DONO} Piero`; H.apri('#registraF'); };
  // si torna da dove si era venuti, senza cambiare niente
  const indietro = () => { dopo = null; document.activeElement.blur(); H.chiudi(); if (da === 'avatar') GUARDAROBA.apri(); else if (da === 'incontroF') INCONTRI.apri(); }; q('#reIndietro').onclick = indietro;
  q('form').onsubmit = e => { e.preventDefault(); const nome = pulito(q('#reNome').value); if (nome.length < 2) { q('.err').textContent = 'Scrivi un nome di almeno due lettere.'; return q('#reNome').focus(); }
    const nuovo = !io; io = Object.assign({ dal: new Date().toISOString().slice(0, 10) }, io, { nome }); mem(CHI, io); mem(PERSONA, Object.assign(A.persona(), { k: scelto })); if (H.persona) H.persona(scelto); document.activeElement.blur();
    if (nuovo) { if (H.guadagna) H.guadagna(DONO); else { mem('ipiero-prova', (+mem('ipiero-prova') || 0) + DONO); const g = mem('ipiero-gioco-v1') || {}; g.xp = (+g.xp || 0) + DONO; mem('ipiero-gioco-v1', g); } }
    segna(); if (A.suCambio) A.suCambio(); const poi = dopo; dopo = null; if (!nuovo) { if (poi) { H.chiudi(); poi(); } else indietro(); return; }
    q('form').hidden = true; q('.fatto').hidden = false; f.scrollTop = 0; q('.fatto h2').textContent = `Ciao ${nome}, ora sei in città`; q('.fatto strong').textContent = `+${DONO} Piero`; q('.fatto span').textContent = 'Il tuo avatar è registrato. I Piero di prova sono nella tua borsa.';
    const az = q('.fatto .az'); az.replaceChildren(); const b = (t, g, c) => { const x = el('button', c, t); x.onclick = g; az.append(x); };
    if (poi) b('Continua', poi, 'pr'); else { b(H.tre ? 'Entra in città in 3D' : 'Entra in città', () => { H.chiudi(); H.tre ? H.tre() : H.cammina(); }, 'pr'); if (INCONTRI.acceso) b('Incontra qualcuno', () => INCONTRI.apri(), 'sec'); } };

  // il nome scelto nella schermata dell'avatar: la prima volta vale il dono di benvenuto
  A.registra = nome => { const nuovo = !io; io = Object.assign({ dal: new Date().toISOString().slice(0, 10) }, io, { nome: pulito(nome) }); mem(CHI, io); if (nuovo && H.guadagna) H.guadagna(DONO); segna(); if (A.suCambio) A.suCambio(); };
  const porta = el('button', 'sec'); porta.id = 'pReg'; porta.onclick = () => H && !H.tre ? SOMIGLIO.apri() : A.apri();
  const segna = A.segna = () => { porta.replaceChildren(io ? 'Cambia avatar, ' + io.nome : 'Registra il tuo avatar'); if (!io) porta.append(el('b', '', `+${DONO} Piero`)); if (H && H.tre) return;
    const n = INCONTRI.quanti(), b = $('#bAvatar'), s = $('#bInsieme'); s.textContent = 'Insieme: ' + n; s.setAttribute('aria-label', `Incontro, ${n} persone`); b.textContent = 'Il tuo avatar'; b.setAttribute('aria-label', 'Cambia avatar, vestiti e accessori'); b.classList.add('pr');
    $('#avatar h2').textContent = io ? io.nome : 'Il tuo avatar'; io ? $('#vOcchi').before($('#vReg')) : $('#guarda').before($('#vReg')); $('#vReg').textContent = io ? 'Cambia nome' : `Registra il tuo avatar e ricevi ${DONO} Piero`; };
  A.monta = h => { H = h; $('#eVisita').after(porta); if (!h.tre) { $('#bAvatar').onclick = () => SOMIGLIO.apri(); $('#bInsieme').onclick = () => INCONTRI.apri(); $('#vReg').onclick = () => A.apri(); } segna(); };
  return A;
})();
