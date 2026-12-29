// I videogiochi della città. Qui c'è solo l'elenco e la porta d'ingresso: il motore e i quattro giochi si caricano quando si apre un gioco.
// Per aggiungere un gioco: una riga in GIOCHI3D.lista e un file gioco-….js che chiama GIOCHI3D.aggiungi(id, gioco).
const GIOCHI3D = { fatti: {}, attivo: null,
  isola: 'Isola dei Prodigi', // il nome dell'isola dei giochi: si cambia solo qui
  // fuori si legge sempre l'opera, mai il nome del gioco: nome = titolo dell'opera, poi anno, artista e dove = il museo che la espone; quadro = citta/giochi/quadro-….jpg (piccolo) e quadro-…-g.jpg (definito)
  lista: [
    { id: 'bosch', file: 'gioco-bosch', nome: 'Il giardino delle delizie', anno: '1500', artista: 'Hieronymus Bosch', quadro: 'bosch', dove: 'Museo del Prado, Madrid', sotto: 'Galoppa nei tre pannelli saltando da un animale all’altro' },
    { id: 'posto', file: 'gioco-posto', nome: 'La famiglia di Carlo IV', anno: '1800', artista: 'Francisco Goya', quadro: 'goya', dove: 'Museo del Prado, Madrid', sotto: 'Le figure sono scese dal quadro: rimettile al loro posto' },
    { id: 'perla', file: 'gioco-perla', nome: 'Notte stellata', anno: '1889', artista: 'Vincent van Gogh', quadro: 'notte', dove: 'MoMA, New York', sotto: 'Vola sui nastri di vento, di stella in stella, fino alla luna' },
    { id: 'tetti', file: 'gioco-tetti', nome: 'La Gioconda', anno: '1503', artista: 'Leonardo da Vinci', quadro: 'gioconda', dove: 'Museo del Louvre, Parigi', sotto: 'L’hanno rubata: insegui il ladro sopra i tetti della città' },
    { id: 'restauro', file: 'gioco-restauro', nome: 'Las Meninas', anno: '1656', artista: 'Diego Velázquez', quadro: 'meninas', dove: 'Museo del Prado, Madrid', sotto: 'Pulisci il capolavoro annerito e riportalo alla luce' },
    { id: 'onda', file: 'gioco-onda', nome: 'La grande onda di Kanagawa', anno: '1831', artista: 'Katsushika Hokusai', quadro: 'onda', dove: 'Metropolitan Museum, New York, e altri musei', sotto: 'Governa la barca e non farti travolgere' },
    { id: 'vespa', file: 'gioco-vespa', nome: 'La ragazza con l’orecchino di perla', anno: '1665', artista: 'Johannes Vermeer', quadro: 'ragazza', dove: 'Mauritshuis, L’Aia', sotto: 'È legata sul tetto di una Cinquecento in fuga: riprendila in Vespa' },
    { id: 'ladro', fermo: 1, file: 'gioco-ladro', nome: 'L’urlo', anno: '1893', artista: 'Edvard Munch', quadro: 'urlo', dove: 'Nasjonalmuseet, Oslo', sotto: 'Di notte nel museo, fra le torce dei guardiani, a rubare un capolavoro' },
    { id: 'ninfee', file: 'gioco-ninfee', nome: 'Lo stagno delle ninfee', anno: '1899', artista: 'Claude Monet', quadro: 'ninfee', dove: 'Princeton University Art Museum', sotto: 'Regata in gondola tra le ninfee e il ponte giapponese' },
    { id: 'falso', file: 'gioco-falso', nome: 'La ronda di notte', anno: '1642', artista: 'Rembrandt', quadro: 'ronda', dove: 'Rijksmuseum, Amsterdam', sotto: 'Vero o falso? Trova l’indizio e batti il martello' },
    { id: 'viandante', fermo: 1, file: 'gioco-rupe', nome: 'Viandante sul mare di nebbia', anno: '1818', artista: 'Caspar David Friedrich', quadro: 'viandante', dove: 'Hamburger Kunsthalle, Amburgo', sotto: 'Scala la torre a mani nude prima che salga la nebbia' },
    { id: 'icaro', file: 'gioco-icaro', nome: 'La caduta di Icaro', anno: '1558', artista: 'Pieter Bruegel il Vecchio', quadro: 'icaro', dove: 'Musei reali di belle arti, Bruxelles', sotto: 'Vola tra il sole e il mare con ali di cera' },
    { id: 'neve', fermo: 1, file: 'gioco-neve', nome: 'Cacciatori nella neve', anno: '1565', artista: 'Pieter Bruegel il Vecchio', quadro: 'neve', dove: 'Kunsthistorisches Museum, Vienna', sotto: 'Battaglia a palle di neve prima che faccia buio' },
    { id: 'zattera', fermo: 1, file: 'gioco-zattera', nome: 'La zattera della Medusa', anno: '1819', artista: 'Théodore Géricault', quadro: 'zattera', dove: 'Museo del Louvre, Parigi', sotto: 'Resta a galla e fatti vedere dalla nave' },
    { id: 'oro', fermo: 1, file: 'gioco-oro', nome: 'Danae e la pioggia d’oro', anno: '1545', artista: 'Tiziano', quadro: 'oro', dove: 'Museo di Capodimonte, Napoli', sotto: 'Sei la pioggia d’oro: scendi tra nuvole e drappi' }
  ] };
