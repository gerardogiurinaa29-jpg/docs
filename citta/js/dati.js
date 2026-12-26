// Una sola città, un solo stile, cinque quartieri. Attorno al Tempietto partono 16 viali: 0 = Porta (sud), 8 = Museo (nord), gli altri 14 sono le vie dei quartieri.
// spazi = quanti spazi ha la via all'apertura; m = il monumento della piazza (numero del disegno in citta.js)
const TINTA = ['#f4ead6', '#efe1c6', '#f7f0e2', '#eadbbf']; // pietra chiara: la stessa per tutti
const QUARTIERI = [
  { id: 'architettura', nome: 'Quartiere dell’Architettura', breve: 'Architettura', chi: 'Architetti, paesaggisti, scenografi', col: '#5f7f95' },
  { id: 'visive', nome: 'Quartiere delle Arti Visive', breve: 'Arti visive', chi: 'Pittori, fotografi, grafici d’arte', col: '#c2472f' },
  { id: 'design', nome: 'Quartiere del Design', breve: 'Design', chi: 'Designer, creativi della moda e degli interni', col: '#d99a2b' },
  { id: 'scultura', nome: 'Quartiere della Scultura', breve: 'Scultura', chi: 'Scultori in marmo, legno, metallo e 3D', col: '#7d7466' },
  { id: 'artigianato', nome: 'Quartiere dell’Artigianato', breve: 'Artigianato', chi: 'Ceramisti, orafi, mosaicisti, restauratori', col: '#4e8268' }
];
const VIALI = [
  { id: 'porta', nome: 'La Porta d’Oro', chi: 'Ingresso della città', h: 24, txt: 'Si entra attraversando una grande cornice d’oro. Da qui tutte le vie corrono verso un solo punto di fuga, il Tempietto.' },
  { id: 'progetti', q: 0, m: 3, spazi: 70, nome: 'Via dei Progetti', chi: 'Architetti', mest: 'Architettura', h: 34, txt: 'I progetti si visitano a grandezza naturale, prima di essere costruiti.' },
  { id: 'paesaggio', q: 0, spazi: 70, nome: 'Via del Paesaggio', chi: 'Paesaggisti e scenografi', mest: 'Paesaggio e scenografia', h: 14, txt: 'Giardini, scene e luoghi pubblici.' },
  { id: 'pittura', q: 1, m: 1, spazi: 80, nome: 'Via della Pittura', chi: 'Pittori', mest: 'Pittura', h: 17, txt: 'Un cavalletto alto come un palazzo e, ai lati, le gallerie dei pittori.' },
  { id: 'colore', q: 1, m: 15, spazi: 80, nome: 'Via del Colore', chi: 'Pittori e muralisti', mest: 'Pittura murale e pop', h: 20, txt: 'Colore, gesto e grandi superfici dipinte.' },
  { id: 'fotografia', q: 1, m: 4, spazi: 80, nome: 'Via della Fotografia', chi: 'Fotografi', mest: 'Fotografia', h: 17, txt: 'Un obiettivo gigante puntato sul Tempietto.' },
  { id: 'grafica', q: 1, m: 6, spazi: 80, nome: 'Via della Grafica d’Arte', chi: 'Incisori, stampatori, artisti digitali', mest: 'Grafica d’arte', h: 17, txt: 'Un torchio a stella alto come una casa. Ogni copia ha il suo numero e la sua firma.' },
  { id: 'illustrazione', q: 1, m: 12, spazi: 80, nome: 'Via dell’Illustrazione', chi: 'Illustratori e fumettisti', mest: 'Illustrazione', h: 20, txt: 'Un colonnato di matite e tavole da leggere camminando.' },
  { id: 'museo', nome: 'Museo Re d’ItalIA Art', chi: 'La memoria della città', h: 32, txt: 'Sta di fronte alla Porta, in fondo alla prospettiva: sei piani di opere, cinema e bookshop.' },
  { id: 'design', q: 2, m: 9, spazi: 70, nome: 'Via del Design', chi: 'Designer', mest: 'Design', h: 19, txt: 'Una sedia alta come una casa e una lampada che illumina la piazza.' },
  { id: 'moda', q: 2, m: 10, spazi: 70, nome: 'Via della Moda', chi: 'Creativi della moda e del tessuto', mest: 'Moda e tessuto', h: 17, txt: 'Tessuti lunghi venti metri si muovono nel vento.' },
  { id: 'marmo', q: 3, m: 2, spazi: 70, nome: 'Via del Marmo e del Bronzo', chi: 'Scultori', mest: 'Scultura', h: 15, txt: 'Marmo, bronzo, legno. Ci si gira intorno.' },
  { id: 'forme3d', q: 3, m: 14, spazi: 70, nome: 'Via delle Forme 3D', chi: 'Scultori digitali e installatori', mest: 'Scultura 3D e installazione', h: 38, txt: 'Sculture nate al computer e installazioni di luce.' },
  { id: 'ceramica', q: 4, m: 11, spazi: 60, nome: 'Via della Ceramica', chi: 'Ceramisti', mest: 'Ceramica', h: 15, txt: 'Grandi vasi di maiolica e il forno a bottiglia.' },
  { id: 'oro', q: 4, m: 7, spazi: 60, nome: 'Via dell’Oro e del Mosaico', chi: 'Orafi, mosaicisti, vetrai', mest: 'Oreficeria, mosaico e vetro', h: 18, txt: 'Un anello d’oro in cui si passa a piedi e un mosaico da calpestare.' },
  { id: 'restauro', q: 4, m: 13, spazi: 60, nome: 'Via del Restauro', chi: 'Restauratori, corniciai, doratori', mest: 'Restauro e cornici', h: 19, txt: 'Una tela antica grande come un palazzo, metà ancora scura e metà tornata ai suoi colori.' }
].map(v => ({ ...v, tinte: TINTA }));
const SPAZI_APERTURA = VIALI.reduce((n, v) => n + (v.spazi || 0), 0), SPAZI_TRAGUARDO = 50000;
// I 16 palazzi porticati della piazza centrale (uno fra un viale e l'altro)
const PALAZZI = ['I-Piero Art Estate', 'Galleria aA29', 'Caffè Liberty', 'Wunderkammer', 'Accademia · Scuole e Masterclass', 'Sala Video', 'Casa delle Recensioni', 'Casa d’Aste · Re d’ItalIA Market', 'Bookshop', 'Oggetti d’Artista', 'Officina del Riuso', 'Arena dei Giochi', 'Casa delle Scuole', 'Archivio dei Certificati', 'Palazzo dei Consulenti', 'Palazzo dei Critici e dei Curatori'];

// ---------- listino ----------
// un prezzo solo al metro quadrato, per tutte le misure
const MISURE_M2 = [10, 20, 30, 40, 50, 60, 80, 100, 200], EURO_M2 = 100, CANONE_M2 = 1, IVA = ', IVA compresa';
const PREZZI = Object.fromEntries(MISURE_M2.map(m => [m, '€ ' + (m * EURO_M2).toLocaleString('it-IT', { useGrouping: 'always' }) + IVA]));
// affitto con riscatto: anticipo e acconti si scalano dal prezzo, il resto si paga alla fine. Si cambia tutto da qui
const RISCATTO = { durate: [24, 36, 48], mesi: 36, anticipo: .10, acconto: 1 }; // mesi = durata proposta per prima; acconto = euro al m² al mese, oltre all'affitto
const riscatto = (m2, mesi = RISCATTO.mesi) => { const p = m2 * EURO_M2, a = p * RISCATTO.anticipo, mese = m2 * (CANONE_M2 + RISCATTO.acconto), saldo = p - a - m2 * RISCATTO.acconto * mesi; return { anticipo: a, mese, saldo, totale: a + mese * mesi + saldo, mesi }; };
