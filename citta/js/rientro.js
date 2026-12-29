// Uscire e tornare. I siti dei musei e dei negozi si aprono in un'altra scheda: lì non possiamo mettere un nostro pulsante.
// Perciò prima di uscire si spiega come tornare, e si scrive dove si era. Se il telefono nel frattempo ha chiuso la pagina, si rientra dritti in città, o nel gioco, senza rifare l'ingresso.
const RIENTRO = (() => {
  const K = 'ipiero-rientro', DURA = 3 * 36e5, R = { gioco: null };
  const togli = () => { try { localStorage.removeItem(K); } catch (e) { } };
  const segna = () => { try {
    if (!document.body.classList.contains('dentro')) return;
    const g = window.GIOCHI3D_ATTIVO ? window.GIOCHI3D_ATTIVO() : null, q = g && g.da;
    if (q && !q.interno && q.y < 1) localStorage.setItem('ipiero-qui', JSON.stringify({ x: q.x, z: q.z, yaw: q.yaw, t: Date.now() }));
    localStorage.setItem(K, JSON.stringify({ t: Date.now(), gioco: g ? g.id : null, h: location.hash }));
  } catch (e) { } };

  // la pagina è ripartita da capo mentre si era fuori: il segno vale una volta sola, così un guasto non si ripete all'infinito
  try { const r = JSON.parse(localStorage.getItem(K)); togli(); if (r && Date.now() - r.t < DURA && (!location.hash || location.hash === r.h) && !location.search.includes('ritratto')) { if (location.hash) history.replaceState(null, '', location.pathname + location.search); sessionStorage.setItem('ipiero-torna', sessionStorage.getItem('ipiero-torna') || '1'); R.gioco = r.gioco; R.tornato = true; } } catch (e) { }
  // la pagina è rimasta aperta: si è già dove si era. Qualche secondo di attesa, perché al ritorno il telefono può accorgersi di aver spento la grafica e ricaricare
  let t = 0; const torna = () => { clearTimeout(t); if (!document.hidden) t = setTimeout(togli, 6000); };
  document.addEventListener('visibilitychange', torna); addEventListener('pageshow', e => e.persisted && torna());

  const st = document.createElement('style'); st.textContent = '#rientro{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:20px;background:#0a111880;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:Figtree,system-ui,sans-serif}#rientro .r{width:min(430px,100%);max-height:100%;overflow:auto;touch-action:pan-y;display:grid;gap:14px;padding:24px 22px;border-radius:28px;color:#fff;background:linear-gradient(172deg,#ffffff38 0,#ffffff12 30%,#8fe9ff1f 100%),#16243acc;box-shadow:inset 0 0 0 1px #ffffff4d,inset 0 1.5px 0 #ffffff99,0 24px 60px #050a1499}#rientro h2{margin:0;font:400 27px/1.15 Oswald,sans-serif}#rientro p{margin:0;font-size:17px;line-height:1.45}#rientro .c{padding:13px 15px;border-radius:18px;background:#ffffff1f;box-shadow:inset 0 0 0 1px #ffffff2e}#rientro .z{display:grid;gap:10px}#rientro .z>*{display:block;box-sizing:border-box;width:100%;min-height:50px;padding:14px 18px;border-radius:22px;text-align:center;font:600 17px/1.25 Figtree,system-ui,sans-serif;text-decoration:none;cursor:pointer}'; document.head.append(st);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const app = () => navigator.standalone || matchMedia('(display-mode:standalone)').matches, tocco = () => matchMedia('(pointer:coarse)').matches;
  const come = () => app() ? 'Per tornare chiudi la pagina del sito: tocca «Fine», la crocetta o la freccia indietro.' : tocco() ? 'Per tornare tocca la freccia indietro del telefono. Se non basta, apri l’elenco delle schede e scegli I-Piero.' : 'Il sito si apre in una scheda nuova. Per tornare chiudila, oppure scegli la scheda I-Piero.';
  let prima = null; const chiudi = () => { const w = document.getElementById('rientro'); if (w) w.remove(); if (prima && prima.isConnected) prima.focus({ preventScroll: true }); prima = null; };
  const avviso = a => {
    chiudi(); prima = a; const w = el('div'), r = el('div', 'r'), z = el('div', 'z'), via = el('a', 'pr', 'Vai al sito'), no = el('button', 'sec', 'Resta in I-Piero'), h = el('h2', '', 'Ti aspettiamo qui'); w.id = 'rientro'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); h.id = 'rientroT'; w.setAttribute('aria-labelledby', h.id);
    via.href = a.href; via.target = '_blank'; via.rel = 'noopener'; via.dataset.via = 1; via.onclick = () => { segna(); setTimeout(chiudi, 400); }; no.onclick = chiudi; w.onclick = e => { if (e.target === w) chiudi(); };
    w.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') chiudi(); if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === via ? no : via).focus(); } };
    r.append(h, el('p', '', 'Stai per aprire ' + new URL(a.href).hostname.replace(/^www\./, '') + '.'), el('p', 'c', come()), el('p', '', 'Ritrovi la città da dove l’hai lasciata, con tutti i tuoi Piero.')); z.append(via, no); r.append(z); w.append(r); (document.getElementById('g3') || document.body).append(w); /* durante un gioco tutto il resto della pagina è nascosto */ via.focus({ preventScroll: true });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.dataset.via || !/^https?:$/.test(a.protocol) || a.origin === location.origin || !document.body.classList.contains('dentro')) return;
    if (/(^|\.)(wa\.me|whatsapp\.com)$/.test(a.hostname) || e.ctrlKey || e.metaKey || e.shiftKey) return segna(); // WhatsApp si apre da sola e torna da sola
    e.preventDefault(); e.stopPropagation(); avviso(a);
  }, true);
  return R;
})();
