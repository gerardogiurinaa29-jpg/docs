// La scena della chiave: un piccolo film quando il proprietario apre il suo spazio e quando il visitatore entra in città. Intanto, dietro, il luogo si prepara.
// La prima volta dura nove secondi, poi si vede in versione breve. Si può sempre saltare.
const SCENA = { attiva: false, accesa: true };
{
  const K = 'ipiero-scena', el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const F = el('div'); F.id = 'scena'; F.hidden = true; const v = el('video'), T = el('div', 'ben'), b1 = el('b', '', 'Benvenuto nella tua galleria'), b2 = el('span'), at = el('i'), S = el('button', 'salta', 'Salta'); v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; v.setAttribute('aria-hidden', 'true'); T.setAttribute('role', 'status'); T.append(b1, b2, at); F.append(v, T, S); document.body.append(F);
  const file = breve => `../citta/video/chiave${breve ? '-breve' : ''}-${innerWidth > innerHeight ? 'o' : 'v'}.mp4`, vista = () => { try { return !!localStorage.getItem(K); } catch (e) { return false; } };
  // si scarica appena si apre la casella della chiave, così parte subito
  SCENA.prepara = () => { if (!SCENA.accesa) return; const f = file(vista()); if (v.dataset.f === f) return; v.dataset.f = f; v.preload = 'auto'; v.src = f; v.load(); };
  // apri(nome, pronta): pronta() dice quando il luogo è davvero dietro; finita() parte quando la scena si dissolve; alBianco() quando il film è finito
  SCENA.apri = (nome, pronta, finita, titolo = 'Benvenuto nella tua galleria', suBianco) => {
    if (SCENA.attiva) return; SCENA.attiva = true; const breve = vista(), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches; SCENA.prepara(); b1.textContent = titolo; b2.textContent = nome; F.hidden = false; F.className = ''; S.hidden = false; T.classList.remove('su'); at.hidden = true; document.body.classList.add('inscena'); try { localStorage.setItem(K, 1); } catch (e) { }
    let bianco = false, via = false; const chiudi = () => { if (via) return; via = true; clearInterval(ora); F.classList.add('via'); finita && finita(); setTimeout(() => { F.hidden = true; v.pause(); v.removeAttribute('src'); v.dataset.f = ''; v.load(); SCENA.attiva = false; document.body.classList.remove('inscena'); }, 1500); };
    const t0 = performance.now(); let tb = 0; const alBianco = () => { if (bianco) return; bianco = true; tb = performance.now(); F.classList.add('bianco'); T.classList.add('su'); S.hidden = true; if (suBianco) setTimeout(() => { v.pause(); v.removeAttribute('src'); v.dataset.f = ''; v.load(); suBianco(); }, 600); };
    const ora = setInterval(() => { const n = performance.now(), fine = v.duration ? v.duration - (breve ? .55 : .75) : 1e9; if (!bianco && (v.currentTime > (breve ? 3.9 : 8.2) || v.ended || v.currentTime >= fine || n - t0 > 25000)) alBianco(); if (bianco) { at.hidden = n - tb < 2600; if (n - tb > (calmo ? 1200 : 1500) && pronta() || n - tb > 15000) chiudi(); } // se il luogo non arriva, si torna a vedere la pagina: mai bloccati qui
     }, 80);
    S.onclick = () => { v.pause(); alBianco(); }; if (calmo) return alBianco(); v.currentTime = 0; v.muted = typeof SUONO !== 'undefined' && SUONO.muta; const p = v.play(); if (p) p.catch(() => { v.muted = true; v.play().catch(alBianco); }); v.onerror = alBianco; S.focus({ preventScroll: true });
  };
}
