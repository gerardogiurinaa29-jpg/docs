// Senecio: voce, scene del video a tutto schermo e musica.
const $ = s => document.querySelector(s);
const SUONO = (() => {
  const mus = new Audio(), voc = new Audio(); mus.preload = 'none'; voc.preload = 'auto'; mus.volume = .55; voc.volume = 1; const regolabile = Math.abs(mus.volume - .55) < .05; // su iPhone il volume lo decide il telefono
  let i = 0, acceso = false, parla = false, bersaglio = .55, vol = .55, timer; const S = { mus, voc, get i() { return i; }, get acceso() { return acceso; }, muta: false, suCambio: () => { } };
  const cala = () => { clearInterval(timer); if (!regolabile) { if (parla) mus.pause(); else if (acceso) mus.play().catch(() => { }); return; } bersaglio = parla ? vol * .22 : vol; timer = setInterval(() => { const d = bersaglio - mus.volume; if (Math.abs(d) < .012) { mus.volume = bersaglio; clearInterval(timer); } else mus.volume = Math.max(0, Math.min(1, mus.volume + d * .12)); }, 40); };
  S.suona = n => { i = (n + MUSICHE.length) % MUSICHE.length; acceso = true; mus.src = 'musica/' + MUSICHE[i][0] + '.mp3'; mus.play().then(() => { if (parla && !regolabile) mus.pause(); }).catch(() => { }); S.suCambio(); };
  S.alterna = () => { if (acceso) { acceso = false; mus.pause(); S.suCambio(); } else if (mus.src) { acceso = true; mus.play().catch(() => { }); S.suCambio(); } else S.suona(i); };
  S.volume = v => { vol = v; cala(); }; S.regolabile = regolabile; mus.addEventListener('ended', () => S.suona(i + 1));
  S.di = id => { voc.src = 'voce/' + id + '.mp3'; voc.muted = S.muta; parla = !S.muta; cala(); return voc.play().catch(() => { }); };
  S.guida = id => { voc.src = 'visita/audio/' + id + '.m4a'; voc.muted = false; parla = true; cala(); voc.play().catch(() => { }); };
  S.zitto = () => { voc.pause(); if (parla) { parla = false; cala(); } }; S.riprendi = () => { parla = !S.muta; cala(); voc.play().catch(() => { }); }; voc.addEventListener('ended', () => { parla = false; cala(); });
  S.silenzia = m => { S.muta = m; voc.muted = m; parla = !m && !voc.paused; cala(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { mus.pause(); if (!voc.paused) { voc.pause(); S.sosp = 1; } } else { if (acceso && !(parla && !regolabile)) mus.play().catch(() => { }); if (S.sosp) { S.sosp = 0; voc.play().catch(() => { }); } } });
  return S;
})();

