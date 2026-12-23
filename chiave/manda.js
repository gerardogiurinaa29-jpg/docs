// Pagina «Manda la chiave»: l'artista sceglie il suo nome, scrive per chi è, e apre WhatsApp con il messaggio pronto.
{
  const $ = s => document.querySelector(s), piano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let io = null, scritto = false;
  const link = () => { const u = new URL(io.s + '/', location.href), n = $('#per').value.trim(); if (n) u.searchParams.set('per', n); return u.href; };
  const testo = () => { const n = $('#per').value.trim(); return `${n ? 'Ciao ' + n + ', ti' : 'Ti'} mando la chiave della mia galleria su I-Piero. Tocca il link: si apre la porta ed entri tra le mie opere.`; };
  const aggiorna = () => { if (!scritto) $('#testo').value = testo(); $('#prova').href = link(); };
  const scegli = a => { io = a; scritto = false; $('#nome').value = a.n; $('#nomi').hidden = true; $('#chiave').innerHTML = chiaveSVG(a.id, `../museo/opere/${a.id}-0.jpg`, 'La chiave di ' + a.n); $('#passo').hidden = false; aggiorna(); };
  const elenca = () => { const q = piano($('#nome').value.trim()), l = ARTISTI_CHIAVI.filter(a => piano(a.n).includes(q)); $('#nomi').replaceChildren(...l.map(a => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a.n; b.onclick = () => scegli(a); return b; })); $('#nomi').hidden = !l.length; $('#nessuno').hidden = !!l.length; };
  $('#nome').oninput = () => { io = null; $('#passo').hidden = true; elenca(); }; $('#nome').onfocus = () => { if (!io) elenca(); else $('#nome').select(); };
  $('#per').oninput = aggiorna; $('#testo').oninput = () => scritto = true;
  // sul telefono il foglio di condivisione lascia scegliere fra WhatsApp e WhatsApp Business
  $('#manda').onclick = async () => { const t = $('#testo').value.trim() + '\n' + link(), u = 'https://wa.me/?text=' + encodeURIComponent(t); if (!navigator.share || !matchMedia('(pointer:coarse)').matches) return void open(u, '_blank', 'noopener'); try { await navigator.share({ text: t }); } catch (e) { if (e.name !== 'AbortError') location.href = u; } };
  $('#copia').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(link()); } catch (e) { ok = false; } $('#copia').textContent = ok ? 'Link copiato' : 'Tieni premuto sul link qui sotto'; setTimeout(() => $('#copia').textContent = 'Copia il link', 2600); };
  const h = location.hash.slice(1), a = ARTISTI_CHIAVI.find(a => a.s === h || a.id === h); if (a) scegli(a);
}
