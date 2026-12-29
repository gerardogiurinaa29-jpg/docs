// I videogiochi della città. Qui c'è solo l'elenco e la porta d'ingresso: il motore e i quattro giochi si caricano quando si apre un gioco.
// Per aggiungere un gioco: una riga in GIOCHI3D.lista e un file gioco-….js che chiama GIOCHI3D.aggiungi(id, gioco).
const GIOCHI3D = { fatti: {}, attivo: null,
  isola: 'Isola dei Prodigi', // il nome dell'isola dei giochi: si cambia solo qui
  lista: [
    { id: 'onda', file: 'gioco-onda', nome: 'La Grande Onda', sotto: 'Hokusai. Governa la barca e non farti travolgere' },
    { id: 'viandante', file: 'gioco-rupe', nome: 'La rupe', sotto: 'Friedrich. Scala a mani nude sopra il mare di nebbia' },
    { id: 'neve', file: 'gioco-neve', nome: 'La battaglia di neve', sotto: 'Bruegel. Tira ai paesani prima che faccia buio' },
    { id: 'icaro', file: 'gioco-icaro', nome: 'Icaro', sotto: 'Bruegel. Vola tra il sole e il mare con ali di cera' },
    { id: 'zattera', file: 'gioco-zattera', nome: 'La zattera', sotto: 'Géricault. Resta a galla e fatti vedere dalla nave' },
    { id: 'oro', file: 'gioco-oro', nome: 'La pioggia d’oro', sotto: 'Tiziano. Scendi tra nuvole e drappi fino al grembiule' },
    { id: 'drago', file: 'gioco-drago', nome: 'Il drago', sotto: 'Paolo Uccello. Cavalca, schiva il fuoco e carica con la lancia' },
    { id: 'tempesta', file: 'gioco-tempesta', nome: 'La tempesta', sotto: 'Turner. Porta il piroscafo in porto tra neve, scogli e muri d’acqua' },
    { id: 'carceri', file: 'gioco-carceri', nome: 'Le Carceri', sotto: 'Piranesi. Fuggi verso la luce tra ponti levatoi, arieti e catene' },
    { id: 'perla', file: 'gioco-perla', nome: 'Il volo della perla', sotto: 'Van Gogh. Rotola sui nastri della Notte stellata, di stella in stella' },
    { id: 'ninfee', file: 'gioco-ninfee', nome: 'La gondola', sotto: 'Monet. Regata tra le ninfee e il ponte giapponese di Giverny' },
    { id: 'restauro', file: 'gioco-restauro', nome: 'Il restauratore', sotto: 'Bottega. Riporta alla luce Vermeer, Tiziano e Velázquez' },
    { id: 'falso', file: 'gioco-falso', nome: 'Caccia al falso', sotto: 'Bottega. Sei l’esperto della casa d’aste: vero o falso?' },
    { id: 'ladro', file: 'gioco-ladro', nome: 'Ladro al museo', sotto: 'I-Piero. Di notte, fra le torce dei guardiani, a rubare un capolavoro' },
    { id: 'tetti', file: 'gioco-tetti', nome: 'Corsa sui tetti', sotto: 'I-Piero. Il ladro scappa sopra la città: raggiungilo' }, { id: 'vespa', file: 'gioco-vespa', nome: 'Inseguimento in Vespa', sotto: 'I-Piero. Il ladro scappa in Cinquecento lungo la costa' }
  ] };
GIOCHI3D.aggiungi = (id, g) => { GIOCHI3D.fatti[id] = g; };
GIOCHI3D.record = (id, v) => { let r = {}; try { r = JSON.parse(localStorage.getItem('ipiero-record')) || {}; } catch (e) { } if (v === undefined) return r[id]; r[id] = v; try { localStorage.setItem('ipiero-record', JSON.stringify(r)); } catch (e) { } return v; };
{
let aprendo = false; const pronti = GIOCHI3D.lista;
GIOCHI3D.apri = async id => { const g = GIOCHI3D.lista.find(g => g.id === id), A = GIOCHI3D.regia; if (!g || aprendo || GIOCHI3D.attivo) return; aprendo = true; GIOCHI3D.suono && GIOCHI3D.suono.sveglia(); A.suggerisci('Sto preparando il gioco…');
  try { await window.CARICA(['gioco-motore']); GIOCHI3D.suono.sveglia(); await window.CARICA([g.file]); await GIOCHI3D.avvia(g, GIOCHI3D.fatti[id]); } catch (e) { console.warn('gioco', id, e); if (GIOCHI3D.attivo) GIOCHI3D.esci(); A.suggerisci('Il gioco non si è caricato. Controlla la connessione e riprova.'); } aprendo = false; };
// nella pagina dei premi: i videogiochi stanno in cima
const monta = GIOCO.monta; GIOCO.monta = A => { monta(A); GIOCHI3D.regia = A; const { el } = A, pg = document.getElementById('gioco'), t = el('h3', '', GIOCHI3D.isola), n = el('p', 'nota'), q = el('div', 'carte'), primo = pg.querySelector('h3'); q.id = 'giochi3d'; pg.insertBefore(t, primo); pg.insertBefore(n, primo); pg.insertBefore(q, primo);
  const st = document.createElement('style'); st.textContent = '#giochi3d .carta{position:relative;min-height:150px;justify-content:flex-end}#giochi3d .carta img{position:absolute;inset:0;height:100%;aspect-ratio:auto}#giochi3d .carta::after{content:"";position:absolute;inset:0;background:linear-gradient(#0b1a2433 0,#0b1a24b0 38%,#0b1a24f0 80%)}#giochi3d .carta b,#giochi3d .carta span{position:relative;z-index:1}#giochi3d .carta b{font:400 23px/1.1 Oswald,sans-serif;color:var(--oro)}#giochi3d .carta span{color:#fff3df}'; document.head.append(st);
  // un indirizzo che finisce con #gioco-onda porta dritto al gioco, appena si è in città
  const diretto = GIOCHI3D.lista.find(g => location.hash === '#gioco-' + g.id); if (diretto) { const id = setInterval(() => { if (!document.body.classList.contains('dentro') || !GUARDAROBA.corpo()) return; clearInterval(id); setTimeout(() => GIOCHI3D.apri(diretto.id), 700); }, 300); }
  const apri = GIOCO.apri; GIOCO.apri = () => { const o = ABITA.video(); n.textContent = o < PREMI.videoGiorno ? `Fino a ${PREMI.video} Piero per partita, al massimo ${PREMI.videoGiorno} al giorno. Oggi: ${o}.` : 'Per oggi hai già vinto tutti i Piero dei videogiochi. Puoi giocare quanto vuoi e battere il tuo record.';
    q.replaceChildren(...pronti.map(g => { const c = el('button', 'carta'), i = el('img'); i.src = '../citta/giochi/' + g.id + '.jpg'; i.alt = ''; i.loading = 'lazy'; c.append(i, el('b', '', g.nome), el('span', '', g.sotto)); c.onclick = () => GIOCHI3D.apri(g.id); return c; })); apri(); };
};
}