const FILM = (() => {
  const F = { attivo: false }, lento = matchMedia('(prefers-reduced-motion:reduce)').matches; let S = [], n = 0, fine = null, giro = false, vs, cor = 0, k = 0, t0 = 0, dur = 0, usato = 0, pausa = false, frasi = [], fr = -1, raf = 0, seq = [], tocca = 0;
  const clip = j => { const v = vs[cor ^ 1], o = vs[cor], my = ++tocca; v.poster = 'film/' + seq[j % seq.length] + '.jpg'; v.src = 'film/' + seq[j % seq.length] + '.mp4'; v.playbackRate = v.defaultPlaybackRate = .82; v.classList.add('zoom'); if (!lento) v.play().catch(() => { }); const ok = () => { if (my !== tocca) return; v.classList.add('su'); o.classList.remove('su'); setTimeout(() => { if (my === tocca) o.pause(); }, 1100); cor ^= 1; }; if (v.readyState > 1) ok(); else { v.addEventListener('loadeddata', ok, { once: true }); setTimeout(() => my === tocca && !v.classList.contains('su') && ok(), 1500); } k = j; };
  const scena = m => {
    if (m >= S.length) return F.chiudi(true); n = Math.max(0, m); const s = S[n], v = s.v && VOCI[s.v]; document.body.classList.toggle('tre', !!s.tre); $('#film').classList.toggle('aperto', !!s.tre); F.suScena(s);
    $('#fTit').textContent = s.t || v.t; const testo = s.testo || (v ? v.x : ''); frasi = testo.match(/[^.?!]+(?:\d\.\d{3}[^.?!]*)*[.?!]+/g) || [testo]; { const u = []; frasi.forEach(f => { if (/^\d/.test(f.trim()) && u.length) u[u.length - 1] += f; else u.push(f); }); frasi = u.map(f => f.trim()); } fr = -1;
    dur = v ? v.d : Math.max(9, testo.length * .068); usato = 0; t0 = performance.now(); pausa = false; $('#fPausa').textContent = 'Pausa';
    const li = $('#fPunti'); li.replaceChildren(); (s.p || []).forEach(p => { const e = document.createElement('li'); e.textContent = p; li.append(e); }); li.hidden = !s.p; $('#fNota').textContent = s.n || ''; $('#fNota').hidden = !s.n; $('#fTesto').hidden = !testo;
    const fo = $('#fFonti'); fo.replaceChildren(); (s.fonti || []).forEach(id => { const f = FONTI[id], a = document.createElement('a'), b = document.createElement('b'), d = document.createElement('span'); a.href = f.u; a.target = '_blank'; a.rel = 'noopener'; b.textContent = f.n; d.textContent = f.d; a.append(b, d); fo.append(a); }); $('#fFontiBox').hidden = !s.fonti;
    const az = $('#fAzione'); az.hidden = !s.az; if (s.az) { az.textContent = s.az[1]; az.onclick = () => { F.chiudi(false); F.suAzione(s.az[0]); }; } $('#fPrec').hidden = S.length < 2 || !n; $('#fSucc').hidden = S.length < 2; $('#fNum').textContent = S.length > 1 ? `${n + 1} di ${S.length}` : ''; $('#fPausa').hidden = !v;
    if (!s.tre) { seq = s.film; clip(0); } else { ++tocca; vs.forEach(q => { q.pause(); q.classList.remove('su'); }); } if (v) SUONO.di(s.v); else SUONO.zitto();
  };
  const passo = () => { if (!F.attivo) return; raf = requestAnimationFrame(passo); if (pausa) return; const s = S[n], v = SUONO.voc, vero = s.v && !v.paused && v.currentTime > 0; let t = vero ? v.currentTime : (performance.now() - t0) / 1000 + usato; if (s.v && v.ended) t = Math.max(t, dur); if (vero) { usato = v.currentTime; t0 = performance.now(); }
    let c = 0, tot = frasi.reduce((a, f) => a + f.length + 9, 0), q = Math.min(1, t / dur) * tot, j = 0; for (; j < frasi.length - 1 && (c += frasi[j].length + 9) < q; j++); if (j !== fr) { fr = j; const e = $('#fTesto'); e.classList.remove('entra'); void e.offsetWidth; e.textContent = frasi[j]; e.classList.add('entra'); }
    $('#fBar').style.width = (n + Math.min(1, t / dur)) / S.length * 100 + '%'; const w = vs[cor]; if (!s.tre && (w.ended || w.currentTime > w.duration - .9) && !w.dataset.f) { w.dataset.f = 1; setTimeout(() => delete w.dataset.f, 1600); clip(k + 1); } if (t > dur + .9 && S.length > 1) { usato = 0; t0 = performance.now(); scena(n + 1); } else if (S.length === 1 && t > dur && fr !== -2 && s.v) { fr = frasi.length - 1; } };
  F.apri = (scene, o = {}) => { vs = vs || [$('#v1'), $('#v2')]; S = scene; fine = o.fine; giro = !!o.giro; F.attivo = true; $('#film').hidden = false; document.body.classList.add('infilm'); $('#film').dataset.tipo = S.length > 1 ? 'giro' : 'luogo'; scena(o.da || 0); cancelAnimationFrame(raf); raf = requestAnimationFrame(passo); $('#fEsci').textContent = S.length > 1 ? 'Entra in città' : 'Torna in città'; };
  F.chiudi = tutto => { if (!F.attivo) return; F.attivo = false; ++tocca; SUONO.zitto(); vs.forEach(q => { q.pause(); q.classList.remove('su'); }); $('#film').hidden = true; document.body.classList.remove('infilm', 'tre'); F.suScena(null); if (fine) { const f = fine; fine = null; f(tutto); } };
  F.vai = d => scena(n + d); F.pausa = () => { pausa = !pausa; if (pausa) { SUONO.voc.pause(); vs[cor].pause(); } else { t0 = performance.now(); SUONO.voc.play().catch(() => { }); if (!S[n].tre) vs[cor].play().catch(() => { }); } $('#fPausa').textContent = pausa ? 'Riprendi' : 'Pausa'; };
  F.suScena = () => { }; F.suAzione = () => { }; F.stato = () => ({ n, S: S.length, fr, usato, dur }); return F;
})();
