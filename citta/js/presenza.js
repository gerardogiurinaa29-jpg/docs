// Un Piero per ogni minuto in città, finché chi visita c'è davvero.
// Conta solo la pagina in vista. Dopo PREMI.fermo minuti senza un gesto il conto si ferma, e riparte al primo gesto.
// Un gesto è un tocco, un clic, un tasto, uno scorrimento o il mouse che si muove: l'avatar che cammina da solo o segue Senecio non basta.
// Il tempo già contato sta sul dispositivo ed è uno solo: due schede aperte se lo dividono, non lo raddoppiano.
const PRESENZA = (() => {
  const K = 'ipiero-presenza', A = {}, MIN = 60000, leggi = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }, scrivi = s => { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) { } };
  let prima = performance.now(), segnato = -1e9, detto = false;
  const attivo = (s, ora) => s.gesto > 0 && ora >= s.gesto && ora - s.gesto < PREMI.fermo * MIN;
  A.attiva = () => !document.hidden && attivo(leggi(), Date.now());
  const batti = () => {
    const p = performance.now(), qui = p - prima, ora = Date.now(), s = leggi(); prima = p; if (document.hidden) return;
    // il tempo da contare: non più di quanto è passato qui, né di quanto è passato dall'ultimo conto di qualunque scheda; mai più di 5 secondi per volta
    const dt = Math.max(0, Math.min(qui, s.conto > 0 && s.conto <= ora ? ora - s.conto : qui, 5000)), si = attivo(s, ora); s.conto = ora;
    if (si) { s.tempo = (+s.tempo || 0) + dt; detto = false; }
    const n = Math.floor((s.tempo || 0) / MIN); if (n > 0) s.tempo -= n * MIN; scrivi(s); if (n > 0) PIERO.muovi(n * PREMI.minuto);
    if (!si && s.gesto > 0 && !detto) { detto = true; if (A.suFermo && ora - s.gesto < PREMI.fermo * MIN + 10000) A.suFermo(); }
  };
  const gesto = e => { if (!e.isTrusted || e.repeat || e.type === 'pointermove' && !e.movementX && !e.movementY) return; const p = performance.now(); if (p - segnato < 1000) return; const ora = Date.now(), s = leggi(), era = attivo(s, ora); if (!era) batti(); segnato = p; const t = leggi(); t.gesto = ora; if (!era) t.conto = ora; scrivi(t); if (!era) { prima = p; if (A.suRiparte) A.suRiparte(); } };
  ['pointerdown', 'pointermove', 'touchmove', 'wheel', 'keydown', 'input'].forEach(t => addEventListener(t, gesto, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { prima = performance.now(); }); setInterval(batti, 1000);
  // l'avviso resta finché non si riparte: chi torna deve capire perché il conto era fermo
  const av = document.createElement('div'); av.id = 'fermoP'; av.hidden = true; av.setAttribute('role', 'status'); av.style.cssText = 'position:fixed;z-index:14;left:50%;top:calc(120px + var(--st));transform:translateX(-50%);background:#1d1712f0;color:var(--oro);border:1px solid var(--oro);font-weight:600;padding:10px 16px;border-radius:12px;width:max-content;max-width:calc(100vw - 32px);text-align:center;pointer-events:none'; document.body.append(av);
  A.suFermo = () => { av.textContent = `Sei fermo da ${PREMI.fermo} minuti: i Piero sono in pausa. Tocca lo schermo per riprendere.`; av.hidden = false; }; A.suRiparte = () => { av.hidden = true; };
  return A;
})();