// le stampe dei capolavori: solo le opere con che il museo lascia libere anche per la vendita (citta/giochi/PERMESSI.md). Le stampa I-Piero.
// Tre misure, spedizione in Italia compresa: [chiave, nome, euro]. L'ordine e i Piero li gestisce la cassa (CASSA.vendi in cassa.js): qui non si incassa nulla.
// max = quanti formati regge la definizione dell'immagine del museo: 3 tutti, 2 fino al 50 x 70. firma = la dicitura che il museo chiede
GIOCHI3D.stampe = { formati: [['30x40', '30 × 40 cm', 15], ['50x70', '50 × 70 cm', 25], ['70x100', '70 × 100 cm', 35]], opere: { onda: { max: 2, firma: 'The Metropolitan Museum of Art' }, falso: { max: 3, firma: 'Rijksmuseum, Amsterdam' }, vespa: { max: 3, firma: 'Mauritshuis, The Hague' }, ladro: { max: 3, firma: 'Foto: Børre Høstland, Nasjonalmuseet, CC BY' } } };
window.GIOCHI3D_ATTIVO = () => GIOCHI3D.attivo;
GIOCHI3D.aggiungi = (id, g) => { GIOCHI3D.fatti[id] = g; };
GIOCHI3D.record = (id, v) => { let r = {}; try { r = JSON.parse(localStorage.getItem('ipiero-record')) || {}; } catch (e) { } if (v === undefined) return r[id]; r[id] = v; try { localStorage.setItem('ipiero-record', JSON.stringify(r)); } catch (e) { } return v; };
{
// fermo = tolto dall'isola finché non è rifatto bene
GIOCHI3D.lista = GIOCHI3D.lista.filter(g => !g.fermo); let aprendo = false; const pronti = GIOCHI3D.lista;
GIOCHI3D.apri = async id => { const g = GIOCHI3D.lista.find(g => g.id === id), A = GIOCHI3D.regia; if (!g || aprendo || GIOCHI3D.attivo) return; aprendo = true; GIOCHI3D.suono && GIOCHI3D.suono.sveglia(); A.suggerisci('Sto preparando il gioco…');
  try { await window.CARICA(['gioco-motore', 'gioco-storie']); GIOCHI3D.suono.sveglia(); await window.CARICA([g.file]); await GIOCHI3D.avvia(g, GIOCHI3D.fatti[id]); } catch (e) { console.warn('gioco', id, e); if (GIOCHI3D.attivo) GIOCHI3D.esci(); A.suggerisci('Il gioco non si è caricato. Controlla la connessione e riprova.'); } aprendo = false; };
// nella pagina dei premi: i videogiochi stanno in cima
const monta = GIOCO.monta; GIOCO.monta = A => { monta(A); GIOCHI3D.regia = A; const { el } = A, pg = document.getElementById('gioco'), t = el('h3', '', GIOCHI3D.isola), n = el('p', 'nota'), q = el('div', 'carte'), primo = pg.querySelector('h3'); q.id = 'giochi3d'; pg.insertBefore(t, primo); pg.insertBefore(n, primo); pg.insertBefore(q, primo);
  const st = document.createElement('style'); st.textContent = '#giochi3d .carta{position:relative;min-height:290px;justify-content:flex-end}#giochi3d .carta img{position:absolute;inset:0;height:100%;aspect-ratio:auto}#giochi3d .carta::after{content:"";position:absolute;inset:0;background:linear-gradient(#0b1a2400 0,#0b1a2400 22%,#0b1a24c8 48%,#0b1a24f2 88%)}#giochi3d .carta b,#giochi3d .carta span{position:relative;z-index:1}#giochi3d .carta b{font:400 23px/1.1 Oswald,sans-serif;color:var(--oro)}#giochi3d .carta span{color:#fff3df}#giochi3d .carta .chi{font-weight:600}'; document.head.append(st);
  // un indirizzo che finisce con #gioco-onda porta dritto al gioco, appena si è in città
  const diretto = GIOCHI3D.lista.find(g => location.hash === '#gioco-' + g.id || typeof RIENTRO !== 'undefined' && RIENTRO.gioco === g.id); /* o chi torna dal sito del museo */ if (diretto) { const id = setInterval(() => { if (!document.body.classList.contains('dentro') || !GUARDAROBA.corpo()) return; clearInterval(id); setTimeout(() => GIOCHI3D.apri(diretto.id), 700); }, 300); }
  const apri = GIOCO.apri; GIOCO.apri = () => { const o = ABITA.video(); n.textContent = o < PREMI.videoGiorno ? `Fino a ${PREMI.video} Piero per partita, al massimo ${PREMI.videoGiorno} al giorno. Oggi: ${o}.` : 'Per oggi hai già vinto tutti i Piero dei videogiochi. Puoi giocare quanto vuoi e battere il tuo record.';
    q.replaceChildren(...pronti.map(g => { const c = el('button', 'carta'), i = el('img'); i.src = '../citta/giochi/quadro-' + g.quadro + '.jpg'; i.alt = g.nome + ', ' + g.artista; i.loading = 'lazy'; c.append(i, el('b', '', g.nome), el('span', 'chi', g.artista + ', ' + g.anno), el('span', '', g.dove), el('span', '', g.sotto)); c.onclick = () => GIOCHI3D.apri(g.id); return c; })); apri(); };
};
}
