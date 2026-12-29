// Telefoni e tablet: la città si apre in una versione leggera, senza grafica 3D. Il 3D parte solo se lo si chiede.
// Se Safari chiude la pagina per mancanza di memoria nessun codice fa in tempo a reagire: per questo il 3D non riparte mai da solo,
// e un segno lasciato all'avvio dice, alla riapertura, che la visita precedente si è interrotta.
const LEGGERA = (() => {
  const CHI = 'ipiero-3d', KO = 'ipiero-3d-ko', L = { livello: 0 };
  const leggi = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, scrivi = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
  const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };
  const TOT = 'ipiero-3d-cadute'; // quante chiusure improvvise in tutto, con questa versione
  const caduta = !!leggi(CHI); if (caduta) { scrivi(KO, Math.min(2, (+leggi(KO) || 0) + 1)); scrivi(TOT, (+leggi(TOT) || 0) + 1); } scrivi(CHI, null);
  // le misure di prima scambiavano i caricamenti per lentezza: si riparte una volta da capo
  if (leggi('ipiero-3d-misura') !== '3') { scrivi(KO, caduta ? 1 : null); scrivi(TOT, caduta ? 1 : null); scrivi('ipiero-3d-misura', 3); }
  // una visita di cinque minuti senza chiusure fa risalire di un gradino la definizione della volta dopo; dopo una chiusura ci si ferma al gradino di mezzo
  L.regge = () => { const k = +leggi(KO) || 0; if (k > (+leggi(TOT) > 0 ? 1 : 0)) scrivi(KO, k > 1 ? k - 1 : null); };
  // se la grafica ricca scorre a fatica, la volta dopo si parte da quella misurata
  L.modesta = () => { if (!leggi(KO)) scrivi(KO, 1); };
  // a che punto era l'avvio e, se c'è stato un errore, quale: alla riapertura si legge in copertina, così basta uno screenshot
  const DOVE = 'ipiero-3d-dove', dove = caduta ? leggi(DOVE) : null; scrivi(DOVE, null); L.tappa = t => scrivi(DOVE, t || null); L.guasto = e => scrivi(DOVE, 'errore ' + String(e && e.message || e).slice(0, 90) + ' ' + ((String(e && e.stack || '').match(/\/js\/([\w-]+\.js)[^:]*:(\d+)/) || []).slice(1).join(' ')));
  L.torna = innocua => { scrivi(CHI, innocua ? null : 1); via = true; location.reload(); }; let via = false, attivo = false;
  // il segno resta solo finché il 3D è acceso e in primo piano: uscire o cambiare app non conta come chiusura improvvisa
  const segna = si => { if (attivo && !via) scrivi(CHI, si ? 1 : null); };
  addEventListener('pagehide', () => segna(false)); addEventListener('pageshow', e => e.persisted && segna(true)); document.addEventListener('visibilitychange', () => segna(!document.hidden));

  L.avvia = carica3D => {
    const B = document.body, porte = $('#porte'), vIng = $('#vIng'), hash = location.hash.slice(1), qui = ARTISTI.find(a => a.id === hash); let aa = false;
    B.classList.add('leggera'); $('#carica').hidden = true;
    const chiudi = () => { SUONO.zitto(); document.querySelectorAll('.foglio').forEach(f => f.hidden = true); vIng.play().catch(() => { }); };
    const apri = id => { document.querySelectorAll('.foglio').forEach(f => f.hidden = true); vIng.pause(); $(id).hidden = false; $(id).scrollTop = 0; };
    document.querySelectorAll('[data-chiudi]').forEach(b => b.onclick = chiudi); CATA.fuori = chiudi;
    const film = (scene, fine) => { $('#ingresso').hidden = true; vIng.pause(); $('#ritr').play().catch(() => { }); FILM.apri(scene, { fine: () => { $('#ritr').pause(); $('#ingresso').hidden = false; vIng.play().catch(() => { }); fine && fine(); } }); $('#fEsci').textContent = 'Chiudi'; };
    const visita = () => film(GIRO.filter(s => !s.tre).map(({ az, ...s }) => s));
    $('#fPrec').onclick = () => FILM.vai(-1); $('#fSucc').onclick = () => FILM.vai(1); $('#fPausa').onclick = () => FILM.pausa(); $('#fEsci').onclick = () => FILM.chiudi(false); $('#fMuto').onclick = () => { SUONO.silenzia(!SUONO.muta); $('#fMuto').textContent = SUONO.muta ? 'Voce spenta' : 'Voce accesa'; };

    // gli artisti e le loro opere
    const grande = (a, i) => { CAMMINO.mostra(a, i); const o = a.o[i], d = $('#oDid'); $('#oGrande').src = OPERA_HD(`${a.id}-${i}`); $('#oGrande').alt = $('#oTit').textContent = o[0]; d.replaceChildren(); [['Tecnica', o[1]], ['Misure', o[2]]].forEach(([t, v]) => v && d.append(el('dt', '', t), el('dd', '', v))); [...$('#oTre').children].forEach((c, j) => c.setAttribute('aria-current', j === i)); };
    const artista = (a, num = 0) => {
      CATA.suScheda(a);
      $('#artista [data-chiudi]').onclick = chiudi;
      $('#oNome').textContent = a.n; $('#oBio').textContent = a.b; const t = $('#oTre'); t.replaceChildren(); a.o.forEach((o, i) => { const d = el('div'), m = el('img'); m.src = `opere/${a.id}-${i}.jpg`; m.alt = o[0]; m.loading = 'lazy'; d.append(m, o[0]); d.onclick = () => { grande(a, i); $('#artista .leggi').scrollTop = 0; }; t.append(d); }); grande(a, num);
      const g = $('#oGuida'); SUONO.zitto(); g.className = 'sec'; g.textContent = 'Ascolta l’audioguida'; g.onclick = () => { if (SUONO.voc.paused) { SUONO.guida(a.id); g.textContent = 'Ferma l’audioguida'; } else { SUONO.zitto(); g.textContent = 'Ascolta l’audioguida'; } }; apri('#artista'); $('#artista .leggi').scrollTop = 0;
    };
    $('#oGad').onclick = () => SERVIZI.apri({ opera: CAMMINO.qui }); for (const id of ['#oRec', '#oVai', '#zProva']) $(id).classList.add('solo3d');
    const artistaDa = a => { artista(a); $('#artista [data-chiudi]').onclick = () => { SUONO.zitto(); apri('#artisti'); }; };
    CERCA.monta({ apri, artista: artistaDa }); SPAZI_P.monta({ apri, artista }); NEGOZIO.monta({ apri, chiudi, prova3D: () => { inCitta(); try { sessionStorage.setItem('ipiero-torna', 'arreda'); } catch (e) { } }, guadagna: [['Scrivi, gioca, cammina', 'Con la città in 3D, su questo telefono o al computer', () => chiudi()]], spendi: [['Oggetti e servizi', 'Fino a metà del prezzo: stampe, cover, puzzle, ufficio legale, fisco', () => SERVIZI.apri({})], ['Cataloghi', 'Fino a metà del prezzo: li sfogli e li compri', () => CATA.bookshop(apri)]] });
    const aa29 = () => { if (!aa) { aa = true; const carta = (dove, img, t, u) => { const c = el('a', 'carta'), m = el('img'); m.src = img; m.alt = ''; m.loading = 'lazy'; c.href = u; c.target = '_blank'; c.rel = 'noopener'; c.append(m, el('b', '', t)); $(dove).append(c); }; for (const n in AA29.w) AA29.w[n].forEach(f => carta('#aaW', f, n, f)); AA29.x.forEach(x => carta('#aaX', x.f, x.t, x.h)); AA29.t.forEach(([q, t, u]) => { const c = el('a', 'voce'); c.href = u; c.target = '_blank'; c.rel = 'noopener'; c.append(el('b', '', q), el('span', '', t)); $('#aaT').append(c); }); } apri('#aa29'); };
    $('#zVoce').onclick = () => { chiudi(); film([GIRO.find(s => s.v === 'galleria')].map(({ az, ...s }) => s), () => SPAZI_P.apri()); };
    $('#zApp').onclick = () => { location.href = 'mailto:info@reditaliaart.com?subject=' + encodeURIComponent('Appuntamento per I-Piero'); };

    // il 3D, solo a richiesta
    const tre = () => {
      attivo = true; segna(true); { let buoni = 0; const o = setInterval(() => { if (!document.hidden && ++buoni >= 30) { clearInterval(o); L.regge(); } }, 10000); } L.ricca = /[?&]ricca\b/.test(location.search); L.livello = +leggi(KO) > (+leggi(TOT) > 0 ? 0 : 1) || /[?&]leggera\b/.test(location.search) || !L.ricca && (/iPhone|iPad/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 1 : 0; /* su iPhone e iPad si entra sempre leggeri: metà della memoria; ?ricca chiede la grafica piena */ /* dopo una chiusura si riparte subito leggeri, senza aspettare la seconda */ L.ricca = /[?&]ricca\b/.test(location.search); /* pesa il triplo e su iPhone faceva chiudere la pagina: solo per prova */ SUONO.zitto(); document.querySelectorAll('.foglio').forEach(f => f.hidden = true); ['#nomi', '#aaW', '#aaX', '#aaT'].forEach(q => $(q).replaceChildren()); $('#oGuida').className = 'sec'; $('#eVisita').textContent = 'Entra con Senecio'; $('#eEntra').textContent = 'Entra in città'; $('#eCerca').hidden = $('#eSpazi').hidden = false;
      B.classList.remove('leggera'); ['pArt', 'pSpa', 'pGus', 'pLib', 'pNeg', 'pMus', 'p3D', 'pNota'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); }); $('#eEntra').hidden = false; $('#eEntra').after($('#eCerca'), $('#eSpazi'), $('#eVisita')); porte.hidden = true; $('#carica').hidden = false; vIng.pause(); vIng.removeAttribute('src'); vIng.load(); carica3D();
    };
    const b = (id, cls, t, f) => { const e = el('button', cls, t); e.id = id; e.onclick = f; porte.append(e); };
    // un tocco solo: si carica e ci si ritrova già a passeggio
    const inCitta = () => { try { sessionStorage.setItem('ipiero-torna', '1'); } catch (e) { } tre(); }; if (qui) b('p3D', 'sec', 'Entra in città', inCitta); RUOLO.suEntra = r => { inCitta(); try { sessionStorage.setItem('ipiero-torna', r); } catch (e) { } };
    $('#eVisita').textContent = 'Guarda il video con Senecio'; $('#eVisita').onclick = visita; $('#eEntra').hidden = $('#eCerca').hidden = $('#eSpazi').hidden = true;
    b('pArt', 'pr', qui ? 'Le opere di ' + qui.n : 'Cerca un artista', qui ? () => artista(qui) : () => CERCA.apri()); if (!qui) $('#pArt').className = 'lieve'; b('pSpa', 'lieve', 'Trova uno spazio', () => SPAZI_P.apri()); b('pGus', 'lieve', 'Confida i tuoi gusti a Senecio', () => CONSIGLI.apri()); b('pLib', 'lieve', 'Bookshop', () => CATA.bookshop(apri)); porte.append($('#eVisita')); $('#eVisita').className = 'lieve'; MUSICA.monta(); RUOLO.monta({ artista, apri, chiudi });
    const nota = el('p', '', caduta ? (dove && dove.startsWith('errore') ? 'La città non si è aperta. Tocca «Entra in città» per riprovare.' : 'La città si è chiusa da sola: il telefono aveva finito la memoria. Tocca «Entra in città»: si riapre più leggera e riparti da dove eri.') + (dove ? ' (Si è fermata qui: ' + dove + ')' : '') : 'Dal computer la città si vede ancora più definita.'); nota.id = 'pNota'; nota.setAttribute('role', 'status'); if (caduta) porte.prepend(nota); else porte.append(nota); porte.hidden = false;
    IDEE.monta({ apri, chiudi, artista, tre, caduta }); RITRATTO.monta({ apri, chiudi, tre, caduta }); AVATAR.monta({ apri, chiudi, tre }); INCONTRI.monta({ apri, chiudi, tre, caduta }); INAUGURA.monta({ apri, chiudi, tre, caduta });
    if (BABELE.arrivo()) return;
    if (caduta) return; // dopo una chiusura si riparte sempre dalla copertina
    try { if (sessionStorage.getItem('ipiero-torna') || hash.startsWith('gioco-')) return tre(); } catch (e) { } // chi ha appena cambiato architettura torna in città da solo
    if (qui) artista(qui); else if (hash === 'artisti') CERCA.apri(); else if (hash === 'negozio') NEGOZIO.apri(); else if (hash === 'aa29') aa29(); else if (hash === 'spazi') SPAZI_P.apri(); else if (hash === 'bookshop') CATA.bookshop(apri);
  };
  return L;
})();
