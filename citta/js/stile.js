// Lo stile della città: cambia l'architettura, restano uguali vie, spazi, indirizzi e gallerie.
// Si sceglie all'ingresso o dal menu; la scelta resta su questo dispositivo. Con ?stile=liberty il link apre la città già vestita così.
const VESTI = {}; // i vestiti che stanno in un file loro: stile-<nome>.js
const ABITO = { suo: () => (ABITO.lista.find(l => l[0] === ABITO.id) || [])[3] ? ['stile-' + ABITO.id] : [], id: '', forme: null, lista: [
  ['contemporanea', 'Contemporanea', 'Volumi chiari, vetro, lame e luce', 1],
  ['', 'Classica', 'Pietra chiara, persiane e tetti di coppi'],
  ['rinascimentale', 'Rinascimentale', 'Logge, bifore, paraste e simmetria'],
  ['bauhaus', 'Bauhaus', 'Volumi bianchi, vetro e colori primari'],
  ['liberty', 'Liberty', 'Ferro battuto, fiori e cupole'],
  ['modernista', 'Modernista', 'Pietra che ondeggia e mosaici a colori', 1],
  ['deco', 'Déco', 'Gradoni, scanalature, oro e pietra nera', 1],
  ['metafisica', 'Metafisica', 'Archi profondi, statue e ombre lunghe', 1],
  ['mediterranea', 'Mediterranea', 'Calce bianca, azzurro e buganvillee', 1],
  ['futurista', 'Futurista', 'Vetro, lame d’acciaio e torri', 1]
] };
{
  const K1 = 'ipiero-stile-2', c = new URLSearchParams(location.search).get('stile'), vale = s => ABITO.lista.some(l => l[0] === s);
  let s = c === 'ipiero' ? '' : c; try { if (s == null) s = localStorage.getItem(K1) ?? 'contemporanea'; else if (vale(s)) localStorage.setItem(K1, s); } catch (e) { } ABITO.id = vale(s) ? s : 'contemporanea';
  // pieno = la città in 3D è già costruita: per cambiarle abito si ricarica
  ABITO.scegli = (id, pieno) => { if (id === ABITO.id) return; try { localStorage.setItem(K1, id); } catch (e) { } if (!pieno) { ABITO.id = id; return ABITO.segna(); } if (document.body.classList.contains('dentro')) try { sessionStorage.setItem('ipiero-torna', '1'); } catch (e) { } const u = new URL(location.href); u.searchParams.delete('stile'); if (u.href === location.href) location.reload(); else location.replace(u.href); };
  const gruppi = []; ABITO.segna = () => gruppi.forEach(g => [...g.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.s === ABITO.id)));
  ABITO.menu = (dove, pieno) => { const g = document.createElement('div'); g.className = 'abiti'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Architettura della città'); ABITO.lista.forEach(([id, n, t]) => { const b = document.createElement('button'), i = new Image(), s = document.createElement('b'), d = document.createElement('span'); i.src = `../citta/img/stili/${id || 'ipiero'}.jpg`; i.alt = ''; s.textContent = n; d.textContent = t; b.type = 'button'; b.dataset.s = id; b.append(i, s, d); b.onclick = () => ABITO.scegli(id, pieno()); g.append(b); }); gruppi.push(g); dove.append(g); ABITO.segna(); };
}
