// L'ingresso del visitatore: l'oro fuso scrive I-PIERO e «Re d'Italia Art», la O diventa un uovo di luce e si apre sulla grande cornice,
// dove una persona vera entra nell'architettura della Pala di Brera. Venti secondi. Intanto, dietro, la città si prepara. Si può sempre saltare.
const ENTRATA = { attiva: false, accesa: true };
try { ENTRATA.accesa = !localStorage.getItem('ipiero-3d'); } catch (e) { } // dopo una chiusura improvvisa si torna subito dov'eravamo, senza film
{
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, B = document.body;
  const F = el('div'), v = el('video'), T = el('div', 'ben'), b = el('b', '', 'Sei dentro I-Piero'), s = el('span'), at = el('i'), S = el('button', 'salta', 'Salta');
  F.id = 'entrata'; F.hidden = true; S.type = 'button'; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; v.setAttribute('aria-hidden', 'true'); T.setAttribute('role', 'status'); T.append(b, s, at); F.append(v, T, S); B.append(F);
  const verso = () => innerWidth > innerHeight ? 'o' : 'v', ko = () => { try { return !!localStorage.getItem('ipiero-3d-ko'); } catch (e) { return false; } };
  ENTRATA.prepara = () => { if (!ENTRATA.accesa || ENTRATA.attiva) return; const f = verso(); if (v.dataset.f === f) return; v.dataset.f = f; v.poster = `../citta/img/film-${f}.jpg`; v.preload = 'auto'; v.src = `../citta/video/entrata-${f}.mp4${V_FILE}`; v.load(); };
  const libera = () => { v.pause(); v.removeAttribute('src'); v.dataset.f = ''; v.load(); };

  // parti(entra): entra() porta davvero in città
  ENTRATA.parti = entra => {
    if (ENTRATA.attiva) return; if (!ENTRATA.accesa) return entra();
    const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches; ENTRATA.prepara(); ENTRATA.attiva = true; F.hidden = false; F.className = ''; T.classList.remove('su'); s.textContent = ''; at.hidden = true; S.hidden = false; B.classList.add('inscena');
    // al telefono la città si carica durante il film. Al computer è già pronta, e su un telefono rimasto senza memoria si aspetta che il film sia finito
    const subito = typeof THREE === 'undefined' && !ko(); let entrato = false, bianco = false, tb = 0, visto = 0, mosso = performance.now(), via = false;
    const vai = () => { if (entrato) return; entrato = true; try { localStorage.setItem('ipiero-apertura', 'finita'); } catch (e) { } entra(); }; // il film fa già da apertura: poi basta la discesa sulla piazza
    const alBianco = () => { if (bianco) return; bianco = true; tb = performance.now(); F.classList.add('bianco'); T.classList.add('su'); S.hidden = true; setTimeout(() => { libera(); vai(); }, 650); };
    const pronta = () => entrato && B.classList.contains('dentro') && !document.querySelector('#velo.su');
    const chiudi = () => { if (via) return; via = true; clearInterval(ora); F.classList.add('via'); setTimeout(() => { F.hidden = true; ENTRATA.attiva = false; B.classList.remove('inscena'); }, 1300); };
    const ora = setInterval(() => {
      const n = performance.now(); if (document.hidden) { mosso = n; return; } if (v.currentTime !== visto) { visto = v.currentTime; mosso = n; } else if (!bianco && v.paused && visto) v.play().catch(() => { });
      if (!bianco && (v.ended || v.duration && visto > v.duration - .15 || n - mosso > 12000)) alBianco(); // con una rete che non risponde non si resta fermi
      if (!bianco) return; if (n - tb > 2400 && at.hidden) { at.hidden = false; s.textContent = 'La città si apre'; } if (n - tb > 1500 && pronta()) chiudi();
    }, 80);
    S.onclick = alBianco; v.onerror = () => v.dataset.f && alBianco(); if (calmo) return alBianco();
    try { v.currentTime = 0; } catch (e) { } v.muted = typeof SUONO !== 'undefined' && !!SUONO.muta; const p = v.play(); if (p) p.catch(() => { if (bianco) return; v.muted = true; v.play().catch(alBianco); }); S.focus({ preventScroll: true }); if (subito) setTimeout(vai, 400);
  };
  // si scarica quando la copertina è ferma, senza togliere rete al resto; mai a chi risparmia dati
  const c = navigator.connection; if (!(c && c.saveData)) addEventListener('load', () => setTimeout(() => { if (!B.classList.contains('dentro') && !document.querySelector('#ingresso.via')) ENTRATA.prepara(); }, 1500)); if (document.readyState === 'complete' && !(c && c.saveData)) setTimeout(ENTRATA.prepara, 1500);
}
